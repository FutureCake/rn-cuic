import { useImperativeHandle } from 'react';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import { CappedTextInput } from '../../../../../shared/internal-components/capped-text';
import { useSlotContext, type TextInputInstance } from '../context';

/** Native input props are set on the root; the slot only positions/styles it. */
export type TextFieldInputProps = {
    style?: StyleProp<TextStyle>;
};

export function TextFieldInput({ style }: TextFieldInputProps) {
    const { styles, tokens, inputProps, inputRef } =
        useSlotContext('TextField.Input');
    const { ref, ...nativeProps } = inputProps;
    // The root needs its own ref to focus the input; a consumer's ref still
    // receives the native instance.
    useImperativeHandle(ref, () => inputRef.current as TextInputInstance, [
        inputRef,
    ]);

    return (
        <CappedTextInput
            selectionColor={tokens.textColor}
            lineBreakModeIOS="tail"
            cursorColor={tokens.textColor}
            {...nativeProps}
            // The animated wrapper's ref type depends on which React Native
            // typings the consuming project resolves.
            ref={inputRef as never}
            style={[structural.input, styles.input, style]}
        />
    );
}

const structural = StyleSheet.create({
    /** Fill the row beside the actions, keeping the intrinsic width as basis. */
    input: {
        flexGrow: 1,
        flexShrink: 1,
    },
});
