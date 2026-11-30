// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import mtz from 'moment-timezone';

import {getFormattedDateTime, getFormattedTime} from './time';

describe('getFormattedTime', () => {
    beforeAll(() => {
        mtz.tz.setDefault('UTC');
    });

    afterAll(() => {
        mtz.tz.setDefault();
    });

    test('returns time in military format', () => {
        const result = getFormattedTime(true, 'America/New_York', '2025-03-31T12:00:00Z');
        expect(result).toBe('8:00');
    });

    it.each([
        {region: 'Alberta', timezone: 'America/Edmonton', value: '2026-11-15T12:00:00Z', expected: '6:00'},
        {region: 'Northwest Territories', timezone: 'America/Inuvik', value: '2026-11-15T12:00:00Z', expected: '6:00'},
        {region: 'Morocco', timezone: 'Africa/Casablanca', value: '2026-10-01T12:00:00Z', expected: '12:00'},
        {region: 'Western Sahara', timezone: 'Africa/El_Aaiun', value: '2026-10-01T12:00:00Z', expected: '12:00'},
        {region: 'British Columbia', timezone: 'America/Vancouver', value: '2026-11-15T12:00:00Z', expected: '5:00'},
    ])('should format post times for $region with 2026d timezone rules', ({timezone, value, expected}) => {
        expect(getFormattedTime(true, timezone, value)).toBe(expected);
    });

    test('returns time in 12-hour format with AM/PM', () => {
        const result = getFormattedTime(false, 'America/New_York', '2025-03-31T12:00:00Z');
        expect(result).toBe('8:00 AM');
    });

    test('handles UserTimezone object with automaticTimezone', () => {
        const timezone = {useAutomaticTimezone: true, automaticTimezone: 'Asia/Tokyo', manualTimezone: 'America/Los_Angeles'};
        const result = getFormattedTime(false, timezone, '2025-03-31T12:00:00Z');
        expect(result).toBe('9:00 PM');
    });

    test('handles UserTimezone object with manualTimezone', () => {
        const timezone = {useAutomaticTimezone: false, automaticTimezone: 'Asia/Tokyo', manualTimezone: 'America/Los_Angeles'};
        const result = getFormattedTime(false, timezone, '2025-03-31T12:00:00Z');
        expect(result).toBe('5:00 AM');
    });

    test('uses local time when timezone is undefined', () => {
        const result = getFormattedTime(false, '', '2025-03-31T12:00:00Z');
        expect(result).toBe(mtz('2025-03-31T12:00:00Z').format('h:mm A'));
    });
});

describe('getFormattedDateTime', () => {
    const now = Date.UTC(2026, 0, 3, 20, 0, 0); // Jan 3 2026, 20:00 UTC

    it('shows "today" and a zero padded 24 hour time for the current day', () => {
        expect(getFormattedDateTime('UTC', Date.UTC(2026, 0, 3, 7, 13, 0), now)).toBe('today 07:13');
    });

    it('shows month, day and time for another day of the current year', () => {
        expect(getFormattedDateTime('UTC', Date.UTC(2026, 0, 3, 18, 44, 0) - (24 * 3600 * 1000), now)).toBe('Jan 2, 18:44');
        expect(getFormattedDateTime('UTC', Date.UTC(2026, 0, 1, 18, 44, 0), now)).toBe('Jan 1, 18:44');
    });

    it('also shows the year for another year', () => {
        expect(getFormattedDateTime('UTC', Date.UTC(2025, 5, 17, 9, 34, 0), now)).toBe('2025 Jun 17, 09:34');
    });

    it('uses the day of the given time zone', () => {
        // "now" (Jan 3, 20:00 UTC) is already Jan 4, 05:00 in Tokyo
        expect(getFormattedDateTime('Asia/Tokyo', Date.UTC(2026, 0, 3, 23, 30, 0) - (24 * 3600 * 1000), now)).toBe('Jan 3, 08:30');
        expect(getFormattedDateTime('Asia/Tokyo', Date.UTC(2026, 0, 3, 23, 30, 0), now)).toBe('today 08:30');
    });
});
