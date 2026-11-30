// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import moment from 'moment';
import React from 'react';
import {useIntl} from 'react-intl';
import {Text, type TextProps} from 'react-native';

import {getLocaleFromLanguage} from '@i18n';
import {getFormattedDateTime, getFormattedTime} from '@utils/time';

type FormattedTimeProps = TextProps & {
    isMilitaryTime: boolean;
    timezone: UserTimezone | string;
    value: number | string | Date;

    // show the date as well ("today 07:13", "Jan 3, 18:44", "2025 Jun 17, 09:34"), always in 24 hour format
    alwaysShowDate?: boolean;
}

const FormattedTime = ({isMilitaryTime, timezone, value, alwaysShowDate, ...props}: FormattedTimeProps) => {
    const {locale} = useIntl();
    moment.locale(getLocaleFromLanguage(locale).toLowerCase());

    const formattedTime = alwaysShowDate ? getFormattedDateTime(timezone, value) : getFormattedTime(isMilitaryTime, timezone, value);

    return (
        <Text {...props}>
            {formattedTime}
        </Text>
    );
};

export default FormattedTime;
