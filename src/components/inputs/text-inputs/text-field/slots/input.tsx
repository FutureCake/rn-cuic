import type { StyleProp, TextStyle } from 'react-native';
import { AnimatedTextInput } from '../../../../../shared/libs/reanimated';
import { useSlotContext } from '../context';

/** Native input props are set on the root; the slot only positions/styles it. */
export type TextFieldInputProps = {
    style?: StyleProp<TextStyle>;
};

export function TextFieldInput({ style }: TextFieldInputProps) {
    const { styles, tokens, inputProps } = useSlotContext('TextField.Input');
    return (
        <AnimatedTextInput
            selectionColor={tokens.textColor}
            lineBreakModeIOS="tail"
            cursorColor={tokens.textColor}
            {...inputProps}
            style={[styles.input, style]}
        />
    );
}
