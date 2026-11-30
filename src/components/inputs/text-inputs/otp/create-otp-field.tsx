import { Platform } from 'react-native';
import Animated from 'react-native-reanimated';
import { hasSlot } from '../../../../shared/utils/has-slot';
import { useFieldBehavior } from '../shared/use-field-behavior';
import { SIZING_CHARACTER } from './constants';
import { ContextProvider } from './context';
import { useOTPCells } from './hooks/use-otp-cells';
import { OTPFieldCells } from './slots/cells';
import { OTPFieldFeedback } from './slots/feedback';
import { OTPFieldHeader } from './slots/header';
import type { OTPFieldBuilderOptions, OTPFieldProps } from './types';

/** Cell indexes followed by a separator; invalid groups render ungrouped. */
function separatorIndexes(groups: number[] | undefined, length: number) {
    const indexes = new Set<number>();
    if (groups === undefined) return indexes;
    const valid =
        groups.every((size) => Number.isInteger(size) && size > 0) &&
        groups.reduce((sum, size) => sum + size, 0) === length;
    if (!valid) {
        if (__DEV__) {
            console.warn(
                `OTPField: groups [${groups.join(', ')}] must be positive integers summing to length (${length}); rendering ungrouped.`
            );
        }
        return indexes;
    }
    let end = 0;
    for (const size of groups.slice(0, -1)) {
        end += size;
        indexes.add(end - 1);
    }
    return indexes;
}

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
                    {header !== undefined &&
                        !hasSlot(children, OTPFieldHeader) && (
                            <OTPFieldHeader>{header}</OTPFieldHeader>
                        )}
                    {children}
                    {!hasSlot(children, OTPFieldCells) && <OTPFieldCells />}
                    {!hasSlot(children, OTPFieldFeedback) && (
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
