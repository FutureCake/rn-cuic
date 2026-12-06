import type { ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import type { ResolvedComponentTokens } from '../../../../providers-and-hooks';
import { useSlotContext } from '../context';
import type { ModalStyleDefinition } from '../types';

export type ModalHeaderRenderProps = {
    tokens: ResolvedComponentTokens<ModalStyleDefinition>;
    /** The merged header style; the render output replaces the slot. */
    style: StyleProp<ViewStyle>;
};

export type ModalHeaderProps = Omit<ViewProps, 'children'> & {
    children?: ReactNode | ((props: ModalHeaderRenderProps) => ReactNode);
};

/** Pinned above the scrolling content. */
export function ModalHeader({ children, style, ...props }: ModalHeaderProps) {
    const { styles, tokens } = useSlotContext('Modal.Header');

    if (typeof children === 'function') {
        return <>{children({ tokens, style: [styles.header, style] })}</>;
    }

    return (
        <Animated.View {...props} style={[styles.header, style]}>
            {children}
        </Animated.View>
    );
}
