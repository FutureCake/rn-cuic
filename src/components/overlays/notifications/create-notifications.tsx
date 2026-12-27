import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
    AccessibilityInfo,
    Platform,
    Pressable,
    StyleSheet,
    View,
    type AccessibilityActionEvent,
} from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { usePressedState } from '../../../shared/hooks/use-pressed-state';
import { CappedText } from '../../../shared/internal-components/capped-text';
import { AnimatedPressable } from '../../../shared/libs/reanimated';
import type { StyleOverrides } from '../../../shared/types';
import { barEntering, barLayout } from './animations';
import { useDismissTimer } from './hooks/use-dismiss-timer';
import { useLeaveFade } from './hooks/use-leave-fade';
import { useSwipeToDismiss } from './hooks/use-swipe-to-dismiss';
import type {
    NotificationPosition,
    NotificationsBuilderOptions,
    NotificationsControls,
    NotificationsProps,
    NotificationsSlotStyles,
} from './types';
import { createNotificationsStore, type NotificationEntry } from './utils';

/** Structural only; visuals belong to the slot styles. */
const structural = StyleSheet.create({
    // Spans the host's parent along one edge; touches between and around
    // the bars fall through to the app behind.
    viewport: {
        position: 'absolute',
        left: 0,
        right: 0,
        pointerEvents: 'box-none',
    },
    // Children are rendered newest first, so the newest bar always sits
    // against the edge.
    top: { top: 0, flexDirection: 'column' },
    bottom: { bottom: 0, flexDirection: 'column-reverse' },
    // The swipe layer centers the bar so `maxWidth` caps it symmetrically.
    drag: { alignItems: 'center' },
    bar: { width: '100%' },
    content: { flex: 1 },
});

/**
 * Bind shared behavior to the configured defaults and style hooks. Each
 * built component owns one notification store: render the host once, then
 * call `show`/`dismiss`/`dismissAll` on the component from anywhere.
 */
export function createNotifications<
    Variant extends string,
    Theme extends string,
>({
    defaults,
    useStyles,
    useTheme,
}: NotificationsBuilderOptions<Variant, Theme>) {
    const store = createNotificationsStore<Variant>();
    let mountedHosts = 0;

    type BarProps = {
        entry: NotificationEntry<Variant>;
        position: NotificationPosition;
        duration: number;
        closable: boolean;
        closeAccessibilityLabel: string;
        theme: Theme;
        styleOverrides?: StyleOverrides<NotificationsSlotStyles>;
    };

    function NotificationBar({
        entry: { id, options, version, leaving },
        position,
        duration: hostDuration,
        closable: hostClosable,
        closeAccessibilityLabel,
        theme,
        styleOverrides,
    }: BarProps) {
        const {
            message,
            content,
            onPress,
            variant = defaults.variant,
            duration = hostDuration,
            closable = hostClosable,
        } = options;
        const interactive = onPress !== undefined;
        const press = usePressedState({
            disabled: !interactive,
            onPressIn: undefined,
            onPressOut: undefined,
        });
        const { styles, tokens } = useStyles({
            influences: { variant, theme },
            states: { pressed: press.pressed },
            overrides: styleOverrides,
        });

        const onTimeout = useCallback(() => store.dismiss(id, 'timeout'), [id]);
        const timer = useDismissTimer(duration, version, onTimeout);
        const swipe = useSwipeToDismiss({
            position,
            leaving,
            onSwipe: () => store.dismiss(id, 'swipe'),
            onHold: timer.hold,
            onRelease: timer.release,
        });
        const close = () => store.dismiss(id, 'close');
        const onFaded = useCallback(() => store.remove(id), [id]);
        const fade = useLeaveFade(leaving, onFaded);

        // Android announces through the live region below; iOS has none, so
        // announce each new or updated message explicitly.
        useEffect(() => {
            if (Platform.OS === 'ios' && message !== undefined) {
                AccessibilityInfo.announceForAccessibility(message);
            }
        }, [message, version]);

        const custom = content !== undefined;
        // A text bar is one accessible element exposing press and close as
        // actions; custom content stays ungrouped so its own controls (and
        // the close button) remain reachable.
        const accessibilityActions = custom
            ? undefined
            : [
                  ...(interactive ? [{ name: 'activate' }] : []),
                  ...(closable
                      ? [{ name: 'dismiss', label: closeAccessibilityLabel }]
                      : []),
              ];
        const onAccessibilityAction = ({
            nativeEvent,
        }: AccessibilityActionEvent) => {
            if (nativeEvent.actionName === 'activate') onPress?.();
            if (nativeEvent.actionName === 'dismiss') close();
        };

        return (
            // A leaving bar keeps its place while it fades, but no longer
            // takes touches or screen reader focus.
            <Animated.View
                entering={barEntering(position)}
                layout={barLayout}
                pointerEvents={leaving ? 'none' : 'auto'}
                accessibilityElementsHidden={leaving}
                importantForAccessibility={
                    leaving ? 'no-hide-descendants' : 'auto'
                }
            >
                <GestureDetector gesture={swipe.gesture}>
                    <Animated.View style={[structural.drag, swipe.style, fade]}>
                        <AnimatedPressable
                            accessible={!custom}
                            accessibilityRole="alert"
                            accessibilityLabel={custom ? undefined : message}
                            accessibilityLiveRegion="polite"
                            accessibilityActions={accessibilityActions}
                            onAccessibilityAction={onAccessibilityAction}
                            onPress={onPress}
                            onPressIn={
                                interactive ? press.onPressIn : undefined
                            }
                            onPressOut={
                                interactive ? press.onPressOut : undefined
                            }
                            style={[structural.bar, styles.bar]}
                        >
                            {custom ? (
                                <View style={structural.content}>
                                    {typeof content === 'function'
                                        ? content({
                                              tokens,
                                              style: styles.message,
                                              variant,
                                              dismiss: close,
                                          })
                                        : content}
                                </View>
                            ) : (
                                <CappedText
                                    style={[structural.content, styles.message]}
                                >
                                    {message}
                                </CappedText>
                            )}
                            {closable && (
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={closeAccessibilityLabel}
                                    hitSlop={8}
                                    onPress={close}
                                >
                                    <CappedText style={styles.close}>
                                        ✕
                                    </CappedText>
                                </Pressable>
                            )}
                        </AnimatedPressable>
                    </Animated.View>
                </GestureDetector>
            </Animated.View>
        );
    }

    function Notifications({
        position = 'top',
        duration = 4000,
        closable = true,
        maxVisible = 3,
        closeAccessibilityLabel = 'Dismiss',
        theme: themeProp,
        styleOverrides,
    }: NotificationsProps<Theme>) {
        const { theme: ambientTheme } = useTheme();
        const theme = themeProp ?? ambientTheme;
        const { styles } = useStyles({
            influences: { variant: defaults.variant, theme },
            overrides: styleOverrides,
        });
        const entries = useSyncExternalStore(
            store.subscribe,
            store.getSnapshot
        );
        // At most maxVisible bars stay active; older ones are dismissed as
        // overflow, oldest first, and fade out while being pushed along.
        useEffect(() => {
            const active = entries.filter((entry) => !entry.leaving);
            active
                .slice(0, Math.max(0, active.length - maxVisible))
                .forEach((entry) => store.dismiss(entry.id, 'overflow'));
        }, [entries, maxVisible]);

        useEffect(() => {
            mountedHosts += 1;
            if (__DEV__ && mountedHosts > 1) {
                console.warn(
                    '[rn-cuic] More than one <Notifications /> host is mounted; every host shows every notification. Render it once.'
                );
            }
            return () => {
                mountedHosts -= 1;
                // No bar is left to finish the fades.
                if (mountedHosts === 0) store.removeLeaving();
            };
        }, []);

        return (
            <Animated.View
                style={[
                    structural.viewport,
                    position === 'top' ? structural.top : structural.bottom,
                    styles.viewport,
                ]}
            >
                {[...entries].reverse().map((entry) => (
                    <NotificationBar
                        key={entry.id}
                        entry={entry}
                        position={position}
                        duration={duration}
                        closable={closable}
                        closeAccessibilityLabel={closeAccessibilityLabel}
                        theme={theme}
                        styleOverrides={styleOverrides}
                    />
                ))}
            </Animated.View>
        );
    }

    // Without a mounted host nothing fades, so dismissed entries go at once.
    const dropUnshown = () => {
        if (mountedHosts === 0) store.removeLeaving();
    };
    const controls: NotificationsControls<Variant> = {
        show: store.show,
        dismiss: (id) => {
            store.dismiss(id, 'programmatic');
            dropUnshown();
        },
        dismissAll: () => {
            store.dismissAll();
            dropUnshown();
        },
    };

    return Object.assign(Notifications, controls);
}
