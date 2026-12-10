import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { HStack, useWizard, type WizardProps } from 'rn-cuic';
import { withRenderContainer } from '../helpers/render-container';
import {
    Button,
    Chip,
    Chips,
    ProgressIndicator,
    Surface,
    Text,
    TextField,
    Wizard,
} from '../helpers/ui';

const meta = {
    title: 'Flows/Wizard',
    component: Wizard,
    decorators: [withRenderContainer],
    args: {
        step: 0,
        onStepChange: () => {},
        onComplete: () => {},
    },
    argTypes: {
        // A change slides there like goTo.
        step: { control: 'number' },
        onStepChange: { action: 'stepChange' },
        onComplete: { action: 'complete' },
    },
} satisfies Meta<typeof Wizard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Dots fed by the surrounding wizard through `useWizard()`. */
function WizardProgress() {
    const { step, steps } = useWizard();
    return <ProgressIndicator step={step} steps={steps} />;
}

/** Back/Next row; Next fires `onComplete` on the last step. */
function WizardNav() {
    const { isFirst, isLast, next, back } = useWizard();
    return (
        <HStack justify="space-between">
            <Button
                text="Back"
                variant="outline"
                shape="hug"
                size="s"
                disabled={isFirst}
                onPress={back}
            />
            <Button text={isLast ? 'Finish' : 'Next'} size="s" onPress={next} />
        </HStack>
    );
}

const stepStyle = { gap: 8 };

/**
 * Non-step children render in place around the step area: dots above,
 * navigation below. Steps of different heights animate the step area.
 */
export const Default: Story = {
    render: (args) => (
        <Wizard {...args}>
            <WizardProgress />
            <Wizard.Step style={stepStyle}>
                <Text variant="title">Welcome</Text>
                <Text>Next slides the following step in from the right.</Text>
            </Wizard.Step>
            <Wizard.Step style={stepStyle}>
                <Text variant="title">A taller step</Text>
                <Text>
                    The step area grows to fit this step and the navigation
                    below glides down with it.
                </Text>
                <Text>Back slides the previous step in from the left.</Text>
                <Text variant="caption">Only the active step is mounted.</Text>
            </Wizard.Step>
            <Wizard.Step style={stepStyle}>
                <Text variant="title">Done</Text>
                <Text>Finish fires onComplete.</Text>
            </Wizard.Step>
            <WizardNav />
        </Wizard>
    ),
};

function OutsideProgressDemo(args: WizardProps) {
    const [step, setStep] = useState(args.step ?? 0);
    return (
        <View style={{ gap: 32 }}>
            <ProgressIndicator
                step={step}
                steps={3}
                style={{ alignSelf: 'center' }}
            />
            <Wizard
                {...args}
                onStepChange={(next) => {
                    setStep(next);
                    args.onStepChange?.(next);
                }}
            >
                {['One', 'Two', 'Three'].map((title) => (
                    <Wizard.Step key={title}>
                        <Text variant="title">{title}</Text>
                    </Wizard.Step>
                ))}
                <WizardNav />
            </Wizard>
        </View>
    );
}

/**
 * The indicator lives outside the wizard: the parent mirrors the step
 * through `onStepChange`. Steps may also be mapped from an array.
 */
export const OutsideProgress: Story = {
    render: (args) => <OutsideProgressDemo {...args} />,
};

const sections = ['Details', 'Hours', 'Contact'];

function OutsideNavigationDemo(args: WizardProps) {
    const [step, setStep] = useState(args.step ?? 0);
    return (
        <View style={{ gap: 16 }}>
            <Chips
                layout="horizontal"
                value={step}
                onChange={(next) => {
                    // Tapping the selected chip deselects it; keep the step.
                    if (typeof next === 'number') setStep(next);
                }}
            >
                {sections.map((title, index) => (
                    <Chip key={title} value={index} text={title} />
                ))}
            </Chips>
            <Wizard
                {...args}
                step={step}
                onStepChange={(next) => {
                    setStep(next);
                    args.onStepChange?.(next);
                }}
            >
                {sections.map((title) => (
                    <Wizard.Step key={title}>
                        <Text variant="title">{title}</Text>
                    </Wizard.Step>
                ))}
                <WizardNav />
            </Wizard>
        </View>
    );
}

/**
 * Chips outside the wizard set its `step` prop; a change slides in from
 * the side it lies on. Back/Next still work and keep the chips in sync
 * through `onStepChange`.
 */
export const OutsideNavigation: Story = {
    render: (args) => <OutsideNavigationDemo {...args} />,
};

/** Step content can call the hook; the Wizard.Step itself stays a direct child. */
function Summary({ name }: { name: string }) {
    const { goTo } = useWizard();
    return (
        <>
            <Text variant="title">Hello, {name || 'stranger'}</Text>
            <Button text="Edit name" variant="text" onPress={() => goTo(0)} />
        </>
    );
}

function FormDemo(args: WizardProps) {
    // Lifted: the name step unmounts while the summary is shown.
    const [name, setName] = useState('');
    return (
        <Wizard {...args}>
            <WizardProgress />
            <Wizard.Step>
                <TextField
                    header="Name"
                    placeholder="Your name"
                    value={name}
                    onChangeText={setName}
                />
            </Wizard.Step>
            <Wizard.Step style={stepStyle}>
                <Summary name={name} />
            </Wizard.Step>
            <WizardNav />
        </Wizard>
    );
}

/**
 * Form state is lifted to the parent so it survives step changes;
 * `goTo` jumps back and slides in the matching direction.
 */
export const Form: Story = {
    render: (args) => <FormDemo {...args} />,
};

/**
 * Full-screen steps are pure styling: `flex: 1` on the wizard, the
 * viewport and every step.
 */
export const FullScreenSteps: Story = {
    render: (args) => (
        <Wizard
            {...args}
            style={{ flex: 1 }}
            styleOverrides={{ viewport: { flex: 1 }, step: { flex: 1 } }}
        >
            {(['first', 'second', 'third'] as const).map((elevation) => (
                <Wizard.Step key={elevation}>
                    <Surface
                        variant="contained"
                        elevation={elevation}
                        style={{
                            flex: 1,
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <Text variant="title">{elevation}</Text>
                    </Surface>
                </Wizard.Step>
            ))}
            <WizardNav />
            <View style={{ alignItems: 'center' }}>
                <WizardProgress />
            </View>
        </Wizard>
    ),
};
