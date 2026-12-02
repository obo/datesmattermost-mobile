// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useEffect, useState} from 'react';
import {DeviceEventEmitter} from 'react-native';

import {storeGlobal} from '@actions/app/global';
import {MM_TABLES} from '@constants/database';
import DatabaseManager from '@database/manager';
import {logDebug} from '@utils/log';

import type GlobalModel from '@typings/database/models/app/global';

// Settings > Display > Collapse Notifications. The value lives in the app database (table Global, id collapseNotifications);
// the Android notification code (CustomPushNotification.kt) reads the same row, so it works while the app is closed.
const GLOBAL_ID = 'collapseNotifications';
const CHANGED = 'collapse_notifications_changed';
let current = false;

export const getCollapseNotifications = () => current;

export const loadCollapseNotifications = async () => {
    try {
        const {database} = DatabaseManager.getAppDatabaseAndOperator();
        const record = await database.get<GlobalModel>(MM_TABLES.APP.GLOBAL).find(GLOBAL_ID);
        current = record?.value === true;
    } catch (error) {
        logDebug('loadCollapseNotifications: nothing saved (notifications are not collapsed)');
    }
};

export const saveCollapseNotifications = async (value: boolean) => {
    current = value;
    DeviceEventEmitter.emit(CHANGED, value);
    await storeGlobal(GLOBAL_ID, value);
};

export const useCollapseNotifications = () => {
    const [value, setValue] = useState(current);
    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener(CHANGED, (v: boolean) => setValue(v));
        return () => subscription.remove();
    }, []);
    return value;
};
