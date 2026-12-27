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

/** Shared field contract, re-exported for the text-field entry point. */
export type {
    Feedback,
    FeedbackVariant,
    Validation,
    ValidationResult,
} from '../shared/types';

/** Declaration order matters: disabled is declared last so it wins. */
export type TextFieldStates = FieldStates;

export type TextFieldSlotStyles = {
    container: ViewStyle;
    header: TextStyle;
    /** Bordered row holding the input and its actions. */
    inputContainer: ViewStyle;
    input: TextStyle;
    /** Styles plain text actions; custom action content reads tokens. */
    action: TextStyle;
    feedback: TextStyle;
};

export type TextFieldTokens = {
    fontSize: number;
    headerFontSize: number;
    feedbackFontSize: number;
    /** Role from createUI fonts; falls back to body, then the system font. */
    font: FontRole;
    /** Input text weight. */
    fontWeight: FontWeight;
    headerFontWeight: FontWeight;
    feedbackFontWeight: FontWeight;
    borderWidth: number;
    radius: ViewStyle['borderRadius'];
    paddingX: ViewStyle['padding'];
    paddingY: ViewStyle['padding'];
    /** Space between the header, input and feedback. */
    gap: number;
    /** Space between the input and its actions. */
    actionGap: number;
    textColor: ColorValue;
    placeholderColor: ColorValue;
    bgColor: ColorValue;
    borderColor: ColorValue;
    feedbackColor: ColorValue;
    /** Container opacity; used for disabled feedback. */
    opacity: number;
};

export type TextFieldInfluences<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = FieldInfluences<Variant, Theme>;

export type TextFieldStyleDefinition<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = StyleDefinition<
    TextFieldInfluences<Variant, Theme>,
    TextFieldTokens,
    TextFieldStates,
    TextFieldSlotStyles
>;

/** Supplied by createUI: configured defaults plus instance-bound hooks. */
export type TextFieldBuilderOptions<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = FieldBuilderOptions<
    TextFieldStyleDefinition<Variant, Theme>,
    Variant,
    Theme
>;

/**
 * Compose TextField.Header, TextField.Input, TextField.Action and
 * TextField.Feedback via children; they always render header → input →
 * feedback, whatever their order. Parts that are omitted fall back to their
 * defaults; any other child throws.
 *
 * Actions placed before TextField.Input render on its left, those after it on
 * its right. Without a TextField.Input, the first action goes left and the
 * next one right.
 */
export type TextFieldProps<
    Variant extends string = FeedbackVariant,
    Theme extends string = ThemeMode,
> = FieldBaseProps<Variant, Theme, TextFieldSlotStyles>;
