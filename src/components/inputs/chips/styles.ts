import {
    colors,
    durations,
    fontSizes,
    spacings,
} from '../../../pre-cooked/amitges/style-consts';
import { defineChipsStyles } from './define-styles';

/** Default preset: plain group with optional header and feedback text. */
export const chipsStyleDefinition = defineChipsStyles({
    defaultTokens: {
        headerFontSize: fontSizes.descriptorM,
        feedbackFontSize: fontSizes.detailL,
        font: 'default',
        headerFontWeight: 400,
        feedbackFontWeight: 400,
        contentGap: spacings.s8,
        sectionGap: spacings.s12,
        opacity: 1,
        headerColor: colors.text.primary.light,
        feedbackColor: colors.text.secondary.light,
    },
    influenceResolvers: {
        layout: {
            wrap: {},
            horizontal: {},
            vertical: {},
        },
        theme: {
            light: {},
            dark: {
                headerColor: colors.text.primary.dark,
                feedbackColor: colors.text.secondary.dark,
            },
        },
        feedbackVariant: {
            info: {},
            warning: ({ theme }) => ({
                feedbackColor: colors.semantic.warning[theme].accent,
            }),
            error: ({ theme }) => ({
                feedbackColor: colors.semantic.error[theme].accent,
            }),
        },
    },
    stateResolvers: {
        disabled: {
            opacity: 0.2,
        },
    },
    slotStyles: {
        container: (tokens) => ({
            gap: tokens.sectionGap,
        }),
        content: (tokens) => ({
            gap: tokens.contentGap,
        }),
        header: (tokens, { font }) => ({
            ...font(tokens.font, tokens.headerFontWeight),
            fontSize: tokens.headerFontSize,
            color: tokens.headerColor,
            opacity: tokens.opacity,
        }),
        feedback: (tokens, { font }) => ({
            ...font(tokens.font, tokens.feedbackFontWeight),
            fontSize: tokens.feedbackFontSize,
            color: tokens.feedbackColor,
            opacity: tokens.opacity,
        }),
    },
    transition: {
        transitionProperty: 'all',
        transitionDuration: durations.slow,
    },
});
