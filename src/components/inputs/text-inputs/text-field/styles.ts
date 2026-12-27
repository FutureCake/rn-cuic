import {
    colors,
    durations,
    fontSizes,
    radii,
    spacings,
} from '../../../../pre-cooked/amitges/style-consts';
import { defineTextFieldStyles } from './define-styles';

/** Default preset: a bordered input with header and feedback text. */
export const textFieldStyleDefinition = defineTextFieldStyles({
    defaultTokens: {
        fontSize: fontSizes.descriptorL,
        headerFontSize: fontSizes.descriptorM,
        feedbackFontSize: fontSizes.detailL,
        font: 'default',
        fontWeight: 400,
        headerFontWeight: 400,
        feedbackFontWeight: 400,
        borderWidth: 1,
        radius: radii.m,
        paddingX: spacings.s16,
        paddingY: spacings.s16,
        gap: spacings.s12,
        actionGap: spacings.s8,
        opacity: 1,
        textColor: colors.text.primary.light,
        placeholderColor: colors.text.placeholder.light,
        bgColor: 'transparent',
        borderColor: colors.border.strong.light,
        feedbackColor: colors.text.secondary.light,
    },
    influenceResolvers: {
        theme: {
            light: {},
            dark: {
                textColor: colors.text.primary.dark,
                placeholderColor: colors.text.placeholder.dark,
                borderColor: colors.border.strong.dark,
                feedbackColor: colors.text.secondary.dark,
            },
        },
        // Declared last: feedback has top priority and overrides every other influence.
        feedbackVariant: {
            info: {},
            warning: ({ theme }) => ({
                borderColor: colors.semantic.warning[theme].accent,
                feedbackColor: colors.semantic.warning[theme].accent,
            }),
            error: ({ theme }) => ({
                borderColor: colors.semantic.error[theme].accent,
                feedbackColor: colors.semantic.error[theme].accent,
            }),
        },
    },
    stateResolvers: {
        focused: {
            borderWidth: 2,
            paddingY: spacings.s16 - 1,
            paddingX: spacings.s16 - 1,
        },
        disabled: {
            opacity: 0.2,
        },
    },
    slotStyles: {
        container: (tokens) => ({
            opacity: tokens.opacity,
            gap: tokens.gap,
        }),
        header: (tokens, { font }) => ({
            ...font(tokens.font, tokens.headerFontWeight),
            fontSize: tokens.headerFontSize,
            color: tokens.textColor,
        }),
        inputContainer: (tokens) => ({
            alignItems: 'center',
            gap: tokens.actionGap,
            backgroundColor: tokens.bgColor,
            borderColor: tokens.borderColor,
            borderWidth: tokens.borderWidth,
            borderRadius: tokens.radius,
            paddingHorizontal: tokens.paddingX,
            overflow: 'hidden',
        }),
        input: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.fontSize,
            textAlignVertical: 'center',
            includeFontPadding: false,
            color: tokens.textColor,
            // On the input rather than its container, so the full height of
            // the field stays a native tap target.
            paddingVertical: tokens.paddingY,
            // Android's EditText has default horizontal padding.
            paddingHorizontal: 0,
        }),
        action: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.fontSize,
            color: tokens.textColor,
        }),
        feedback: (tokens, { font }) => ({
            ...font(tokens.font, tokens.feedbackFontWeight),
            fontSize: tokens.feedbackFontSize,
            color: tokens.feedbackColor,
            paddingRight: tokens.paddingX,
        }),
    },
    transition: {
        transitionProperty: 'all',
        transitionDuration: durations.slow,
    },
});
