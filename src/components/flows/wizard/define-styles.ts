import type { TokenValue } from '../../../providers-and-hooks/styles-manager/types';
import type {
    WizardInfluences,
    WizardStyleDefinition,
    WizardTokens,
} from './types';

/**
 * The single authoring path for Wizard style definitions. Supported theme
 * names are inferred from the resolver map; use an empty entry (`day: {}`)
 * for a name that needs no token overrides.
 */
export function defineWizardStyles<Theme extends string>(
    definition: Omit<
        WizardStyleDefinition<NoInfer<Theme>>,
        'influenceResolvers'
    > & {
        influenceResolvers: {
            theme: {
                [Value in Theme]: TokenValue<
                    WizardTokens,
                    Omit<WizardInfluences<NoInfer<Theme>>, 'theme'>
                >;
            };
        };
    }
): WizardStyleDefinition<Theme> {
    return definition;
}
