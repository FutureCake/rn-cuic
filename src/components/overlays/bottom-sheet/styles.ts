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
        backgroundColor: colors.surfaces.first.light,
        handleColor: colors.gray_500,
        shadowColor: colors.shadow.light,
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
                // Raised by a lighter fill: a shadow barely shows on dark.
                backgroundColor: colors.surfaces.second.dark,
                handleColor: colors.gray_500,
                shadowColor: colors.shadow.dark,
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
