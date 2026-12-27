import { createContext, useContext } from 'react';

/** The nearest createUI instance's cap on the system font scale. */
const MaxFontSizeMultiplierContext = createContext<number | undefined>(
    undefined
);
MaxFontSizeMultiplierContext.displayName = 'MaxFontSizeMultiplierContext';

export const MaxFontSizeMultiplierProvider =
    MaxFontSizeMultiplierContext.Provider;

/** An element's own value wins; `0` lifts the cap for that element. */
export function useMaxFontSizeMultiplier(
    own?: number | null
): number | undefined {
    const inherited = useContext(MaxFontSizeMultiplierContext);
    return own ?? inherited;
}
