import { useRef } from 'react';
import {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
    type EntryAnimationsValues,
    type ExitAnimationsValues,
} from 'react-native-reanimated';
import { ANIMATION_DURATION, HEIGHT_TOLERANCE } from '../constants';

/** Shared by the slide and the height change so both land together. */
const timing = {
    duration: ANIMATION_DURATION,
    easing: Easing.inOut(Easing.cubic),
};

/**
 * The wizard's animation engine: the direction-aware full-width slide
 * between steps and the step-area height that follows the active step.
 * Timings honor the system reduce-motion setting.
 */
export function useWizardAnimation() {
    // 1 = forward (the new step enters from the right), -1 = back. Read
    // when an animation starts: a leaving step's `exiting` prop is frozen
    // at its last render, so a captured direction would be stale.
    const direction = useSharedValue(1);
    // -1 until the first step reports its height; the step area is sized
    // by its content until then.
    const height = useSharedValue(-1);
    // The height the step area rests at or is animating to; -1 until
    // measured. Kept in JS: reading `height` from here would block on the UI
    // thread and return the animated value, not the target.
    const targetHeight = useRef(-1);

    const entering = (values: EntryAnimationsValues) => {
        'worklet';
        return {
            initialValues: {
                transform: [
                    { translateX: direction.value * values.targetWidth },
                ],
            },
            animations: {
                transform: [{ translateX: withTiming(0, timing) }],
            },
        };
    };

    const exiting = (values: ExitAnimationsValues) => {
        'worklet';
        return {
            initialValues: { transform: [{ translateX: 0 }] },
            animations: {
                transform: [
                    {
                        translateX: withTiming(
                            -direction.value * values.currentWidth,
                            timing
                        ),
                    },
                ],
            },
        };
    };

    // An explicit height keeps the step area from jumping when the leaving
    // step drops out of layout. A `flex: 1` viewport override wins over it,
    // so full-screen steps need no special casing.
    const viewportAnimatedStyle = useAnimatedStyle(() =>
        height.value < 0 ? {} : { height: height.value }
    );

    const onStepLayout = (stepHeight: number) => {
        const isFirst = targetHeight.current < 0;
        // Yoga rounds a height by the view's absolute position, so inside a
        // moving parent (a bottom sheet) a fractional height flips by one
        // pixel from frame to frame. `withTiming` starts over for every new
        // target, so following those flips would stall the animation.
        if (
            !isFirst &&
            Math.abs(stepHeight - targetHeight.current) <= HEIGHT_TOLERANCE
        ) {
            return;
        }
        targetHeight.current = stepHeight;
        // The first measurement sizes the step area instantly; later ones
        // (a new step, or the active step resizing) animate.
        height.value = isFirst ? stepHeight : withTiming(stepHeight, timing);
    };

    const setDirection = (value: 1 | -1) => {
        direction.value = value;
    };

    return {
        entering,
        exiting,
        viewportAnimatedStyle,
        onStepLayout,
        setDirection,
    };
}
