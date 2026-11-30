import { defineProgressIndicatorStyles } from './define-styles';

const themeColors = {
    light: {
        dotColor: '#DDDDDD',
        activeDotColor: '#000000',
    },
    dark: {
        dotColor: '#4D4D4D',
        activeDotColor: '#FFFFFF',
    },
} as const;

/**
 * Default preset: a row of small muted dots; the current step's dot
 * stretches into a pill in the strong color. The transition animates the
 * pill's width and color as the step changes.
 */
export const progressIndicatorStyleDefinition = defineProgressIndicatorStyles({
    defaultTokens: {
        dotSize: 8,
        activeDotWidth: 24,
        gap: 8,
        ...themeColors.light,
    },
    influenceResolvers: {
        theme: {
            light: themeColors.light,
            dark: themeColors.dark,
        },
    },
    stateResolvers: {},
    slotStyles: {
        container: (tokens) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: tokens.gap,
        }),
        dot: (tokens) => ({
            width: tokens.dotSize,
            height: tokens.dotSize,
            borderRadius: 9999,
            backgroundColor: tokens.dotColor,
        }),
        activeDot: (tokens) => ({
            width: tokens.activeDotWidth,
            backgroundColor: tokens.activeDotColor,
        }),
    },
    transition: { transitionProperty: 'all', transitionDuration: 300 },
});
