import type { TokenValue } from '../../../providers-and-hooks/styles-manager/types';
import type {
    ChipInfluences,
    ChipStructure,
    ChipStyleDefinition,
    ChipTokens,
} from './types';

/**
 * One value map; callbacks receive the other influences, never their own,
 * plus the structure flags.
 */
type InfluenceValueMap<
    Values extends string,
    OwnKey extends keyof ChipInfluences,
    Variant extends string,
    Size extends string,
    Theme extends string,
> = {
    [Value in Values]: TokenValue<
        ChipTokens,
        Omit<ChipInfluences<Variant, Size, Theme>, OwnKey>,
        ChipStructure
    >;
};

/**
 * The single authoring path for Chip style definitions. Supported variant,
 * size and theme names are inferred from the resolver maps; use an empty
 * entry (`m: {}`) for a name that needs no token overrides.
 * Resolvers apply in declaration order, so later influences win.
 * `structureResolvers` is optional and applies after influences, before states.
 */
export function defineChipStyles<
    Variant extends string,
    Size extends string,
    Theme extends string,
>(
    definition: Omit<
        ChipStyleDefinition<NoInfer<Variant>, NoInfer<Size>, NoInfer<Theme>>,
        'influenceResolvers'
    > & {
        influenceResolvers: {
            variant: InfluenceValueMap<
                Variant,
                'variant',
                NoInfer<Variant>,
                NoInfer<Size>,
                NoInfer<Theme>
            >;
            size: InfluenceValueMap<
                Size,
                'size',
                NoInfer<Variant>,
                NoInfer<Size>,
                NoInfer<Theme>
            >;
            theme: InfluenceValueMap<
                Theme,
                'theme',
                NoInfer<Variant>,
                NoInfer<Size>,
                NoInfer<Theme>
            >;
        };
    }
): ChipStyleDefinition<Variant, Size, Theme> {
    return definition;
}
