import { useState } from 'react';
import Animated from 'react-native-reanimated';
import { CappedText } from '../../../../shared/internal-components/capped-text';
import { extractOnlySlots } from '../../../../shared/utils/extract-singleton-slots';
import {
    buildFieldInputProps,
    useFieldBehavior,
} from '../shared/use-field-behavior';
import { ContextProvider } from './context';
import { TextAreaFeedback } from './slots/feedback';
import { TextAreaHeader } from './slots/header';
import { TextAreaInput } from './slots/input';
import type { TextAreaBuilderOptions, TextAreaProps } from './types';
import { pickTypography } from './utils';

/**
 * Bind shared behavior to the configured defaults and style hooks; the slot
 * parts are shared and resolve the nearest TextArea root's context.
 */
export function createTextArea<Variant extends string, Theme extends string>({
    defaults,
    useStyles,
    useTheme,
}: TextAreaBuilderOptions<Variant, Theme>) {
    function TextAreaRoot({
        theme: themeProp,
        disabled = false,
        numLines = 4,
        grow = false,
        maxLines,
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
    }: TextAreaProps<Variant, Theme>) {
        const { theme: ambientTheme } = useTheme();
        const theme = themeProp ?? ambientTheme;
        /** One line of the input's font, measured from the hidden probe. */
        const [measuredLineHeight, setMeasuredLineHeight] = useState<
            number | undefined
        >(undefined);
        /** Height of the hidden mirror text, measured via onLayout. */
        const [contentHeight, setContentHeight] = useState<number | undefined>(
            undefined
        );
        /** Mirror of the input's text for uncontrolled usage. */
        const [internalText, setInternalText] = useState(
            () => props.value ?? props.defaultValue ?? ''
        );
        const text = props.value ?? internalText;

        const field = useFieldBehavior({
            feedback,
            validation,
            defaultVariant: defaults.feedbackVariant,
            onChangeText: (next) => {
                setInternalText(next);
                onChangeText?.(next);
            },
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

        // Height in whole lines; the probe measurement falls back to an
        // estimate for the frames before the first layout pass. Content is
        // measured from a hidden mirror of the text (iOS Fabric does not emit
        // onContentSizeChange while the input has a fixed height).
        const typography = pickTypography(styles.input);
        /** The measuring texts must scale exactly like the input. */
        const fontScaling = {
            allowFontScaling: props.allowFontScaling,
            maxFontSizeMultiplier: props.maxFontSizeMultiplier,
        };
        const lineHeight =
            measuredLineHeight ??
            (typography.fontSize ?? tokens.fontSize) * 1.4;
        const growEnabled = grow || maxLines !== undefined;
        let lines = numLines;
        if (growEnabled && contentHeight !== undefined) {
            lines = Math.max(numLines, Math.round(contentHeight / lineHeight));
            if (maxLines !== undefined) {
                lines = Math.min(lines, maxLines);
            }
        }
        const inputHeight =
            lines * lineHeight + 2 * tokens.paddingY + 2 * tokens.borderWidth;

        /** Slots render in a fixed order (header → input → feedback). */
        const slots = extractOnlySlots('TextArea', children, {
            Header: TextAreaHeader,
            Input: TextAreaInput,
            Feedback: TextAreaFeedback,
        });

        return (
            <ContextProvider
                value={{
                    styles,
                    tokens,
                    inputHeight,
                    inputProps: {
                        ...buildFieldInputProps({
                            props,
                            disabled,
                            accessibilityState,
                            placeholderColor: tokens.placeholderColor,
                            handlers: field.handlers,
                        }),
                        multiline: true,
                    },
                    validationMessage: field.validationMessage,
                    message: field.message,
                    variant: field.variant,
                }}
            >
                <Animated.View style={styles.container}>
                    {/* Invisible probe: one line of the input's font. */}
                    <CappedText
                        {...fontScaling}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                        numberOfLines={1}
                        onLayout={(event) =>
                            setMeasuredLineHeight(
                                event.nativeEvent.layout.height
                            )
                        }
                        style={{
                            position: 'absolute',
                            opacity: 0,
                            pointerEvents: 'none',
                            ...typography,
                        }}
                    >
                        Ag
                    </CappedText>
                    {/* Invisible mirror: the input's text at its content
                        width; its layout height drives growth. The zero-width
                        space keeps a trailing newline measurable. */}
                    {growEnabled && (
                        <CappedText
                            {...fontScaling}
                            accessibilityElementsHidden
                            importantForAccessibility="no-hide-descendants"
                            onLayout={(event) =>
                                setContentHeight(
                                    event.nativeEvent.layout.height
                                )
                            }
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: tokens.borderWidth,
                                right: tokens.borderWidth,
                                paddingHorizontal: tokens.paddingX,
                                opacity: 0,
                                pointerEvents: 'none',
                                ...typography,
                            }}
                        >
                            {text}
                            {'\u200B'}
                        </CappedText>
                    )}
                    {slots.Header ??
                        (header !== undefined && (
                            <TextAreaHeader>{header}</TextAreaHeader>
                        ))}
                    {slots.Input ?? <TextAreaInput />}
                    {slots.Feedback ?? (
                        <TextAreaFeedback>
                            {field.feedbackMessage}
                        </TextAreaFeedback>
                    )}
                </Animated.View>
            </ContextProvider>
        );
    }

    return Object.assign(TextAreaRoot, {
        Header: TextAreaHeader,
        Input: TextAreaInput,
        Feedback: TextAreaFeedback,
    });
}
