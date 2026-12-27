import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { Image, Text, type ImageSourcePropType } from 'react-native';
import { type TextFieldProps } from 'rn-cuic';
import { withRenderContainer } from '../helpers/render-container';
import { TextField } from '../helpers/ui';

const icon: ImageSourcePropType = require('../../example/assets/android-icon-monochrome.png');

const meta = {
    title: 'Inputs/TextField',
    component: TextField,
    decorators: [withRenderContainer],
    args: {
        header: 'Email',
        placeholder: 'you@example.com',
        theme: 'light',
        disabled: false,
    },
    argTypes: {
        theme: { control: 'select', options: ['light', 'dark'] },
        disabled: { control: 'boolean' },
        onChangeText: { action: 'changed' },
    },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

function ControlledTextField(props: TextFieldProps) {
    const [value, setValue] = useState('');
    return (
        <TextField
            {...props}
            value={value}
            onChangeText={(text) => {
                setValue(text);
                props.onChangeText?.(text);
            }}
        />
    );
}

export const Default: Story = {
    render: (args) => <ControlledTextField {...args} />,
};

export const WithFeedback: Story = {
    args: { feedback: 'We never share your email.' },
    render: (args) => <ControlledTextField {...args} />,
};

export const WarningFeedback: Story = {
    args: {
        feedback: { message: 'Check this field.', variant: 'warning' },
    },
};

export const ErrorFeedback: Story = {
    args: {
        feedback: { message: 'This field is required.', variant: 'error' },
    },
};

export const Disabled: Story = {
    args: { disabled: true, value: 'Read only' },
};

export const ValidateOnBlur: Story = {
    args: {
        validation: {
            showFeedbackOn: 'blur',
            validator: (text) =>
                text.includes('@')
                    ? { valid: true }
                    : {
                          valid: false,
                          variant: 'error',
                          message: 'Enter a valid email.',
                      },
        },
    },
    render: (args) => <ControlledTextField {...args} />,
};

export const CompoundSlots: Story = {
    args: { header: undefined },
    render: (args) => (
        <ControlledTextField
            {...args}
            styleOverrides={{ inputContainer: { borderRadius: 2 } }}
        >
            <TextField.Header style={{ fontWeight: '600' }}>
                Email address
            </TextField.Header>
            <TextField.Input style={{ fontWeight: '600' }} />
            <TextField.Feedback>
                {({ message, variant, style }) => (
                    <Text style={style}>
                        {variant === 'error' ? '⚠ ' : ''}
                        {message ?? 'Used for sign-in only.'}
                    </Text>
                )}
            </TextField.Feedback>
        </ControlledTextField>
    ),
};

/** Actions before the input go left, those after it go right. */
export const Actions: Story = {
    args: { header: 'Search', placeholder: 'Search…' },
    render: (args) => <SearchField {...args} />,
};

function SearchField(props: TextFieldProps) {
    const [value, setValue] = useState('');
    return (
        <TextField {...props} value={value} onChangeText={setValue}>
            <TextField.Action>
                {({ tokens }) => (
                    <Image
                        source={icon}
                        style={{
                            width: tokens.fontSize,
                            height: tokens.fontSize,
                            tintColor: tokens.textColor,
                        }}
                    />
                )}
            </TextField.Action>
            <TextField.Input />
            {value !== '' && (
                <TextField.Action
                    accessibilityLabel="Clear search"
                    onPress={() => setValue('')}
                >
                    ✕
                </TextField.Action>
            )}
        </TextField>
    );
}

export const RightActionOnly: Story = {
    args: { header: 'Password', placeholder: 'Your password' },
    render: (args) => <PasswordField {...args} />,
};

function PasswordField(props: TextFieldProps) {
    const [visible, setVisible] = useState(false);
    return (
        <TextField {...props} secureTextEntry={!visible}>
            <TextField.Input />
            <TextField.Action onPress={() => setVisible(!visible)}>
                {({ style }) => (
                    <Text style={style}>{visible ? 'Hide' : 'Show'}</Text>
                )}
            </TextField.Action>
        </TextField>
    );
}
