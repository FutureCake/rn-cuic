import {
    colors,
    durations,
    fontSizes,
} from '../../../pre-cooked/amitges/style-consts';
import { defineTextStyles } from './define-styles';

/**
 * Default preset: a seven-step type scale on the `default` font role. Color
 * and size changes animate, so theme switches fade instead of snapping.
 */
export const textStyleDefinition = defineTextStyles({
    defaultTokens: {
        font: 'default',
        fontWeight: 400,
        fontSize: 16,
        letterSpacing: 0,
        color: colors.text.primary.light,
    },
    influenceResolvers: {
        theme: {
            light: { color: colors.text.primary.light },
            dark: { color: colors.text.primary.dark },
        },
        variant: {
            title: {
                fontWeight: 700,
                fontSize: fontSizes.primary,
            },
            statement: {
                fontWeight: 500,
                fontSize: fontSizes.primary,
            },
            headers: {
                fontWeight: 500,
                fontSize: fontSizes.descriptorL,
            },
            content: {
                fontSize: fontSizes.descriptorM,
            },
            subContent: {
                fontSize: fontSizes.descriptorS,
            },
            detail: {
                fontSize: fontSizes.detailL,
            },
            caption: {
                fontSize: fontSizes.detailS,
            },
        },
        weight: {
            regular: { fontWeight: 400 },
            medium: { fontWeight: 500 },
            semibold: { fontWeight: 600 },
            bold: { fontWeight: 700 },
        },
    },
    stateResolvers: {},
    slotStyles: {
        text: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.fontSize,
            letterSpacing: tokens.letterSpacing,
            color: tokens.color,
        }),
    },
    transition: {
        transitionProperty: ['color', 'fontSize'],
        transitionDuration: durations.slow,
    },
});
