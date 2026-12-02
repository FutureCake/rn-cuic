import {
    Keyboard,
    useWindowDimensions,
    type LayoutChangeEvent,
} from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import {
    KeyboardController,
    useKeyboardHandler,
} from 'react-native-keyboard-controller';
import {
    Extrapolation,
    interpolate,
    useAnimatedReaction,
    useAnimatedStyle,
    useDerivedValue,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { backdropExiting, sheetExiting } from '../animations';
import {
    DISMISS_DURATION,
    DISMISS_FLING_DISTANCE,
    DISMISS_FLING_VELOCITY,
    SNAP_THRESHOLD,
    SPRING_CONFIG,
    VELOCITY_THRESHOLD,
} from '../constants';

export type BottomSheetAnimationOptions = {
    /** Minimum minimized height; the measured Minimized slot wins when larger. */
    initialHeight?: number;
    /** Caps the expanded height (still clamped to the screen/keyboard). */
    maxHeight?: number;
    /** Rise with the keyboard and shrink the expanded height to fit above it. */
    animateWithKeyboard: boolean;
    /** Gap kept between the screen top and the fully expanded sheet. */
    topSafeArea: number;
    /** Backdrop opacity when fully open; fades with the sheet height. */
    backdropOpacity: number;
    /** Whether the handle (the swipe-up affordance) is rendered. */
    showHandle: boolean;
    /** Whether gestures and the outside press may dismiss the sheet. */
    closeAllowed: boolean;
    onClose?: () => void;
    onExpandedChange?: (expanded: boolean) => void;
};

/**
 * The sheet's animation engine: owns the animated sheet height (the single
 * driver of what is visible, 0 = hidden), its snap points (expanded,
 * minimized, closed) and everything that moves between them — mount-in
 * spring, pan gesture, tap-to-expand, outside press and keyboard avoidance.
 */
export function useBottomSheetAnimation({
    initialHeight,
    maxHeight,
    animateWithKeyboard,
    topSafeArea,
    backdropOpacity,
    showHandle,
    closeAllowed,
    onClose,
    onExpandedChange,
}: BottomSheetAnimationOptions) {
    const { height: screenHeight } = useWindowDimensions();
    // Track the keyboard frame by frame ourselves. On iOS
    // useReanimatedKeyboardAnimation only sets its final value and leans on
    // the system's implicit keyboard animation, which some keyboards (e.g.
    // number-pad) skip, making the sheet jump. Seeded from the current state
    // so a sheet mounted while the keyboard is open starts above it.
    const keyboardHeight = useSharedValue(KeyboardController.state().height);
    useKeyboardHandler(
        {
            onMove: (event) => {
                'worklet';
                keyboardHeight.value = event.height;
            },
            onInteractive: (event) => {
                'worklet';
                keyboardHeight.value = event.height;
            },
            onEnd: (event) => {
                'worklet';
                keyboardHeight.value = event.height;
            },
        },
        []
    );
    // Negative while the keyboard is open (0 → -keyboardHeight); pinned to
    // 0 when the sheet should ignore the keyboard.
    const keyboardOffset = useDerivedValue(() =>
        animateWithKeyboard ? -keyboardHeight.value : 0
    );
    const bodyHeight = useSharedValue(0);
    const minimizedBottom = useSharedValue(0);
    const isExpanded = useSharedValue(false);
    const isDragging = useSharedValue(false);
    // Set once the exit animation starts; from then on nothing (keyboard,
    // layout, gestures, taps) may retarget the height until onClose fires.
    const isClosing = useSharedValue(false);
    const startHeight = useSharedValue(0);
    // The sheet is bottom-anchored and clips: this animated height is the
    // single driver of what is visible (0 = fully hidden).
    const sheetHeight = useSharedValue(0);

    const expandedHeight = useDerivedValue(() => {
        const availableHeight =
            screenHeight + keyboardOffset.value - topSafeArea;
        const cap =
            maxHeight === undefined
                ? availableHeight
                : Math.min(maxHeight, availableHeight);
        return Math.min(bodyHeight.value, cap);
    });

    // The minimized sheet clips exactly at the Minimized slot's bottom edge
    // so nothing below it shows; initialHeight acts as a floor and only wins
    // when larger than the measured slot. Without either, the minimized
    // height equals the expanded height and the sheet has no minimized snap.
    const minimizedHeight = useDerivedValue(() => {
        const min = Math.max(minimizedBottom.value, initialHeight ?? 0);
        if (min <= 0) return expandedHeight.value;
        return Math.min(min, expandedHeight.value);
    });

    const restingHeight = useDerivedValue(() => {
        if (expandedHeight.value === 0) return 0;
        return isExpanded.value ? expandedHeight.value : minimizedHeight.value;
    });

    // Spring to the resting height whenever it changes on the UI thread:
    // mount-in (first layout), keyboard and content changes.
    useAnimatedReaction(
        () => restingHeight.value,
        (target) => {
            if (isDragging.value || isClosing.value) return;
            sheetHeight.value = withSpring(target, SPRING_CONFIG);
        }
    );

    const notifyClose = () => onClose?.();

    // Animate fully out, then report the dismissal. Guarded so the exit can
    // only start once and is never cut short by a competing animation.
    const animateClose = () => {
        'worklet';
        if (isClosing.value) return;
        isClosing.value = true;
        sheetHeight.value = withTiming(0, { duration: DISMISS_DURATION }, () =>
            scheduleOnRN(notifyClose)
        );
    };

    const pan = Gesture.Pan()
        .onBegin(() => {
            isDragging.value = true;
        })
        .onStart(() => {
            startHeight.value = sheetHeight.value;
        })
        .onUpdate((event) => {
            if (isClosing.value) return;
            const expanded = expandedHeight.value;
            const minimized = minimizedHeight.value;
            // Swipe-up reveal needs the handle; from the minimized state
            // without one the sheet only moves down.
            const upper = showHandle || isExpanded.value ? expanded : minimized;
            const lower = closeAllowed ? 0 : Math.min(minimized, expanded);
            sheetHeight.value = Math.min(
                upper,
                Math.max(lower, startHeight.value - event.translationY)
            );
        })
        .onEnd((event) => {
            if (isClosing.value) return;
            const expanded = expandedHeight.value;
            const minimized = minimizedHeight.value;
            const collapsible = minimized < expanded - 1;

            // Snap heights, tallest first.
            const snaps: number[] = [];
            if (showHandle || isExpanded.value || !collapsible) {
                snaps.push(expanded);
            }
            if (collapsible) snaps.push(minimized);
            if (closeAllowed) snaps.push(0);

            let index: number;
            if (event.velocityY > VELOCITY_THRESHOLD) {
                // A fling settles on the next snap below the current height,
                // so from expanded it lands on minimized first. Only a strong,
                // long fling skips minimized and goes straight to the bottom.
                const travelled = startHeight.value - sheetHeight.value;
                const toMinimized = startHeight.value - minimized;
                const strongLongFling =
                    event.velocityY > DISMISS_FLING_VELOCITY &&
                    toMinimized > 0 &&
                    travelled >= toMinimized * DISMISS_FLING_DISTANCE;
                index = snaps.length - 1;
                if (!strongLongFling) {
                    for (let i = 0; i < snaps.length; i++) {
                        if (snaps[i]! < sheetHeight.value - 1) {
                            index = i;
                            break;
                        }
                    }
                }
            } else if (event.velocityY < -VELOCITY_THRESHOLD) {
                index = 0;
            } else {
                // Start from the snap nearest the drag origin, then step in
                // the drag direction for every segment crossed past the
                // threshold fraction.
                index = 0;
                let best = Math.abs(startHeight.value - snaps[0]!);
                for (let i = 1; i < snaps.length; i++) {
                    const distance = Math.abs(startHeight.value - snaps[i]!);
                    if (distance < best) {
                        best = distance;
                        index = i;
                    }
                }
                while (
                    index < snaps.length - 1 &&
                    sheetHeight.value <
                        snaps[index]! -
                            (snaps[index]! - snaps[index + 1]!) * SNAP_THRESHOLD
                ) {
                    index++;
                }
                while (
                    index > 0 &&
                    sheetHeight.value >
                        snaps[index]! +
                            (snaps[index - 1]! - snaps[index]!) * SNAP_THRESHOLD
                ) {
                    index--;
                }
            }

            const target = snaps[index]!;
            if (target === 0) {
                animateClose();
                return;
            }
            const expandedNow = target === expanded;
            if (
                collapsible &&
                expandedNow !== isExpanded.value &&
                onExpandedChange !== undefined
            ) {
                scheduleOnRN(onExpandedChange, expandedNow);
            }
            isExpanded.value = expandedNow;
            sheetHeight.value = withSpring(target, SPRING_CONFIG);
        })
        .onFinalize(() => {
            isDragging.value = false;
        });

    const onOutsidePress = () => {
        Keyboard.dismiss();
        animateClose();
    };

    const onMinimizedPress = () => {
        if (isExpanded.value || isClosing.value) return;
        isExpanded.value = true;
        onExpandedChange?.(true);
    };

    const sheetAnimatedStyle = useAnimatedStyle(() => ({
        height: sheetHeight.value,
        // Rise with the keyboard (keyboardOffset is negative while open);
        // the gap left below is covered by the keyboard itself.
        transform: [{ translateY: keyboardOffset.value }],
    }));

    // Anchor on expandedHeight so the range is valid before layout fires;
    // while it is 0 the backdrop stays invisible.
    const backdropOpacityValue = useDerivedValue(() =>
        expandedHeight.value === 0
            ? 0
            : interpolate(
                  sheetHeight.value,
                  [0, expandedHeight.value],
                  [0, backdropOpacity],
                  Extrapolation.CLAMP
              )
    );

    const backdropAnimatedStyle = useAnimatedStyle(() => ({
        opacity: backdropOpacityValue.value,
    }));

    const onBodyLayout = (event: LayoutChangeEvent) => {
        bodyHeight.value = event.nativeEvent.layout.height;
    };

    const onMinimizedLayout = (bottom: number) => {
        minimizedBottom.value = bottom;
    };

    return {
        pan,
        sheetAnimatedStyle,
        backdropAnimatedStyle,
        // Unmount exits (closed by code) continue from the live values.
        sheetExiting: sheetExiting(keyboardOffset),
        backdropExiting: backdropExiting(backdropOpacityValue),
        onBodyLayout,
        onMinimizedLayout,
        onMinimizedPress,
        onOutsidePress,
    };
}
