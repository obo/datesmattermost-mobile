// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {Text, View} from 'react-native';
import {RectButton} from 'react-native-gesture-handler';

import {switchToServer} from '@actions/app/server';
import {handleTeamChange} from '@actions/remote/team';
import CompassIcon from '@components/compass_icon';
import {useTheme} from '@context/theme';
import {dismissBottomSheet} from '@screens/navigation';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import type TeamModel from '@typings/database/models/servers/team';

type Props = {
    serverUrl: string;
    isActiveServer: boolean;
    teams: TeamModel[];
    currentTeamId: string;
}

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 36,
        marginRight: 20,
        marginBottom: 4,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.04),
    },
    rowSelected: {
        borderLeftWidth: 4,
        borderLeftColor: theme.sidebarTextActiveBorder,
        backgroundColor: changeOpacity(theme.sidebarTextActiveBorder, 0.12),
    },
    icon: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        marginRight: 10,
    },
    name: {
        flex: 1,
        color: theme.centerChannelColor,
        ...typography('Body', 200, 'Regular'),
    },
    nameSelected: {
        ...typography('Body', 200, 'SemiBold'),
    },
}));

/** the teams of one server as rows under the server row (Settings > Display > Show teams only in servers) */
const ServerTeams = ({serverUrl, isActiveServer, teams, currentTeamId}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);

    const open = useCallback(async (teamId: string) => {
        await dismissBottomSheet();
        if (!isActiveServer) {
            await switchToServer(serverUrl); // the team is chosen after the server is the active one
        }
        await handleTeamChange(serverUrl, teamId);
    }, [isActiveServer, serverUrl]);

    return (
        <View>
            {teams.map((team) => {
                const selected = isActiveServer && team.id === currentTeamId;
                return (
                    <RectButton
                        key={team.id}
                        onPress={() => open(team.id)}
                        rippleColor={changeOpacity(theme.centerChannelColor, 0.16)}
                        testID={`server_list.team.${team.id}`}
                    >
                        <View style={[styles.row, selected && styles.rowSelected]}>
                            <CompassIcon
                                name='account-multiple-outline'
                                size={20}
                                style={styles.icon}
                            />
                            <Text
                                numberOfLines={1}
                                style={[styles.name, selected && styles.nameSelected]}
                            >
                                {team.displayName}
                            </Text>
                        </View>
                    </RectButton>
                );
            })}
        </View>
    );
};

export default ServerTeams;
