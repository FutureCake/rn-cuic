import {
    colors,
    fontSizes,
    radii,
    spacings,
} from '../../../pre-cooked/amitges/style-consts';
import { defineNotificationsStyles } from './define-styles';

/** Soft tint backgrounds with a full-color border, per theme and variant. */
const variantColors = {
    light: {
        info: { bgColor: colors.blue_900, borderColor: colors.blue_1000 },
        success: { bgColor: colors.green_900, borderColor: colors.green_1000 },
        // The bright yellow disappears against a pale tint; the darker
        // shade keeps the border visible.
        warning: { bgColor: colors.yellow_900, borderColor: colors.yellow_200 },
        error: { bgColor: colors.red_900, borderColor: colors.red_1000 },
    },
    dark: {
        info: { bgColor: colors.blue_100, borderColor: colors.blue_1000 },
        success: { bgColor: colors.green_100, borderColor: colors.green_1000 },
        warning: {
            bgColor: colors.yellow_100,
            borderColor: colors.yellow_1000,
        },
        error: { bgColor: colors.red_100, borderColor: colors.red_1000 },
    },
} as const;

/**
 * Default preset: bars tinted with the variant color and bordered in its
 * full shade, deep tints with light text in the dark theme. Bars span the
 * host width (inset by `marginX`, capped by `maxWidth`). Entrance, exit and
 * swipe motion is behavior, not styling — it lives in the component.
 */
export const notificationsStyleDefinition = defineNotificationsStyles({
    defaultTokens: {
        ...variantColors.light.info,
        borderWidth: 1,
        radius: radii.m,
        paddingX: spacings.s16,
        paddingY: spacings.s12,
        gap: spacings.s12,
        textColor: colors.gray_100,
        font: 'default',
        fontWeight: 400,
        fontSize: fontSizes.detailM,
        closeColor: colors.gray_100,
        closeSize: fontSizes.detailL,
        maxWidth: 560,
        marginX: spacings.s16,
        edgeSpacing: spacings.s8,
        stackGap: spacings.s8,
        scale: 1,
    },
    influenceResolvers: {
        theme: {
            light: { textColor: colors.gray_100, closeColor: colors.gray_100 },
            dark: {
                textColor: colors.gray_1000,
                closeColor: colors.gray_1000,
            },
        },
        variant: {
            info: ({ theme }) => variantColors[theme].info,
            success: ({ theme }) => variantColors[theme].success,
            warning: ({ theme }) => variantColors[theme].warning,
            error: ({ theme }) => variantColors[theme].error,
        },
    },
    stateResolvers: {
        pressed: { scale: 0.98 },
    },
    slotStyles: {
        viewport: (tokens) => ({
            paddingHorizontal: tokens.marginX,
            paddingVertical: tokens.edgeSpacing,
            gap: tokens.stackGap,
        }),
        bar: (tokens) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: tokens.gap,
            maxWidth: tokens.maxWidth,
            paddingHorizontal: tokens.paddingX,
            paddingVertical: tokens.paddingY,
            borderRadius: tokens.radius,
            borderWidth: tokens.borderWidth,
            borderColor: tokens.borderColor,
            backgroundColor: tokens.bgColor,
            transform: [{ scale: tokens.scale }],
        }),
        message: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.fontSize,
            color: tokens.textColor,
        }),
        close: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.closeSize,
            color: tokens.closeColor,
        }),
    },
    // Each slot sits on its own view: the entrance/exit and swipe motion run
    // on wrapper views, so the bar's own transform (pressed scale) and colors
    // can transition freely.
    transition: {
        transitionProperty: [
            'backgroundColor',
            'borderColor',
            'color',
            'transform',
        ],
        transitionDuration: 300,
    },
});
