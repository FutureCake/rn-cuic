import {
    colors,
    durations,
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
        textColor: colors.text.primary.light,
        placeholderColor: colors.text.placeholder.light,
        bgColor: 'transparent',
        borderColor: colors.border.strong.light,
        activeBorderColor: colors.border.strong.light,
        separatorColor: colors.border.strong.light,
        feedbackColor: colors.text.secondary.light,
    },
    influenceResolvers: {
        theme: {
            light: {},
            dark: {
                textColor: colors.text.primary.dark,
                placeholderColor: colors.text.placeholder.dark,
                borderColor: colors.border.strong.dark,
                activeBorderColor: colors.border.strong.dark,
                separatorColor: colors.border.strong.dark,
                feedbackColor: colors.text.secondary.dark,
            },
        },
        // Declared last: feedback has top priority and overrides every other influence.
        feedbackVariant: {
            info: {},
            warning: ({ theme }) => ({
                borderColor: colors.semantic.warning[theme].accent,
                activeBorderColor: colors.semantic.warning[theme].accent,
                feedbackColor: colors.semantic.warning[theme].accent,
            }),
            error: ({ theme }) => ({
                borderColor: colors.semantic.error[theme].accent,
                activeBorderColor: colors.semantic.error[theme].accent,
                feedbackColor: colors.semantic.error[theme].accent,
            }),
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
            gap: tokens.gap,
        }),
        header: (tokens, { font }) => ({
            ...font(tokens.font, tokens.headerFontWeight),
            fontSize: tokens.headerFontSize,
            color: tokens.textColor,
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
        }),
    },
    transition: {
        transitionProperty: 'all',
        transitionDuration: durations.fast,
    },
});
