import type { Meta, StoryObj } from '@storybook/react-native';
import { Text, View } from 'react-native';
import { HStack } from 'rn-cuic';
import { withRenderContainer } from '../helpers/render-container';

function Box({ label, height = 40 }: { label: string; height?: number }) {
    return (
        <View
            style={{
                height,
                minWidth: 80,
                borderRadius: 8,
                backgroundColor: '#c7d2fe',
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 12,
            }}
        >
            <Text>{label}</Text>
        </View>
    );
}

const meta = {
    title: 'Layouts/HStack',
    component: HStack,
    decorators: [withRenderContainer],
    args: {
        spacing: 12,
    },
    argTypes: {
        align: {
            control: 'select',
            options: ['flex-start', 'center', 'flex-end', 'stretch'],
        },
        justify: {
            control: 'select',
            options: [
                'flex-start',
                'center',
                'flex-end',
                'space-between',
                'space-around',
            ],
        },
    },
} satisfies Meta<typeof HStack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: (args) => (
        <HStack {...args}>
            <Box label="One" />
            <Box label="Two" />
            <Box label="Three" />
        </HStack>
    ),
};

export const PaddingNumber: Story = {
    args: { padding: 24 },
    render: (args) => (
        <HStack {...args} style={{ backgroundColor: '#eef2ff' }}>
            <Box label="Padded" />
            <Box label="padding={24}" />
        </HStack>
    ),
};

export const PaddingXY: Story = {
    args: { padding: { x: 32, y: 8 } },
    render: (args) => (
        <HStack {...args} style={{ backgroundColor: '#eef2ff' }}>
            <Box label="Padded x/y" />
            <Box label="padding={{ x: 32, y: 8 }}" />
        </HStack>
    ),
};

export const PaddingSides: Story = {
    args: { padding: { top: 4, right: 8, bottom: 24, left: 40 } },
    render: (args) => (
        <HStack {...args} style={{ backgroundColor: '#eef2ff' }}>
            <Box label="Padded sides" />
            <Box label="top/right/bottom/left" />
        </HStack>
    ),
};

export const PaddingAxisAndSide: Story = {
    args: { padding: { x: 32, top: 24 } },
    render: (args) => (
        <HStack {...args} style={{ backgroundColor: '#eef2ff' }}>
            <Box label="Side wins over axis" />
            <Box label="padding={{ x: 32, top: 24 }}" />
        </HStack>
    ),
};

export const Aligned: Story = {
    args: { align: 'center', justify: 'space-between' },
    render: (args) => (
        <HStack {...args}>
            <Box label="Left" />
            <Box label="Middle" height={64} />
            <Box label="Right" />
        </HStack>
    ),
};
