import {
    colors,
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
        opacity: 1,
        textColor: colors.gray_000,
        placeholderColor: colors.gray_500,
        bgColor: 'transparent',
        borderColor: colors.gray_000,
        feedbackColor: colors.gray_200,
    },
    influenceResolvers: {
        theme: {
            light: {},
            dark: {
                textColor: colors.gray_1000,
                placeholderColor: colors.gray_500,
                borderColor: colors.gray_1000,
                feedbackColor: colors.gray_800,
            },
        },
        // Declared last: feedback has top priority and overrides every other influence.
        feedbackVariant: {
            info: {},
            warning: {
                borderColor: colors.yellow_200,
                feedbackColor: colors.yellow_1000,
            },
            error: {
                borderColor: colors.red_1000,
                feedbackColor: colors.red_900,
            },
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
        }),
        header: (tokens, { font }) => ({
            ...font(tokens.font, tokens.headerFontWeight),
            fontSize: tokens.headerFontSize,
            color: tokens.textColor,
            marginBottom: tokens.gap,
        }),
        input: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.fontSize,
            textAlignVertical: 'center',
            includeFontPadding: false,
            color: tokens.textColor,
            backgroundColor: tokens.bgColor,
            borderColor: tokens.borderColor,
            borderWidth: tokens.borderWidth,
            borderRadius: tokens.radius,
            paddingVertical: tokens.paddingY,
            paddingHorizontal: tokens.paddingX,
            overflow: 'hidden',
        }),
        feedback: (tokens, { font }) => ({
            ...font(tokens.font, tokens.feedbackFontWeight),
            fontSize: tokens.feedbackFontSize,
            color: tokens.feedbackColor,
            marginTop: tokens.gap,
            paddingRight: tokens.paddingX,
        }),
    },
    transition: { transitionProperty: 'all', transitionDuration: 499 },
});
