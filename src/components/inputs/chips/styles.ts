import { defineChipsStyles } from './define-styles';

const themeColors = {
    light: {
        default: { headerColor: '#222', feedbackColor: '#222' },
    },
    dark: {
        default: { headerColor: '#e3e3e3', feedbackColor: '#e3e3e3' },
    },
} as const;

/** Default preset: plain group with optional header and feedback text. */
export const chipsStyleDefinition = defineChipsStyles({
    defaultTokens: {
        headerFontSize: 14,
        feedbackFontSize: 14,
        font: 'body',
        headerFontWeight: 400,
        feedbackFontWeight: 400,
        gap: 8,
        rowGap: 8,
        sectionGap: 6,
        opacity: 1,
        ...themeColors.light.default,
    },
    influenceResolvers: {
        layout: { wrap: {}, scroll: {} },
        theme: {
            light: themeColors.light.default,
            dark: themeColors.dark.default,
        },
        // Declared last: feedback has top priority and overrides every other influence.
        feedbackVariant: {
            info: {},
            warning: { feedbackColor: '#ff0' },
            error: { feedbackColor: '#f00' },
        },
    },
    stateResolvers: {
        // Applied to header and feedback only: the group disables each chip,
        // which fades itself, so fading the container would compound.
        disabled: {
            opacity: 0.2,
        },
    },
    slotStyles: {
        container: () => ({}),
        content: (tokens) => ({
            columnGap: tokens.gap,
            rowGap: tokens.rowGap,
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
