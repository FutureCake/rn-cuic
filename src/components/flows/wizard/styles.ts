import { spacings } from '../../../pre-cooked/amitges/style-consts';
import { defineWizardStyles } from './define-styles';

/**
 * Default preset: an unstyled column that only spaces the step area from
 * its sibling children. The wizard is a flow, not a surface — wrap it in a
 * Surface or Modal for a backdrop. Step motion is behavior, not styling;
 * it lives in the component.
 */
export const wizardStyleDefinition = defineWizardStyles({
    defaultTokens: {
        gap: spacings.s16,
    },
    influenceResolvers: {
        theme: {
            light: {},
            dark: {},
        },
    },
    stateResolvers: {},
    slotStyles: {
        container: (tokens) => ({
            gap: tokens.gap,
        }),
        viewport: () => ({}),
        step: () => ({}),
    },
});
