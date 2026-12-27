import {
    colors,
    durations,
    fontSizes,
    radii,
    spacings,
} from '../../../pre-cooked/amitges/style-consts';
import { defineButtonStyles } from './define-styles';

/**
 * Default preset: a complete, usable button out of the box.
 * Every size supplies its full scale; fonts default to the platform system font.
 */
export const buttonStyleDefinition = defineButtonStyles({
    defaultTokens: {
        alignSelf: 'auto',
        justifyContent: 'center',
        fontSize: 17,
        font: 'default',
        fontWeight: 400,
        paddingX: 16,
        paddingY: 10,
        iconGap: 8,
        iconSize: 20,
        radius: 8,
        textColor: colors.text.inverse.light,
        bgColor: colors.gray_900,
        // Every variant reserves the border so solid, outline and ghost share a footprint.
        borderColor: 'transparent',
        borderWidth: 1,
        scale: 1,
        opacity: 1,
    },
    influenceResolvers: {
        theme: {
            light: {
                bgColor: colors.gray_000,
                textColor: colors.text.inverse.light,
            },
            dark: {
                bgColor: colors.gray_1000,
                textColor: colors.text.inverse.dark,
            },
        },
        size: {
            s: {
                paddingX: spacings.s16,
                paddingY: spacings.s8,
                fontSize: fontSizes.detailL,
                fontWeight: 500,
                iconSize: fontSizes.detailL,
                iconGap: spacings.s4,
                radius: radii.m,
            },
            m: {
                paddingX: spacings.s24,
                paddingY: spacings.s12,
                fontSize: fontSizes.descriptorS,
                fontWeight: 500,
                iconSize: fontSizes.descriptorS,
                iconGap: spacings.s4,
                radius: radii.m,
            },
            l: {
                paddingX: spacings.s28,
                paddingY: spacings.s16,
                fontSize: fontSizes.descriptorL,
                fontWeight: 500,
                iconSize: fontSizes.descriptorL,
                iconGap: spacings.s8,
                radius: radii.m,
            },
            xl: {
                paddingX: spacings.s40,
                paddingY: spacings.s20,
                borderWidth: 2,
                fontSize: fontSizes.standaloneM,
                fontWeight: 600,
                iconSize: fontSizes.standaloneM,
                iconGap: spacings.s12,
                radius: radii.m,
            },
        },
        shape: {
            block: { alignSelf: 'stretch' },
            hug: { alignSelf: 'flex-start' },
            pill: {
                alignSelf: 'flex-start',
                radius: 9999,
            },
        },
        variant: {
            solid: {},
            outline: ({ theme }) => ({
                bgColor: 'transparent',
                borderColor: colors.border.strong[theme],
                textColor: colors.text.primary[theme],
            }),
            ghost: ({ theme }) => ({
                bgColor: 'transparent',
                textColor: colors.text.primary[theme],
            }),
            text: ({ theme }) => ({
                paddingX: 0,
                paddingY: 0,
                radius: 0,
                borderWidth: 0,
                alignSelf: 'flex-start',
                justifyContent: 'flex-start',
                bgColor: 'transparent',
                textColor: colors.text.primary[theme],
            }),
        },
    },
    structureResolvers: {
        hasIcon: ({ size }, { hasText }) => {
            if (hasText) return {};

            switch (size) {
                case 'xl':
                    return { paddingX: spacings.s8, paddingY: spacings.s8 };
                case 'l':
                    return { paddingX: spacings.s4, paddingY: spacings.s4 };
                case 'm':
                    return { paddingX: spacings.s2, paddingY: spacings.s2 };
                case 's':
                default:
                    return { paddingX: 0, paddingY: 0 };
            }
        },
    },
    stateResolvers: {
        pressed: {
            scale: 1.02,
        },
        disabled: {
            opacity: 0.2,
        },
    },
    slotStyles: {
        container: (tokens) => ({
            paddingHorizontal: tokens.paddingX,
            paddingVertical: tokens.paddingY,
            borderRadius: tokens.radius,
            backgroundColor: tokens.bgColor,
            borderColor: tokens.borderColor,
            borderWidth: tokens.borderWidth,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: tokens.justifyContent,
            alignSelf: tokens.alignSelf,
            gap: tokens.iconGap,
            transform: [{ scale: tokens.scale }],
            opacity: tokens.opacity,
        }),
        text: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.fontSize,
            color: tokens.textColor,
            // Wrapped lines follow the container's alignment: centered for
            // filled/bordered variants, start-aligned for the bare text variant.
            textAlign: tokens.justifyContent === 'center' ? 'center' : 'auto',
            // Wrap within the space left beside an icon instead of overflowing.
            flexShrink: 1,
        }),
        icon: (tokens) => ({
            tintColor: tokens.textColor,
            width: tokens.iconSize,
            height: tokens.iconSize,
            resizeMode: 'contain',
        }),
    },
    transition: {
        transitionProperty: 'all',
        transitionDuration: durations.slow,
    },
});
