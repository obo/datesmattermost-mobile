// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useEffect, useState} from 'react';
import {DeviceEventEmitter} from 'react-native';

import {storeGlobal} from '@actions/app/global';
import {MM_TABLES} from '@constants/database';
import DatabaseManager from '@database/manager';
import {logDebug} from '@utils/log';
import {getSpaceFactor, getSpaceMode, isSpaceMode, setSpaceModeValue, SPACE_MODES, type SpaceMode} from '@utils/space_styles';

import type GlobalModel from '@typings/database/models/app/global';

export {SPACE_MODES, getSpaceMode, getSpaceFactor};
export type {SpaceMode};

const GLOBAL_ID = 'spaceMode';
const CHANGED = 'space_mode_changed';

/** reads the saved mode (Settings > Display > Space) from the app database; call after the app database is initialized */
export const loadSpaceMode = async () => {
    try {
        const {database} = DatabaseManager.getAppDatabaseAndOperator();
        const record = await database.get<GlobalModel>(MM_TABLES.APP.GLOBAL).find(GLOBAL_ID);
        if (isSpaceMode(record?.value)) {
            setSpaceModeValue(record.value);
        }
    } catch (error) {
        logDebug('loadSpaceMode: nothing saved (standard spacing)');
    }
};

export const saveSpaceMode = async (mode: SpaceMode) => {
    setSpaceModeValue(mode);
    DeviceEventEmitter.emit(CHANGED, mode);
    await storeGlobal(GLOBAL_ID, mode);
};

export const useSpaceMode = () => {
    const [mode, setMode] = useState<SpaceMode>(getSpaceMode());
    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener(CHANGED, (m: SpaceMode) => setMode(m));
        return () => subscription.remove();
    }, []);
    return mode;
};
