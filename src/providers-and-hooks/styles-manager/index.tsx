import {
    createContext,
    useContext,
    useMemo,
    useState,
    type JSX,
    type ReactNode,
} from 'react';
import { MaxFontSizeMultiplierProvider } from '../../shared/contexts/max-font-size-multiplier';
import type { Fonts } from '../../shared/types';
import { createStyleKit } from './fonts';
import { resolveComponentStyles } from './resolve';
import type {
    ResolveComponentOptions,
    ResolvedComponentResult,
    StyleDefinitionOverride,
    StyleDefinitionShape,
} from './types';

/** Per-component partial overrides accepted by a StylesProvider's `styles` prop. */
export type StylesOverrides<Definitions> = {
    [Name in keyof Definitions]?: StyleDefinitionOverride<Definitions[Name]>;
};

export type StylesProviderProps<Definitions, Theme extends string> = {
    children: ReactNode;
    /** Partial per-component overrides, merged section-wise over the defaults. */
    styles?: StylesOverrides<Definitions>;
    /** Controls the ambient theme; omit to let setTheme manage it. */
    theme?: Theme;
};

export type ThemeState<Theme extends string> = {
    theme: Theme;
    setTheme: (theme: Theme) => void;
};

/** The provider and hooks returned by createStylesManager (and createUI). */
export type StylesManager<Definitions, Theme extends string> = {
    StylesProvider: (
        props: StylesProviderProps<Definitions, Theme>
    ) => JSX.Element;
    useTheme: () => ThemeState<Theme>;
    useResolveComponentStyles: <Component extends keyof Definitions & string>(
        component: Component,
        options: ResolveComponentOptions<Definitions[Component]>
    ) => ResolvedComponentResult<Definitions[Component]>;
};

/**
 * Creates an isolated provider/hook set bound to a typed component collection,
 * an ambient theme, optional fonts and an optional cap on the system font
 * scale. Author definitions with the component's define helper (for example
 * defineButtonStyles) to preserve the typed contract.
 */
export function createStylesManager<
    Definitions extends {
        [Component in keyof Definitions]: StyleDefinitionShape;
    },
    Theme extends string,
>(
    defaultStyles: Definitions,
    defaultTheme: Theme,
    fonts?: Fonts,
    maxFontSizeMultiplier?: number
): StylesManager<Definitions, Theme> {
    // Fonts are static per instance: resolve roles through one shared kit.
    const kit = createStyleKit(fonts);
    const StylesContext = createContext<Definitions | null>(null);
    const ThemeContext = createContext<ThemeState<Theme> | null>(null);

    /** Section-wise merge: provided sections win per key, the rest stay default. */
    function mergeDefinitions(
        overrides: StylesOverrides<Definitions> | undefined
    ): Definitions {
        if (overrides === undefined) {
            return defaultStyles;
        }
        const merged = { ...defaultStyles } as Record<
            string,
            StyleDefinitionShape
        >;
        for (const [name, override] of Object.entries(
            overrides as Record<string, Partial<StyleDefinitionShape>>
        )) {
            const base = merged[name];
            if (base === undefined || override === undefined) {
                continue;
            }
            merged[name] = {
                ...base,
                ...override,
                defaultTokens: {
                    ...base.defaultTokens,
                    ...override.defaultTokens,
                },
                influenceResolvers: {
                    ...base.influenceResolvers,
                    ...override.influenceResolvers,
                },
                stateResolvers: {
                    ...base.stateResolvers,
                    ...override.stateResolvers,
                },
                structureResolvers: {
                    ...base.structureResolvers,
                    ...override.structureResolvers,
                },
                slotStyles: { ...base.slotStyles, ...override.slotStyles },
            };
        }
        return merged as Definitions;
    }

    function StylesProvider({
        children,
        styles,
        theme: themeProp,
    }: StylesProviderProps<Definitions, Theme>) {
        const [internalTheme, setTheme] = useState(defaultTheme);
        const theme = themeProp ?? internalTheme;
        const definitions = useMemo(() => mergeDefinitions(styles), [styles]);
        const themeValue = useMemo(() => ({ theme, setTheme }), [theme]);
        return (
            <StylesContext.Provider value={definitions}>
                <ThemeContext.Provider value={themeValue}>
                    <MaxFontSizeMultiplierProvider
                        value={maxFontSizeMultiplier}
                    >
                        {children}
                    </MaxFontSizeMultiplierProvider>
                </ThemeContext.Provider>
            </StylesContext.Provider>
        );
    }

    /** Ambient theme for this UI instance; shared by apps and components. */
    function useTheme(): ThemeState<Theme> {
        const value = useContext(ThemeContext);
        if (value === null) {
            throw new Error('useTheme must be used within StylesProvider.');
        }
        return value;
    }

    function useResolveComponentStyles<
        Component extends keyof Definitions & string,
    >(
        component: Component,
        options: ResolveComponentOptions<Definitions[Component]>
    ): ResolvedComponentResult<Definitions[Component]> {
        const styles = useContext(StylesContext);
        if (styles === null) {
            throw new Error(
                'useResolveComponentStyles must be used within StylesProvider.'
            );
        }
        return resolveComponentStyles(styles[component], options, kit);
    }

    return { StylesProvider, useTheme, useResolveComponentStyles };
}

export { resolveComponentStyles } from './resolve';
export type { FontStyle, StyleKit } from './fonts';
export type * from './types';
