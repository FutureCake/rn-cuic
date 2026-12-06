import {
    colors,
    durations,
    fontSizes,
    radii,
    spacings,
} from '../../../pre-cooked/amitges/style-consts';
import { defineNotificationsStyles } from './define-styles';

/** Soft tint backgrounds with a full-color border, per theme and variant. */
const variantColors = (
    variant: keyof typeof colors.semantic,
    theme: 'light' | 'dark'
) => {
    const { tint, accent } = colors.semantic[variant][theme];
    return { bgColor: tint, borderColor: accent };
};

/**
 * Default preset: bars tinted with the variant color and bordered in its
 * full shade, deep tints with light text in the dark theme, lifted off the
 * content behind by a small drop shadow. Bars span the
 * host width (inset by `marginX`, capped by `maxWidth`). Entrance, exit and
 * swipe motion is behavior, not styling — it lives in the component.
 */
export const notificationsStyleDefinition = defineNotificationsStyles({
    defaultTokens: {
        ...variantColors('info', 'light'),
        borderWidth: 1,
        radius: radii.m,
        shadowColor: colors.shadow.light,
        shadowOffsetY: 2,
        shadowBlur: 8,
        paddingX: spacings.s16,
        paddingY: spacings.s12,
        gap: spacings.s12,
        textColor: colors.text.primary.light,
        font: 'default',
        fontWeight: 400,
        fontSize: fontSizes.detailM,
        closeColor: colors.text.primary.light,
        closeSize: fontSizes.detailL,
        maxWidth: 560,
        marginX: spacings.s16,
        edgeSpacing: spacings.s8,
        stackGap: spacings.s8,
        scale: 1,
    },
    influenceResolvers: {
        theme: {
            light: {
                textColor: colors.text.primary.light,
                closeColor: colors.text.primary.light,
                shadowColor: colors.shadow.light,
            },
            dark: {
                textColor: colors.text.primary.dark,
                closeColor: colors.text.primary.dark,
                shadowColor: colors.shadow.dark,
            },
        },
        variant: {
            info: ({ theme }) => variantColors('info', theme),
            success: ({ theme }) => variantColors('success', theme),
            warning: ({ theme }) => variantColors('warning', theme),
            error: ({ theme }) => variantColors('error', theme),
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
            boxShadow: [
                {
                    offsetX: 0,
                    offsetY: tokens.shadowOffsetY,
                    blurRadius: tokens.shadowBlur,
                    color: tokens.shadowColor,
                },
            ],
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
        transitionDuration: durations.medium,
    },
});
