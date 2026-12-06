import { useEffect } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
    FADE_OUT_DURATION,
    SPRING_CONFIG,
    SWIPE_DISTANCE,
    SWIPE_EXIT_DISTANCE,
    SWIPE_RESISTANCE,
    SWIPE_VELOCITY,
} from '../constants';
import type { NotificationPosition } from '../types';

export type SwipeToDismissOptions = {
    position: NotificationPosition;
    /** The bar is fading out; turning false again (re-shown) resets it. */
    leaving: boolean;
    /** Fired as soon as a release commits the dismissal. */
    onSwipe: () => void;
    /** Fired when a finger lands anywhere on the bar. */
    onHold: () => void;
    /** Fired when the finger lifts, unless the bar is being swiped away. */
    onRelease: () => void;
};

/**
 * Drag a bar toward its stack's edge (up for top, down for bottom) to
 * dismiss it; pulling the other way only gives a little. Every touch on the
 * bar, including taps on its pressables, reports hold/release so the
 * auto-dismiss timer can pause. A committed swipe keeps the bar travelling
 * toward the edge; the fade-out itself is the bar's regular leave fade.
 */
export function useSwipeToDismiss({
    position,
    leaving: barLeaving,
    onSwipe,
    onHold,
    onRelease,
}: SwipeToDismissOptions) {
    const direction = position === 'top' ? -1 : 1;
    const translateY = useSharedValue(0);
    // Set once a release commits the dismissal; the timer then stays paused
    // so it can't win the race against the swipe-out.
    const leaving = useSharedValue(false);

    // Re-shown mid-fade (same id): spring back into place and accept swipes.
    useEffect(() => {
        if (barLeaving || !leaving.value) return;
        leaving.value = false;
        translateY.value = withSpring(0, SPRING_CONFIG);
    }, [barLeaving, leaving, translateY]);

    const gesture = Gesture.Pan()
        .activeOffsetY([-8, 8])
        .onBegin(() => {
            scheduleOnRN(onHold);
        })
        .onUpdate((event) => {
            if (leaving.value) return;
            const towardEdge = event.translationY * direction >= 0;
            translateY.value = towardEdge
                ? event.translationY
                : event.translationY * SWIPE_RESISTANCE;
        })
        .onEnd((event) => {
            if (leaving.value) return;
            const distance = event.translationY * direction;
            const velocity = event.velocityY * direction;
            if (distance > SWIPE_DISTANCE || velocity > SWIPE_VELOCITY) {
                leaving.value = true;
                translateY.value = withTiming(
                    translateY.value + direction * SWIPE_EXIT_DISTANCE,
                    { duration: FADE_OUT_DURATION }
                );
                scheduleOnRN(onSwipe);
                return;
            }
            translateY.value = withSpring(0, SPRING_CONFIG);
        })
        .onFinalize(() => {
            if (!leaving.value) scheduleOnRN(onRelease);
        });

    const style = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    return { gesture, style };
}
