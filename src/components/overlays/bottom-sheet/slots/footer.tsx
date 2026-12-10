import type { ReactNode } from 'react';
import type {
    GestureResponderEvent,
    PressableProps,
    StyleProp,
    ViewStyle,
} from 'react-native';
import type { ResolvedComponentTokens } from '../../../../providers-and-hooks';
import { AnimatedPressable } from '../../../../shared/libs/reanimated';
import { useSlotContext } from '../context';
import type { BottomSheetStyleDefinition } from '../types';

export type BottomSheetFooterRenderProps = {
    tokens: ResolvedComponentTokens<BottomSheetStyleDefinition>;
    /** The merged footer style; the render output replaces the slot. */
    style: StyleProp<ViewStyle>;
};

export type BottomSheetFooterProps = Omit<
    PressableProps,
    'children' | 'style'
> & {
    style?: StyleProp<ViewStyle>;
    /**
     * A render function replaces the pressable, so with the root's
     * `minimizedContent="footer"` (or `"both"`) tap-to-expand is lost — pair
     * it with the root's `showHandleOnMinimized` so the sheet can still be
     * swiped up.
     */
    children?: ReactNode | ((props: BottomSheetFooterRenderProps) => ReactNode);
};

/**
 * Pinned below the scrolling content (e.g. actions), above the bottom safe
 * area. By default it belongs to the expanded sheet: while minimized it is
 * clipped away with the content and revealed as the sheet expands. With the
 * root's `minimizedContent="footer"` (or `"both"`) it is (part of) the
 * minimized content instead: it stays pinned to the sheet's bottom, whatever
 * is not minimized is revealed above it, and tapping it expands the sheet.
 * Must be a direct child of BottomSheet.
 */
export function BottomSheetFooter({
    children,
    style,
    onPress,
    ...props
}: BottomSheetFooterProps) {
    const {
        styles,
        tokens,
        footerMinimized: minimized,
        onMinimizedPress,
    } = useSlotContext('BottomSheet.Footer');

    if (typeof children === 'function') {
        return <>{children({ tokens, style: [styles.footer, style] })}</>;
    }

    const handlePress = (event: GestureResponderEvent) => {
        if (minimized) onMinimizedPress();
        onPress?.(event);
    };

    return (
        <AnimatedPressable
            // Only the minimized footer is one "Expand" button; otherwise its
            // children (typically actions) stay individually accessible.
            accessible={minimized}
            accessibilityRole={minimized ? 'button' : undefined}
            accessibilityLabel={minimized ? 'Expand' : undefined}
            {...props}
            onPress={handlePress}
            style={[styles.footer, style]}
        >
            {children}
        </AnimatedPressable>
    );
}
