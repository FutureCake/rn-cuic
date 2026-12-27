import {
    createStylesManager,
    type StylesManager,
} from './providers-and-hooks/styles-manager';
import type { StyleDefinitionShape } from './providers-and-hooks/styles-manager/types';
import type { Fonts } from './shared/types';

export * from './providers-and-hooks';
export * from './shared';

/**
 * Instance wiring handed to a descriptor's build step. The hooks are bound to
 * the created instance's styles manager; factories cast `useStyles` to their
 * component's precisely typed contract.
 */
export type UIComponentWiring<Theme extends string> = {
    useStyles: (options: never) => { styles: never; tokens: never };
    useTheme: () => { theme: Theme; setTheme: (theme: Theme) => void };
};

/**
 * A buildable component entry for createUI, produced by a component's
 * `<component>Factory` subpath export (for example `buttonFactory()` from
 * 'rn-cuic/button'). Importing only the factories you use keeps unused
 * components out of the bundle.
 */
export type UIComponentDescriptor<
    Definition extends StyleDefinitionShape,
    Theme extends string,
    Component,
> = {
    definition: Definition;
    build: (wiring: UIComponentWiring<Theme>) => Component;
};

type BuiltComponentOf<Descriptor> = Descriptor extends {
    build: (wiring: never) => infer Component;
}
    ? Component
    : never;

/** The family createUI returns: each built component plus its provider and hooks. */
export type UIFamily<
    Components extends Record<
        string,
        UIComponentDescriptor<StyleDefinitionShape, Theme, unknown>
    >,
    Theme extends string,
> = {
    [Key in keyof Components]: BuiltComponentOf<Components[Key]>;
} & StylesManager<
    { [Key in keyof Components]: Components[Key]['definition'] },
    Theme
>;

/**
 * Create once at module scope, passing a descriptor per component the app
 * uses. Returned components and hooks use this instance's provider, not
 * another createUI instance's. Each key names its component in the returned
 * object and in the provider's `styles` overrides. Omit `fonts` to use the
 * system font everywhere.
 */
export function createUI<
    Theme extends string,
    Components extends Record<
        string,
        UIComponentDescriptor<StyleDefinitionShape, Theme, unknown>
    >,
>(config: {
    /** Initial ambient theme for this instance's StylesProvider. */
    theme: NoInfer<Theme>;
    /**
     * Font roles shared by every component; presets use `default`. Roles left
     * out fall back to `default`, then to the system font. The app loads the fonts; these are the
     * registered names.
     */
    fonts?: Fonts;
    /**
     * Largest system font scale the components' text follows: `1` never grows
     * text beyond its design size (it can still shrink), `1.3` allows up to
     * 130%. Omit for no limit. The prop of the same name on a single text or
     * input takes precedence.
     */
    maxFontSizeMultiplier?: number;
    components: Components &
        Record<
            string,
            UIComponentDescriptor<StyleDefinitionShape, Theme, unknown>
        >;
}): UIFamily<Components, Theme>;
export function createUI(config: {
    theme: string;
    fonts?: Fonts;
    maxFontSizeMultiplier?: number;
    components: Record<
        string,
        UIComponentDescriptor<StyleDefinitionShape, string, unknown>
    >;
}): unknown {
    const definitions: Record<string, StyleDefinitionShape> = {};
    for (const [key, descriptor] of Object.entries(config.components)) {
        definitions[key] = descriptor.definition;
    }
    const manager = createStylesManager(
        definitions,
        config.theme,
        config.fonts,
        config.maxFontSizeMultiplier
    );
    const ui: Record<string, unknown> = { ...manager };
    for (const [key, descriptor] of Object.entries(config.components)) {
        ui[key] = descriptor.build({
            useStyles: function useComponentStyles(options: never) {
                return manager.useResolveComponentStyles(key, options);
            } as never,
            useTheme: manager.useTheme,
        });
    }
    return ui;
}
