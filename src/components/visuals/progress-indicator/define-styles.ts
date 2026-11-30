import type { TokenValue } from '../../../providers-and-hooks/styles-manager/types';
import type {
    ProgressIndicatorInfluences,
    ProgressIndicatorStyleDefinition,
    ProgressIndicatorTokens,
} from './types';

/**
 * The single authoring path for ProgressIndicator style definitions.
 * Supported theme names are inferred from the resolver map; use an empty
 * entry (`day: {}`) for a name that needs no token overrides.
 */
export function defineProgressIndicatorStyles<Theme extends string>(
    definition: Omit<
        ProgressIndicatorStyleDefinition<NoInfer<Theme>>,
        'influenceResolvers'
    > & {
        influenceResolvers: {
            theme: {
                [Value in Theme]: TokenValue<
                    ProgressIndicatorTokens,
                    Omit<ProgressIndicatorInfluences<NoInfer<Theme>>, 'theme'>
                >;
            };
        };
    }
): ProgressIndicatorStyleDefinition<Theme> {
    return definition;
}
