import type { FieldInfluenceResolvers } from '../shared/types';
import type { OTPFieldStyleDefinition, OTPFieldTokens } from './types';

/**
 * The single authoring path for OTPField style definitions. Supported
 * feedback variant and theme names are inferred from the resolver maps; use
 * an empty entry (`info: {}`) for a name that needs no token overrides.
 */
export function defineOTPFieldStyles<
    Variant extends string,
    Theme extends string,
>(
    definition: Omit<
        OTPFieldStyleDefinition<NoInfer<Variant>, NoInfer<Theme>>,
        'influenceResolvers'
    > & {
        influenceResolvers: FieldInfluenceResolvers<
            OTPFieldTokens,
            Variant,
            Theme
        >;
    }
): OTPFieldStyleDefinition<Variant, Theme> {
    return definition;
}
