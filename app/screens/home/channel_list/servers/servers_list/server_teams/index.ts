// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withObservables} from '@nozbe/watermelondb/react';
import {of as of$} from 'rxjs';

import {observeOrderedJoinedTeams} from '@components/team_sidebar/team_list/ordered_teams';
import DatabaseManager from '@database/manager';
import {observeCurrentTeamId} from '@queries/servers/system';

import ServerTeams from './server_teams';

const enhance = withObservables(['serverUrl'], ({serverUrl}: {serverUrl: string}) => {
    const database = DatabaseManager.serverDatabases[serverUrl]?.database; // a server that was never logged in has no database: no team rows
    return {
        teams: database ? observeOrderedJoinedTeams(database) : of$([]),
        currentTeamId: database ? observeCurrentTeamId(database) : of$(''),
    };
});

export default enhance(ServerTeams);
