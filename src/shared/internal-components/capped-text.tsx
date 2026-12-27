import type { ComponentProps } from 'react';
import type { TextProps } from 'react-native';
import Animated from 'react-native-reanimated';
import { useMaxFontSizeMultiplier } from '../contexts/max-font-size-multiplier';
import { AnimatedTextInput } from '../libs/reanimated';

/** The native prop type: a plain number, never a shared value. */
type Capped<Props> = Omit<Props, 'maxFontSizeMultiplier'> &
    Pick<TextProps, 'maxFontSizeMultiplier'>;

/**
 * Text primitives that follow the createUI instance's `maxFontSizeMultiplier`.
 * Components render their text through these instead of using Animated.Text or
 * AnimatedTextInput directly.
 */
export function CappedText({
    maxFontSizeMultiplier,
    ...props
}: Capped<ComponentProps<typeof Animated.Text>>) {
    const cap = useMaxFontSizeMultiplier(maxFontSizeMultiplier);
    return <Animated.Text {...props} maxFontSizeMultiplier={cap} />;
}

export function CappedTextInput({
    maxFontSizeMultiplier,
    ...props
}: Capped<ComponentProps<typeof AnimatedTextInput>>) {
    const cap = useMaxFontSizeMultiplier(maxFontSizeMultiplier);
    return <AnimatedTextInput {...props} maxFontSizeMultiplier={cap} />;
}
