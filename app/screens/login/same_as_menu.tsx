// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {useIntl} from 'react-intl';
import {Text, TouchableOpacity, View} from 'react-native';

import {getAllServers} from '@queries/app/servers';
import {bottomSheet, dismissBottomSheet} from '@screens/navigation';
import {bottomSheetSnapPoint} from '@utils/helpers';
import {getSavedLoginsOfServers, type SavedLoginOfServer} from '@utils/saved_logins';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

type Props = {
    what: 'username' | 'password';
    onSelect: (login: SavedLoginOfServer) => void;
    theme: Theme;
}

const ITEM_HEIGHT = 56;
const TITLE_BLOCK_HEIGHT = 60;
const hitSlop = {top: 8, right: 8, bottom: 8, left: 8};

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        marginTop: -16,
        alignSelf: 'flex-start',
    },
    label: {
        color: theme.buttonBg,
        ...typography('Body', 100, 'SemiBold'),
    },
    title: {
        color: theme.centerChannelColor,
        marginBottom: 8,
        ...typography('Heading', 300, 'SemiBold'),
    },
    item: {
        height: ITEM_HEIGHT,
        justifyContent: 'center',
        borderTopWidth: 1,
        borderColor: changeOpacity(theme.centerChannelColor, 0.08),
    },
    itemServer: {
        color: theme.centerChannelColor,
        ...typography('Body', 200, 'SemiBold'),
    },
    itemValue: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        ...typography('Body', 100),
    },
    none: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        ...typography('Body', 200),
    },
}));

/**
 * "Same as ..." under the user name or the password field: choose the user name (or the password) of a server that is
 * already registered. The password itself is never shown, only the name of the server.
 */
const SameAsMenu = ({what, onSelect, theme}: Props) => {
    const intl = useIntl();
    const styles = getStyleSheet(theme);

    const onPress = useCallback(async () => {
        const servers = await getAllServers();
        const logins = await getSavedLoginsOfServers(servers.map((s) => ({url: s.url, displayName: s.displayName})));
        const whatText = what === 'username' ? intl.formatMessage({id: 'login.same_as.username', defaultMessage: 'user name'}) : intl.formatMessage({id: 'login.same_as.password', defaultMessage: 'password'});

        const choose = async (login: SavedLoginOfServer) => {
            await dismissBottomSheet();
            onSelect(login);
        };

        const renderContent = () => (
            <View>
                <Text style={styles.title}>
                    {intl.formatMessage({id: 'login.same_as.title', defaultMessage: 'Use the same {what} as on another server'}, {what: whatText})}
                </Text>
                {logins.length === 0 && (
                    <Text style={styles.none}>
                        {intl.formatMessage({id: 'login.same_as.none', defaultMessage: 'No saved logins of other servers yet.'})}
                    </Text>
                )}
                {logins.map((login) => (
                    <TouchableOpacity
                        key={login.serverUrl}
                        style={styles.item}
                        onPress={() => choose(login)}
                        testID={`login_form.same_as.${what}.${login.serverUrl}`}
                    >
                        <Text style={styles.itemServer}>{login.displayName}</Text>
                        <Text style={styles.itemValue}>{what === 'username' ? login.loginId : login.serverUrl}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        );

        bottomSheet(renderContent, [1, bottomSheetSnapPoint(Math.max(logins.length, 1), ITEM_HEIGHT) + TITLE_BLOCK_HEIGHT]);
    }, [intl, onSelect, styles, what]);

    return (
        <View style={styles.container}>
            <TouchableOpacity
                onPress={onPress}
                hitSlop={hitSlop}
                testID={`login_form.same_as.${what}.button`}
            >
                <Text style={styles.label}>
                    {intl.formatMessage({id: 'login.same_as', defaultMessage: 'Same as'}) + ' ▾'}
                </Text>
            </TouchableOpacity>
        </View>
    );
};

export default SameAsMenu;
