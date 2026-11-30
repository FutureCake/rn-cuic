import type { StyleProp, TextStyle } from 'react-native';
import { AnimatedTextInput } from '../../../../../shared/libs/reanimated';
import { useSlotContext } from '../context';

/** Native input props are set on the root; the slot only positions/styles it. */
export type TextAreaInputProps = {
    style?: StyleProp<TextStyle>;
};

export function TextAreaInput({ style }: TextAreaInputProps) {
    const { styles, tokens, inputProps, inputHeight } =
        useSlotContext('TextArea.Input');
    return (
        <AnimatedTextInput
            cursorColor={tokens.textColor}
            selectionColor={tokens.textColor}
            {...inputProps}
            style={[styles.input, { height: inputHeight }, style]}
        />
    );
}
