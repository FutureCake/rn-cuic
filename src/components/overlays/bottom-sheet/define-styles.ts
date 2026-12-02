import type { TokenValue } from '../../../providers-and-hooks/styles-manager/types';
import type {
    BottomSheetInfluences,
    BottomSheetStyleDefinition,
    BottomSheetTokens,
} from './types';

/** One value map; callbacks receive the other influences, never their own. */
type InfluenceValueMap<
    Values extends string,
    OwnKey extends keyof BottomSheetInfluences,
    Variant extends string,
    Theme extends string,
> = {
    [Value in Values]: TokenValue<
        BottomSheetTokens,
        Omit<BottomSheetInfluences<Variant, Theme>, OwnKey>
    >;
};

/**
 * The single authoring path for BottomSheet style definitions. Supported
 * variant and theme names are inferred from the resolver maps; use an empty
 * entry (`day: {}`) for a name that needs no token overrides.
 * Resolvers apply in declaration order, so later influences win.
 */
export function defineBottomSheetStyles<
    Variant extends string,
    Theme extends string,
>(
    definition: Omit<
        BottomSheetStyleDefinition<NoInfer<Variant>, NoInfer<Theme>>,
        'influenceResolvers'
    > & {
        influenceResolvers: {
            variant: InfluenceValueMap<
                Variant,
                'variant',
                NoInfer<Variant>,
                NoInfer<Theme>
            >;
            theme: InfluenceValueMap<
                Theme,
                'theme',
                NoInfer<Variant>,
                NoInfer<Theme>
            >;
        };
    }
): BottomSheetStyleDefinition<Variant, Theme> {
    return definition;
}
