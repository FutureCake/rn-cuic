import { Platform } from 'react-native';
import Animated from 'react-native-reanimated';
import { extractOnlySlots } from '../../../../shared/utils/extract-singleton-slots';
import { useFieldBehavior } from '../shared/use-field-behavior';
import { SIZING_CHARACTER } from './constants';
import { ContextProvider } from './context';
import { useOTPCells } from './hooks/use-otp-cells';
import { OTPFieldCells } from './slots/cells';
import { OTPFieldFeedback } from './slots/feedback';
import { OTPFieldHeader } from './slots/header';
import type { OTPFieldBuilderOptions, OTPFieldProps } from './types';
import { separatorIndexes } from './utils';

/**
 * Bind shared behavior to the configured defaults and style hooks; the slot
 * parts are shared and resolve the nearest OTPField root's context. One
 * invisible TextInput receives typing, paste and SMS autofill natively;
 * useOTPCells places it at the cursor, so tapped cells can be edited.
 */
export function createOTPField<Variant extends string, Theme extends string>({
    defaults,
    useStyles,
    useTheme,
}: OTPFieldBuilderOptions<Variant, Theme>) {
    function OTPFieldRoot({
        length,
        groups,
        characters = 'numeric',
        secure = false,
        placeholder,
        onComplete,
        value,
        defaultValue,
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
    }: OTPFieldProps<Variant, Theme>) {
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
        const otp = useOTPCells({
            value,
            defaultValue,
            length,
            characters,
            onChangeText: field.handlers.onChangeText,
            onComplete,
        });

        const { styles, tokens } = useStyles({
            influences: { feedbackVariant: field.variant, theme },
            states: { focused, disabled },
            overrides: {
                ...styleOverrides,
                container: [styleOverrides?.container, style],
            },
        });

        const numeric = characters === 'numeric';

        /** Slots render in a fixed order (header → cells → feedback). */
        const slots = extractOnlySlots('OTPField', children, {
            Header: OTPFieldHeader,
            Cells: OTPFieldCells,
            Feedback: OTPFieldFeedback,
        });

        return (
            <ContextProvider
                value={{
                    styles,
                    tokens,
                    inputProps: {
                        accessibilityLabel: header,
                        ...props,
                        value: otp.code,
                        // Keep the native caret at the end so every edit
                        // arrives as a plain insertion or deletion.
                        selection: {
                            start: otp.code.length,
                            end: otp.code.length,
                        },
                        editable: !disabled,
                        accessibilityState: { ...accessibilityState, disabled },
                        keyboardType: numeric ? 'number-pad' : 'default',
                        autoCapitalize: numeric ? 'none' : 'characters',
                        autoCorrect: false,
                        spellCheck: false,
                        autoComplete:
                            Platform.OS === 'android'
                                ? 'sms-otp'
                                : 'one-time-code',
                        textContentType: 'oneTimeCode',
                        caretHidden: true,
                        selectionColor: 'transparent',
                        ...field.handlers,
                        onChangeText: otp.handleChangeText,
                    },
                    validationMessage: field.validationMessage,
                    message: field.message,
                    variant: field.variant,
                    cells: otp.cells,
                    selectCell: otp.selectCell,
                    separatorsAfter: separatorIndexes(groups, length),
                    activeIndex: focused ? otp.cursor : undefined,
                    secure,
                    placeholder,
                    sizingChar: SIZING_CHARACTER[characters],
                }}
            >
                <Animated.View style={styles.container}>
                    {slots.Header ??
                        (header !== undefined && (
                            <OTPFieldHeader>{header}</OTPFieldHeader>
                        ))}
                    {slots.Cells ?? <OTPFieldCells />}
                    {slots.Feedback ?? (
                        <OTPFieldFeedback>
                            {field.feedbackMessage}
                        </OTPFieldFeedback>
                    )}
                </Animated.View>
            </ContextProvider>
        );
    }

    return Object.assign(OTPFieldRoot, {
        Header: OTPFieldHeader,
        Cells: OTPFieldCells,
        Feedback: OTPFieldFeedback,
    });
}
