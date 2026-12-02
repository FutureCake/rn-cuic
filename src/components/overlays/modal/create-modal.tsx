import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useKeyboardHeight } from '../../../shared/hooks/use-keyboard-height';
import { AnimatedPressable } from '../../../shared/libs/reanimated';
import {
    backdropEntering,
    backdropExiting,
    cardEntering,
    cardExiting,
} from './animations';
import type { ModalBuilderOptions, ModalProps } from './types';

/** Structural only; visuals belong to the slot styles. */
const structural = StyleSheet.create({
    backdrop: { ...StyleSheet.absoluteFill },
    // Centers the card in the space left between the safe areas (and the
    // keyboard); touches outside the card fall through to the overlay
    // pressable behind it.
    wrapper: {
        ...StyleSheet.absoluteFill,
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'box-none',
    },
    // Shrinks to the space left when the content doesn't fit, handing the
    // overflow to the scroll view; clips it to the rounded border.
    card: { flexShrink: 1, overflow: 'hidden' },
    // Hugs the content instead of growing to fill the card.
    scroll: { flexGrow: 0 },
});

/**
 * Bind shared behavior to the configured style hooks. The modal is
 * mount-controlled: it fades/slides in on mount and plays the reverse exit
 * animation automatically when unmounted. `onClose` (fired by the outside
 * press) only asks the parent to unmount it.
 */
export function createModal<Theme extends string>({
    useStyles,
    useTheme,
}: ModalBuilderOptions<Theme>) {
    return function Modal({
        onClose,
        closeOnPressOutside = true,
        backdrop = true,
        animateWithKeyboard = true,
        minWidth,
        maxWidth,
        minHorizontalSpacing,
        children,
        theme: themeProp,
        style,
        styleOverrides,
        ...props
    }: ModalProps<Theme>) {
        const { theme: ambientTheme } = useTheme();
        const theme = themeProp ?? ambientTheme;
        const { styles, tokens } = useStyles({
            influences: { theme },
            overrides: {
                ...styleOverrides,
                // Sizing props beat the token-driven slot values but stay
                // below the styleOverrides/style escape hatches. Only set
                // keys are included so an absent prop can't erase a token.
                card: [
                    minWidth !== undefined && { minWidth },
                    maxWidth !== undefined && { maxWidth },
                    styleOverrides?.card,
                    style,
                ],
            },
        });
        const { marginX, topSafeArea, bottomSafeArea, backdropOpacity } =
            tokens;

        const keyboardHeight = useKeyboardHeight();
        // Lifting the bottom edge of the centering area keeps the card
        // centered in the space above the keyboard, frame by frame.
        const wrapperAnimatedStyle = useAnimatedStyle(() => ({
            paddingBottom:
                bottomSafeArea +
                (animateWithKeyboard ? keyboardHeight.value : 0),
        }));

        const outsideCloses = closeOnPressOutside && onClose !== undefined;
        const showOverlay = backdrop || outsideCloses;

        return (
            <>
                {showOverlay && (
                    <AnimatedPressable
                        accessibilityRole={outsideCloses ? 'button' : undefined}
                        accessibilityLabel={outsideCloses ? 'Close' : undefined}
                        onPress={outsideCloses ? onClose : undefined}
                        entering={
                            backdrop
                                ? backdropEntering(backdropOpacity)
                                : undefined
                        }
                        exiting={
                            backdrop
                                ? backdropExiting(backdropOpacity)
                                : undefined
                        }
                        style={[
                            structural.backdrop,
                            backdrop && styles.backdrop,
                            backdrop && { opacity: backdropOpacity },
                        ]}
                    />
                )}
                <Animated.View
                    style={[
                        structural.wrapper,
                        {
                            paddingHorizontal: minHorizontalSpacing ?? marginX,
                            paddingTop: topSafeArea,
                        },
                        wrapperAnimatedStyle,
                    ]}
                >
                    <Animated.View
                        accessibilityViewIsModal={showOverlay}
                        entering={cardEntering}
                        exiting={cardExiting}
                        {...props}
                        style={[structural.card, styles.card]}
                    >
                        <Animated.ScrollView
                            style={structural.scroll}
                            // Only bounce when the content actually overflows.
                            alwaysBounceVertical={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            {children}
                        </Animated.ScrollView>
                    </Animated.View>
                </Animated.View>
            </>
        );
    };
}
