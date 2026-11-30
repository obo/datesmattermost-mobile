// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useMemo} from 'react';
import {View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import Button from '@components/button';
import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';

import type {CompassIconName} from '@components/compass_icon';

type Props = {
    disabled?: boolean;
    onPress?: () => void;
    icon?: CompassIconName;
    iconComponent?: React.ReactNode;
    isIconOnTheRight?: boolean;
    showLoader?: boolean;
    testID?: string;
    text?: string;
    emphasis?: 'primary' | 'secondary' | 'tertiary' | 'link';
    showSeparator?: boolean;
    withBottomInset?: boolean;
}

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => {
    return {
        buttonContainer: {
            paddingHorizontal: 20,
        },
        container: {
            backgroundColor: theme.centerChannelBg,
        },
        separator: {
            height: 1,
            borderTopWidth: 1,
            borderColor: changeOpacity(theme.centerChannelColor, 0.08),
            marginBottom: 20,
        },
    };
});

export const BUTTON_HEIGHT = 69;
export const EXTRA_BUTTON_HEIGHT = 56; // a second button above the first one (without separator and bottom inset)

function BottomSheetButton({disabled = false, onPress, icon, iconComponent, isIconOnTheRight, showLoader = false, testID, text, emphasis, showSeparator = true, withBottomInset = true}: Props) {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const {bottom} = useSafeAreaInsets();

    const bottomViewStyle = useMemo(() => {
        return {
            paddingBottom: withBottomInset ? bottom : 0,
        };
    }, [bottom]);

    return (
        <View style={[styles.container, bottomViewStyle]}>
            {showSeparator && <View style={[styles.separator]}/>}
            <View style={styles.buttonContainer}>
                <Button
                    onPress={onPress}
                    text={text || ''}
                    iconName={icon}
                    iconComponent={iconComponent}
                    isIconOnTheRight={isIconOnTheRight}
                    testID={testID}
                    theme={theme}
                    size='lg'
                    emphasis={emphasis}
                    disabled={disabled}
                    showLoader={showLoader}
                />
            </View>
        </View>
    );
}

export default BottomSheetButton;
