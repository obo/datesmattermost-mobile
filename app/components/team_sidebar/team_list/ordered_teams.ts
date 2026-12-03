// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {combineLatest, of as of$} from 'rxjs';
import {map, switchMap} from 'rxjs/operators';

import {Preferences} from '@constants';
import {queryPreferencesByCategoryAndName} from '@queries/servers/preference';
import {queryJoinedTeams} from '@queries/servers/team';

import type {Database} from '@nozbe/watermelondb';

/** the teams the user belongs to in this server database, in the order of the team sidebar (the user's TEAMS_ORDER preference, then alphabetically) */
export const observeOrderedJoinedTeams = (database: Database) => {
    const teams = queryJoinedTeams(database).observe();
    const order = queryPreferencesByCategoryAndName(database, Preferences.CATEGORIES.TEAMS_ORDER).
        observeWithColumns(['value']).pipe(
            switchMap((p) => (p.length ? of$(p[0].value.split(',')) : of$([] as string[]))),
        );
    return combineLatest([teams, order]).pipe(
        map(([ts, o]) => {
            const byId = new Map(ts.map((t) => [t.id, t]));
            const sorted = o.filter((id) => id && byId.has(id)).map((id) => byId.get(id)!);
            const rest = ts.filter((t) => !o.includes(t.id)).sort((a, b) => a.displayName.toLocaleLowerCase().localeCompare(b.displayName.toLocaleLowerCase()));
            return [...sorted, ...rest];
        }),
    );
};
