import type { ColorValue, TextStyle, ViewStyle } from 'react-native';
import type { StyleDefinition } from '../../../../providers-and-hooks';
import type { FontRole, FontWeight, ThemeMode } from '../../../../shared/types';
import type {
    FeedbackVariant,
    FieldBaseProps,
    FieldBuilderOptions,
    FieldInfluences,
    FieldStates,
} from '../shared/types';

/** Shared field contract, re-exported for the otp entry point. */
export type {
    Feedback,
    FeedbackVariant,
    Validation,
    ValidationResult,
} from '../shared/types';

/** Declaration order matters: disabled is declared last so it wins. */
export type OTPFieldStates = FieldStates;

export type OTPFieldSlotStyles = {
    container: ViewStyle;
    header: TextStyle;
    /** The row holding every cell and group separator. */
    cells: ViewStyle;
    /** Every cell, the active one included. */
    cell: ViewStyle;
    /** Layered over `cell` on the cursor's cell, while focused. */
    activeCell: ViewStyle;
    /**
     * Blinking bar in the active cell, after its character if filled;
     * stretches to the text line's height.
     */
    caret: ViewStyle;
    /** A typed character (or the secure dot). */
    cellText: TextStyle;
    /** Layered over `cellText` for the placeholder character. */
    placeholder: TextStyle;
    /** The line between groups. */
    separator: ViewStyle;
    feedback: TextStyle;
};

export type OTPFieldTokens = {
    /** Cell character size. */
    fontSize: number;
    headerFontSize: number;
    feedbackFontSize: number;
    /** Role from createUI fonts; falls back to body, then the system font. */
    font: FontRole;
    /** Cell character weight. */
    fontWeight: FontWeight;
    headerFontWeight: FontWeight;
    feedbackFontWeight: FontWeight;
    /** Cell size is one character (line height) plus this padding. */
    cellPaddingX: number;
    cellPaddingY: number;
    /** Space between cells and separators. */
    cellGap: number;
    radius: ViewStyle['borderRadius'];
    borderWidth: number;
    activeBorderWidth: number;
    /** The caret is as tall as the cell's text line. */
    caretWidth: number;
    separatorWidth: number;
    separatorThickness: number;
    /** Space between the header, cells and feedback. */
    gap: number;
    textColor: ColorValue;
    placeholderColor: ColorValue;
    bgColor: ColorValue;
    borderColor: ColorValue;
    activeBorderColor: ColorValue;
    separatorColor: ColorValue;
    feedbackColor: ColorValue;
    /** Container opacity; used for disabled feedback. */
    opacity: number;
};

export type OTPFieldInfluences<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = FieldInfluences<Variant, Theme>;

export type OTPFieldStyleDefinition<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = StyleDefinition<
    OTPFieldInfluences<Variant, Theme>,
    OTPFieldTokens,
    OTPFieldStates,
    OTPFieldSlotStyles
>;

/** Supplied by createUI: configured defaults plus instance-bound hooks. */
export type OTPFieldBuilderOptions<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = FieldBuilderOptions<
    OTPFieldStyleDefinition<Variant, Theme>,
    Variant,
    Theme
>;

/** Which characters are accepted; everything else is dropped on input/paste. */
export type OTPFieldCharacters = 'numeric' | 'alphanumeric';

/** Owned by the root: they drive the hidden input's OTP behavior. */
type OTPFieldOwnedInputProps =
    | 'placeholder'
    | 'maxLength'
    | 'keyboardType'
    | 'inputMode'
    | 'autoComplete'
    | 'textContentType'
    | 'secureTextEntry'
    | 'autoCapitalize'
    | 'autoCorrect'
    | 'multiline'
    | 'caretHidden';

/**
 * Compose OTPField.Header, OTPField.Cells and OTPField.Feedback via children; they
 * always render header → cells → feedback, whatever their order. Parts that
 * are omitted fall back to their defaults; any other child throws.
 * `value`/`onChangeText` are optional: without `value` the code is kept
 * internally (seeded by `defaultValue`).
 */
export type OTPFieldProps<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = Omit<
    FieldBaseProps<Variant, Theme, OTPFieldSlotStyles>,
    OTPFieldOwnedInputProps
> & {
    /** Number of single-character cells. */
    length: number;
    /**
     * Visual grouping with a separator between groups, e.g. `[3, 3]`. Must
     * sum to `length`; otherwise it is ignored (with a dev warning).
     */
    groups?: number[];
    /** Default `numeric`; `alphanumeric` uppercases letters. */
    characters?: OTPFieldCharacters;
    /** Render filled cells as a dot. */
    secure?: boolean;
    /** A single character shown in empty cells. */
    placeholder?: string;
    /** Fires whenever an edit leaves every cell filled. */
    onComplete?: (code: string) => void;
};
