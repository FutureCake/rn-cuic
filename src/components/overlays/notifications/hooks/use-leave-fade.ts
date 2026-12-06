import { useEffect } from 'react';
import {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { timingIn, timingOut } from '../animations';

/**
 * Fades a dismissed bar out in place, then calls `onFaded` so the store can
 * drop it. The bar stays in the layout while fading, so newer bars push it
 * along instead of sliding over it. A bar shown again mid-fade (same id)
 * fades back in. `onFaded` must be stable.
 */
export function useLeaveFade(leaving: boolean, onFaded: () => void) {
    const opacity = useSharedValue(1);

    useEffect(() => {
        opacity.value = leaving
            ? withTiming(0, timingOut, (finished) => {
                  if (finished) scheduleOnRN(onFaded);
              })
            : withTiming(1, timingIn);
    }, [leaving, onFaded, opacity]);

    return useAnimatedStyle(() => ({ opacity: opacity.value }));
}
