import type { ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import { View } from 'react-native';
import type { Padding } from '../../../shared/types';
import { resolvePadding } from '../../../shared/utils/resolve-padding';

/** Padding: a number for all sides, or any mix of `x`/`y`/sides. */
export type BoxPadding = Padding;

export type BoxProps = Omit<ViewProps, 'style' | 'children'> & {
    /** Inner padding: a number for all sides, or any mix of `x`/`y`/sides. */
    padding?: BoxPadding;
    /** Flex factor of the box; defaults to 1 (fill the available space). */
    flex?: ViewStyle['flex'];
    /** Extra styles merged after the box's own flex and padding. */
    style?: StyleProp<ViewStyle>;
    children?: ReactNode;
};

/** Plain container that applies padding around its children. */
export function Box({
    padding,
    flex = 1,
    style,
    children,
    ...viewProps
}: BoxProps) {
    return (
        <View {...viewProps} style={[{ flex }, resolvePadding(padding), style]}>
            {children}
        </View>
    );
}
