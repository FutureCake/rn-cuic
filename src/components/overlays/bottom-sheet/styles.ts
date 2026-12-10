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
        paddingX: spacings.s16,
        paddingY: spacings.s16,
        gap: spacings.s16,
        marginX: 0,
        marginY: 0,
        topSafeArea: spacings.s40,
        bottomSafeArea: spacings.s40,
        bottomSafeAreaMode: 'padding',
        backgroundColor: colors.surfaces.first.light,
        handleColor: colors.gray_500,
        shadowColor: colors.shadow.light,
        shadowOffsetY: 0,
        shadowBlur: 16,
    },
    influenceResolvers: {
        variant: {
            floating: {
                // Lifted off the screen edge: the safe area stays below it.
                bottomSafeAreaMode: 'margin',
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
        // The sheet's top paddingY sits above the handle; this is the space
        // between the handle and the first slot below it.
        handleWrapper: () => ({
            alignItems: 'center',
            paddingBottom: spacings.s12,
        }),
        handle: (tokens) => ({
            width: tokens.handleWidth,
            height: tokens.handleHeight,
            borderRadius: radii.round,
            backgroundColor: tokens.handleColor,
        }),
        // Spacing (paddingX/paddingY around the slots, gap between them) is
        // applied by the root, so it holds for render-function slots too.
        header: () => ({}),
        content: () => ({}),
        footer: () => ({}),
    },
});
