// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

// Settings > Display > Space: the white space (padding, margin and gap) of all views can be reduced.
// This module has no app imports on purpose: it is imported first by index.tsx, so that it wraps StyleSheet.create
// before any style sheet of the app or of a library is created.
//
// Every spacing value of a style sheet becomes a getter that returns the value multiplied by the factor of the
// chosen mode when the style is read (at each render), so the mode can be loaded from the database after the
// style sheets were created. Styles that are not created with StyleSheet.create (inline style objects) are not touched.

import {StyleSheet} from 'react-native';

export const SPACE_MODES = ['standard', 'compact', 'tight', 'extremely_tight'] as const;
export type SpaceMode = typeof SPACE_MODES[number];

const FACTORS: Record<SpaceMode, number> = {
    standard: 1,
    compact: 0.75,
    tight: 0.5,
    extremely_tight: 0,
};

let currentMode: SpaceMode = 'standard';

export const getSpaceMode = () => currentMode;
export const getSpaceFactor = () => FACTORS[currentMode];
export const isSpaceMode = (value: unknown): value is SpaceMode => SPACE_MODES.includes(value as SpaceMode);

export const setSpaceModeValue = (mode: SpaceMode) => {
    currentMode = mode;
};

const SPACING_KEY = /^(?:padding|margin)(?:Top|Bottom|Left|Right|Horizontal|Vertical|Start|End)?$|^(?:gap|rowGap|columnGap)$/;

let installed = false;

export const installSpaceStyles = () => {
    if (installed) {
        return;
    }
    installed = true;

    try {
        const originalCreate = StyleSheet.create;
        (StyleSheet as any).create = (styles: any) => {
            const created: any = originalCreate(styles);
            const result: any = {};
            for (const name of Object.keys(created)) {
                const style = created[name];
                if (!style || typeof style !== 'object' || Array.isArray(style)) {
                    result[name] = style;
                    continue;
                }
                const copy: any = {};
                for (const key of Object.keys(style)) {
                    const value = style[key];

                    // only positive numbers: negative margins are used to place things and stay as they are
                    if (typeof value === 'number' && value > 0 && SPACING_KEY.test(key)) {
                        Object.defineProperty(copy, key, {enumerable: true, configurable: true, get: () => Math.round(value * getSpaceFactor())});
                    } else {
                        copy[key] = value;
                    }
                }
                result[name] = copy;
            }
            return result;
        };
    } catch {
        // the app works without it, with standard spacing
    }
};

installSpaceStyles();
