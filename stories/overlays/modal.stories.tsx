import type { Decorator, Meta, StoryObj } from '@storybook/react-native';
import { useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import type { ModalProps } from 'rn-cuic';
import { withRenderContainer } from '../helpers/render-container';
import { Button, Modal, TextField } from '../helpers/ui';

/** Keyboard infrastructure the modal needs to avoid the keyboard. */
const withKeyboard: Decorator = (Story) => (
    <KeyboardProvider>
        <Story />
    </KeyboardProvider>
);

const meta = {
    title: 'Overlays/Modal',
    component: Modal,
    decorators: [withRenderContainer, withKeyboard],
    args: {
        backdrop: true,
        animateWithKeyboard: true,
        closeOnPressOutside: true,
        theme: 'light',
        onClose: () => {},
    },
    argTypes: {
        backdrop: { control: 'boolean' },
        closeOnPressOutside: { control: 'boolean' },
        animateWithKeyboard: { control: 'boolean' },
        minWidth: { control: 'number' },
        maxWidth: { control: 'number' },
        minHorizontalSpacing: { control: 'number' },
        gap: { control: 'number' },
        topSafeArea: { control: 'number' },
        bottomSafeArea: { control: 'number' },
        theme: { control: 'select', options: ['light', 'dark'] },
        onClose: { action: 'closed' },
    },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Mount-controlled wrapper: a button mounts the modal, onClose unmounts it
 * after the exit animation.
 */
function ModalDemo({
    children,
    ...props
}: Partial<ModalProps> & { children?: ReactNode }) {
    const [open, setOpen] = useState(false);
    return (
        <View style={{ flex: 1 }}>
            <Button text="Open modal" onPress={() => setOpen(true)} />
            {open && (
                <Modal
                    {...props}
                    onClose={() => {
                        setOpen(false);
                        props.onClose?.();
                    }}
                >
                    {children}
                </Modal>
            )}
        </View>
    );
}

/** Children are slots only; Modal.Content is required. */
export const Default: Story = {
    render: (args) => (
        <ModalDemo {...args}>
            <Modal.Content>
                <Text style={{ fontSize: 17, fontWeight: '600' }}>
                    Hello from the modal
                </Text>
                <Text>
                    It fades and slides in from below; press outside the card to
                    dismiss it.
                </Text>
            </Modal.Content>
        </ModalDemo>
    ),
};

/**
 * Header and footer stay pinned while only the content scrolls; `gap`
 * spaces the slots that are present (overrides the `gap` token).
 */
export const HeaderAndFooter: Story = {
    args: { gap: 12 },
    render: (args) => {
        function Demo() {
            const [open, setOpen] = useState(false);
            return (
                <View style={{ flex: 1 }}>
                    <Button text="Open modal" onPress={() => setOpen(true)} />
                    {open && (
                        <Modal {...args} onClose={() => setOpen(false)}>
                            <Modal.Header>
                                <Text
                                    style={{ fontSize: 17, fontWeight: '600' }}
                                >
                                    Terms of service
                                </Text>
                            </Modal.Header>
                            <Modal.Content>
                                {Array.from({ length: 40 }, (_, i) => (
                                    <Text key={i} style={{ marginVertical: 4 }}>
                                        Clause {i + 1}: scrolls between the
                                        pinned header and footer.
                                    </Text>
                                ))}
                            </Modal.Content>
                            <Modal.Footer>
                                <Button
                                    text="Accept"
                                    onPress={() => setOpen(false)}
                                />
                            </Modal.Footer>
                        </Modal>
                    )}
                </View>
            );
        }
        return <Demo />;
    },
};

/** Render-function children receive the resolved tokens and merged style. */
export const SlotRenderFunction: Story = {
    render: (args) => (
        <ModalDemo {...args}>
            <Modal.Header>
                {({ tokens, style }) => (
                    <View style={[style, { paddingBottom: tokens.gap / 2 }]}>
                        <Text style={{ fontWeight: '600' }}>
                            Styled from the resolved tokens
                        </Text>
                    </View>
                )}
            </Modal.Header>
            <Modal.Content>
                <Text>The header above came from a render function.</Text>
            </Modal.Content>
        </ModalDemo>
    ),
};

/** No scrim, but pressing outside still closes via closeOnPressOutside. */
export const WithoutBackdrop: Story = {
    args: { backdrop: false },
    render: (args) => (
        <ModalDemo {...args}>
            <Modal.Content>
                <Text>No scrim renders behind this card.</Text>
            </Modal.Content>
        </ModalDemo>
    ),
};

/**
 * With closeOnPressOutside off the modal only closes through its own
 * content — unmounting plays the exit animation automatically.
 */
export const ExplicitClose: Story = {
    args: { closeOnPressOutside: false },
    render: (args) => {
        function Demo() {
            const [open, setOpen] = useState(false);
            return (
                <View style={{ flex: 1 }}>
                    <Button text="Open modal" onPress={() => setOpen(true)} />
                    {open && (
                        <Modal {...args} onClose={() => setOpen(false)}>
                            <Modal.Content>
                                <Text>
                                    Pressing outside does nothing; use the
                                    button.
                                </Text>
                            </Modal.Content>
                            <Modal.Footer>
                                <Button
                                    text="Close"
                                    onPress={() => setOpen(false)}
                                />
                            </Modal.Footer>
                        </Modal>
                    )}
                </View>
            );
        }
        return <Demo />;
    },
};

/**
 * The card hugs its content; the sizing props clamp it per instance —
 * minWidth stops it collapsing around short content, maxWidth caps it and
 * minHorizontalSpacing keeps the edge gap.
 */
export const Sizing: Story = {
    args: { minWidth: 280, maxWidth: 320, minHorizontalSpacing: 32 },
    render: (args) => (
        <ModalDemo {...args}>
            <Modal.Content>
                <Text>Short.</Text>
            </Modal.Content>
        </ModalDemo>
    ),
};

/** Slot-aware overrides restyle the backdrop, card and slots. */
export const StyleOverrides: Story = {
    render: (args) => (
        <ModalDemo
            {...args}
            styleOverrides={{
                backdrop: { backgroundColor: '#1e1b4b' },
                card: {
                    borderRadius: 4,
                    borderWidth: 2,
                    borderColor: '#4f46e5',
                },
                header: {
                    borderBottomWidth: 1,
                    borderColor: '#4f46e5',
                    paddingBottom: 8,
                },
            }}
        >
            <Modal.Header>
                <Text style={{ fontWeight: '600' }}>Indigo</Text>
            </Modal.Header>
            <Modal.Content>
                <Text>A square-ish indigo take on the same card.</Text>
            </Modal.Content>
        </ModalDemo>
    ),
};

/**
 * Focusing the field moves the card up so it stays centered in the space
 * left above the keyboard (minus the safe areas). When the card no longer
 * fits it shrinks and only its content scrolls.
 */
export const WithKeyboard: Story = {
    render: (args) => (
        <ModalDemo {...args}>
            <Modal.Header>
                <Text style={{ fontSize: 17, fontWeight: '600' }}>
                    Feedback
                </Text>
            </Modal.Header>
            <Modal.Content>
                {Array.from({ length: 6 }, (_, i) => (
                    <Text key={i} style={{ marginVertical: 8 }}>
                        Paragraph {i + 1}: filler content so the card overflows
                        once the keyboard takes up part of the screen.
                    </Text>
                ))}
                <TextField header="Comment" placeholder="Start typing…" />
            </Modal.Content>
        </ModalDemo>
    ),
};

/**
 * Per-instance safe areas override the tokens: the card keeps 120pt from
 * the top and 80pt from the bottom (or the keyboard), scrolling whatever
 * no longer fits.
 */
export const SafeAreas: Story = {
    args: { topSafeArea: 120, bottomSafeArea: 80 },
    render: (args) => (
        <ModalDemo {...args}>
            <Modal.Content>
                {Array.from({ length: 30 }, (_, i) => (
                    <Text key={i} style={{ marginVertical: 4 }}>
                        Row {i + 1}
                    </Text>
                ))}
                <TextField header="Comment" placeholder="Start typing…" />
            </Modal.Content>
        </ModalDemo>
    ),
};
