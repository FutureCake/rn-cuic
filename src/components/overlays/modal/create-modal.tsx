import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useKeyboardHeight } from '../../../shared/hooks/use-keyboard-height';
import { AnimatedPressable } from '../../../shared/libs/reanimated';
import { extractSingletonSlots } from '../../../shared/utils/extract-singleton-slots';
import {
    backdropEntering,
    backdropExiting,
    cardEntering,
    cardExiting,
} from './animations';
import { ContextProvider } from './context';
import { ModalContent } from './slots/content';
import { ModalFooter } from './slots/footer';
import { ModalHeader } from './slots/header';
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
    // overflow to the scroll view (header and footer keep their height);
    // clips it to the rounded border.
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
    function ModalRoot({
        onClose,
        closeOnPressOutside = true,
        backdrop = true,
        animateWithKeyboard = true,
        minWidth,
        maxWidth,
        minHorizontalSpacing,
        gap,
        topSafeArea: topSafeAreaProp,
        bottomSafeArea: bottomSafeAreaProp,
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
                    gap !== undefined && { gap },
                    styleOverrides?.card,
                    style,
                ],
            },
        });
        const { marginX, backdropOpacity } = tokens;
        const topSafeArea = topSafeAreaProp ?? tokens.topSafeArea;
        const bottomSafeArea = bottomSafeAreaProp ?? tokens.bottomSafeArea;

        // Children are slot elements only, rendered in a fixed order
        // (header → content → footer); each slot is a singleton.
        const { slots, rest } = extractSingletonSlots('Modal', children, {
            Header: ModalHeader,
            Content: ModalContent,
            Footer: ModalFooter,
        });
        if (__DEV__ && rest.length > 0) {
            console.warn(
                'Modal: children must be Modal.Header, Modal.Content or Modal.Footer slots; other children are ignored.'
            );
        }
        if (__DEV__ && slots.Content === undefined) {
            console.warn('Modal: a Modal.Content child is required.');
        }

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
            <ContextProvider value={{ styles, tokens }}>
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
                        {slots.Header}
                        <Animated.ScrollView
                            style={structural.scroll}
                            // Only bounce when the content actually overflows.
                            alwaysBounceVertical={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            {slots.Content}
                        </Animated.ScrollView>
                        {slots.Footer}
                    </Animated.View>
                </Animated.View>
            </ContextProvider>
        );
    }

    return Object.assign(ModalRoot, {
        Header: ModalHeader,
        Content: ModalContent,
        Footer: ModalFooter,
    });
}
