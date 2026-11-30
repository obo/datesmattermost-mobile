// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import * as KeyChain from 'react-native-keychain';

import {getFullErrorMessage} from '@utils/errors';
import {logDebug, logWarning} from '@utils/log';

// The credentials (user name and password) typed at a successful login are kept in the device's secure storage
// (iOS Keychain / Android Keystore), one entry per server. They are used to
//   - log in again silently when a server ends the session,
//   - offer "Same as <server>" when logging in to another server.
// Each entry is a generic password with its own service name, so it is separate from the session tokens
// and the pre-auth secrets that are stored by init/credentials.ts.

export type SavedLogin = {
    loginId: string;
    password: string;
    ldapOnly: boolean;
}

const service = (serverUrl: string) => `mm-saved-login:${serverUrl}`;

export const saveLogin = async (serverUrl: string, {loginId, password, ldapOnly}: SavedLogin) => {
    if (!(serverUrl && loginId && password)) {
        return false;
    }

    try {
        const stored = await KeyChain.setGenericPassword(loginId, JSON.stringify({p: password, l: ldapOnly}), {
            service: service(serverUrl),
            securityLevel: KeyChain.SECURITY_LEVEL.SECURE_SOFTWARE,
        });
        return stored !== false;
    } catch (e) {
        logWarning('saveLogin: could not store the login', getFullErrorMessage(e));
        return false;
    }
};

export const getSavedLogin = async (serverUrl: string): Promise<SavedLogin | undefined> => {
    try {
        const entry = await KeyChain.getGenericPassword({service: service(serverUrl)});
        if (!entry) {
            return undefined;
        }
        const data = JSON.parse(entry.password);
        if (typeof data?.p !== 'string' || !data.p) {
            return undefined;
        }
        return {loginId: entry.username, password: data.p, ldapOnly: Boolean(data.l)};
    } catch (e) {
        logDebug('getSavedLogin: could not read the login', getFullErrorMessage(e));
        return undefined;
    }
};

export const removeSavedLogin = async (serverUrl: string) => {
    try {
        await KeyChain.resetGenericPassword({service: service(serverUrl)});
    } catch (e) {
        logDebug('removeSavedLogin: could not remove the login', getFullErrorMessage(e));
    }
};

export type SavedLoginOfServer = SavedLogin & {serverUrl: string; displayName: string};

export const getSavedLoginsOfServers = async (servers: Array<{url: string; displayName: string}>): Promise<SavedLoginOfServer[]> => {
    const result: SavedLoginOfServer[] = [];
    for (const server of servers) {
        // eslint-disable-next-line no-await-in-loop
        const login = await getSavedLogin(server.url);
        if (login) {
            result.push({...login, serverUrl: server.url, displayName: server.displayName || server.url});
        }
    }
    return result;
};
