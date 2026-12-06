import { Easing, LinearTransition, withTiming } from 'react-native-reanimated';
import {
    ANIMATION_DURATION,
    ENTER_DISTANCE,
    FADE_OUT_DURATION,
} from './constants';
import type { NotificationPosition } from './types';

export const timingIn = {
    duration: ANIMATION_DURATION,
    easing: Easing.out(Easing.cubic),
};
export const timingOut = {
    duration: FADE_OUT_DURATION,
    easing: Easing.in(Easing.cubic),
};

/** Upward for the top stack, downward for the bottom one. */
const edgeOffset = (position: NotificationPosition) =>
    position === 'top' ? -ENTER_DISTANCE : ENTER_DISTANCE;

/** Fade in while sliding away from the stack's edge. */
export const barEntering = (position: NotificationPosition) => {
    const offset = edgeOffset(position);
    return () => {
        'worklet';
        return {
            initialValues: { opacity: 0, transform: [{ translateY: offset }] },
            animations: {
                opacity: withTiming(1, timingIn),
                transform: [{ translateY: withTiming(0, timingIn) }],
            },
        };
    };
};

/**
 * Bars glide into the space a new bar makes or a faded bar frees; a leaving
 * bar keeps its place while it fades, so it is pushed along too.
 */
export const barLayout = LinearTransition.duration(ANIMATION_DURATION);
