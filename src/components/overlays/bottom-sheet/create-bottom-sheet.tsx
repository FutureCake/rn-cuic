import { StyleSheet } from 'react-native';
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
import type { BottomSheetBuilderOptions, BottomSheetProps } from './types';

/** Structural only; visuals belong to the slot styles. */
const structural = StyleSheet.create({
    backdrop: { ...StyleSheet.absoluteFill },
    // Bottom-anchored clipping window: the animated height reveals the top
    // portion of the body and nothing can overflow the sheet's bounds.
    // Slot styles may lift or inset it with bottom/left/right offsets.
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        overflow: 'hidden',
    },
    // Absolute and sized to the expanded height so the animated sheet
    // height never re-flows the content while animating.
    body: { position: 'absolute', top: 0, left: 0, right: 0 },
    // Handle + header stay pinned above the scrolling content, the footer
    // below it; only the scroll view gives up height when space runs out.
    header: { flexShrink: 0 },
    footer: { flexShrink: 0 },
});

/**
 * Bind shared behavior to the configured style hooks. The sheet is
 * mount-controlled: it springs in on mount (to the minimized snap when one
 * exists — `headerAsMinimized` or `initialHeight` — else fully open), is dismissed by gesture or outside press when
 * allowed, and reports dismissal through `onClose`.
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
        headerAsMinimized = false,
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

        // Children are slot elements only; each slot is a singleton. The
        // fixed render order (handle → header → content → footer) also keeps
        // the Header slot a direct header child so its layout can be measured.
        const { handleSlot, headerSlot, contentSlot, footerSlot } =
            useBottomSheetSlots(children);

        const hasMinimized = headerAsMinimized && headerSlot !== undefined;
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
        if (__DEV__ && headerAsMinimized && headerSlot === undefined) {
            console.warn(
                'BottomSheet: `headerAsMinimized` needs a BottomSheet.Header child.'
            );
        }
        if (__DEV__ && backdrop && persistent) {
            console.warn(
                'BottomSheet: `backdrop` is ignored while the sheet is persistent (`headerAsMinimized` without `minimizedClosable`).'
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
            contentAnimatedStyle,
            backdropAnimatedStyle,
            sheetExiting,
            backdropExiting,
            onHeaderLayout,
            onFooterLayout,
            onContentSizeChange,
            onMinimizedLayout,
            onMinimizedPress,
            onOutsidePress,
        } = useBottomSheetAnimation({
            initialHeight,
            hasMinimized,
            maxHeight,
            animateWithKeyboard,
            topSafeArea,
            paddingY,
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
                    headerAsMinimized: hasMinimized,
                    onMinimizedLayout,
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
                        <Animated.View
                            onLayout={onLayout}
                            style={[
                                structural.body,
                                {
                                    paddingTop: paddingY,
                                    paddingHorizontal: paddingX,
                                },
                                // Animated bottom padding (safe area/keyboard).
                                bodyAnimatedStyle,
                            ]}
                        >
                            <Animated.View
                                onLayout={onHeaderLayout}
                                style={[
                                    structural.header,
                                    headerSlot && { paddingBottom: gap },
                                ]}
                            >
                                {showHandle &&
                                    (handleSlot ?? <BottomSheetHandle />)}
                                {headerSlot}
                            </Animated.View>
                            <GestureDetector gesture={scrollGesture}>
                                <Animated.ScrollView
                                    ref={scrollRef}
                                    onScroll={scrollHandler}
                                    scrollEventThrottle={16}
                                    onContentSizeChange={onContentSizeChange}
                                    // Only bounce when the content overflows.
                                    alwaysBounceVertical={false}
                                    keyboardShouldPersistTaps="handled"
                                    style={contentAnimatedStyle}
                                >
                                    {contentSlot}
                                </Animated.ScrollView>
                            </GestureDetector>
                            <Animated.View
                                onLayout={onFooterLayout}
                                style={[
                                    structural.footer,
                                    footerSlot && { paddingTop: gap },
                                    contentAnimatedStyle,
                                ]}
                            >
                                {footerSlot}
                            </Animated.View>
                        </Animated.View>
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
