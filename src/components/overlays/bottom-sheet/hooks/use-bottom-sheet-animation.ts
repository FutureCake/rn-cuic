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
    CONTENT_FADE_DISTANCE,
    DISMISS_DURATION,
    DISMISS_FLING_DISTANCE,
    DISMISS_FLING_VELOCITY,
    SNAP_THRESHOLD,
    SPRING_CONFIG,
    VELOCITY_THRESHOLD,
} from '../constants';
import type {
    BottomSheetMinimizedContent,
    BottomSheetSafeAreaMode,
} from '../types';

/** Scroll lock value meaning the content scrolls freely. */
const UNLOCKED = -1;

export type BottomSheetAnimationOptions = {
    /** Minimum minimized height; the measured minimized slot wins when larger. */
    initialHeight?: number;
    /**
     * The slot(s) that are the minimized content (their slots are composed),
     * if any. `footer` and `both` pin the footer and bottom padding below the
     * body.
     */
    minimizedContent: BottomSheetMinimizedContent | undefined;
    /** Caps the expanded height (still clamped to the screen/keyboard). */
    maxHeight?: number;
    /** Rise with the keyboard and shrink the expanded height to fit above it. */
    animateWithKeyboard: boolean;
    /** Gap kept between the screen top and the fully expanded sheet. */
    topSafeArea: number;
    /** Vertical padding of the sheet around the slots (`paddingY`). */
    paddingY: number;
    /**
     * Space between the header, content and footer. The header wrapper holds
     * the gap below it; a pinned (minimized) footer does not hold the gap
     * above it, the body does.
     */
    gap: number;
    /** Space kept for the device's bottom edge (e.g. the home indicator). */
    bottomSafeArea: number;
    /**
     * `padding`: bottomSafeArea replaces the body's bottom padding and gives
     * way to the keyboard. `margin`: the sheet is lifted by it instead and
     * sits on the keyboard while that is taller.
     */
    bottomSafeAreaMode: BottomSheetSafeAreaMode;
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
    minimizedContent,
    maxHeight,
    animateWithKeyboard,
    topSafeArea,
    paddingY,
    gap,
    bottomSafeArea,
    bottomSafeAreaMode,
    backdropOpacity,
    showHandle,
    closeAllowed,
    onClose,
    onExpandedChange,
}: BottomSheetAnimationOptions) {
    const { height: screenHeight } = useWindowDimensions();
    const keyboardHeight = useKeyboardHeight();
    // How far the keyboard pushes the sheet up; 0 when it is ignored.
    const keyboardLift = useDerivedValue(() =>
        animateWithKeyboard ? keyboardHeight.value : 0
    );
    // Vertical sheet offset (negative = up): the keyboard lift, or in margin
    // mode the bottom safe area until the keyboard is taller than it.
    const sheetOffset = useDerivedValue(() =>
        bottomSafeAreaMode === 'margin'
            ? -Math.max(bottomSafeArea, keyboardLift.value)
            : -keyboardLift.value
    );
    const footerPinned =
        minimizedContent === 'footer' || minimizedContent === 'both';
    // The top region (paddingY + handle), the pinned header (Header slot +
    // gap), the pinned footer (Footer slot, plus the gap above it unless
    // footerPinned) and the content's natural height inside the scroll
    // view; -1 until measured.
    const topHeight = useSharedValue(-1);
    const headerHeight = useSharedValue(-1);
    const footerHeight = useSharedValue(-1);
    const contentHeight = useSharedValue(-1);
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

    // The body's bottom padding. In padding mode the bottom safe area
    // replaces paddingY and gives way to the keyboard as the sheet rises
    // above it, frame by frame, down to paddingY; it stays when the keyboard
    // covers the sheet.
    const bottomPadding = useDerivedValue(() =>
        bottomSafeAreaMode === 'padding'
            ? Math.max(
                  Math.min(paddingY, bottomSafeArea),
                  bottomSafeArea - keyboardLift.value
              )
            : paddingY
    );

    const naturalHeight = useDerivedValue(() =>
        topHeight.value < 0 ||
        headerHeight.value < 0 ||
        footerHeight.value < 0 ||
        contentHeight.value < 0
            ? 0
            : topHeight.value +
              headerHeight.value +
              contentHeight.value +
              (footerPinned ? gap : 0) +
              footerHeight.value +
              bottomPadding.value
    );

    const expandedHeight = useDerivedValue(() => {
        const availableHeight = screenHeight + sheetOffset.value - topSafeArea;
        const cap =
            maxHeight === undefined
                ? availableHeight
                : Math.min(maxHeight, availableHeight);
        return Math.max(0, Math.min(naturalHeight.value, cap));
    });

    // With minimizedContent the minimized sheet shows the top region (top
    // padding + handle), the minimized slot(s) and the bottom padding;
    // initialHeight acts as a floor and only wins when larger. Without
    // either, the minimized height equals the expanded height and the sheet
    // has no minimized snap. With `both` the header keeps the gap below it,
    // separating it from the pinned footer.
    const minimizedHeight = useDerivedValue(() => {
        const slotHeight =
            minimizedContent === 'header'
                ? headerHeight.value - gap
                : minimizedContent === 'footer'
                  ? footerHeight.value
                  : minimizedContent === 'both'
                    ? headerHeight.value + footerHeight.value
                    : 0;
        const measured =
            slotHeight > 0 && topHeight.value >= 0
                ? topHeight.value + slotHeight + bottomPadding.value
                : 0;
        const min = Math.max(measured, initialHeight ?? 0);
        if (min <= 0) return expandedHeight.value;
        return Math.min(min, expandedHeight.value);
    });

    const restingHeight = useDerivedValue(() => {
        if (expandedHeight.value === 0) return 0;
        return isExpanded.value ? expandedHeight.value : minimizedHeight.value;
    });

    // Follow the resting height whenever it changes on the UI thread. A
    // sheet already resting on it tracks keyboard-driven changes frame by
    // frame, in lockstep with the keyboard (springing after a moving target
    // lags and overshoots); everything else — mount-in (first layout),
    // content changes, keyboard moves mid-animation — springs.
    useAnimatedReaction(
        () => ({ target: restingHeight.value, lift: keyboardLift.value }),
        (current, previous) => {
            if (isDragging.value || isClosing.value) return;
            const settled =
                previous !== null &&
                Math.abs(sheetHeight.value - previous.target) < 1;
            if (settled && current.lift !== previous.lift) {
                sheetHeight.value = current.target;
                return;
            }
            if (current.target === previous?.target) return;
            sheetHeight.value = withSpring(current.target, SPRING_CONFIG);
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
            // The scroll viewport sits between the pinned header (below the
            // top region) and the pinned footer above the bottom padding
            // (sheet-relative coordinates); touches elsewhere drag the sheet.
            // A pinned footer covers the body from the sheet's bottom edge
            // up, wherever the sheet currently is.
            const below = bottomPadding.value + footerHeight.value;
            touchOnContent.value =
                event.y >= topHeight.value + headerHeight.value &&
                event.y <
                    (footerPinned
                        ? Math.min(
                              sheetHeight.value,
                              expandedHeight.value - gap
                          )
                        : expandedHeight.value) -
                        below;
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
        // Rise with the keyboard / margin safe area (sheetOffset is
        // negative); a keyboard covers the gap left below.
        transform: [{ translateY: sheetOffset.value }],
    }));

    // The body (everything below the top region, minus a pinned footer and
    // the bottom padding) is sized to its share of the expanded height, not
    // the animated sheet height, so animating the sheet never re-flows the
    // content; the scroll viewport takes whatever the other parts leave.
    const bodyAnimatedStyle = useAnimatedStyle(() => ({
        height: Math.max(
            0,
            expandedHeight.value -
                Math.max(0, topHeight.value) -
                (footerPinned
                    ? Math.max(0, footerHeight.value) + bottomPadding.value
                    : 0)
        ),
    }));

    // With `both` the viewport never gets shorter than the minimized header,
    // so below the minimized height the header and the pinned footer stay
    // together and ride the sheet's top edge (mount-in and close slide them
    // as one block instead of revealing the footer first).
    const viewportAnimatedStyle = useAnimatedStyle(() => ({
        minHeight: Math.max(0, headerHeight.value),
    }));

    // Applied to the sheet's last part: the body, or the pinned footer.
    const bottomPaddingAnimatedStyle = useAnimatedStyle(() => ({
        paddingBottom: bottomPadding.value,
    }));

    // Everything but the minimized slot fades in as the sheet leaves the
    // minimized snap. With a minimized header the bottom padding below it can
    // be larger than the gap above the content, so this also keeps content
    // and footer from peeking out below it.
    const revealAnimatedStyle = useAnimatedStyle(() => {
        const minimized = minimizedHeight.value;
        if (
            minimizedContent === undefined ||
            minimized >= expandedHeight.value - 1
        ) {
            return { opacity: 1 };
        }
        return {
            opacity: interpolate(
                sheetHeight.value,
                [
                    minimized,
                    Math.min(
                        expandedHeight.value,
                        minimized + CONTENT_FADE_DISTANCE
                    ),
                ],
                [0, 1],
                Extrapolation.CLAMP
            ),
        };
    });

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

    const onTopLayout = (event: LayoutChangeEvent) => {
        topHeight.value = event.nativeEvent.layout.height;
    };

    const onHeaderLayout = (event: LayoutChangeEvent) => {
        headerHeight.value = event.nativeEvent.layout.height;
    };

    const onFooterLayout = (event: LayoutChangeEvent) => {
        footerHeight.value = event.nativeEvent.layout.height;
    };

    const onContentSizeChange = (_width: number, height: number) => {
        contentHeight.value = height;
    };

    return {
        pan,
        scrollGesture,
        scrollRef,
        scrollHandler,
        sheetAnimatedStyle,
        bodyAnimatedStyle,
        viewportAnimatedStyle,
        bottomPaddingAnimatedStyle,
        revealAnimatedStyle,
        backdropAnimatedStyle,
        // Unmount exits (closed by code) continue from the live values.
        sheetExiting: sheetExiting(sheetOffset),
        backdropExiting: backdropExiting(backdropOpacityValue),
        onTopLayout,
        onHeaderLayout,
        onFooterLayout,
        onContentSizeChange,
        onMinimizedPress,
        onOutsidePress,
    };
}
