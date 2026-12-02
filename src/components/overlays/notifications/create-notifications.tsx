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
import { AnimatedPressable } from '../../../shared/libs/reanimated';
import type { StyleOverrides } from '../../../shared/types';
import { barEntering, barExiting, barLayout } from './animations';
import { useDismissTimer } from './hooks/use-dismiss-timer';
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
        entry: { id, options, version },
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
            onSwipe: () => store.dismiss(id, 'swipe'),
            onHold: timer.hold,
            onRelease: timer.release,
        });
        const close = () => store.dismiss(id, 'close');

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
            <Animated.View
                entering={barEntering(position)}
                exiting={barExiting(position)}
                layout={barLayout}
            >
                <GestureDetector gesture={swipe.gesture}>
                    <Animated.View style={[structural.drag, swipe.style]}>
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
                                <Animated.Text
                                    style={[structural.content, styles.message]}
                                >
                                    {message}
                                </Animated.Text>
                            )}
                            {closable && (
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={closeAccessibilityLabel}
                                    hitSlop={8}
                                    onPress={close}
                                >
                                    <Animated.Text style={styles.close}>
                                        ✕
                                    </Animated.Text>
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
        const overflow = Math.max(0, entries.length - maxVisible);

        // Only the newest maxVisible render; the rest are dismissed as
        // overflow, oldest first.
        useEffect(() => {
            entries
                .slice(0, overflow)
                .forEach((entry) => store.dismiss(entry.id, 'overflow'));
        }, [entries, overflow]);

        useEffect(() => {
            mountedHosts += 1;
            if (__DEV__ && mountedHosts > 1) {
                console.warn(
                    '[rn-cuic] More than one <Notifications /> host is mounted; every host shows every notification. Render it once.'
                );
            }
            return () => {
                mountedHosts -= 1;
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
                {entries
                    .slice(overflow)
                    .reverse()
                    .map((entry) => (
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

    const controls: NotificationsControls<Variant> = {
        show: store.show,
        dismiss: (id) => store.dismiss(id, 'programmatic'),
        dismissAll: store.dismissAll,
    };

    return Object.assign(Notifications, controls);
}
