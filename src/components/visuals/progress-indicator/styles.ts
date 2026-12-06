import {
    colors,
    durations,
    radii,
    spacings,
} from '../../../pre-cooked/amitges/style-consts';
import { defineProgressIndicatorStyles } from './define-styles';

const themeColors = {
    light: {
        dotColor: colors.gray_800,
        activeDotColor: colors.gray_000,
    },
    dark: {
        dotColor: colors.gray_300,
        activeDotColor: colors.gray_1000,
    },
} as const;

/**
 * Default preset: a row of small muted dots; the current step's dot
 * stretches into a pill in the strong color. The transition animates the
 * pill's width and color as the step changes.
 */
export const progressIndicatorStyleDefinition = defineProgressIndicatorStyles({
    defaultTokens: {
        dotSize: spacings.s8,
        activeDotWidth: spacings.s24,
        gap: spacings.s8,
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
            borderRadius: radii.round,
            backgroundColor: tokens.dotColor,
        }),
        activeDot: (tokens) => ({
            width: tokens.activeDotWidth,
            backgroundColor: tokens.activeDotColor,
        }),
    },
    transition: {
        transitionProperty: 'all',
        transitionDuration: durations.medium,
    },
});
