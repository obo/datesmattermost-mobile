// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {Gesture} from 'react-native-gesture-handler';
import {cancelAnimation} from 'react-native-reanimated';

import * as vec from '@utils/gallery/vectors';

import {useTransformerSharedValues} from '../context';

const panMultiplier = 1.3;

export default function useTransformerPanGesture(enabled: boolean) {
    const {
        interactionsEnabled,
        isPagerInProgress,
        offset,
        translation,
        scale,
        limitOffsetToScreen,
        panVelocity,
    } = useTransformerSharedValues();
    const panOffset = vec.useSharedVector(0, 0);

    const shouldHandleEvent = () => {
        'worklet';
        return scale.value > 1 && interactionsEnabled.value && !isPagerInProgress.value;
    };

    return Gesture.Pan().
        enabled(enabled).
        minDistance(4).
        onBegin(() => {
            if (!shouldHandleEvent()) {
                return;
            }
            cancelAnimation(offset.x);
            cancelAnimation(offset.y);
            vec.set(panOffset, 0);
        }).
        onUpdate((evt) => {
            if (!shouldHandleEvent()) {
                return;
            }
            const pan = vec.create(evt.translationX * panMultiplier, evt.translationY * panMultiplier);
            const velocity = vec.create(evt.velocityX, evt.velocityY);
            vec.set(panVelocity, velocity);

            // Apply calculated translation with offset correction
            const nextTranslate = vec.add(pan, vec.invert(panOffset));

            // the image follows the finger anywhere, but a piece of it always stays on the screen (it simply stops there: nothing snaps when the finger is lifted)
            const wanted = limitOffsetToScreen(offset.x.value + nextTranslate.x, offset.y.value + nextTranslate.y, scale.value);
            translation.x.value = wanted.x - offset.x.value;
            translation.y.value = wanted.y - offset.y.value;
        }).
        onEnd((evt) => {
            if (!shouldHandleEvent()) {
                return;
            }

            // The zoomed image stays exactly where the finger left it: no snapping back to the image boundary, no vertical re-centering, no decay
            // (maybeRunOnEnd() used to spring the offset to a boundary computed from the canvas, which made the image jump when the finger was lifted).
            vec.set(offset, vec.add(offset, translation));
            vec.set(translation, 0);
            vec.set(panOffset, 0);

            vec.set(panVelocity, vec.create(evt.velocityX, evt.velocityY));
        });
}
