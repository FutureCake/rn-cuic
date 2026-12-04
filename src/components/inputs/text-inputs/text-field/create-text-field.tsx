import Animated from 'react-native-reanimated';
import { extractOnlySlots } from '../../../../shared/utils/extract-singleton-slots';
import {
    buildFieldInputProps,
    useFieldBehavior,
} from '../shared/use-field-behavior';
import { ContextProvider } from './context';
import { TextFieldFeedback } from './slots/feedback';
import { TextFieldHeader } from './slots/header';
import { TextFieldInput } from './slots/input';
import type { TextFieldBuilderOptions, TextFieldProps } from './types';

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

        const { styles, tokens } = useStyles({
            influences: { feedbackVariant: field.variant, theme },
            states: { focused: field.focused && !disabled, disabled },
            overrides: {
                ...styleOverrides,
                container: [styleOverrides?.container, style],
            },
        });

        /** Slots render in a fixed order (header → input → feedback). */
        const slots = extractOnlySlots('TextField', children, {
            Header: TextFieldHeader,
            Input: TextFieldInput,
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
                }}
            >
                <Animated.View style={styles.container}>
                    {slots.Header ??
                        (header !== undefined && (
                            <TextFieldHeader>{header}</TextFieldHeader>
                        ))}
                    {slots.Input ?? <TextFieldInput />}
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
        Feedback: TextFieldFeedback,
    });
}
