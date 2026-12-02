import type { TokenValue } from '../../../providers-and-hooks/styles-manager/types';
import type {
    NotificationsInfluences,
    NotificationsStyleDefinition,
    NotificationsTokens,
} from './types';

/** One value map; callbacks receive the other influences, never their own. */
type InfluenceValueMap<
    Values extends string,
    OwnKey extends keyof NotificationsInfluences,
    Variant extends string,
    Theme extends string,
> = {
    [Value in Values]: TokenValue<
        NotificationsTokens,
        Omit<NotificationsInfluences<Variant, Theme>, OwnKey>
    >;
};

/**
 * The single authoring path for Notifications style definitions. Supported
 * variant and theme names are inferred from the resolver maps; use an empty
 * entry (`info: {}`) for a name that needs no token overrides. Resolvers
 * apply in declaration order, so later influences win.
 */
export function defineNotificationsStyles<
    Variant extends string,
    Theme extends string,
>(
    definition: Omit<
        NotificationsStyleDefinition<NoInfer<Variant>, NoInfer<Theme>>,
        'influenceResolvers'
    > & {
        influenceResolvers: {
            theme: InfluenceValueMap<
                Theme,
                'theme',
                NoInfer<Variant>,
                NoInfer<Theme>
            >;
            variant: InfluenceValueMap<
                Variant,
                'variant',
                NoInfer<Variant>,
                NoInfer<Theme>
            >;
        };
    }
): NotificationsStyleDefinition<Variant, Theme> {
    return definition;
}
