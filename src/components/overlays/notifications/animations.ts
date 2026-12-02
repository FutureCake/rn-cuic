import { Easing, LinearTransition, withTiming } from 'react-native-reanimated';
import { ANIMATION_DURATION, ENTER_DISTANCE } from './constants';
import type { NotificationPosition } from './types';

const timingIn = {
    duration: ANIMATION_DURATION,
    easing: Easing.out(Easing.cubic),
};
const timingOut = {
    duration: ANIMATION_DURATION,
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

/** Fade out while sliding back toward the stack's edge. */
export const barExiting = (position: NotificationPosition) => {
    const offset = edgeOffset(position);
    return () => {
        'worklet';
        return {
            initialValues: { opacity: 1, transform: [{ translateY: 0 }] },
            animations: {
                opacity: withTiming(0, timingOut),
                transform: [{ translateY: withTiming(offset, timingOut) }],
            },
        };
    };
};

/** Remaining bars glide into the space a bar leaves or makes. */
export const barLayout = LinearTransition.duration(ANIMATION_DURATION);
