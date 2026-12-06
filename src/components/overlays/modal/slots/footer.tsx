import type { ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import type { ResolvedComponentTokens } from '../../../../providers-and-hooks';
import { useSlotContext } from '../context';
import type { ModalStyleDefinition } from '../types';

export type ModalFooterRenderProps = {
    tokens: ResolvedComponentTokens<ModalStyleDefinition>;
    /** The merged footer style; the render output replaces the slot. */
    style: StyleProp<ViewStyle>;
};

export type ModalFooterProps = Omit<ViewProps, 'children'> & {
    children?: ReactNode | ((props: ModalFooterRenderProps) => ReactNode);
};

/** Pinned below the scrolling content (e.g. actions). */
export function ModalFooter({ children, style, ...props }: ModalFooterProps) {
    const { styles, tokens } = useSlotContext('Modal.Footer');

    if (typeof children === 'function') {
        return <>{children({ tokens, style: [styles.footer, style] })}</>;
    }

    return (
        <Animated.View {...props} style={[styles.footer, style]}>
            {children}
        </Animated.View>
    );
}
