// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {BottomSheetFooter, type BottomSheetFooterProps} from '@gorhom/bottom-sheet';
import React, {useCallback, useState} from 'react';
import {useIntl} from 'react-intl';
import {Alert, View} from 'react-native';

import {refreshAllLogins} from '@actions/remote/session';
import {useTheme} from '@context/theme';
import {BottomSheetButton} from '@screens/bottom_sheet';
import {dismissBottomSheet} from '@screens/navigation';
import {addNewServer} from '@utils/server';

const AddServerButton = (props: BottomSheetFooterProps) => {
    const theme = useTheme();
    const intl = useIntl();
    const {formatMessage} = intl;
    const [refreshing, setRefreshing] = useState(false);

    const onAddServer = useCallback(async () => {
        await dismissBottomSheet();
        addNewServer(theme);
    }, [theme]);

    const onRefreshAll = useCallback(async () => {
        setRefreshing(true);
        const result = await refreshAllLogins();
        setRefreshing(false);

        const lines: string[] = [];
        if (result.ok.length) {
            lines.push(formatMessage({id: 'servers.refresh_logins.ok', defaultMessage: 'Refreshed: {servers}'}, {servers: result.ok.join(', ')}));
        }
        if (result.relogged.length) {
            lines.push(formatMessage({id: 'servers.refresh_logins.relogged', defaultMessage: 'Logged in again: {servers}'}, {servers: result.relogged.join(', ')}));
        }
        if (result.failed.length) {
            lines.push(formatMessage({id: 'servers.refresh_logins.failed', defaultMessage: 'Could not refresh (no connection, or no saved login for a server whose session has ended): {servers}'}, {servers: result.failed.join(', ')}));
        }
        Alert.alert(
            formatMessage({id: 'servers.refresh_logins', defaultMessage: 'Refresh all logins'}),
            lines.join('\n\n') || formatMessage({id: 'servers.refresh_logins.none', defaultMessage: 'There are no servers.'}),
        );
    }, [formatMessage]);

    return (
        <BottomSheetFooter {...props}>
            <BottomSheetButton
                onPress={onRefreshAll}
                icon='refresh'
                emphasis='tertiary'
                withBottomInset={false}
                showLoader={refreshing}
                disabled={refreshing}
                testID='servers.refresh_logins_button'
                text={formatMessage({id: 'servers.refresh_logins', defaultMessage: 'Refresh all logins'})}
            />
            <View style={{height: 8, backgroundColor: theme.centerChannelBg}}/>
            <BottomSheetButton
                onPress={onAddServer}
                icon='plus'
                showSeparator={false}
                testID='servers.create_button'
                text={formatMessage({id: 'servers.create_button', defaultMessage: 'Add a server'})}
            />
        </BottomSheetFooter>
    );
};

export default AddServerButton;
