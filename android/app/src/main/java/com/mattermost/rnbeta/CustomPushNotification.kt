package com.mattermost.rnbeta

import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.os.Bundle
import androidx.core.app.NotificationCompat
import com.mattermost.helpers.CustomPushNotificationHelper
import com.mattermost.helpers.DatabaseHelper
import com.mattermost.helpers.Network
import com.mattermost.helpers.PushNotificationDataHelper
import com.mattermost.helpers.database_extension.getServerUrlForIdentifier
import com.mattermost.rnutils.helpers.NotificationHelper
import com.mattermost.turbolog.TurboLog
import com.wix.reactnativenotifications.Defs.NOTIFICATION_RECEIVED_EVENT_NAME
import com.wix.reactnativenotifications.core.AppLaunchHelper
import com.wix.reactnativenotifications.core.AppLifecycleFacade
import com.wix.reactnativenotifications.core.JsIOHelper
import com.wix.reactnativenotifications.core.NotificationIntentAdapter
import com.wix.reactnativenotifications.core.notification.PushNotification
import kotlinx.coroutines.DelicateCoroutinesApi
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.launch

private const val COLLAPSE_PREFIX = "collapse-server:"

class CustomPushNotification(
        context: Context,
        bundle: Bundle,
        appLifecycleFacade: AppLifecycleFacade,
        appLaunchHelper: AppLaunchHelper,
        jsIoHelper: JsIOHelper
) : PushNotification(context, bundle, appLifecycleFacade, appLaunchHelper, jsIoHelper) {
    private val dataHelper = PushNotificationDataHelper(context)

    init {
        try {
            DatabaseHelper.instance?.init(context)
            NotificationHelper.cleanNotificationPreferencesIfNeeded(context)
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    @OptIn(DelicateCoroutinesApi::class)
    override fun onReceived() {
        val initialData = mNotificationProps.asBundle()
        val type = initialData.getString("type")
        val ackId = initialData.getString("ack_id")
        val postId = initialData.getString("post_id")
        val channelId = initialData.getString("channel_id")
        val signature = initialData.getString("signature")
        val isIdLoaded = initialData.getString("id_loaded") == "true"
        val notificationId = NotificationHelper.getNotificationId(initialData)
        val serverUrl = addServerUrlToBundle(initialData)
        Network.init(mContext)

        GlobalScope.launch {
            try {
                handlePushNotificationInCoroutine(serverUrl, type, channelId, ackId, isIdLoaded, notificationId, postId, signature)
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    private suspend fun handlePushNotificationInCoroutine(
            serverUrl: String?,
            type: String?,
            channelId: String?,
            ackId: String?,
            isIdLoaded: Boolean,
            notificationId: Int,
            postId: String?,
            signature: String?
    ) {
        if (ackId != null && serverUrl != null) {
            val response = ReceiptDelivery.send(ackId, serverUrl, postId, type, isIdLoaded)
            if (isIdLoaded && response != null) {
                val current = mNotificationProps.asBundle()
                if (!current.containsKey("server_url")) {
                    response.putString("server_url", serverUrl)
                }
                current.putAll(response)
                mNotificationProps = createProps(current)
            }
        }

        if (!CustomPushNotificationHelper.verifySignature(mContext, signature, serverUrl, ackId)) {
            TurboLog.i("Mattermost Notifications Signature verification", "Notification skipped because we could not verify it.")
            return
        }

        finishProcessingNotification(serverUrl, type, channelId, notificationId)
    }

    override fun onOpened() {
        mNotificationProps?.let {
            digestNotification()
            NotificationHelper.clearChannelOrThreadNotifications(mContext, it.asBundle())
            removeOrphanedServerSummaries()
        }
    }

    private suspend fun finishProcessingNotification(serverUrl: String?, type: String?, channelId: String?, notificationId: Int) {
        val isReactInit = mAppLifecycleFacade.isReactInitialized()
        val bundle = mNotificationProps.asBundle()
        val currentActivityName = mAppLifecycleFacade.runningReactContext?.currentActivity?.componentName?.className ?: ""
        val isAppVisible = mAppLifecycleFacade.isAppVisible()
        val isMainActivity = currentActivityName.contains("MainActivity")
        TurboLog.i("CustomPushNotification", currentActivityName)

        when (type) {
            CustomPushNotificationHelper.PUSH_TYPE_MESSAGE -> {
                if (!isAppVisible || !isMainActivity) {
                    val createSummary = channelId?.let {
                        serverUrl?.let {
                            val notificationResult = dataHelper.fetchAndStoreDataForPushNotification(bundle, isReactInit)
                            notificationResult?.let { result ->
                                bundle.putBundle("data", result)
                                mNotificationProps = createProps(bundle)
                            }
                        }

                        NotificationHelper.addNotificationToPreferences(mContext, notificationId, bundle)
                    } ?: true
                    
                    buildNotification(notificationId, createSummary)
                }
            }
            CustomPushNotificationHelper.PUSH_TYPE_SESSION -> {
                val message = bundle.getString("message") ?: bundle.getString("body")
                if (!message.isNullOrEmpty() && (!isAppVisible || !isMainActivity)) {
                    buildNotification(notificationId, false)
                }
            }
            CustomPushNotificationHelper.PUSH_TYPE_CLEAR -> {
                NotificationHelper.clearChannelOrThreadNotifications(mContext, bundle)
                removeOrphanedServerSummaries()
            }
        }

        if (isReactInit) {
            notifyReceivedToJS()
        }
    }

    /** Settings > Display > Collapse Notifications (row `collapseNotifications` of the app database table Global, written by the JS side) */
    private fun collapseNotificationsEnabled(): Boolean {
        try {
            DatabaseHelper.instance?.defaultDatabase?.rawQuery("SELECT value FROM Global WHERE id = 'collapseNotifications'")?.use { cursor ->
                if (cursor.moveToFirst()) {
                    return cursor.getString(0)?.trim('"', ' ') == "true"
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return false
    }

    /** a group summary whose notifications are all gone (read, dismissed) is removed, so no empty server entry stays behind */
    private fun removeOrphanedServerSummaries() {
        try {
            val manager = mContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val active = manager.activeNotifications.filter { it.notification.group?.startsWith(COLLAPSE_PREFIX) == true }
            for ((_, members) in active.groupBy { it.notification.group }) {
                if (members.all { it.notification.flags and android.app.Notification.FLAG_GROUP_SUMMARY != 0 }) {
                    members.forEach { manager.cancel(it.tag, it.id) }
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    private fun buildNotification(notificationId: Int, createSummary: Boolean) {
        val serverUrl = mNotificationProps.asBundle().getString("server_url")
        if (!serverUrl.isNullOrEmpty() && collapseNotificationsEnabled()) {
            // all notifications of one server in ONE group: the shade shows a single (expandable) entry per server, whose summary is always the latest message
            val groupKey = COLLAPSE_PREFIX + serverUrl
            val bundle = mNotificationProps.asBundle()
            bundle.putString("collapse_group", groupKey)
            mNotificationProps = createProps(bundle)
            val intent = NotificationIntentAdapter.createPendingNotificationIntent(mContext, mNotificationProps)
            val message = buildNotification(intent)
            super.postNotification(getNotificationSummaryBuilder(intent).build(), groupKey.hashCode())
            super.postNotification(message, notificationId)
            return
        }
        val pendingIntent = NotificationIntentAdapter.createPendingNotificationIntent(mContext, mNotificationProps)
        val notification = buildNotification(pendingIntent)
        if (createSummary) {
            val summary = getNotificationSummaryBuilder(pendingIntent).build()
            super.postNotification(summary, notificationId + 1)
        }
        super.postNotification(notification, notificationId)
    }

    override fun getNotificationBuilder(intent: PendingIntent): NotificationCompat.Builder {
        val bundle = mNotificationProps.asBundle()
        return CustomPushNotificationHelper.createNotificationBuilder(mContext, intent, bundle, false)
    }

    private fun getNotificationSummaryBuilder(intent: PendingIntent): NotificationCompat.Builder {
        val bundle = mNotificationProps.asBundle()
        return CustomPushNotificationHelper.createNotificationBuilder(mContext, intent, bundle, true)
    }

    private fun notifyReceivedToJS() {
        mJsIOHelper.sendEventToJS(NOTIFICATION_RECEIVED_EVENT_NAME, mNotificationProps.asBundle(), mAppLifecycleFacade.runningReactContext)
    }

    private fun addServerUrlToBundle(bundle: Bundle): String? {
        val dbHelper = DatabaseHelper.instance
        val serverId = bundle.getString("server_id")
        var serverUrl: String? = null

        dbHelper?.let {
            serverUrl = if (serverId == null) {
                it.onlyServerUrl
            } else {
                it.getServerUrlForIdentifier(serverId)
            }

            if (!serverUrl.isNullOrEmpty()) {
                bundle.putString("server_url", serverUrl)
                mNotificationProps = createProps(bundle)
            }
        }
        return serverUrl
    }
}
