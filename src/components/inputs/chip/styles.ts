import {
    colors,
    fontSizes,
    radii,
    spacings,
} from '../../../pre-cooked/amitges/style-consts';
import { defineChipStyles } from './define-styles';

/**
 * Default preset: an outlined chip that fills when selected; `pill` is fully
 * rounded, `square` keeps a modest radius, `text` is bare text that
 * underlines when selected. Icon-only chips get equal padding
 * on every side so they render as a circle (pill) or square.
 * Every size supplies its full scale; fonts default to the platform system font.
 */
export const chipStyleDefinition = defineChipStyles({
    defaultTokens: {
        fontSize: 15,
        font: 'default',
        fontWeight: 400,
        paddingX: 12,
        paddingY: 6,
        gap: 6,
        iconSize: 16,
        closeSize: 16,
        radius: 999,
        borderWidth: 1,
        bgColor: 'transparent',
        textColor: colors.gray_000,
        borderColor: colors.gray_000,
        iconColor: colors.gray_000,
        closeColor: colors.gray_000,
        scale: 1,
        opacity: 1,
        textDecoration: 'none',
        textDecorationColor: colors.gray_000,
    },
    influenceResolvers: {
        theme: {
            light: {
                borderColor: colors.gray_000,
                textColor: colors.gray_000,
                iconColor: colors.gray_000,
                closeColor: colors.gray_000,
                textDecorationColor: colors.gray_000,
            },
            dark: {
                borderColor: colors.gray_1000,
                textColor: colors.gray_1000,
                iconColor: colors.gray_1000,
                closeColor: colors.gray_1000,
                textDecorationColor: colors.gray_1000,
            },
        },
        size: {
            s: {
                paddingX: spacings.s12,
                paddingY: spacings.s4,
                fontSize: fontSizes.descriptorS,
                gap: spacings.s4,
                iconSize: fontSizes.descriptorS,
                closeSize: fontSizes.detailL,
            },
            m: {
                paddingX: spacings.s16,
                paddingY: spacings.s6,
                fontSize: fontSizes.descriptorL,
                gap: spacings.s6,
                iconSize: fontSizes.descriptorL,
                closeSize: fontSizes.descriptorM,
            },
            l: {
                paddingX: spacings.s20,
                paddingY: spacings.s8,
                fontSize: fontSizes.primary,
                gap: spacings.s8,
                iconSize: fontSizes.primary,
                closeSize: fontSizes.descriptorL,
            },
            xl: {
                paddingX: spacings.s20,
                paddingY: spacings.s8,
                fontSize: fontSizes.standaloneM,
                gap: spacings.s8,
                iconSize: fontSizes.standaloneM,
                closeSize: fontSizes.primary,
            },
        },
        variant: {
            square: { radius: radii.m },
            pill: { radius: radii.round },
            text: {
                paddingX: 0,
                paddingY: 0,
                borderWidth: 0,
                bgColor: 'transparent',
            },
        },
    },
    structureResolvers: {
        hasIcon: ({ size, variant }, { hasText, hasClose }) => {
            if (hasText || hasClose) return {};

            if (variant === 'text') return {};

            switch (size) {
                case 'xl':
                    return { paddingX: spacings.s12, paddingY: spacings.s12 };
                case 'l':
                    return { paddingX: spacings.s8, paddingY: spacings.s8 };
                case 'm':
                    return { paddingX: spacings.s6, paddingY: spacings.s6 };
                case 's':
                default:
                    return { paddingX: spacings.s4, paddingY: spacings.s4 };
            }
        },
    },
    stateResolvers: {
        selected: ({ theme, variant }) =>
            variant === 'text'
                ? { textDecoration: 'underline' }
                : {
                      textColor:
                          theme === 'light'
                              ? colors.gray_1000
                              : colors.gray_000,
                      iconColor:
                          theme === 'light'
                              ? colors.gray_1000
                              : colors.gray_1000,
                      closeColor:
                          theme === 'light'
                              ? colors.gray_1000
                              : colors.gray_1000,
                      bgColor:
                          theme === 'light'
                              ? colors.gray_000
                              : colors.gray_1000,
                  },
        pressed: {
            scale: 1.02,
        },
        disabled: {
            opacity: 0.2,
        },
    },
    slotStyles: {
        container: (tokens) => ({
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            alignSelf: 'flex-start',
            gap: tokens.gap,
            paddingHorizontal: tokens.paddingX,
            paddingVertical: tokens.paddingY,
            borderRadius: tokens.radius,
            borderWidth: tokens.borderWidth,
            borderColor: tokens.borderColor,
            backgroundColor: tokens.bgColor,
            transform: [{ scale: tokens.scale }],
            opacity: tokens.opacity,
        }),
        text: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.fontSize,
            color: tokens.textColor,
            textDecorationLine: tokens.textDecoration,
            textDecorationColor: tokens.textDecorationColor,
        }),
        icon: (tokens) => ({
            tintColor: tokens.iconColor,
            width: tokens.iconSize,
            height: tokens.iconSize,
            resizeMode: 'contain',
        }),
        close: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.closeSize,
            color: tokens.closeColor,
        }),
    },
    transition: { transitionProperty: 'all', transitionDuration: 499 },
});
