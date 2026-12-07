import {
    withTiming,
    type ExitAnimationsValues,
    type SharedValue,
} from 'react-native-reanimated';
import { DISMISS_DURATION } from './constants';

const timingOut = { duration: DISMISS_DURATION };

/**
 * Unmount exit (closed by code): slide from the sheet's current vertical
 * offset (keyboard / margin safe area) until its top edge clears the screen
 * bottom. Gesture and outside
 * press dismissals have already collapsed the sheet, so this is a no-op then.
 */
export const sheetExiting =
    (offset: SharedValue<number>) => (values: ExitAnimationsValues) => {
        'worklet';
        return {
            initialValues: {
                transform: [{ translateY: offset.value }],
            },
            animations: {
                transform: [
                    {
                        translateY: withTiming(
                            values.windowHeight - values.currentGlobalOriginY,
                            timingOut
                        ),
                    },
                ],
            },
        };
    };

/** The scrim fades out from whatever opacity it had when unmounted. */
export const backdropExiting = (opacity: SharedValue<number>) => () => {
    'worklet';
    return {
        initialValues: { opacity: opacity.value },
        animations: { opacity: withTiming(0, timingOut) },
    };
};
