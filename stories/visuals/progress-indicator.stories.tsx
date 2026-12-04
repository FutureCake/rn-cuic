import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { HStack, type ProgressIndicatorProps } from 'rn-cuic';
import { withRenderContainer } from '../helpers/render-container';
import { Button, ProgressIndicator, Surface } from '../helpers/ui';

const meta = {
    title: 'Visuals/ProgressIndicator',
    component: ProgressIndicator,
    decorators: [withRenderContainer],
    args: {
        step: 1,
        steps: 4,
        theme: 'light',
    },
    argTypes: {
        step: { control: 'number' },
        steps: { control: 'number' },
        animationDelay: { control: 'number' },
        theme: { control: 'select', options: ['light', 'dark'] },
    },
} satisfies Meta<typeof ProgressIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

function SteppingDemo(args: ProgressIndicatorProps) {
    const [step, setStep] = useState(0);
    return (
        <View style={{ gap: 24, alignItems: 'center' }}>
            <ProgressIndicator {...args} step={step} />
            <HStack spacing={12}>
                <Button
                    text="Back"
                    variant="outline"
                    shape="hug"
                    size="s"
                    disabled={step === 0}
                    onPress={() => setStep(step - 1)}
                />
                <Button
                    text="Next"
                    shape="hug"
                    size="s"
                    disabled={step === args.steps - 1}
                    onPress={() => setStep(step + 1)}
                />
            </HStack>
        </View>
    );
}

/** Stepping animates the pill's width and color between dots. */
export const Stepping: Story = {
    render: (args) => <SteppingDemo {...args} />,
};

/** Light dots on a dark surface. */
export const Dark: Story = {
    args: { theme: 'dark' },
    render: (args) => (
        <Surface theme="dark" elevation="ground" padding={16}>
            <ProgressIndicator {...args} />
        </Surface>
    ),
};

/** Slot overrides restyle the row and dots; activeDot layers over dot. */
export const StyleOverrides: Story = {
    args: {
        styleOverrides: {
            container: { gap: 4 },
            dot: { width: 6, height: 6 },
            activeDot: { width: 16, backgroundColor: '#4f46e5' },
        },
    },
};
