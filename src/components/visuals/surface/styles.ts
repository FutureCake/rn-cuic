import {
    colors,
    durations,
    radii,
} from '../../../pre-cooked/amitges/style-consts';
import { defineSurfaceStyles } from './define-styles';

/**
 * Default preset. Variant picks fill and border per theme; elevation layers a
 * progressively deeper shadow. The transition animates theme/variant switches.
 */
export const surfaceStyleDefinition = defineSurfaceStyles({
    defaultTokens: {
        surfaceColor: colors.surfaces.first.light,
        borderColor: 'transparent',
        borderWidth: 0,
        borderRadius: 0,
        shadow: 'none',
    },
    influenceResolvers: {
        theme: {
            light: {
                surfaceColor: colors.surfaces.first.light,
            },
            dark: {
                surfaceColor: colors.surfaces.first.dark,
            },
        },
        variant: {
            framed: ({ theme }) => ({
                borderColor: colors.border.strong[theme],
                borderWidth: 2,
                borderRadius: radii.l,
            }),
            contained: {
                borderRadius: radii.l,
            },
            neutral: {},
        },
        elevation: {
            ground: ({ theme }) => ({
                surfaceColor: colors.surfaces.ground[theme],
            }),
            first: ({ theme }) => ({
                surfaceColor: colors.surfaces.first[theme],
            }),
            second: ({ theme }) => ({
                surfaceColor: colors.surfaces.second[theme],
            }),
            third: ({ theme }) => ({
                surfaceColor: colors.surfaces.third[theme],
            }),
        },
    },
    stateResolvers: {},
    slotStyles: {
        surface: (tokens) => ({
            backgroundColor: tokens.surfaceColor,
            borderColor: tokens.borderColor,
            borderWidth: tokens.borderWidth,
            borderRadius: tokens.borderRadius,
            boxShadow: tokens.shadow,
        }),
    },
    transition: {
        transitionProperty: 'all',
        transitionDuration: durations.slow,
    },
});
