import type { Meta, StoryObj } from '@storybook/react-native';
import { Text, View } from 'react-native';
import { ZStack } from 'rn-cuic';
import { withRenderContainer } from '../helpers/render-container';

function Card({
    label,
    color,
    height = 72,
}: {
    label: string;
    color: string;
    height?: number;
}) {
    return (
        <View
            style={{
                width: 120,
                height,
                borderRadius: 12,
                backgroundColor: color,
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <Text>{label}</Text>
        </View>
    );
}

const meta = {
    title: 'Layouts/ZStack',
    component: ZStack,
    decorators: [withRenderContainer],
    args: {
        offset: { x: 12, y: 12 },
    },
    argTypes: {
        align: {
            control: 'select',
            options: ['flex-start', 'center', 'flex-end', 'stretch'],
        },
        sizeBy: {
            control: 'select',
            options: ['first', 'last', 'largest'],
        },
    },
} satisfies Meta<typeof ZStack>;

export default meta;
type Story = StoryObj<typeof meta>;

// An array (not a Fragment) so ZStack receives each card as its own layer.
const cards = [
    <Card key="bottom" label="Bottom" color="#e0e7ff" />,
    <Card key="middle" label="Middle" color="#c7d2fe" />,
    <Card key="top" label="Top" color="#a5b4fc" />,
];

export const Staggered: Story = {
    render: (args) => <ZStack {...args}>{cards}</ZStack>,
};

export const Overlay: Story = {
    args: { offset: 0 },
    render: (args) => <ZStack {...args}>{cards}</ZStack>,
};

export const NegativeOffset: Story = {
    args: { offset: { x: -16, y: 8 }, align: 'center' },
    render: (args) => <ZStack {...args}>{cards}</ZStack>,
};

export const Padded: Story = {
    args: { padding: 24, align: 'center' },
    render: (args) => (
        <ZStack {...args} style={{ backgroundColor: '#eef2ff' }}>
            {cards}
        </ZStack>
    ),
};

// Layers of different heights, so it shows which one sizes the stack (the
// tinted box). Switch `sizeBy` to compare: with 'first' the taller layers
// overflow into the text below.
const unevenCards = [
    <Card key="bottom" label="Bottom" color="#e0e7ff" />,
    <Card key="middle" label="Middle" color="#c7d2fe" height={96} />,
    <Card key="top" label="Top" color="#a5b4fc" height={120} />,
];

export const SizeBy: Story = {
    args: { sizeBy: 'last' },
    render: (args) => (
        <View>
            <ZStack {...args} style={{ backgroundColor: '#eef2ff' }}>
                {unevenCards}
            </ZStack>
            <Text>Content after the stack</Text>
        </View>
    ),
};

function Strip({ color }: { color: string }) {
    return (
        <View
            style={{ height: 60, borderRadius: 16, backgroundColor: color }}
        />
    );
}

// Decorative strips behind a card whose height depends on its content. The
// card is the last layer, so it's drawn on top, and 'largest' lets it set
// the stack's height even though the strips come first.
const stackedCards = [
    <Strip key="back" color="#e0e7ff" />,
    <Strip key="middle" color="#c7d2fe" />,
    <View
        key="card"
        style={{ borderRadius: 16, backgroundColor: '#a5b4fc', padding: 16 }}
    >
        <Text>
            This card's content sets the stack's height. Add text and the stack
            grows with it, pushing the content below down.
        </Text>
    </View>,
];

export const StackedCards: Story = {
    args: { sizeBy: 'largest', offset: { y: 40 } },
    render: (args) => (
        <View>
            <ZStack {...args}>{stackedCards}</ZStack>
            <Text>Content after the stack</Text>
        </View>
    ),
};
