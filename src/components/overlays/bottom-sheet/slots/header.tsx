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

export type BottomSheetHeaderRenderProps = {
    tokens: ResolvedComponentTokens<BottomSheetStyleDefinition>;
    /** The merged header style; the render output replaces the slot. */
    style: StyleProp<ViewStyle>;
};

export type BottomSheetHeaderProps = Omit<
    PressableProps,
    'children' | 'style'
> & {
    style?: StyleProp<ViewStyle>;
    /**
     * A render function replaces the pressable, so with the root's
     * `minimizedContent="header"` (or `"both"`) tap-to-expand is lost — pair
     * it with the root's `showHandleOnMinimized` so the sheet can still be
     * swiped up.
     */
    children?: ReactNode | ((props: BottomSheetHeaderRenderProps) => ReactNode);
};

/**
 * Pinned above the scrolling content, below the handle. With the root's
 * `minimizedContent="header"` (or `"both"`) it doubles as the minimized
 * content: the root derives the minimized height from it and tapping it
 * expands the sheet. Must be a direct child of BottomSheet.
 */
export function BottomSheetHeader({
    children,
    style,
    onPress,
    ...props
}: BottomSheetHeaderProps) {
    const {
        styles,
        tokens,
        headerMinimized: minimized,
        onMinimizedPress,
    } = useSlotContext('BottomSheet.Header');

    if (typeof children === 'function') {
        return <>{children({ tokens, style: [styles.header, style] })}</>;
    }

    const handlePress = (event: GestureResponderEvent) => {
        if (minimized) onMinimizedPress();
        onPress?.(event);
    };

    return (
        <AnimatedPressable
            accessibilityRole={minimized ? 'button' : undefined}
            accessibilityLabel={minimized ? 'Expand' : undefined}
            {...props}
            onPress={handlePress}
            style={[styles.header, style]}
        >
            {children}
        </AnimatedPressable>
    );
}
