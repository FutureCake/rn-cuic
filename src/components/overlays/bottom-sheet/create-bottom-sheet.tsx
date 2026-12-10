import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { AnimatedPressable } from '../../../shared/libs/reanimated';
import { ContextProvider } from './context';
import { useBottomSheetAnimation } from './hooks/use-bottom-sheet-animation';
import { useBottomSheetSlots } from './hooks/use-bottom-sheet-slots';
import { BottomSheetContent } from './slots/content';
import { BottomSheetFooter } from './slots/footer';
import { BottomSheetHandle } from './slots/handle';
import { BottomSheetHeader } from './slots/header';
import type {
    BottomSheetBuilderOptions,
    BottomSheetMinimizedContent,
    BottomSheetProps,
} from './types';

/** Structural only; visuals belong to the slot styles. */
const structural = StyleSheet.create({
    backdrop: { ...StyleSheet.absoluteFill },
    // Bottom-anchored clipping window: the animated height reveals the top
    // portion of the body (above a pinned footer, when there is one) and
    // nothing can overflow the sheet's bounds. Slot styles may lift or
    // inset it with bottom/left/right offsets.
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        overflow: 'hidden',
    },
    // Top padding + handle stay at the sheet's top edge; a pinned
    // (minimized) footer stays at its bottom edge.
    top: { flexShrink: 0 },
    // Clips the body below the top region and above a pinned footer (else
    // at the sheet's bottom edge). The body is top-anchored, so it moves
    // with the sheet's top edge and slides out from behind a pinned footer.
    viewport: { flex: 1, overflow: 'hidden' },
    // Absolute and sized to its share of the expanded height so the
    // animated sheet height never re-flows the content while animating.
    body: { position: 'absolute', top: 0, left: 0, right: 0 },
    // Header stays pinned above the scrolling content, the footer below it;
    // only the scroll view gives up height when space runs out.
    header: { flexShrink: 0 },
    footer: { flexShrink: 0 },
});

/**
 * Bind shared behavior to the configured style hooks. The sheet is
 * mount-controlled: it springs in on mount (to the minimized snap when one
 * exists — `minimizedContent` or `initialHeight` — else fully open), is
 * dismissed by gesture or outside press when allowed, and reports dismissal
 * through `onClose`.
 */
export function createBottomSheet<
    Variant extends string,
    Theme extends string,
>({
    defaults,
    useStyles,
    useTheme,
}: BottomSheetBuilderOptions<Variant, Theme>) {
    function BottomSheetRoot({
        onClose,
        closeOnPressOutside = true,
        backdrop = false,
        minimizedContent: minimizedContentProp,
        initialHeight,
        maxHeight,
        gap: gapProp,
        topSafeArea: topSafeAreaProp,
        bottomSafeArea: bottomSafeAreaProp,
        bottomSafeAreaMode: bottomSafeAreaModeProp,
        animateWithKeyboard = true,
        minimizedClosable = false,
        showHandleOnMinimized = false,
        onExpandedChange,
        children,
        variant = defaults.variant,
        theme: themeProp,
        style,
        styleOverrides,
        onLayout,
        ...props
    }: BottomSheetProps<Variant, Theme>) {
        const { theme: ambientTheme } = useTheme();
        const theme = themeProp ?? ambientTheme;
        const { styles, tokens } = useStyles({
            influences: { variant, theme },
            overrides: {
                ...styleOverrides,
                sheet: [styleOverrides?.sheet, style],
            },
        });
        const { paddingX, paddingY, backdropOpacity } = tokens;
        const topSafeArea = topSafeAreaProp ?? tokens.topSafeArea;
        const bottomSafeArea = bottomSafeAreaProp ?? tokens.bottomSafeArea;
        const bottomSafeAreaMode =
            bottomSafeAreaModeProp ?? tokens.bottomSafeAreaMode;
        const gap = gapProp ?? tokens.gap;

        // Children are slot elements only; each slot is a singleton, rendered
        // in a fixed order (handle → header → content → footer) inside
        // wrappers the root measures.
        const { handleSlot, headerSlot, contentSlot, footerSlot } =
            useBottomSheetSlots(children);

        // The minimized content only applies to composed slots; `both`
        // falls back to whichever of the two is composed.
        const wantsHeader =
            minimizedContentProp === 'header' ||
            minimizedContentProp === 'both';
        const wantsFooter =
            minimizedContentProp === 'footer' ||
            minimizedContentProp === 'both';
        const headerMinimized = wantsHeader && headerSlot !== undefined;
        const footerMinimized = wantsFooter && footerSlot !== undefined;
        const minimizedContent: BottomSheetMinimizedContent | undefined =
            headerMinimized && footerMinimized
                ? 'both'
                : headerMinimized
                  ? 'header'
                  : footerMinimized
                    ? 'footer'
                    : undefined;
        const hasMinimized = minimizedContent !== undefined;
        // A minimized footer is pinned to the sheet's bottom edge, outside
        // the body; whatever is not minimized is revealed above it.
        const footerPinned = footerMinimized;
        // A minimized sheet without `minimizedClosable` is persistent: the
        // user cannot dismiss it and the screen behind stays interactive.
        const persistent = hasMinimized && !minimizedClosable;
        const closeAllowed = onClose !== undefined && !persistent;
        const outsideCloses = closeOnPressOutside && closeAllowed;
        const showOverlay = (backdrop && !persistent) || outsideCloses;
        // The handle doubles as the swipe-up affordance; a minimized sheet
        // hides it (tap to expand) unless opted in or explicitly composed.
        const showHandle =
            !hasMinimized || showHandleOnMinimized || handleSlot !== undefined;
        if (__DEV__ && minimizedContent !== minimizedContentProp) {
            const missing = [
                wantsHeader && !headerMinimized && 'BottomSheet.Header',
                wantsFooter && !footerMinimized && 'BottomSheet.Footer',
            ]
                .filter(Boolean)
                .join(' and a ');
            const fallback = hasMinimized
                ? `; falling back to "${minimizedContent}"`
                : '';
            console.warn(
                `BottomSheet: \`minimizedContent="${minimizedContentProp}"\` needs a ${missing} child${fallback}.`
            );
        }
        if (__DEV__ && backdrop && persistent) {
            console.warn(
                'BottomSheet: `backdrop` is ignored while the sheet is persistent (`minimizedContent` without `minimizedClosable`).'
            );
        }
        if (__DEV__ && minimizedClosable && onClose === undefined) {
            console.warn(
                'BottomSheet: `minimizedClosable` needs `onClose` to actually close the sheet.'
            );
        }

        const {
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
            sheetExiting,
            backdropExiting,
            onTopLayout,
            onHeaderLayout,
            onFooterLayout,
            onContentSizeChange,
            onMinimizedPress,
            onOutsidePress,
        } = useBottomSheetAnimation({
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
        });

        return (
            <ContextProvider
                value={{
                    styles,
                    tokens,
                    headerMinimized,
                    footerMinimized,
                    onMinimizedPress,
                }}
            >
                {showOverlay && (
                    <AnimatedPressable
                        accessibilityRole={outsideCloses ? 'button' : undefined}
                        accessibilityLabel={outsideCloses ? 'Close' : undefined}
                        onPress={outsideCloses ? onOutsidePress : undefined}
                        exiting={backdrop ? backdropExiting : undefined}
                        style={[
                            structural.backdrop,
                            backdrop && styles.backdrop,
                            backdrop && backdropAnimatedStyle,
                        ]}
                    />
                )}
                <GestureDetector gesture={pan}>
                    <Animated.View
                        accessibilityViewIsModal={showOverlay}
                        exiting={sheetExiting}
                        {...props}
                        style={[
                            structural.sheet,
                            styles.sheet,
                            sheetAnimatedStyle,
                        ]}
                    >
                        <View
                            onLayout={onTopLayout}
                            style={[
                                structural.top,
                                {
                                    paddingTop: paddingY,
                                    paddingHorizontal: paddingX,
                                },
                            ]}
                        >
                            {showHandle &&
                                (handleSlot ?? <BottomSheetHandle />)}
                        </View>
                        <Animated.View
                            style={[
                                structural.viewport,
                                minimizedContent === 'both' &&
                                    viewportAnimatedStyle,
                            ]}
                        >
                            <Animated.View
                                onLayout={onLayout}
                                style={[
                                    structural.body,
                                    { paddingHorizontal: paddingX },
                                    // The gap above a pinned footer stays in
                                    // the body; otherwise the body ends with
                                    // the bottom padding (safe area/keyboard).
                                    footerPinned
                                        ? { paddingBottom: gap }
                                        : bottomPaddingAnimatedStyle,
                                    bodyAnimatedStyle,
                                ]}
                            >
                                <Animated.View
                                    onLayout={onHeaderLayout}
                                    style={[
                                        structural.header,
                                        headerSlot && { paddingBottom: gap },
                                        // Revealed above a pinned footer
                                        // unless minimized itself.
                                        footerPinned &&
                                            !headerMinimized &&
                                            revealAnimatedStyle,
                                    ]}
                                >
                                    {headerSlot}
                                </Animated.View>
                                <GestureDetector gesture={scrollGesture}>
                                    <Animated.ScrollView
                                        ref={scrollRef}
                                        onScroll={scrollHandler}
                                        scrollEventThrottle={16}
                                        onContentSizeChange={
                                            onContentSizeChange
                                        }
                                        // Only bounce when the content overflows.
                                        alwaysBounceVertical={false}
                                        keyboardShouldPersistTaps="handled"
                                        style={revealAnimatedStyle}
                                    >
                                        {contentSlot}
                                    </Animated.ScrollView>
                                </GestureDetector>
                                {!footerPinned && (
                                    <Animated.View
                                        onLayout={onFooterLayout}
                                        style={[
                                            structural.footer,
                                            footerSlot && { paddingTop: gap },
                                            revealAnimatedStyle,
                                        ]}
                                    >
                                        {footerSlot}
                                    </Animated.View>
                                )}
                            </Animated.View>
                        </Animated.View>
                        {footerPinned && (
                            <Animated.View
                                style={[
                                    structural.footer,
                                    { paddingHorizontal: paddingX },
                                    bottomPaddingAnimatedStyle,
                                ]}
                            >
                                {/* Measured apart from the animated padding. */}
                                <View onLayout={onFooterLayout}>
                                    {footerSlot}
                                </View>
                            </Animated.View>
                        )}
                    </Animated.View>
                </GestureDetector>
            </ContextProvider>
        );
    }

    return Object.assign(BottomSheetRoot, {
        Handle: BottomSheetHandle,
        Header: BottomSheetHeader,
        Content: BottomSheetContent,
        Footer: BottomSheetFooter,
    });
}
