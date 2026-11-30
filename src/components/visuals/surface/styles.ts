import { colors, radii } from '../../../pre-cooked/amitges/style-consts';
import { defineSurfaceStyles } from './define-styles';

/**
 * Default preset. Variant picks fill and border per theme; elevation layers a
 * progressively deeper shadow. The transition animates theme/variant switches.
 */
export const surfaceStyleDefinition = defineSurfaceStyles({
    defaultTokens: {
        surfaceColor: colors.gray_900,
        borderColor: 'transparent',
        borderWidth: 0,
        borderRadius: 0,
        shadow: 'none',
    },
    influenceResolvers: {
        theme: {
            light: {
                surfaceColor: colors.gray_900,
            },
            dark: {
                surfaceColor: colors.gray_100,
            },
        },
        variant: {
            framed: ({ theme }) => ({
                borderColor:
                    theme === 'light' ? colors.gray_000 : colors.gray_1000,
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
                surfaceColor:
                    theme === 'light' ? colors.gray_1000 : colors.gray_000,
            }),
            first: ({ theme }) => ({
                surfaceColor:
                    theme === 'light' ? colors.gray_900 : colors.gray_100,
            }),
            second: ({ theme }) => ({
                surfaceColor:
                    theme === 'light' ? colors.gray_800 : colors.gray_200,
            }),
            third: ({ theme }) => ({
                surfaceColor:
                    theme === 'light' ? colors.gray_700 : colors.gray_300,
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
    transition: { transitionProperty: 'all', transitionDuration: 499 },
});
