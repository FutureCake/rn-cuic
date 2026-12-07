import type { ViewStyle } from 'react-native';
import type { Padding } from '../types';

/** Maps a `Padding` prop to RN padding styles (`undefined` when unset). */
export function resolvePadding(
    padding: Padding | undefined
): ViewStyle | undefined {
    if (padding === undefined) return undefined;
    if (typeof padding === 'number') return { padding };

    // Side-specific keys take precedence over axis keys in RN, so the
    // "side wins over axis" rule needs no manual merging.
    return {
        paddingHorizontal: padding.x,
        paddingVertical: padding.y,
        paddingTop: padding.top,
        paddingRight: padding.right,
        paddingBottom: padding.bottom,
        paddingLeft: padding.left,
    };
}

/** Resolves a `Padding` prop to explicit per-side numbers (unset → 0). */
export function resolvePaddingSides(padding: Padding | undefined) {
    if (padding === undefined) padding = 0;
    if (typeof padding === 'number') {
        return { top: padding, right: padding, bottom: padding, left: padding };
    }
    return {
        top: padding.top ?? padding.y ?? 0,
        right: padding.right ?? padding.x ?? 0,
        bottom: padding.bottom ?? padding.y ?? 0,
        left: padding.left ?? padding.x ?? 0,
    };
}
