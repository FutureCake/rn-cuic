import { useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { AnimatedPressable } from '../../../../shared/libs/reanimated';
import { extractOnlySlots } from '../../../../shared/utils/extract-singleton-slots';
import {
    buildFieldInputProps,
    useFieldBehavior,
} from '../shared/use-field-behavior';
import { ContextProvider, type TextInputInstance } from './context';
import { TextFieldAction } from './slots/action';
import { TextFieldFeedback } from './slots/feedback';
import { TextFieldHeader } from './slots/header';
import { TextFieldInput } from './slots/input';
import type { TextFieldBuilderOptions, TextFieldProps } from './types';
import { splitActions } from './utils';

/**
 * Bind shared behavior to the configured defaults and style hooks; the slot
 * parts are shared and resolve the nearest TextField root's context.
 */
export function createTextField<Variant extends string, Theme extends string>({
    defaults,
    useStyles,
    useTheme,
}: TextFieldBuilderOptions<Variant, Theme>) {
    function TextFieldRoot({
        theme: themeProp,
        disabled = false,
        header,
        feedback,
        validation,
        style,
        styleOverrides,
        accessibilityState,
        children,
        onChangeText,
        onFocus,
        onBlur,
        ...props
    }: TextFieldProps<Variant, Theme>) {
        const inputRef = useRef<TextInputInstance>(null);
        const { theme: ambientTheme } = useTheme();
        const theme = themeProp ?? ambientTheme;
        const field = useFieldBehavior({
            feedback,
            validation,
            defaultVariant: defaults.feedbackVariant,
            onChangeText,
            onFocus,
            onBlur,
        });

        const focused = field.focused && !disabled;
        const { styles, tokens } = useStyles({
            influences: { feedbackVariant: field.variant, theme },
            states: { focused, disabled },
            overrides: {
                ...styleOverrides,
                container: [styleOverrides?.container, style],
            },
        });

        /** Slots render in a fixed order (header → input → feedback). */
        const actions = splitActions(children, TextFieldAction, TextFieldInput);
        const slots = extractOnlySlots('TextField', actions.rest, {
            Header: TextFieldHeader,
            Input: TextFieldInput,
            // Already split off above; listed for the accepted-children error.
            Action: TextFieldAction,
            Feedback: TextFieldFeedback,
        });

        return (
            <ContextProvider
                value={{
                    styles,
                    tokens,
                    inputProps: buildFieldInputProps({
                        props,
                        disabled,
                        accessibilityState,
                        placeholderColor: tokens.placeholderColor,
                        handlers: field.handlers,
                    }),
                    validationMessage: field.validationMessage,
                    message: field.message,
                    variant: field.variant,
                    inputRef,
                    focused,
                    disabled,
                }}
            >
                <Animated.View style={styles.container}>
                    {slots.Header ??
                        (header !== undefined && (
                            <TextFieldHeader>{header}</TextFieldHeader>
                        ))}
                    {/* Always rendered, so toggling an action never remounts
                        (and blurs) the input. */}
                    <AnimatedPressable
                        accessible={false}
                        focusable={false}
                        android_disableSound
                        disabled={disabled}
                        onPress={() => inputRef.current?.focus()}
                        style={[
                            structural.inputContainer,
                            styles.inputContainer,
                        ]}
                    >
                        {actions.before}
                        {slots.Input ?? <TextFieldInput />}
                        {actions.after}
                    </AnimatedPressable>
                    {slots.Feedback ?? (
                        <TextFieldFeedback>
                            {field.feedbackMessage}
                        </TextFieldFeedback>
                    )}
                </Animated.View>
            </ContextProvider>
        );
    }

    return Object.assign(TextFieldRoot, {
        Header: TextFieldHeader,
        Input: TextFieldInput,
        Action: TextFieldAction,
        Feedback: TextFieldFeedback,
    });
}

const structural = StyleSheet.create({
    inputContainer: {
        flexDirection: 'row',
    },
});
