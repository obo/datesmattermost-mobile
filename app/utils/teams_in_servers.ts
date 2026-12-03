// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useEffect, useState} from 'react';
import {DeviceEventEmitter} from 'react-native';

import {storeGlobal} from '@actions/app/global';
import {MM_TABLES} from '@constants/database';
import DatabaseManager from '@database/manager';
import {logDebug} from '@utils/log';

import type GlobalModel from '@typings/database/models/app/global';

// Settings > Display > Show teams only in servers. The value lives in the app database (table Global, id teamsInServers);
// the channel list (no team sidebar) and the servers list (teams under each server) read it.
const GLOBAL_ID = 'teamsInServers';
const CHANGED = 'teams_in_servers_changed';
let current = false;

export const getTeamsInServers = () => current;

export const loadTeamsInServers = async () => {
    try {
        const {database} = DatabaseManager.getAppDatabaseAndOperator();
        const record = await database.get<GlobalModel>(MM_TABLES.APP.GLOBAL).find(GLOBAL_ID);
        current = record?.value === true;
    } catch (error) {
        logDebug('loadTeamsInServers: nothing saved (the team sidebar is shown)');
    }
};

export const saveTeamsInServers = async (value: boolean) => {
    current = value;
    DeviceEventEmitter.emit(CHANGED, value);
    await storeGlobal(GLOBAL_ID, value);
};

export const useTeamsInServers = () => {
    const [value, setValue] = useState(current);
    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener(CHANGED, (v: boolean) => setValue(v));
        return () => subscription.remove();
    }, []);
    return value;
};
