import type { CSSAnimationProperties } from 'react-native-reanimated';
import type { OTPFieldCharacters } from './types';

/** Shown in filled cells when `secure` is set. */
export const SECURE_CHARACTER = '•';

/**
 * Invisible glyph every cell is sized from (plus padding), so cells stay equal
 * whatever is typed: the widest likely character per character set.
 */
export const SIZING_CHARACTER: Record<OTPFieldCharacters, string> = {
    numeric: '0',
    alphanumeric: 'W',
};

/** Characters that are NOT accepted, per character set (after uppercasing). */
export const REJECTED_CHARACTERS: Record<OTPFieldCharacters, RegExp> = {
    numeric: /[^0-9]/g,
    alphanumeric: /[^A-Z0-9]/g,
};

/**
 * Caret blink: solid, quick fade, hidden. Not a token: behavior, like a
 * native caret. The caret remounts on every edit, so it stays solid while
 * typing.
 */
export const CARET_BLINK = {
    animationName: {
        '0%': { opacity: 1 },
        '45%': { opacity: 1 },
        '55%': { opacity: 0 },
        '100%': { opacity: 0 },
    },
    animationDuration: 1000,
    animationIterationCount: 'infinite',
} satisfies CSSAnimationProperties;
