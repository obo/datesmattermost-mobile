// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {defineMessages, useIntl} from 'react-intl';
import {Alert} from 'react-native';

import SettingBlock from '@components/settings/block';
import SettingContainer from '@components/settings/container';
import SettingOption from '@components/settings/option';
import SettingSeparator from '@components/settings/separator';
import {Screens} from '@constants';
import useAndroidHardwareBackHandler from '@hooks/android_back_handler';
import {navigateBack} from '@screens/navigation';
import {saveSpaceMode, SPACE_MODES, useSpaceMode, type SpaceMode} from '@utils/space';

export const spaceMessages = defineMessages({
    standard: {id: 'display_settings.space.standard', defaultMessage: 'Standard'},
    compact: {id: 'display_settings.space.compact', defaultMessage: 'Compact'},
    tight: {id: 'display_settings.space.tight', defaultMessage: 'Tight'},
    extremely_tight: {id: 'display_settings.space.extremely_tight', defaultMessage: 'Extremely Tight'},
    standardDesc: {id: 'display_settings.space.standard.desc', defaultMessage: 'The normal white space around and between the elements'},
    compactDesc: {id: 'display_settings.space.compact.desc', defaultMessage: 'Three quarters of the normal white space'},
    tightDesc: {id: 'display_settings.space.tight.desc', defaultMessage: 'Half of the normal white space'},
    extremely_tightDesc: {id: 'display_settings.space.extremely_tight.desc', defaultMessage: 'No white space (padding, margins and gaps are zero)'},
    restartTitle: {id: 'display_settings.space.restart.title', defaultMessage: 'Space'},
    restartBody: {id: 'display_settings.space.restart.body', defaultMessage: 'Close the app completely and open it again to apply the new spacing in all views.'},
});

const DisplaySpace = () => {
    const intl = useIntl();
    const mode = useSpaceMode();

    const onSelect = useCallback((value: string) => {
        saveSpaceMode(value as SpaceMode);
        Alert.alert(intl.formatMessage(spaceMessages.restartTitle), intl.formatMessage(spaceMessages.restartBody));
    }, [intl]);

    useAndroidHardwareBackHandler(Screens.SETTINGS_DISPLAY_SPACE, navigateBack);

    return (
        <SettingContainer testID='space_display_settings'>
            <SettingBlock disableHeader={true}>
                {SPACE_MODES.map((m) => (
                    <React.Fragment key={m}>
                        <SettingOption
                            action={onSelect}
                            label={intl.formatMessage(spaceMessages[m])}
                            description={intl.formatMessage(spaceMessages[`${m}Desc` as const])}
                            selected={mode === m}
                            testID={`space_display_settings.${m}.option`}
                            type='select'
                            value={m}
                        />
                        <SettingSeparator/>
                    </React.Fragment>
                ))}
            </SettingBlock>
        </SettingContainer>
    );
};

export default DisplaySpace;
