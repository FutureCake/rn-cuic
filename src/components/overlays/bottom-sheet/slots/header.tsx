import type { ReactNode } from 'react';
import type {
    GestureResponderEvent,
    LayoutChangeEvent,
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
     * A render function replaces the measuring pressable, so with the root's
     * `headerAsMinimized` the minimized height can no longer be derived and
     * tap-to-expand is lost — pair it with the root's `initialHeight` and
     * your own press handling.
     */
    children?: ReactNode | ((props: BottomSheetHeaderRenderProps) => ReactNode);
};

/**
 * Pinned above the scrolling content, below the handle. With the root's
 * `headerAsMinimized` it doubles as the minimized content: the root derives
 * the minimized height from its layout and tapping it expands the sheet.
 * Must be a direct child of BottomSheet.
 */
export function BottomSheetHeader({
    children,
    style,
    onLayout,
    onPress,
    ...props
}: BottomSheetHeaderProps) {
    const {
        styles,
        tokens,
        headerAsMinimized,
        onMinimizedLayout,
        onMinimizedPress,
    } = useSlotContext('BottomSheet.Header');

    if (typeof children === 'function') {
        return <>{children({ tokens, style: [styles.header, style] })}</>;
    }

    const handleLayout = (event: LayoutChangeEvent) => {
        if (headerAsMinimized) {
            const { y, height } = event.nativeEvent.layout;
            onMinimizedLayout(y + height);
        }
        onLayout?.(event);
    };

    const handlePress = (event: GestureResponderEvent) => {
        if (headerAsMinimized) onMinimizedPress();
        onPress?.(event);
    };

    return (
        <AnimatedPressable
            accessibilityRole={headerAsMinimized ? 'button' : undefined}
            accessibilityLabel={headerAsMinimized ? 'Expand' : undefined}
            {...props}
            onPress={handlePress}
            onLayout={handleLayout}
            style={[styles.header, style]}
        >
            {children}
        </AnimatedPressable>
    );
}
