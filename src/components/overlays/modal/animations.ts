import { Easing, withTiming } from 'react-native-reanimated';
import { ANIMATION_DURATION, ENTER_TRANSLATE_Y } from './constants';

const timingIn = {
    duration: ANIMATION_DURATION,
    easing: Easing.out(Easing.cubic),
};
const timingOut = {
    duration: ANIMATION_DURATION,
    easing: Easing.in(Easing.cubic),
};

/** Fade in while sliding up from below; reversed automatically on unmount. */
export const cardEntering = () => {
    'worklet';
    return {
        initialValues: {
            opacity: 0,
            transform: [{ translateY: ENTER_TRANSLATE_Y }],
        },
        animations: {
            opacity: withTiming(1, timingIn),
            transform: [{ translateY: withTiming(0, timingIn) }],
        },
    };
};

export const cardExiting = () => {
    'worklet';
    return {
        initialValues: {
            opacity: 1,
            transform: [{ translateY: 0 }],
        },
        animations: {
            opacity: withTiming(0, timingOut),
            transform: [
                { translateY: withTiming(ENTER_TRANSLATE_Y, timingOut) },
            ],
        },
    };
};

/** The scrim fades in to its resting token opacity. */
export const backdropEntering = (opacity: number) => () => {
    'worklet';
    return {
        initialValues: { opacity: 0 },
        animations: { opacity: withTiming(opacity, timingIn) },
    };
};

export const backdropExiting = (opacity: number) => () => {
    'worklet';
    return {
        initialValues: { opacity },
        animations: { opacity: withTiming(0, timingOut) },
    };
};
