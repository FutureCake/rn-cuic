import type { Decorator, Meta, StoryObj } from '@storybook/react-native';
import { useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import Animated from 'react-native-reanimated';
import type { BottomSheetProps } from 'rn-cuic';
import { withRenderContainer } from '../helpers/render-container';
import { BottomSheet, Button, TextField } from '../helpers/ui';

/** Gesture + keyboard infrastructure the sheet needs at runtime. */
const withSheetEnvironment: Decorator = (Story) => (
    <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardProvider>
            <Story />
        </KeyboardProvider>
    </GestureHandlerRootView>
);

const meta = {
    title: 'Containers/BottomSheet',
    component: BottomSheet,
    decorators: [withRenderContainer, withSheetEnvironment],
    args: {
        closeOnPressOutside: true,
        backdrop: false,
        theme: 'light',
        onClose: () => {},
    },
    argTypes: {
        closeOnPressOutside: { control: 'boolean' },
        backdrop: { control: 'boolean' },
        minimizedContent: {
            control: 'select',
            options: ['header', 'footer', 'both'],
        },
        initialHeight: { control: 'number' },
        maxHeight: { control: 'number' },
        gap: { control: 'number' },
        topSafeArea: { control: 'number' },
        bottomSafeArea: { control: 'number' },
        bottomSafeAreaMode: {
            control: 'select',
            options: ['padding', 'margin'],
        },
        animateWithKeyboard: { control: 'boolean' },
        minimizedClosable: { control: 'boolean' },
        showHandleOnMinimized: { control: 'boolean' },
        theme: { control: 'select', options: ['light', 'dark'] },
        onClose: { action: 'closed' },
        onExpandedChange: { action: 'expandedChange' },
    },
} satisfies Meta<typeof BottomSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Mount-controlled wrapper: a button mounts/unmounts the sheet (persistent
 * sheets can only be removed by unmounting), onClose also unmounts it.
 */
function SheetDemo({
    children,
    ...props
}: Partial<BottomSheetProps> & { children?: ReactNode }) {
    const [open, setOpen] = useState(false);
    return (
        <View style={{ flex: 1 }}>
            <Button
                text={open ? 'Unmount sheet' : 'Open sheet'}
                onPress={() => setOpen(!open)}
            />
            {open && (
                <BottomSheet
                    {...props}
                    onClose={() => {
                        setOpen(false);
                        props.onClose?.();
                    }}
                >
                    {children}
                </BottomSheet>
            )}
        </View>
    );
}

/** Children are slots only; Content is required. */
export const Default: Story = {
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Content>
                <Text style={{ fontSize: 17, fontWeight: '600' }}>
                    Hello from the sheet
                </Text>
                <Text>
                    Drag the sheet down past a third of its height, fling it, or
                    press outside to dismiss it.
                </Text>
            </BottomSheet.Content>
        </SheetDemo>
    ),
};

/** The scrim is visual only; pressing it still closes via closeOnPressOutside. */
export const WithBackdrop: Story = {
    args: { backdrop: true },
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Content>
                <Text>A dimmed scrim renders behind this sheet.</Text>
            </BottomSheet.Content>
        </SheetDemo>
    ),
};

/**
 * Header and Footer stay pinned while only the content scrolls; the footer
 * sits above the bottom safe area.
 */
export const HeaderAndFooter: Story = {
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Header>
                <Text style={{ fontSize: 17, fontWeight: '600' }}>
                    Pick a time
                </Text>
            </BottomSheet.Header>
            <BottomSheet.Content>
                {Array.from({ length: 40 }, (_, i) => (
                    <Text key={i} style={{ paddingVertical: 6 }}>
                        Slot {i + 1}
                    </Text>
                ))}
            </BottomSheet.Content>
            <BottomSheet.Footer>
                <Button text="Confirm" onPress={() => {}} />
            </BottomSheet.Footer>
        </SheetDemo>
    ),
};

/**
 * minimizedContent="header" makes the Header the minimized content and keeps
 * the sheet persistent by default: the handle is hidden, tapping the header
 * expands, swiping down returns to the minimized state, the screen behind
 * stays interactive, and only unmounting removes the sheet. The footer is
 * revealed as the sheet expands.
 */
export const HeaderAsMinimized: Story = {
    args: { minimizedContent: 'header' },
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Header>
                <Text style={{ fontSize: 17, fontWeight: '600' }}>
                    Now playing — tap to expand
                </Text>
            </BottomSheet.Header>
            <BottomSheet.Content>
                {Array.from({ length: 12 }, (_, i) => (
                    <Text key={i}>Detail row {i + 1}</Text>
                ))}
            </BottomSheet.Content>
            <BottomSheet.Footer>
                <Button text="Queue" onPress={() => {}} />
            </BottomSheet.Footer>
        </SheetDemo>
    ),
};

/**
 * minimizedContent="footer" makes the Footer the minimized content: it stays
 * pinned to the bottom while the header and content slide up above it.
 * Tapping the footer (outside its buttons) expands the sheet.
 */
export const FooterAsMinimized: Story = {
    args: { minimizedContent: 'footer' },
    render: (args) => (
        <SheetDemo {...args} showHandleOnMinimized>
            <BottomSheet.Header>
                <Text style={{ fontSize: 17, fontWeight: '600' }}>
                    Your cart
                </Text>
            </BottomSheet.Header>
            <BottomSheet.Content>
                {Array.from({ length: 12 }, (_, i) => (
                    <Text key={i}>Item {i + 1}</Text>
                ))}
            </BottomSheet.Content>
            <BottomSheet.Footer>
                <Text style={{ fontWeight: '600', paddingBottom: 8 }}>
                    12 items — tap to expand
                </Text>
                <Button text="Checkout" onPress={() => {}} />
            </BottomSheet.Footer>
        </SheetDemo>
    ),
};

/**
 * minimizedContent="both" keeps the Header and the Footer as the minimized
 * content: the header sits above the pinned footer and the content is
 * revealed between them as the sheet expands. Tapping either expands it.
 */
export const HeaderAndFooterAsMinimized: Story = {
    args: { minimizedContent: 'both' },
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Header>
                <Text style={{ fontSize: 17, fontWeight: '600' }}>
                    Your cart — tap to expand
                </Text>
            </BottomSheet.Header>
            <BottomSheet.Content>
                {Array.from({ length: 12 }, (_, i) => (
                    <Text key={i}>Item {i + 1}</Text>
                ))}
            </BottomSheet.Content>
            <BottomSheet.Footer>
                <Button text="Checkout" onPress={() => {}} />
            </BottomSheet.Footer>
        </SheetDemo>
    ),
};

/**
 * minimizedClosable lets the user dismiss a minimized sheet: a small swipe
 * down settles on the minimized state, a larger swipe or fling closes.
 */
export const MinimizedClosable: Story = {
    args: { minimizedContent: 'header', minimizedClosable: true },
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Header>
                <Text style={{ fontWeight: '600' }}>
                    Tap to expand, fling down to close
                </Text>
            </BottomSheet.Header>
            <BottomSheet.Content>
                {Array.from({ length: 12 }, (_, i) => (
                    <Text key={i}>Detail row {i + 1}</Text>
                ))}
            </BottomSheet.Content>
        </SheetDemo>
    ),
};

/** showHandleOnMinimized restores the handle and swipe-up expansion. */
export const MinimizedWithHandle: Story = {
    args: { minimizedContent: 'header', showHandleOnMinimized: true },
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Header>
                <Text style={{ fontWeight: '600' }}>
                    Tap or swipe up to expand
                </Text>
            </BottomSheet.Header>
            <BottomSheet.Content>
                {Array.from({ length: 12 }, (_, i) => (
                    <Text key={i}>Detail row {i + 1}</Text>
                ))}
            </BottomSheet.Content>
        </SheetDemo>
    ),
};

/** An explicit initialHeight defines the minimized snap without minimizedContent. */
export const InitialHeight: Story = {
    args: { initialHeight: 180, maxHeight: 500 },
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Content>
                {Array.from({ length: 16 }, (_, i) => (
                    <Text key={i}>Row {i + 1}</Text>
                ))}
            </BottomSheet.Content>
        </SheetDemo>
    ),
};

/** All slots composed; a composed Handle implies showHandleOnMinimized. */
export const ComposedSlots: Story = {
    args: { minimizedContent: 'header' },
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Handle>
                <Text style={{ paddingBottom: 4 }}>⌃</Text>
            </BottomSheet.Handle>
            <BottomSheet.Header>
                <Text style={{ fontWeight: '600' }}>Minimized summary</Text>
            </BottomSheet.Header>
            <BottomSheet.Content style={{ gap: 8 }}>
                {Array.from({ length: 10 }, (_, i) => (
                    <Text key={i}>Expandable row {i + 1}</Text>
                ))}
            </BottomSheet.Content>
            <BottomSheet.Footer>
                <Text>Pinned footer</Text>
            </BottomSheet.Footer>
        </SheetDemo>
    ),
};

/** Render-function children receive the resolved tokens and merged style. */
export const ContentRenderFunction: Story = {
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Handle />
            <BottomSheet.Content>
                {({ tokens, style }) => (
                    <Animated.View style={style}>
                        <Text style={{ color: String(tokens.handleColor) }}>
                            Styled from the resolved tokens.
                        </Text>
                    </Animated.View>
                )}
            </BottomSheet.Content>
        </SheetDemo>
    ),
};

/**
 * Content taller than the screen (minus topSafeArea) scrolls. Dragging down
 * while scrolled to the top moves the sheet; dragging up from a partly
 * collapsed sheet expands it first, then keeps scrolling.
 */
export const ScrollingContent: Story = {
    args: { topSafeArea: 120 },
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Content>
                {Array.from({ length: 60 }, (_, i) => (
                    <Text key={i} style={{ paddingVertical: 6 }}>
                        Scrollable row {i + 1}
                    </Text>
                ))}
                <TextField header="Note" placeholder="Start typing…" />
            </BottomSheet.Content>
        </SheetDemo>
    ),
};

/** The sheet rises above the keyboard while an input is focused. */
export const KeyboardAvoidance: Story = {
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Content>
                <TextField header="Name" placeholder="Start typing…" />
            </BottomSheet.Content>
        </SheetDemo>
    ),
};

/**
 * bottomSafeAreaMode="margin" lifts the sheet off the screen edge by the
 * bottom safe area instead of padding it inside; the sheet keeps its
 * regular bottom paddingY and sits on the keyboard while that is taller.
 * The prop overrides the `bottomSafeAreaMode` token; the preset's
 * `floating` variant already uses `margin`.
 */
export const SafeAreaAsMargin: Story = {
    args: { bottomSafeAreaMode: 'margin' },
    render: (args) => (
        <SheetDemo {...args}>
            <BottomSheet.Header>
                <Text style={{ fontWeight: '600' }}>
                    Lifted by the safe area
                </Text>
            </BottomSheet.Header>
            <BottomSheet.Content>
                <TextField header="Name" placeholder="Start typing…" />
            </BottomSheet.Content>
            <BottomSheet.Footer>
                <Button text="Save" onPress={() => {}} />
            </BottomSheet.Footer>
        </SheetDemo>
    ),
};

/**
 * The sheet is a bottom-anchored absolute element that clips its content:
 * lift and inset it with bottom/left/right offsets to float it.
 */
export const Lifted: Story = {
    render: (args) => (
        <SheetDemo
            {...args}
            styleOverrides={{
                sheet: {
                    bottom: 24,
                    left: 16,
                    right: 16,
                    borderRadius: 24,
                },
            }}
        >
            <BottomSheet.Content>
                <Text style={{ fontWeight: '600' }}>Floating sheet</Text>
                <Text>Lifted off the screen edge via the sheet style.</Text>
            </BottomSheet.Content>
        </SheetDemo>
    ),
};

export const StyleOverrides: Story = {
    render: (args) => (
        <SheetDemo
            {...args}
            styleOverrides={{
                sheet: { borderTopLeftRadius: 0, borderTopRightRadius: 0 },
                handle: { backgroundColor: 'tomato', width: 80 },
            }}
        >
            <BottomSheet.Content>
                <Text>Square corners and a tomato handle.</Text>
            </BottomSheet.Content>
        </SheetDemo>
    ),
};
