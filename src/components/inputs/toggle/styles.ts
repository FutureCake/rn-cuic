import { colors, durations } from '../../../pre-cooked/amitges/style-consts';
import { defineToggleStyles } from './define-styles';

/**
 * Default preset: a complete, usable switch out of the box.
 * The active state slides the indicator across the track's free space;
 * the transition animates both the travel and the color changes.
 */
export const toggleStyleDefinition = defineToggleStyles({
    defaultTokens: {
        width: 56,
        height: 32,
        padding: 3,
        borderWidth: 2,
        radius: 18,
        indicatorSize: 22,
        indicatorOffset: 0,
        bgColor: colors.gray_1000,
        borderColor: colors.border.strong.light,
        indicatorColor: colors.gray_000,
        opacity: 1,
    },
    influenceResolvers: {
        theme: {
            light: {},
            dark: {
                bgColor: colors.gray_000,
                borderColor: colors.border.strong.dark,
                indicatorColor: colors.gray_1000,
            },
        },
    },
    stateResolvers: {
        // Travel = width - indicatorSize - 2 * (borderWidth + padding).
        active: ({ theme }) => ({
            bgColor: theme === 'dark' ? colors.gray_1000 : colors.gray_000,
            indicatorColor:
                theme === 'dark' ? colors.gray_000 : colors.gray_1000,
            indicatorOffset: theme === 'dark' ? 21 : 22,
            indicatorSize: theme === 'dark' ? 27 : 25,
        }),
        disabled: {
            opacity: 0.2,
        },
    },
    slotStyles: {
        container: (tokens) => ({
            width: tokens.width,
            height: tokens.height,
            padding: tokens.padding,
            borderRadius: tokens.radius,
            borderWidth: tokens.borderWidth,
            borderColor: tokens.borderColor,
            backgroundColor: tokens.bgColor,
            justifyContent: 'center',
            overflow: 'hidden',
            opacity: tokens.opacity,
        }),
        indicator: (tokens) => ({
            width: tokens.indicatorSize,
            height: tokens.indicatorSize,
            borderRadius: tokens.indicatorSize / 2,
            backgroundColor: tokens.indicatorColor,
            transform: [{ translateX: tokens.indicatorOffset }],
        }),
    },
    transition: {
        transitionProperty: 'all',
        transitionDuration: durations.slow,
    },
});
