// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useBottomSheetScrollableCreator} from '@gorhom/bottom-sheet';
import React, {useCallback, useMemo} from 'react';
import {useIntl} from 'react-intl';
import {StyleSheet, View, type ListRenderItemInfo, FlatList} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import {TutorialProvider} from '@context/tutorial';
import {BUTTON_HEIGHT} from '@screens/bottom_sheet';
import BottomSheetContent from '@screens/bottom_sheet/content';
import {addNewServer} from '@utils/server';
import {useTeamsInServers} from '@utils/teams_in_servers';

import ServerItem from './server_item';
import ServerTeams from './server_teams';

import type ServersModel from '@typings/database/models/app/servers';

export {default as AddServerButton} from './add_server_button';

type Props = {
    servers: ServersModel[];
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
    },
    contentContainer: {
        marginVertical: 4,
    },
});

const keyExtractor = (item: ServersModel) => item.url;

const ServerList = ({servers}: Props) => {
    const intl = useIntl();
    const serverUrl = useServerUrl();
    const theme = useTheme();
    const {bottom} = useSafeAreaInsets();
    const teamsInServers = useTeamsInServers();

    const onAddServer = useCallback(async () => {
        addNewServer(theme);
    }, [theme]);

    const renderServer = useCallback(({item: t, index}: ListRenderItemInfo<ServersModel>) => {
        const row = (
            <ServerItem
                highlight={index === 0}
                isActive={t.url === serverUrl}
                server={t}
            />
        );
        if (!teamsInServers || !t.lastActiveAt) {
            return row;
        }
        return (
            <View>
                {row}
                <ServerTeams
                    serverUrl={t.url}
                    isActiveServer={t.url === serverUrl}
                />
            </View>
        );
    }, [serverUrl, teamsInServers]);

    const BottomSheetScrollableCreator = useBottomSheetScrollableCreator();

    const serverListStyle = useMemo(() => ({paddingBottom: 2 * (BUTTON_HEIGHT + bottom)}), [bottom]);

    return (
        <BottomSheetContent
            buttonIcon='plus'
            buttonText={intl.formatMessage({id: 'servers.create_button', defaultMessage: 'Add a server'})}
            onPress={onAddServer}
            showButton={false}
            showTitle={true}
            testID='server_list'
            title={teamsInServers ? intl.formatMessage({id: 'your.servers_and_teams', defaultMessage: 'Servers and Teams'}) : intl.formatMessage({id: 'your.servers', defaultMessage: 'Your servers'})}
        >
            <TutorialProvider>
                <View style={styles.container}>
                    <FlatList
                        data={servers}
                        renderItem={renderServer}
                        keyExtractor={keyExtractor}
                        contentContainerStyle={[styles.contentContainer, serverListStyle]}
                        renderScrollComponent={BottomSheetScrollableCreator}
                        testID='server_list.flat_list'
                    />
                </View>
            </TutorialProvider>
        </BottomSheetContent>
    );
};

export default ServerList;
