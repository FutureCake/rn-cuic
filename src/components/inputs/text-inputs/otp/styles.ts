import {
    colors,
    fontSizes,
    radii,
    spacings,
} from '../../../../pre-cooked/amitges/style-consts';
import { defineOTPFieldStyles } from './define-styles';

/**
 * Default preset: bordered single-character cells; while focused, the
 * cursor's cell gets a thicker border and a blinking caret in the text color.
 */
export const otpFieldStyleDefinition = defineOTPFieldStyles({
    defaultTokens: {
        fontSize: fontSizes.descriptorL,
        headerFontSize: fontSizes.descriptorM,
        feedbackFontSize: fontSizes.detailL,
        font: 'default',
        fontWeight: 400,
        headerFontWeight: 400,
        feedbackFontWeight: 400,
        cellPaddingX: spacings.s16,
        cellPaddingY: spacings.s16,
        cellGap: spacings.s8,
        radius: radii.m,
        borderWidth: 1,
        activeBorderWidth: 2,
        caretWidth: spacings.s2,
        separatorWidth: spacings.s12,
        separatorThickness: spacings.s2,
        gap: spacings.s12,
        opacity: 1,
        textColor: colors.gray_000,
        placeholderColor: colors.gray_500,
        bgColor: 'transparent',
        borderColor: colors.gray_000,
        activeBorderColor: colors.gray_000,
        separatorColor: colors.gray_000,
        feedbackColor: colors.gray_200,
    },
    influenceResolvers: {
        theme: {
            light: {},
            dark: {
                textColor: colors.gray_1000,
                placeholderColor: colors.gray_500,
                borderColor: colors.gray_1000,
                activeBorderColor: colors.gray_1000,
                separatorColor: colors.gray_1000,
                feedbackColor: colors.gray_800,
            },
        },
        // Declared last: feedback has top priority and overrides every other influence.
        feedbackVariant: {
            info: {},
            warning: {
                borderColor: colors.yellow_200,
                activeBorderColor: colors.yellow_200,
                feedbackColor: colors.yellow_1000,
            },
            error: {
                borderColor: colors.red_1000,
                activeBorderColor: colors.red_1000,
                feedbackColor: colors.red_900,
            },
        },
    },
    stateResolvers: {
        // The active cell is only layered on while focused; no token changes.
        focused: {},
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
        cells: (tokens) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: tokens.cellGap,
        }),
        cell: (tokens) => ({
            paddingHorizontal: tokens.cellPaddingX,
            paddingVertical: tokens.cellPaddingY,
            backgroundColor: tokens.bgColor,
            borderColor: tokens.borderColor,
            borderWidth: tokens.borderWidth,
            borderRadius: tokens.radius,
        }),
        activeCell: (tokens) => {
            // Trade padding for the thicker border so the cell keeps its size.
            const extraBorder = tokens.activeBorderWidth - tokens.borderWidth;
            return {
                borderColor: tokens.activeBorderColor,
                borderWidth: tokens.activeBorderWidth,
                paddingHorizontal: Math.max(
                    0,
                    tokens.cellPaddingX - extraBorder
                ),
                paddingVertical: Math.max(0, tokens.cellPaddingY - extraBorder),
            };
        },
        caret: (tokens) => ({
            width: tokens.caretWidth,
            alignSelf: 'stretch',
            borderRadius: radii.round,
            backgroundColor: tokens.textColor,
        }),
        cellText: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.fontSize,
            textAlign: 'center',
            includeFontPadding: false,
            color: tokens.textColor,
        }),
        placeholder: (tokens) => ({
            color: tokens.placeholderColor,
        }),
        separator: (tokens) => ({
            width: tokens.separatorWidth,
            height: tokens.separatorThickness,
            borderRadius: radii.round,
            backgroundColor: tokens.separatorColor,
        }),
        feedback: (tokens, { font }) => ({
            ...font(tokens.font, tokens.feedbackFontWeight),
            fontSize: tokens.feedbackFontSize,
            color: tokens.feedbackColor,
            marginTop: tokens.gap,
        }),
    },
    transition: { transitionProperty: 'all', transitionDuration: 150 },
});
