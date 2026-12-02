import {
    colors,
    radii,
    spacings,
} from '../../../pre-cooked/amitges/style-consts';
import { defineBottomSheetStyles } from './define-styles';

export const bottomSheetStyleDefinition = defineBottomSheetStyles({
    defaultTokens: {
        topRadius: 0,
        bottomRadius: 0,
        handleWidth: 42,
        handleHeight: 5,
        backdropColor: colors.gray_000,
        backdropOpacity: 0.45,
        contentPaddingX: spacings.s16,
        contentPaddingBottom: spacings.s16,
        marginX: 0,
        marginY: 0,
        topSafeArea: spacings.s40,
        bottomSafeArea: spacings.s40,
        backgroundColor: colors.gray_900,
        handleColor: colors.gray_500,
        shadowColor: 'rgba(0, 0, 0, 0.3)',
        shadowOffsetY: 0,
        shadowBlur: 16,
    },
    influenceResolvers: {
        variant: {
            floating: {
                marginX: spacings.s16,
                marginY: spacings.s16,
                topRadius: radii.l,
                bottomRadius: radii.l,
            },
            grounded: {
                topRadius: radii.l,
            },
        },
        theme: {
            light: {},
            dark: {
                backgroundColor: colors.gray_100,
                handleColor: colors.gray_500,
                shadowColor: '#535353ff',
                shadowBlur: 16,
            },
        },
    },
    stateResolvers: {},
    slotStyles: {
        backdrop: (tokens) => ({
            backgroundColor: tokens.backdropColor,
        }),
        sheet: (tokens) => ({
            backgroundColor: tokens.backgroundColor,
            borderTopLeftRadius: tokens.topRadius,
            borderTopRightRadius: tokens.topRadius,
            borderBottomLeftRadius: tokens.bottomRadius,
            borderBottomRightRadius: tokens.bottomRadius,
            marginHorizontal: tokens.marginX,
            marginBottom: tokens.marginY,
            boxShadow: [
                {
                    offsetX: 0,
                    offsetY: tokens.shadowOffsetY,
                    blurRadius: tokens.shadowBlur,
                    color: tokens.shadowColor,
                },
            ],
        }),
        handleWrapper: () => ({
            alignItems: 'center',
            paddingVertical: spacings.s12,
        }),
        handle: (tokens) => ({
            width: tokens.handleWidth,
            height: tokens.handleHeight,
            borderRadius: radii.round,
            backgroundColor: tokens.handleColor,
        }),
        minimized: (tokens) => ({
            paddingHorizontal: tokens.contentPaddingX,
            paddingBottom: tokens.contentPaddingBottom,
        }),
        content: (tokens) => ({
            paddingHorizontal: tokens.contentPaddingX,
            paddingBottom: tokens.contentPaddingBottom,
        }),
    },
});
