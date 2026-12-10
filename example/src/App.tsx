import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import {
    SafeAreaProvider,
    useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { bottomSheetFactory } from 'rn-cuic/bottom-sheet';
import { buttonFactory } from 'rn-cuic/button';
import { chipFactory } from 'rn-cuic/chip';
import { chipsFactory } from 'rn-cuic/chips';
import { createUI } from 'rn-cuic/core';
import { iconFactory } from 'rn-cuic/icon';
import { modalFactory } from 'rn-cuic/modal';
import { notificationsFactory } from 'rn-cuic/notifications';
import { otpFieldFactory } from 'rn-cuic/otp';
import { progressIndicatorFactory } from 'rn-cuic/progress-indicator';
import { HStack, VStack } from 'rn-cuic/stacks';
import { surfaceFactory } from 'rn-cuic/surface';
import { switchFactory } from 'rn-cuic/switch';
import { textFactory } from 'rn-cuic/text';
import { textAreaFactory } from 'rn-cuic/text-area';
import { textFieldFactory } from 'rn-cuic/text-field';
import { toggleFactory } from 'rn-cuic/toggle';
import { useWizard, wizardFactory } from 'rn-cuic/wizard';

/**
 * A custom type scale: the preset's four steps plus a `code` variant on a
 * custom `code` font role (declared in createUI `fonts` below).
 */
const {
    BottomSheet,
    Button,
    Chip,
    Chips,
    Icon,
    Modal,
    Notifications,
    OTPField,
    ProgressIndicator,
    Surface,
    Text,
    Toggle,
    Switch,
    TextField,
    TextArea,
    Wizard,
    StylesProvider,
    useTheme,
} = createUI({
    theme: 'light',
    components: {
        BottomSheet: bottomSheetFactory(),
        Button: buttonFactory(),
        Chip: chipFactory(),
        Chips: chipsFactory(),
        Icon: iconFactory(),
        Modal: modalFactory(),
        Notifications: notificationsFactory(),
        OTPField: otpFieldFactory(),
        ProgressIndicator: progressIndicatorFactory(),
        Surface: surfaceFactory(),
        Text: textFactory(),
        Toggle: toggleFactory(),
        Switch: switchFactory(),
        TextField: textFieldFactory(),
        TextArea: textAreaFactory(),
        Wizard: wizardFactory(),
    },
});

/** Dots fed by the surrounding wizard. */
function WizardProgress() {
    const { step, steps } = useWizard();
    return <ProgressIndicator step={step} steps={steps} />;
}

/** Back/Next row; Next fires the wizard's onComplete on the last step. */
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
            <Button
                text={isLast ? 'Finish' : 'Next'}
                shape="hug"
                size="s"
                onPress={next}
            />
        </HStack>
    );
}

const onboardingSteps = [
    'Pick a theme with the toggle above.',
    'Steps slide in the direction you travel.',
    'Taller steps grow the step area smoothly, and the buttons below glide along with it.',
];

const frequencies = [
    { title: 'Daily', value: 'daily' },
    { title: 'Weekly', value: 'weekly' },
    { title: 'Monthly', value: 'monthly' },
];

const topics = ['News', 'Sports', 'Tech'];

const weights = ['regular', 'medium', 'semibold', 'bold'] as const;

const notificationVariants = ['info', 'success', 'warning', 'error'] as const;

export default function App() {
    return (
        <SafeAreaProvider>
            <GestureHandlerRootView style={styles.root}>
                <KeyboardProvider>
                    <StylesProvider>
                        <Showcase />
                    </StylesProvider>
                </KeyboardProvider>
            </GestureHandlerRootView>
        </SafeAreaProvider>
    );
}

function Showcase() {
    const { top, bottom } = useSafeAreaInsets();
    const { theme, setTheme } = useTheme();
    const dark = theme === 'dark';

    const [frequency, setFrequency] = useState('daily');
    const [selectedTopics, setSelectedTopics] = useState(['News']);
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [code, setCode] = useState('');
    const [sheetOpen, setSheetOpen] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [uselessToggleActive, setUselessToggleActive] = useState(false);

    return (
        <Surface variant="neutral" style={styles.screen}>
            <ScrollView
                keyboardDismissMode="interactive"
                keyboardShouldPersistTaps="never"
                style={styles.screen}
                contentContainerStyle={[styles.container, { paddingTop: top }]}
            >
                <VStack padding={8} spacing={8} style={styles.row}>
                    <HStack spacing={8}>
                        <Text variant="content">Dark theme</Text>
                        <Toggle
                            active={dark}
                            onChange={(next) =>
                                setTheme(next ? 'dark' : 'light')
                            }
                        />
                    </HStack>
                    <Toggle
                        active={uselessToggleActive}
                        onChange={setUselessToggleActive}
                    />
                </VStack>

                <VStack spacing={8}>
                    <Text variant="title">Typography</Text>
                    <Text variant="statement">
                        Body copy in Avenir Next with a{' '}
                        <Text weight="bold">bold nested span</Text> that
                        inherits the rest.
                    </Text>
                    <HStack spacing={12}>
                        {weights.map((weight) => (
                            <Text key={weight} weight={weight}>
                                {weight}
                            </Text>
                        ))}
                    </HStack>
                    <Text variant="content">Label</Text>
                    <Text variant="caption">
                        Caption text, muted per theme.
                    </Text>
                    <Text variant="detail">createUI({'{ fonts }'})</Text>
                </VStack>

                <Switch
                    options={frequencies}
                    value={frequency}
                    onChange={setFrequency}
                />

                <Chips
                    gap={16}
                    layout="vertical"
                    selectionMode="multi"
                    header="Topics"
                    feedback="Pick what lands in your inbox."
                    value={selectedTopics}
                    onChange={(next) => setSelectedTopics(next)}
                >
                    {topics.map((topic) => (
                        <Chip
                            size="m"
                            variant="pill"
                            key={topic}
                            value={topic}
                            text={topic}
                        />
                    ))}
                </Chips>

                <TextField
                    header="Email"
                    placeholder="you@example.com"
                    keyboardType="numeric"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"

                    feedback="We never share your email."
                    validation={{
                        showFeedbackOn: 'blur',
                        validator: (text) =>
                            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)
                                ? { valid: true }
                                : {
                                      valid: false,
                                      variant: 'error',
                                      message: 'Enter a valid email address.',
                                  },
                    }}
                />

                <TextArea
                    header="Message"
                    placeholder="Anything you want to add?"
                    value={message}
                    onChangeText={setMessage}

                    numLines={3}
                    maxLines={8}
                    feedback="Grows with your message, up to 8 lines."
                />

                <OTPField
                    header="Verification code"
                    length={5}
                    value={code}
                    onChangeText={setCode}
                    feedback="Enter the 6-digit code we sent you."
                    validation={{
                        showFeedbackOn: 'change',
                        validator: (text) =>
                            text.length < 6 || text === '424242'
                                ? { valid: true }
                                : {
                                      valid: false,
                                      variant: 'error',
                                      message: 'Wrong code (try 424242).',
                                  },
                    }}
                />

                <HStack align="center" justify="space-between">
                    {(['xs', 's', 'm', 'l', 'xl'] as const).map((size) => (
                        <Icon
                            key={size}
                            size={size}
                            source={require('../assets/cup.png')}
                        />
                    ))}
                </HStack>

                <HStack spacing={12}>
                    {(['framed', 'contained', 'neutral'] as const).map(
                        (variant) => (
                            <Surface
                                key={variant}
                                variant={variant}
                                elevation="first"
                                padding={12}
                            >
                                <Text>{variant}</Text>
                            </Surface>
                        )
                    )}
                </HStack>

                <Surface variant="framed" elevation="ground" padding={16}>
                    <Wizard onComplete={() => setModalOpen(true)}>
                        <WizardProgress />
                        {onboardingSteps.map((copy, index) => (
                            <Wizard.Step key={copy}>
                                <Text variant="headers">Step {index + 1}</Text>
                                <Text>{copy}</Text>
                            </Wizard.Step>
                        ))}
                        <WizardNav />
                    </Wizard>
                </Surface>

                <VStack spacing={16}>
                    <Button
                        variant="solid"
                        size="l"
                        text="toggle bottom sheet"
                        onPress={() => setSheetOpen((prev) => !prev)}
                    />

                    <Button
                        size="l"
                        text="Open modal"
                        onPress={() => setModalOpen(true)}
                    />

                    <HStack spacing={8} justify="space-between">
                        {notificationVariants.map((variant) => (
                            <Button
                                key={variant}
                                size="s"
                                shape="hug"
                                variant="outline"
                                text={variant}
                                onPress={() =>
                                    Notifications.show({
                                        variant,
                                        message: `A ${variant} notification. Swipe it up or wait 4s.`,
                                    })
                                }
                            />
                        ))}
                    </HStack>
                </VStack>
            </ScrollView>

            {sheetOpen && (
                <BottomSheet
                    backdrop
                    animateWithKeyboard={true}
                    variant="floating"
                    minimizedClosable
                    topSafeArea={100}
                    onClose={() => setSheetOpen(false)}
                    showHandleOnMinimized
                    minimizedContent="header"
                >
                    <BottomSheet.Header>
                        <Text>Quick note — tap to expand</Text>
                    </BottomSheet.Header>
                    <BottomSheet.Content>
                        <TextField
                            header="Note"
                            placeholder="The sheet rises with the keyboard…"
                        />
                        <Text>
                            Swipe down to minimize, further to close. and this
                            text is abnoxiously long
                        </Text>
                    </BottomSheet.Content>
                    <BottomSheet.Footer>
                        <Button
                            variant="ghost"
                            text="Cancel"
                            onPress={() => setSheetOpen(false)}
                        />
                    </BottomSheet.Footer>
                </BottomSheet>
            )}

            {modalOpen && (
                <Modal topSafeArea={75} onClose={() => setModalOpen(false)}>
                    <Modal.Header>
                        <Text>
                            A centered modal card. Press outside to close.
                        </Text>
                    </Modal.Header>
                    <Modal.Content>
                        <Text variant="content">
                            This is a lot of content..{'\n'}And probably wont
                            fit with the keyboard open too.{'\n'}omg what a
                            shame{'\n'}
                            evidently it was not enough so here you have some
                            more fucking content to test the limits of this
                            componet... omg
                        </Text>
                        <TextField
                            header="Your note"
                            placeholder="Type something…"
                        />
                    </Modal.Content>
                    <Modal.Footer>
                        <Button
                            text="Done"
                            onPress={() => setModalOpen(false)}
                        />
                    </Modal.Footer>
                </Modal>
            )}

            {/* The host fills its parent: this inset layer keeps the bars
                clear of the notch and home indicator. */}
            <View style={[styles.notifications, { top, bottom }]}>
                <Notifications />
            </View>
        </Surface>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    screen: {
        flex: 1,
    },
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
        paddingBottom: 100,
        gap: 24,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    box: {
        borderRadius: 12,
        backgroundColor: '#eef2ff',
    },
    notifications: {
        ...StyleSheet.absoluteFill,
        pointerEvents: 'box-none',
    },
    layer: {
        width: 96,
        height: 64,
        borderRadius: 12,
    },
});
