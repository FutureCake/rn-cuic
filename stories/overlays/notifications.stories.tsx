import type { Decorator, Meta, StoryObj } from '@storybook/react-native';
import { useRef } from 'react';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import type { NotificationsProps } from 'rn-cuic';
import { withRenderContainer } from '../helpers/render-container';
import { Button, Notifications } from '../helpers/ui';

/** Gesture infrastructure the swipe-to-dismiss needs at runtime. */
const withGestures: Decorator = (Story) => (
    <GestureHandlerRootView style={{ flex: 1 }}>
        <Story />
    </GestureHandlerRootView>
);

const meta = {
    title: 'Overlays/Notifications',
    component: Notifications,
    decorators: [withRenderContainer, withGestures],
    args: {
        position: 'top',
        duration: 4000,
        closable: true,
        maxVisible: 3,
        theme: 'light',
    },
    argTypes: {
        position: { control: 'select', options: ['top', 'bottom'] },
        duration: { control: 'number' },
        closable: { control: 'boolean' },
        maxVisible: { control: 'number' },
        theme: { control: 'select', options: ['light', 'dark'] },
    },
} satisfies Meta<typeof Notifications>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The host renders once and fills its parent; the buttons call the static
 * `Notifications.show` — which works the same from outside React.
 */
function Demo({
    children,
    ...props
}: NotificationsProps & { children: React.ReactNode }) {
    return (
        <View style={{ flex: 1 }}>
            <View style={{ flex: 1, justifyContent: 'center', gap: 12 }}>
                {children}
                <Button
                    text="Dismiss all"
                    variant="outline"
                    onPress={Notifications.dismissAll}
                />
            </View>
            <Notifications {...props} />
        </View>
    );
}

/** One button per variant; extra taps stack, past maxVisible the oldest goes. */
export const Variants: Story = {
    render: (args) => (
        <Demo {...args}>
            {(['info', 'success', 'warning', 'error'] as const).map(
                (variant) => (
                    <Button
                        key={variant}
                        text={variant}
                        onPress={() =>
                            Notifications.show({
                                variant,
                                message: `This is a ${variant} notification.`,
                            })
                        }
                    />
                )
            )}
        </Demo>
    ),
};

/**
 * Bottom stack: the newest bar sits against the bottom edge; swipe a bar
 * down to dismiss it.
 */
export const Bottom: Story = {
    args: { position: 'bottom' },
    render: Variants.render,
};

/**
 * Per-call options: a sticky bar without a close button (dismissed by
 * swiping or `dismiss`), and a pressable bar that reports its dismiss
 * reason.
 */
export const Options: Story = {
    render: (args) => (
        <Demo {...args}>
            <Button
                text="Sticky, no close button"
                onPress={() =>
                    Notifications.show({
                        variant: 'warning',
                        message: 'Stays until swiped away.',
                        duration: Infinity,
                        closable: false,
                    })
                }
            />
            <Button
                text="Pressable"
                onPress={() =>
                    Notifications.show({
                        message: 'Tap me; I stay until my timer ends.',
                        onPress: () => console.log('notification pressed'),
                        onDismiss: (reason) =>
                            console.log('notification dismissed:', reason),
                    })
                }
            />
        </Demo>
    ),
};

/**
 * Showing the same id updates the visible bar in place and restarts its
 * timer instead of stacking a duplicate.
 */
export const UpdateById: Story = {
    render: (args) => {
        function UploadDemo() {
            const progress = useRef(0);
            return (
                <Button
                    text="Upload progress +25%"
                    onPress={() => {
                        progress.current += 25;
                        const done = progress.current >= 100;
                        Notifications.show({
                            id: 'upload',
                            variant: done ? 'success' : 'info',
                            message: done
                                ? 'Upload complete.'
                                : `Uploading… ${progress.current}%`,
                        });
                        if (done) progress.current = 0;
                    }}
                />
            );
        }
        return (
            <Demo {...args}>
                <UploadDemo />
            </Demo>
        );
    },
};

/**
 * Custom content replaces the text inside the styled bar; the render
 * function receives the resolved tokens, message style, variant and a
 * dismiss callback. The message is still announced to screen readers.
 */
export const CustomContent: Story = {
    render: (args) => (
        <Demo {...args}>
            <Button
                text="Custom content"
                onPress={() =>
                    Notifications.show({
                        variant: 'success',
                        message: 'Anna liked your post.',
                        content: ({ tokens, style, dismiss }) => (
                            <View style={{ gap: 4 }}>
                                <Text style={style}>Anna liked your post</Text>
                                <Text
                                    style={{ color: tokens.borderColor }}
                                    onPress={dismiss}
                                >
                                    Mark as seen
                                </Text>
                            </View>
                        ),
                    })
                }
            />
        </Demo>
    ),
};

/** Slot-aware overrides restyle every bar and the stack spacing. */
export const StyleOverrides: Story = {
    args: {
        styleOverrides: {
            viewport: { gap: 4 },
            bar: { borderRadius: 999, borderWidth: 2 },
            message: { letterSpacing: 0.5 },
        },
    },
    render: Variants.render,
};
