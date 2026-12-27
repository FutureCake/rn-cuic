import type { ReactNode } from 'react';
import {
    Pressable,
    type PressableProps,
    type StyleProp,
    type TextStyle,
} from 'react-native';
import type { ResolvedComponentTokens } from '../../../../../providers-and-hooks';
import { CappedText } from '../../../../../shared/internal-components/capped-text';
import { useSlotContext } from '../context';
import type { TextFieldStyleDefinition } from '../types';

export type TextFieldActionRenderProps = {
    tokens: ResolvedComponentTokens<TextFieldStyleDefinition>;
    style: StyleProp<TextStyle>;
    focused: boolean;
    disabled: boolean;
};

export type TextFieldActionProps = {
    /**
     * Makes the action a button, disabled along with the field. Without it
     * the action is decorative, and pressing it focuses the input.
     */
    onPress?: PressableProps['onPress'];
    /** Announced for the button; required for icon-only actions to be usable. */
    accessibilityLabel?: string;
    /** Applied to a plain text child and passed to a render function. */
    style?: StyleProp<TextStyle>;
    /** Plain text gets the `action` slot style; other nodes render as is. */
    children?: ReactNode | ((props: TextFieldActionRenderProps) => ReactNode);
};

/** Sits before or after the input, depending on its place among the children. */
export function TextFieldAction({
    onPress,
    accessibilityLabel,
    style,
    children,
}: TextFieldActionProps) {
    const { styles, tokens, focused, disabled } =
        useSlotContext('TextField.Action');
    const actionStyle = [styles.action, style];

    let content: ReactNode;
    if (typeof children === 'function') {
        content = children({ tokens, style: actionStyle, focused, disabled });
    } else if (typeof children === 'string') {
        content = <CappedText style={actionStyle}>{children}</CappedText>;
    } else {
        content = children;
    }

    if (!onPress) {
        return <>{content}</>;
    }

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ disabled }}
            disabled={disabled}
            hitSlop={8}
            onPress={onPress}
        >
            {content}
        </Pressable>
    );
}
