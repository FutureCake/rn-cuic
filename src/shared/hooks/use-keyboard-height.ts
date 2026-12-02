import {
    KeyboardController,
    useKeyboardHandler,
} from 'react-native-keyboard-controller';
import { useSharedValue } from 'react-native-reanimated';

/**
 * The keyboard's height as a UI-thread shared value, tracked frame by frame.
 * On iOS useReanimatedKeyboardAnimation only sets its final value and leans
 * on the system's implicit keyboard animation, which some keyboards (e.g.
 * number-pad) skip, making followers jump. Seeded from the current state so
 * a component mounted while the keyboard is open starts above it.
 */
export function useKeyboardHeight() {
    const keyboardHeight = useSharedValue(KeyboardController.state().height);
    useKeyboardHandler(
        {
            onMove: (event) => {
                'worklet';
                keyboardHeight.value = event.height;
            },
            onInteractive: (event) => {
                'worklet';
                keyboardHeight.value = event.height;
            },
            onEnd: (event) => {
                'worklet';
                keyboardHeight.value = event.height;
            },
        },
        []
    );
    return keyboardHeight;
}
