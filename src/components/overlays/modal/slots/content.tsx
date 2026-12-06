import type { ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import type { ResolvedComponentTokens } from '../../../../providers-and-hooks';
import { useSlotContext } from '../context';
import type { ModalStyleDefinition } from '../types';

export type ModalContentRenderProps = {
    tokens: ResolvedComponentTokens<ModalStyleDefinition>;
    /** The merged content style; the render output replaces the slot. */
    style: StyleProp<ViewStyle>;
};

export type ModalContentProps = Omit<ViewProps, 'children'> & {
    children?: ReactNode | ((props: ModalContentRenderProps) => ReactNode);
};

/** The card's body; the only part that scrolls when the card no longer fits. */
export function ModalContent({ children, style, ...props }: ModalContentProps) {
    const { styles, tokens } = useSlotContext('Modal.Content');

    if (typeof children === 'function') {
        return <>{children({ tokens, style: [styles.content, style] })}</>;
    }

    return (
        <Animated.View {...props} style={[styles.content, style]}>
            {children}
        </Animated.View>
    );
}
