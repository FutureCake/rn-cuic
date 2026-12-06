import {
    Keyboard,
    useWindowDimensions,
    type LayoutChangeEvent,
} from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import Animated, {
    Extrapolation,
    interpolate,
    scrollTo,
    useAnimatedReaction,
    useAnimatedRef,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    useDerivedValue,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useKeyboardHeight } from '../../../../shared/hooks/use-keyboard-height';
import { backdropExiting, sheetExiting } from '../animations';
import {
    DISMISS_DURATION,
    DISMISS_FLING_DISTANCE,
    DISMISS_FLING_VELOCITY,
    SNAP_THRESHOLD,
    SPRING_CONFIG,
    VELOCITY_THRESHOLD,
} from '../constants';

/** Scroll lock value meaning the content scrolls freely. */
const UNLOCKED = -1;

export type BottomSheetAnimationOptions = {
    /** Minimum minimized height; the measured Minimized slot wins when larger. */
    initialHeight?: number;
    /** Caps the expanded height (still clamped to the screen/keyboard). */
    maxHeight?: number;
    /** Rise with the keyboard and shrink the expanded height to fit above it. */
    animateWithKeyboard: boolean;
    /** Gap kept between the screen top and the fully expanded sheet. */
    topSafeArea: number;
    /** Padding below the scrolling content; gives way to the keyboard. */
    bottomSafeArea: number;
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
 * spring, pan gesture, tap-to-expand, outside press and keyboard avoidance —
 * plus the hand-off between dragging the sheet and scrolling its content.
 */
export function useBottomSheetAnimation({
    initialHeight,
    maxHeight,
    animateWithKeyboard,
    topSafeArea,
    bottomSafeArea,
    backdropOpacity,
    showHandle,
    closeAllowed,
    onClose,
    onExpandedChange,
}: BottomSheetAnimationOptions) {
    const { height: screenHeight } = useWindowDimensions();
    const keyboardHeight = useKeyboardHeight();
    // Negative while the keyboard is open (0 → -keyboardHeight); pinned to
    // 0 when the sheet should ignore the keyboard.
    const keyboardOffset = useDerivedValue(() =>
        animateWithKeyboard ? -keyboardHeight.value : 0
    );
    // The pinned header (handle + minimized) and the content's natural
    // height inside the scroll view; -1 until measured.
    const headerHeight = useSharedValue(-1);
    const contentHeight = useSharedValue(-1);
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

    // Content scroll hand-off: a touch on the content scrolls it until the
    // sheet has to move, then the sheet takes the drag over (dragBase marks
    // the translation it took over at) and the content is pinned at
    // scrollLock until the touch's momentum has settled.
    const scrollRef = useAnimatedRef<Animated.ScrollView>();
    const scrollOffset = useSharedValue(0);
    const scrollLock = useSharedValue(UNLOCKED);
    const touchOnContent = useSharedValue(false);
    const sheetOwnsDrag = useSharedValue(false);
    const dragBase = useSharedValue(0);
    const lastTranslationY = useSharedValue(0);

    // The bottom padding gives way to the keyboard as the sheet rises above
    // it, frame by frame; it stays when the keyboard covers the sheet.
    const bottomPadding = useDerivedValue(() =>
        Math.max(0, bottomSafeArea + keyboardOffset.value)
    );

    const naturalHeight = useDerivedValue(() =>
        headerHeight.value < 0 || contentHeight.value < 0
            ? 0
            : headerHeight.value + contentHeight.value + bottomPadding.value
    );

    const expandedHeight = useDerivedValue(() => {
        const availableHeight =
            screenHeight + keyboardOffset.value - topSafeArea;
        const cap =
            maxHeight === undefined
                ? availableHeight
                : Math.min(maxHeight, availableHeight);
        return Math.max(0, Math.min(naturalHeight.value, cap));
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
    const dismissKeyboard = () => Keyboard.dismiss();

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

    const setExpanded = (expanded: boolean) => {
        'worklet';
        const collapsible = minimizedHeight.value < expandedHeight.value - 1;
        if (
            collapsible &&
            expanded !== isExpanded.value &&
            onExpandedChange !== undefined
        ) {
            scheduleOnRN(onExpandedChange, expanded);
        }
        // Collapsing hides the content the keyboard was typing into.
        if (!expanded && keyboardHeight.value > 0) {
            scheduleOnRN(dismissKeyboard);
        }
        isExpanded.value = expanded;
    };

    // The scroll view's native gesture runs alongside the sheet's pan so a
    // single touch can scroll the content and then drag the sheet (or back).
    const scrollGesture = Gesture.Native();

    const pan = Gesture.Pan()
        .simultaneousWithExternalGesture(scrollGesture)
        .onBegin((event) => {
            // The scroll viewport sits between the pinned header and the
            // fixed bottom padding (sheet-relative coordinates).
            touchOnContent.value =
                event.y >= headerHeight.value &&
                event.y < expandedHeight.value - bottomPadding.value;
            sheetOwnsDrag.value = !touchOnContent.value;
            isDragging.value = sheetOwnsDrag.value;
            // A new touch on the content stops any locked momentum.
            if (touchOnContent.value) scrollLock.value = UNLOCKED;
        })
        .onStart(() => {
            startHeight.value = sheetHeight.value;
            dragBase.value = 0;
            lastTranslationY.value = 0;
        })
        .onUpdate((event) => {
            if (isClosing.value) return;
            const expanded = expandedHeight.value;
            const minimized = minimizedHeight.value;
            // Positive while the finger moves down.
            const delta = event.translationY - lastTranslationY.value;
            lastTranslationY.value = event.translationY;

            if (!sheetOwnsDrag.value) {
                // The content keeps the drag while the sheet is fully
                // expanded, unless it is scrolled to its top and the finger
                // moves down; otherwise the sheet takes over from here.
                const atExpanded = sheetHeight.value >= expanded - 1;
                if (atExpanded && (delta <= 0 || scrollOffset.value > 0)) {
                    return;
                }
                sheetOwnsDrag.value = true;
                isDragging.value = true;
                scrollLock.value = Math.max(0, scrollOffset.value);
                startHeight.value = sheetHeight.value;
                dragBase.value = event.translationY;
            }

            // Swipe-up reveal needs the handle; from the minimized state
            // without one the sheet only moves down.
            const upper = showHandle || isExpanded.value ? expanded : minimized;
            const lower = closeAllowed ? 0 : Math.min(minimized, expanded);
            const target =
                startHeight.value - (event.translationY - dragBase.value);

            if (touchOnContent.value && upper === expanded && target > upper) {
                // Dragged up to full height from the content: hand the rest
                // of the drag back so the content keeps scrolling.
                sheetHeight.value = expanded;
                setExpanded(true);
                sheetOwnsDrag.value = false;
                isDragging.value = false;
                scrollLock.value = UNLOCKED;
                return;
            }

            sheetHeight.value = Math.min(upper, Math.max(lower, target));
        })
        .onEnd((event) => {
            // A drag the content owned leaves the sheet resting expanded.
            if (isClosing.value || !sheetOwnsDrag.value) return;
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
                if (keyboardHeight.value > 0) scheduleOnRN(dismissKeyboard);
                animateClose();
                return;
            }
            setExpanded(target === expanded);
            sheetHeight.value = withSpring(target, SPRING_CONFIG);
        })
        .onFinalize(() => {
            isDragging.value = false;
            sheetOwnsDrag.value = false;
        });

    // While the sheet owns a content touch the content is pinned in place,
    // including the momentum the native scroll view keeps after release.
    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (event) => {
            if (scrollLock.value !== UNLOCKED) {
                if (event.contentOffset.y !== scrollLock.value) {
                    scrollTo(scrollRef, 0, scrollLock.value, false);
                }
                return;
            }
            scrollOffset.value = event.contentOffset.y;
        },
        onMomentumEnd: () => {
            if (!sheetOwnsDrag.value) scrollLock.value = UNLOCKED;
        },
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

    // The body is sized to the expanded height (not the animated sheet
    // height) so animating the sheet never re-flows the content; the scroll
    // viewport takes whatever the header and bottom padding leave.
    const bodyAnimatedStyle = useAnimatedStyle(() => ({
        height: expandedHeight.value,
        paddingBottom: bottomPadding.value,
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

    const onHeaderLayout = (event: LayoutChangeEvent) => {
        headerHeight.value = event.nativeEvent.layout.height;
    };

    const onContentSizeChange = (_width: number, height: number) => {
        contentHeight.value = height;
    };

    const onMinimizedLayout = (bottom: number) => {
        minimizedBottom.value = bottom;
    };

    return {
        pan,
        scrollGesture,
        scrollRef,
        scrollHandler,
        sheetAnimatedStyle,
        bodyAnimatedStyle,
        backdropAnimatedStyle,
        // Unmount exits (closed by code) continue from the live values.
        sheetExiting: sheetExiting(keyboardOffset),
        backdropExiting: backdropExiting(backdropOpacityValue),
        onHeaderLayout,
        onContentSizeChange,
        onMinimizedLayout,
        onMinimizedPress,
        onOutsidePress,
    };
}
