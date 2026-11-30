import { usePressedState } from '../../../shared/hooks/use-pressed-state';
import { AnimatedPressable } from '../../../shared/libs/reanimated';
import { hasSlot } from '../../../shared/utils/has-slot';
import { ContextProvider } from './context';
import { ChipClose } from './slots/close';
import { ChipIcon } from './slots/icon';
import { ChipText } from './slots/text';
import type { ChipBuilderOptions, ChipProps } from './types';

/**
 * Bind shared behavior to the configured defaults and style hooks; the slot
 * parts are shared and resolve the nearest Chip root's context.
 */
export function createChip<
    Variant extends string,
    Size extends string,
    Theme extends string,
>({ defaults, useStyles, useTheme }: ChipBuilderOptions<Variant, Size, Theme>) {
    function ChipRoot<Value>({
        text,
        icon,
        showIcon = 'always',
        onClose,
        closeIcon,
        closeAccessibilityLabel,
        children,
        value,
        variant = defaults.variant,
        size = defaults.size,
        theme: themeProp,
        selected = false,
        onChange,
        disabled = false,
        onPress,
        onPressIn,
        onPressOut,
        onLongPress,
        accessibilityState,
        accessibilityRole,
        styleOverrides,
        ...props
    }: ChipProps<Variant, Size, Theme, Value>) {
        const { theme: ambientTheme } = useTheme();
        const theme = themeProp ?? ambientTheme;
        const press = usePressedState({ disabled, onPressIn, onPressOut });
        const showsShorthandIcon =
            icon !== undefined && (showIcon === 'always' || selected);
        const hasExplicitIcon = hasSlot(children, ChipIcon);
        const hasExplicitText = hasSlot(children, ChipText);
        const hasExplicitClose = hasSlot(children, ChipClose);
        const { styles, tokens } = useStyles({
            influences: { variant, size, theme },
            states: { selected, pressed: press.pressed, disabled },
            structure: {
                hasIcon: showsShorthandIcon || hasExplicitIcon,
                hasText: text !== undefined || hasExplicitText,
                hasClose: onClose !== undefined || hasExplicitClose,
            },
            overrides: styleOverrides,
        });
        /** No interaction handlers → static display item. */
        const interactive =
            onChange !== undefined ||
            onPress !== undefined ||
            onPressIn !== undefined ||
            onPressOut !== undefined ||
            onLongPress !== undefined;

        return (
            <ContextProvider
                value={{
                    styles,
                    tokens,
                    selected,
                    pressed: press.pressed,
                    disabled,
                    onClose,
                }}
            >
                <AnimatedPressable
                    {...props}
                    disabled={interactive ? disabled : undefined}
                    accessibilityRole={
                        accessibilityRole ?? (interactive ? 'checkbox' : 'text')
                    }
                    accessibilityState={
                        interactive
                            ? {
                                  ...accessibilityState,
                                  checked: selected,
                                  disabled,
                              }
                            : {
                                  ...accessibilityState,
                                  selected: selected || undefined,
                              }
                    }
                    onLongPress={onLongPress}
                    onPress={
                        interactive
                            ? (event) => {
                                  onChange?.(
                                      !selected,
                                      value ?? (text as Value | undefined)
                                  );
                                  onPress?.(event);
                              }
                            : undefined
                    }
                    onPressIn={interactive ? press.onPressIn : undefined}
                    onPressOut={interactive ? press.onPressOut : undefined}
                    style={styles.container}
                >
                    {showsShorthandIcon && !hasExplicitIcon && (
                        <ChipIcon source={icon} />
                    )}
                    {children}
                    {text !== undefined && !hasExplicitText && (
                        <ChipText>{text}</ChipText>
                    )}
                    {onClose !== undefined && !hasExplicitClose && (
                        <ChipClose
                            source={closeIcon}
                            accessibilityLabel={closeAccessibilityLabel}
                        />
                    )}
                </AnimatedPressable>
            </ContextProvider>
        );
    }

    return Object.assign(ChipRoot, {
        Text: ChipText,
        Icon: ChipIcon,
        Close: ChipClose,
    });
}
