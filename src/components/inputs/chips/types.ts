import type { ReactNode } from 'react';
import type {
    ColorValue,
    StyleProp,
    TextStyle,
    ViewProps,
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
    StyleOverrides,
    ThemeMode,
} from '../../../shared/types';
import type {
    Feedback,
    FeedbackVariant,
    ValidationResult,
} from '../text-inputs/shared/types';

/** Shared feedback contract, re-exported for the chips entry point. */
export type {
    Feedback,
    FeedbackVariant,
    ValidationResult,
} from '../text-inputs/shared/types';

/**
 * Layout drives structure (wrapping rows, a single horizontally scrollable
 * line, or a vertical stack), so its values are fixed — unlike purely visual
 * influences it is not extensible.
 */
export type ChipsLayout = 'wrap' | 'horizontal' | 'vertical';

export type ChipsStates = 'disabled';

export type ChipsSlotStyles = {
    container: ViewStyle;
    /** The chip wrapper: the wrapping row, the scroll content or the column. */
    content: ViewStyle;
    header: TextStyle;
    feedback: TextStyle;
};

export type ChipsTokens = {
    headerFontSize: number;
    feedbackFontSize: number;
    /** Role from createUI fonts; falls back to body, then the system font. */
    font: FontRole;
    headerFontWeight: FontWeight;
    feedbackFontWeight: FontWeight;
    /** Space between adjacent chips. */
    contentGap: number;
    /** Space between the header, chips and feedback. */
    sectionGap: number;
    headerColor: ColorValue;
    feedbackColor: ColorValue;
    /** Header and feedback opacity; used for disabled feedback. Chips fade themselves. */
    opacity: number;
};

export type ChipsInfluences<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = { layout: ChipsLayout; feedbackVariant: Variant; theme: Theme };

export type ChipsStyleDefinition<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = StyleDefinition<
    ChipsInfluences<Variant, Theme>,
    ChipsTokens,
    ChipsStates,
    ChipsSlotStyles
>;

/**
 * Selection validation; runs on every selection change against the next
 * selection. `Selection` is `Value | null` (single) or `Value[]` (multi).
 */
export type ChipsValidation<
    Selection,
    Variant extends string = FeedbackVariant,
> = {
    validator: (selection: Selection) => ValidationResult<Variant>;
    onValidation?: (result: ValidationResult<Variant>) => void;
};

/** Supplied by createUI: configured defaults plus instance-bound hooks. */
export type ChipsBuilderOptions<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = {
    defaults: { layout: ChipsLayout; feedbackVariant: Variant };
    useStyles: (
        options: ResolveComponentOptions<ChipsStyleDefinition<Variant, Theme>>
    ) => ResolvedComponentResult<ChipsStyleDefinition<Variant, Theme>>;
    /** Read-only ambient theme; components consume it but never set it. */
    useTheme: () => { theme: Theme };
};

type ChipsBaseProps<Value, Variant extends string, Theme extends string> = Omit<
    ViewProps,
    'children' | 'style'
> & {
    /**
     * Wrapping rows (default), a single horizontally scrollable line, or a
     * vertical stack of content-width chips.
     */
    layout?: ChipsLayout;
    /**
     * Overrides the ambient theme from StylesProvider for this instance;
     * also the default theme for Chip children that set none.
     */
    theme?: Theme;
    /** Disables the group and every Chip child. */
    disabled?: boolean;
    /**
     * Space between chips; overrides the `contentGap` token for this
     * instance. Header/feedback spacing stays token-driven.
     */
    gap?: number;
    /** Default size for Chip children; a chip's own `size` wins. */
    size?: string;
    /** Shorthand for a Header child. */
    header?: string;
    /** Default feedback message; shorthand for a Feedback child. */
    feedback?: string | Feedback<Variant>;
    /**
     * Shows a close affordance on every identified chip and fires with that
     * chip's identity (`value ?? text`); a chip's own `onClose` also fires.
     * The parent owns removal.
     */
    onClose?: (value: Value) => void;
    /** Outer container style. */
    style?: StyleProp<ViewStyle>;
    styleOverrides?: StyleOverrides<ChipsSlotStyles>;
    /**
     * Chip children; the group controls them by injecting the control
     * wiring: `selected` and `onChange` (identity is the chip's `value ??
     * text`) plus `onClose` chaining. It also forwards the group's
     * `disabled`, and `size`/`theme` as defaults the chip's own props beat.
     * Chips without an identity are left untouched. Chips.Header and
     * Chips.Feedback are extracted from the direct children and always
     * render header → chips → feedback; one of each, extras are dropped.
     */
    children?: ReactNode;
};

type ChipsSelectionProps<Value, Variant extends string> =
    | {
          /** One selected value at most; tapping it again deselects. */
          selectionMode?: 'single';
          value?: Value | null;
          onChange?: (value: Value | null) => void;
          validation?: ChipsValidation<Value | null, Variant>;
      }
    | {
          selectionMode: 'multi';
          value?: Value[];
          onChange?: (value: Value[]) => void;
          validation?: ChipsValidation<Value[], Variant>;
      }
    | {
          /** Layout and forwarding only: no selection is injected. */
          selectionMode: 'none';
          value?: never;
          onChange?: never;
          validation?: never;
      };

/** Single-select group: `value` is the selected chip identity or null. */
export type ChipsSingleProps<
    Value = unknown,
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = ChipsBaseProps<Value, Variant, Theme> & {
    /** One selected value at most; tapping it again deselects. */
    selectionMode?: 'single';
    value?: Value | null;
    onChange?: (value: Value | null) => void;
    validation?: ChipsValidation<Value | null, Variant>;
};

/** Multi-select group: `value` is the list of selected chip identities. */
export type ChipsMultiProps<
    Value = unknown,
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = ChipsBaseProps<Value, Variant, Theme> & {
    selectionMode: 'multi';
    value?: Value[];
    onChange?: (value: Value[]) => void;
    validation?: ChipsValidation<Value[], Variant>;
};

/** Non-selecting group: layout and forwarded defaults only. */
export type ChipsStaticProps<
    Value = unknown,
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = ChipsBaseProps<Value, Variant, Theme> & {
    selectionMode: 'none';
    value?: never;
    onChange?: never;
    validation?: never;
};

export type ChipsProps<
    Value = unknown,
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = ChipsBaseProps<Value, Variant, Theme> & ChipsSelectionProps<Value, Variant>;
