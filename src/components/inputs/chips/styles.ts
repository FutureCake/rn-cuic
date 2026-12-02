import {
    colors,
    fontSizes,
    spacings,
} from '../../../pre-cooked/amitges/style-consts';
import { defineChipsStyles } from './define-styles';

/** Default preset: plain group with optional header and feedback text. */
export const chipsStyleDefinition = defineChipsStyles({
    defaultTokens: {
        headerFontSize: fontSizes.descriptorL,
        feedbackFontSize: fontSizes.detailL,
        font: 'default',
        headerFontWeight: 400,
        feedbackFontWeight: 400,
        contentGap: spacings.s8,
        sectionGap: spacings.s12,
        opacity: 1,
        headerColor: colors.gray_200,
        feedbackColor: colors.gray_500,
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
                headerColor: colors.gray_1000,
                feedbackColor: colors.gray_700,
            },
        },
        feedbackVariant: {
            info: {},
            warning: { feedbackColor: '#ff0' },
            error: { feedbackColor: '#f00' },
        },
    },
    stateResolvers: {
        disabled: {
            opacity: 0.2,
        },
    },
    slotStyles: {
        container: () => ({}),
        content: (tokens) => ({
            gap: tokens.contentGap,
        }),
        header: (tokens, { font }) => ({
            ...font(tokens.font, tokens.headerFontWeight),
            fontSize: tokens.headerFontSize,
            color: tokens.headerColor,
            opacity: tokens.opacity,
            marginBottom: tokens.sectionGap,
        }),
        feedback: (tokens, { font }) => ({
            ...font(tokens.font, tokens.feedbackFontWeight),
            fontSize: tokens.feedbackFontSize,
            color: tokens.feedbackColor,
            opacity: tokens.opacity,
            marginTop: tokens.sectionGap,
        }),
    },
    transition: { transitionProperty: 'all', transitionDuration: 499 },
});
