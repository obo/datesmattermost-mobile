// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {Text, View} from 'react-native';

import CompassIcon from '@components/compass_icon';
import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import type PostModel from '@typings/database/models/servers/post';

type Props = {
    posts: PostModel[];
}

const MAX_SHOWN = 3;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    box: {
        marginHorizontal: 12,
        marginBottom: 6,
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 8,
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.06),
    },
    row: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 2,
    },
    icon: {
        color: changeOpacity(theme.centerChannelColor, 0.56),
        marginRight: 6,
        marginTop: 2,
    },
    text: {
        flex: 1,
        color: changeOpacity(theme.centerChannelColor, 0.56),
        ...typography('Body', 100, 'Regular'),
        fontStyle: 'italic',
    },
}));

/** the messages that were sent but have not reached the server yet (offline, slow network): they stay visible here, in grey, until the server has them */
const PendingSends = ({posts}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);

    if (!posts.length) {
        return null;
    }

    const shown = posts.slice(-MAX_SHOWN);
    return (
        <View
            style={styles.box}
            testID='post_draft.pending_sends'
        >
            {posts.length > shown.length && (
                <Text style={styles.text}>{`(${posts.length - shown.length} more waiting to send)`}</Text>
            )}
            {shown.map((p) => {
                const failed = Boolean(p.props?.failed);
                return (
                    <View
                        key={p.id}
                        style={styles.row}
                    >
                        <CompassIcon
                            name={failed ? 'alert-outline' : 'clock-outline'}
                            size={14}
                            style={styles.icon}
                        />
                        <Text
                            numberOfLines={3}
                            style={styles.text}
                        >
                            {`${failed ? '(not sent, tap the message in the list to retry) ' : '(waiting to send) '}${p.message}`}
                        </Text>
                    </View>
                );
            })}
        </View>
    );
};

export default PendingSends;
