import { colors, durations } from '../../../pre-cooked/amitges/style-consts';
import { defineModalStyles } from './define-styles';

/**
 * Default preset: a centered, borderless card over a black scrim, filled
 * like the BottomSheet. The card
 * hugs its content, capped by `maxWidth` and inset from the screen edges
 * by `marginX`; height follows the content until it no longer fits between
 * `topSafeArea` and `bottomSafeArea` (measured from the keyboard while it is
 * open), after which Modal.Content scrolls while the header and footer stay
 * pinned. Entrance/exit motion is
 * behavior, not styling — it lives in the component.
 */
export const modalStyleDefinition = defineModalStyles({
    defaultTokens: {
        borderWidth: 0,
        borderColor: 'transparent',
        borderRadius: 16,
        padding: 16,
        gap: 16,
        marginX: 24,
        maxWidth: 420,
        topSafeArea: 40,
        bottomSafeArea: 40,
        backdropColor: colors.gray_000,
        backdropOpacity: 0.45,
        backgroundColor: colors.surfaces.first.light,
    },
    influenceResolvers: {
        theme: {
            light: { backgroundColor: colors.surfaces.first.light },
            dark: { backgroundColor: colors.surfaces.first.dark },
        },
    },
    stateResolvers: {},
    slotStyles: {
        backdrop: (tokens) => ({
            backgroundColor: tokens.backdropColor,
        }),
        card: (tokens) => ({
            maxWidth: tokens.maxWidth,
            backgroundColor: tokens.backgroundColor,
            borderWidth: tokens.borderWidth,
            borderColor: tokens.borderColor,
            borderRadius: tokens.borderRadius,
            padding: tokens.padding,
            gap: tokens.gap,
        }),
        header: () => ({}),
        content: () => ({}),
        footer: () => ({}),
    },
    // Colors only: opacity and transform are driven by the entrance/exit
    // shared value and must not be re-timed by a CSS transition.
    transition: {
        transitionProperty: ['backgroundColor', 'borderColor'],
        transitionDuration: durations.slow,
    },
});
