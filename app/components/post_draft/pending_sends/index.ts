// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {Q} from '@nozbe/watermelondb';
import {withDatabase, withObservables} from '@nozbe/watermelondb/react';
import {map} from 'rxjs/operators';

import {MM_TABLES} from '@constants/database';

import PendingSends from './pending_sends';

import type {WithDatabaseArgs} from '@typings/database/database';
import type PostModel from '@typings/database/models/servers/post';

type OwnProps = WithDatabaseArgs & {
    channelId: string;
    rootId?: string;
}

const onlyPending = (ps: PostModel[]) => ps.filter((p) => p.pendingPostId && p.pendingPostId === p.id);

// the messages of this channel (or thread) that exist only on this phone: their id is still the id the app made up before sending (the server gives another one)
const enhanced = withObservables(['channelId', 'rootId'], ({database, channelId, rootId = ''}: OwnProps) => {
    const week = Date.now() - (7 * 24 * 3600 * 1000);
    return {
        posts: database.get<PostModel>(MM_TABLES.SERVER.POST).query(
            Q.where('channel_id', channelId),
            Q.where('root_id', rootId),
            Q.where('create_at', Q.gt(week)),
            Q.sortBy('create_at', Q.asc),
        ).observeWithColumns(['update_at', 'pending_post_id', 'props', 'message']).pipe(
            map(onlyPending),
        ),
    };
});

export default withDatabase(enhanced(PendingSends));
