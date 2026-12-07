import type { ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import type { ResolvedComponentTokens } from '../../../../providers-and-hooks';
import { useSlotContext } from '../context';
import type { BottomSheetStyleDefinition } from '../types';

export type BottomSheetFooterRenderProps = {
    tokens: ResolvedComponentTokens<BottomSheetStyleDefinition>;
    /** The merged footer style; the render output replaces the slot. */
    style: StyleProp<ViewStyle>;
};

export type BottomSheetFooterProps = Omit<ViewProps, 'children'> & {
    children?: ReactNode | ((props: BottomSheetFooterRenderProps) => ReactNode);
};

/**
 * Pinned below the scrolling content (e.g. actions), above the bottom safe
 * area. It belongs to the expanded sheet: while minimized it is clipped away
 * with the content and revealed as the sheet expands.
 */
export function BottomSheetFooter({
    children,
    style,
    ...props
}: BottomSheetFooterProps) {
    const { styles, tokens } = useSlotContext('BottomSheet.Footer');

    if (typeof children === 'function') {
        return <>{children({ tokens, style: [styles.footer, style] })}</>;
    }

    return (
        <Animated.View {...props} style={[styles.footer, style]}>
            {children}
        </Animated.View>
    );
}
