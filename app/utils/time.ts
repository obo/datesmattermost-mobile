// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import mtz from 'moment-timezone';

export function getFormattedTime(isMilitaryTime: boolean, timezone: UserTimezone | string, value: number | string | Date) {
    let format = 'H:mm';
    if (!isMilitaryTime) {
        const localeFormat = mtz.localeData().longDateFormat('LT');
        format = localeFormat?.includes('A') ? localeFormat : 'h:mm A';
    }

    let zone: string;
    if (typeof timezone === 'object') {
        zone = timezone.useAutomaticTimezone ? timezone.automaticTimezone : timezone.manualTimezone;
    } else {
        zone = timezone;
    }

    return timezone ? mtz.tz(value, zone).format(format) : mtz(value).format(format);
}

/**
 * Time stamp of a message that always shows the date, in 24 hour format:
 * "today 07:13", "Jan 3, 18:44" (this year) or "2025 Jun 17, 09:34" (another year).
 */
export function getFormattedDateTime(timezone: UserTimezone | string, value: number | string | Date, now: number | string | Date = Date.now()) {
    let zone: string | undefined;
    if (typeof timezone === 'object') {
        zone = timezone.useAutomaticTimezone ? timezone.automaticTimezone : timezone.manualTimezone;
    } else {
        zone = timezone;
    }

    const at = zone ? mtz.tz(value, zone) : mtz(value);
    const current = zone ? mtz.tz(now, zone) : mtz(now);

    if (at.isSame(current, 'day')) {
        return `today ${at.format('HH:mm')}`;
    }
    if (at.isSame(current, 'year')) {
        return at.format('MMM D, HH:mm');
    }
    return at.format('YYYY MMM D, HH:mm');
}
