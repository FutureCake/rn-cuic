import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { type OTPFieldProps } from 'rn-cuic';
import { withRenderContainer } from '../helpers/render-container';
import { OTPField } from '../helpers/ui';

const meta = {
    title: 'Inputs/OTPField',
    component: OTPField,
    decorators: [withRenderContainer],
    args: {
        header: 'Verification code',
        length: 6,
        theme: 'light',
        disabled: false,
        secure: false,
        characters: 'numeric',
    },
    argTypes: {
        theme: { control: 'select', options: ['light', 'dark'] },
        characters: { control: 'select', options: ['numeric', 'alphanumeric'] },
        disabled: { control: 'boolean' },
        secure: { control: 'boolean' },
        length: { control: { type: 'number', min: 1, max: 10 } },
        onChangeText: { action: 'changed' },
        onComplete: { action: 'completed' },
    },
} satisfies Meta<typeof OTPField>;

export default meta;
type Story = StoryObj<typeof meta>;

function ControlledOTPField(props: OTPFieldProps) {
    const [value, setValue] = useState('');
    return (
        <OTPField
            {...props}
            value={value}
            onChangeText={(code) => {
                setValue(code);
                props.onChangeText?.(code);
            }}
        />
    );
}

export const Default: Story = {
    render: (args) => <ControlledOTPField {...args} />,
};

export const Grouped: Story = {
    args: { groups: [3, 3], placeholder: '•' },
    render: (args) => <ControlledOTPField {...args} />,
};

export const Alphanumeric: Story = {
    args: {
        length: 8,
        groups: [4, 4],
        characters: 'alphanumeric',
        header: 'Recovery code',
    },
    render: (args) => <ControlledOTPField {...args} />,
};

export const SecurePin: Story = {
    args: { length: 4, secure: true, header: 'PIN' },
    render: (args) => <ControlledOTPField {...args} />,
};

export const ErrorFeedback: Story = {
    args: {
        defaultValue: '123456',
        feedback: { message: 'That code is not valid.', variant: 'error' },
    },
};

export const Disabled: Story = {
    args: { disabled: true, defaultValue: '123' },
};

export const ValidateOnChange: Story = {
    args: {
        feedback: 'Hint: the code is 424242.',
        validation: {
            showFeedbackOn: 'change',
            validator: (code) =>
                code.length < 6 || code === '424242'
                    ? { valid: true }
                    : {
                          valid: false,
                          variant: 'error',
                          message: 'Wrong code, try again.',
                      },
        },
    },
    render: (args) => <ControlledOTPField {...args} />,
};

export const CompoundSlots: Story = {
    args: { header: undefined, groups: [3, 3] },
    render: (args) => (
        <ControlledOTPField {...args}>
            <OTPField.Header style={{ fontWeight: '600' }}>
                Enter the code we sent you
            </OTPField.Header>
            <OTPField.Cells>
                {({
                    char,
                    active,
                    style,
                    textStyle,
                    caretStyle,
                    sizingChar,
                }) => (
                    <View style={[style, { borderRadius: 999 }]}>
                        {/* Inner box (inside the padding): the invisible glyph
                            sizes it, so every cell stays the same size. */}
                        <View>
                            <Text style={[textStyle, { opacity: 0 }]}>
                                {sizingChar}
                            </Text>
                            <View
                                style={[
                                    StyleSheet.absoluteFill,
                                    {
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    },
                                ]}
                            >
                                {char !== undefined && (
                                    <Text style={textStyle}>{char}</Text>
                                )}
                                {active && <Animated.View style={caretStyle} />}
                            </View>
                        </View>
                    </View>
                )}
            </OTPField.Cells>
            <OTPField.Feedback>
                {({ message, style }) => (
                    <Text style={style}>
                        {message ?? 'Check your SMS inbox.'}
                    </Text>
                )}
            </OTPField.Feedback>
        </ControlledOTPField>
    ),
};
