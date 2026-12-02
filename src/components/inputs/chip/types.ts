import type { ReactNode } from 'react';
import type {
    ColorValue,
    ImageSourcePropType,
    ImageStyle,
    PressableProps,
    TextStyle,
    ViewStyle,
} from 'react-native';
import type {
    ResolveComponentOptions,
    ResolvedComponentResult,
    StyleDefinition,
} from '../../../providers-and-hooks';
import type {
    FontRole,
    FontWeight,
    Size as SizeScale,
    StyleOverrides,
    ThemeMode,
} from '../../../shared/types';

/**
 * Corners: `square` keeps a modest radius, `pill` is fully rounded. `text`
 * renders bare text (no padding, border or fill) and underlines when selected.
 */
export type ChipVariant = 'square' | 'pill' | 'text';
export type ChipSize = Extract<SizeScale, 's' | 'm' | 'l' | 'xl'>;
/** Declaration order is precedence: disabled wins over pressed over selected. */
export type ChipStates = 'selected' | 'pressed' | 'disabled';
/**
 * Content flags derived from what the chip renders: `hasIcon` for a visible
 * shorthand `icon` or a `Chip.Icon` child, `hasText` for a `text` prop or a
 * `Chip.Text` child, `hasClose` for an `onClose` affordance or a `Chip.Close`
 * child. Icon-only is `hasIcon` with `{ hasText: false, hasClose: false }`.
 */
export type ChipStructure = 'hasIcon' | 'hasText' | 'hasClose';

export type ChipSlotStyles = {
    container: ViewStyle;
    text: TextStyle;
    icon: ImageStyle;
    /** Styles the default close glyph; custom close content reads tokens. */
    close: TextStyle;
};

export type ChipTokens = {
    fontSize: number;
    /** Role from createUI fonts; falls back to body, then the system font. */
    font: FontRole;
    fontWeight: FontWeight;
    paddingX: ViewStyle['padding'];
    paddingY: ViewStyle['padding'];
    gap: number;
    iconSize: number;
    closeSize: number;
    radius: ViewStyle['borderRadius'];
    borderWidth: number;
    textColor: ColorValue;
    bgColor: ColorValue;
    borderColor: ColorValue;
    iconColor: ColorValue;
    closeColor: ColorValue;
    textDecoration: TextStyle['textDecorationLine'];
    /** iOS only; Android draws the decoration in the text color. */
    textDecorationColor: ColorValue;
    /** Container scale transform; used for pressed feedback. */
    scale: number;
    /** Container opacity; used for disabled feedback. */
    opacity: number;
};

export type ChipInfluences<
    Variant extends string = ChipVariant,
    Size extends string = ChipSize,
    Theme extends string = ThemeMode,
> = { variant: Variant; size: Size; theme: Theme };

export type ChipStyleDefinition<
    Variant extends string = ChipVariant,
    Size extends string = ChipSize,
    Theme extends string = ThemeMode,
> = StyleDefinition<
    ChipInfluences<Variant, Size, Theme>,
    ChipTokens,
    ChipStates,
    ChipSlotStyles,
    ChipStructure
>;

/** Supplied by createUI: configured defaults plus instance-bound hooks. */
export type ChipBuilderOptions<
    Variant extends string = ChipVariant,
    Size extends string = ChipSize,
    Theme extends string = ThemeMode,
> = {
    defaults: { variant: Variant; size: Size };
    useStyles: (
        options: ResolveComponentOptions<
            ChipStyleDefinition<Variant, Size, Theme>
        >
    ) => ResolvedComponentResult<ChipStyleDefinition<Variant, Size, Theme>>;
    /** Read-only ambient theme; components consume it but never set it. */
    useTheme: () => { theme: Theme };
};

export type ChipProps<
    Variant extends string = ChipVariant,
    Size extends string = ChipSize,
    Theme extends string = ThemeMode,
    Value = unknown,
> = Omit<PressableProps, 'children' | 'style'> & {
    /**
     * Returned as the second argument of `onChange`; defaults to `text` when
     * not provided. Inside a Chips group it is also the chip's identity.
     */
    value?: Value;
    variant?: Variant;
    size?: Size;
    /** Overrides the ambient theme from StylesProvider for this instance. */
    theme?: Theme;
    /** Controlled selection; pressing the chip fires onChange with the next value. */
    selected?: boolean;
    /**
     * The chip is interactive only while an interaction handler (onChange,
     * onPress, onPressIn/Out, onLongPress) is supplied. Without one it is a
     * static display item: no pressed feedback, announced as text with
     * `selected` conveyed when true. A close affordance stays operable.
     */
    onChange?: (selected: boolean, value: Value | undefined) => void;
    styleOverrides?: StyleOverrides<ChipSlotStyles>;
    text?: string;
    icon?: ImageSourcePropType;
    /** When the shorthand icon renders: only while selected (default) or always. */
    showIcon?: 'selected' | 'always';
    /** Renders a close affordance (default × glyph) that fires this callback. */
    onClose?: () => void;
    /** Replaces the default × glyph of the shorthand close affordance. */
    closeIcon?: ImageSourcePropType;
    /** Accessibility label for the close affordance. Defaults to "Remove". */
    closeAccessibilityLabel?: string;
    /**
     * Compound slots render in place (icon shorthand before, text/close
     * shorthands after). When composing a slot, compose every visible slot
     * instead of mixing with shorthands, or the visual order may be off.
     */
    children?: ReactNode;
};
