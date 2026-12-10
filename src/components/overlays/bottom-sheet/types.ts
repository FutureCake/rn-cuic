import type { ReactNode } from 'react';
import type { ColorValue, StyleProp, ViewProps, ViewStyle } from 'react-native';
import type {
    ResolveComponentOptions,
    ResolvedComponentResult,
    StyleDefinition,
} from '../../../providers-and-hooks';
import type { StyleOverrides, ThemeMode } from '../../../shared/types';

/** The sheet has no boolean runtime states; position is gesture-driven. */
export type BottomSheetStates = never;

export type BottomSheetSlotStyles = {
    backdrop: ViewStyle;
    sheet: ViewStyle;
    handleWrapper: ViewStyle;
    handle: ViewStyle;
    header: ViewStyle;
    content: ViewStyle;
    footer: ViewStyle;
};

export type BottomSheetTokens = {
    backgroundColor: ColorValue;
    /** Radius of the sheet's two top corners. */
    topRadius: number;
    bottomRadius: number;
    handleColor: ColorValue;
    handleWidth: number;
    handleHeight: number;
    backdropColor: ColorValue;
    /** Backdrop opacity when the sheet is fully open; fades with position. */
    backdropOpacity: number;
    /** Horizontal padding of the sheet body around all slots. */
    paddingX: number;
    /**
     * Vertical padding of the sheet body around all slots: above the first
     * (the handle when shown) and below the last. In `padding`
     * bottomSafeAreaMode the bottom safe area replaces the bottom one.
     */
    paddingY: number;
    /** Space between the header, content and footer slots that are present. */
    gap: number;
    /** Horizontal gap between the sheet and the screen's side edges. */
    marginX: number;
    /** Gap between the sheet and the screen's bottom edge. */
    marginY: number;
    /** Minimum gap kept between the screen top and the sheet. */
    topSafeArea: number;
    /**
     * Space kept for the screen's bottom edge (e.g. the home indicator),
     * applied as bottom padding or as a margin below the sheet depending on
     * `bottomSafeAreaMode`. Either way it gives way to the keyboard as the
     * sheet rises above it (kept when `animateWithKeyboard` is false).
     */
    bottomSafeArea: number;
    /**
     * How the bottom safe area is applied: `padding` inside the sheet or
     * `margin` below it (see the `bottomSafeAreaMode` prop, which overrides
     * this per instance).
     */
    bottomSafeAreaMode: BottomSheetSafeAreaMode;
    /** Color of the shadow the sheet casts; `transparent` for none. */
    shadowColor: ColorValue;
    /** Vertical shadow offset; negative casts it upward, off the sheet's top. */
    shadowOffsetY: number;
    shadowBlur: number;
};

/**
 * How the bottom safe area is applied: `padding` inside the sheet (its
 * background reaches the screen edge) or `margin` below it (the sheet is
 * lifted off the screen edge).
 */
export type BottomSheetSafeAreaMode = 'padding' | 'margin';

/**
 * The slot(s) a minimized sheet shows: `header` reveals the rest of the sheet
 * below it, `footer` stays pinned to the bottom and reveals the rest above it,
 * `both` shows the header above the pinned footer and reveals the content
 * between them.
 */
export type BottomSheetMinimizedContent = 'header' | 'footer' | 'both';

/**
 * `grounded` sits flush against the bottom screen edge; `floating` is lifted
 * and inset from the screen edges.
 */
export type BottomSheetVariant = 'floating' | 'grounded';

export type BottomSheetInfluences<
    Variant extends string = BottomSheetVariant,
    Theme extends string = ThemeMode,
> = {
    variant: Variant;
    theme: Theme;
};

export type BottomSheetStyleDefinition<
    Variant extends string = BottomSheetVariant,
    Theme extends string = ThemeMode,
> = StyleDefinition<
    BottomSheetInfluences<Variant, Theme>,
    BottomSheetTokens,
    BottomSheetStates,
    BottomSheetSlotStyles
>;

/** Supplied by createUI: configured defaults plus instance-bound hooks. */
export type BottomSheetBuilderOptions<
    Variant extends string = BottomSheetVariant,
    Theme extends string = ThemeMode,
> = {
    defaults: { variant: Variant };
    useStyles: (
        options: ResolveComponentOptions<
            BottomSheetStyleDefinition<Variant, Theme>
        >
    ) => ResolvedComponentResult<BottomSheetStyleDefinition<Variant, Theme>>;
    /** Read-only ambient theme; components consume it but never set it. */
    useTheme: () => { theme: Theme };
};

export type BottomSheetProps<
    Variant extends string = BottomSheetVariant,
    Theme extends string = ThemeMode,
> = Omit<ViewProps, 'children' | 'style'> & {
    /**
     * The sheet is mount-controlled: it animates in when rendered and calls
     * `onClose` after the dismiss animation so the parent can unmount it.
     * Without it the sheet cannot close itself and is removed by unmounting
     * (which skips the exit animation).
     */
    onClose?: () => void;
    /**
     * Pressing outside the sheet closes it (requires `onClose`). The press
     * catcher also blocks touches on the screen behind. Ignored while the
     * sheet is persistent (`minimizedContent` without `minimizedClosable`),
     * so the screen behind stays interactive. Defaults to true.
     */
    closeOnPressOutside?: boolean;
    /**
     * Render the colored scrim behind the sheet. Purely visual and
     * independent of `closeOnPressOutside`. Suppressed while the sheet is
     * persistent, keeping the screen behind interactive. Defaults to false.
     */
    backdrop?: boolean;
    /**
     * Use BottomSheet.Header, BottomSheet.Footer or both as the minimized
     * content: the sheet opens showing only those slots (plus the handle when
     * shown), tapping one expands the sheet, and swiping down settles back on
     * them. `header`: content and footer are revealed below the header.
     * `footer`: the footer stays pinned to the bottom and header and content
     * are revealed above it. `both`: the header sits above the pinned footer
     * and the content is revealed between them. Requires the matching slots;
     * `both` falls back to whichever of the two is composed. Unset by
     * default — header and footer are then only pinned around the scrolling
     * content.
     */
    minimizedContent?: BottomSheetMinimizedContent;
    /**
     * Minimum minimized-state height. The height measured from the
     * `minimizedContent` slot still wins when it is larger, so its content is
     * never cut off; when neither applies the sheet opens fully expanded.
     */
    initialHeight?: number;
    /** Caps the expanded height (still clamped to the screen/keyboard). */
    maxHeight?: number;
    /**
     * Space between the header, content and footer slots; overrides the
     * `gap` token per instance.
     */
    gap?: number;
    /**
     * Minimum gap kept between the screen top and the expanded sheet, also
     * while the keyboard is open; overrides the `topSafeArea` token per
     * instance. BottomSheet.Content scrolls when it no longer fits.
     */
    topSafeArea?: number;
    /**
     * Space kept for the screen's bottom edge (e.g. the home indicator);
     * overrides the `bottomSafeArea` token per instance.
     */
    bottomSafeArea?: number;
    /**
     * Overrides the `bottomSafeAreaMode` token per instance (the preset uses
     * `padding` for `grounded` and `margin` for `floating`).
     * `padding`: the bottom safe area replaces the sheet body's
     * bottom `paddingY`, so the sheet background reaches the screen edge;
     * it also stays below a minimized header or footer. `margin`: the sheet
     * is lifted
     * off the screen edge by it (on top of the variant's `marginY`) and
     * keeps its regular bottom padding. In both modes it gives way to the
     * keyboard as the sheet rises above it.
     */
    bottomSafeAreaMode?: BottomSheetSafeAreaMode;
    /**
     * Rise with the keyboard and shrink the expanded height so the sheet
     * stays above it (the content scrolls when it no longer fits). When false
     * the sheet ignores the keyboard entirely and may be covered by it.
     * Defaults to true.
     */
    animateWithKeyboard?: boolean;
    /**
     * Whether a `minimizedContent` sheet can be closed by the user: a
     * swipe or fling down from expanded settles on the minimized state first;
     * from there it closes, as does a strong, long fling straight from
     * expanded (requires `onClose`). Defaults to false — swiping down
     * always settles on the minimized state and the sheet is only removed
     * by unmounting.
     */
    minimizedClosable?: boolean;
    /**
     * Show the grab handle even with `minimizedContent`, which also enables
     * swiping up to expand (otherwise tapping the minimized slot is the only
     * way up). Composing BottomSheet.Handle implies this. Defaults to false.
     */
    showHandleOnMinimized?: boolean;
    /** Fired when the sheet settles on the expanded or minimized snap point. */
    onExpandedChange?: (expanded: boolean) => void;
    /**
     * Slot elements only: BottomSheet.Content (required) plus optional
     * BottomSheet.Handle, BottomSheet.Header and BottomSheet.Footer,
     * rendered in a fixed order: handle, header, content, footer. Only the
     * content scrolls; handle and header stay pinned above it and the
     * footer below it. Each slot is a singleton — only the first instance
     * renders; extras and non-slot children are ignored with a dev warning.
     * Slots nested inside fragments or other elements are not extracted —
     * keep them direct children.
     */
    children?: ReactNode;
    /** Visual variant; falls back to the factory default. */
    variant?: Variant;
    /** Overrides the ambient theme from StylesProvider for this instance. */
    theme?: Theme;
    /**
     * Merged into the sheet slot's style. The sheet is a bottom-anchored
     * absolute element that clips its content — lift or inset it with
     * `bottom`/`left`/`right` offsets to float it off the screen edge.
     */
    style?: StyleProp<ViewStyle>;
    styleOverrides?: StyleOverrides<BottomSheetSlotStyles>;
};
