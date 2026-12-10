import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';
import { ContextProvider } from './context';
import { useWizardAnimation } from './hooks/use-wizard-animation';
import { WizardStep } from './slots/step';
import type {
    WizardBuilderOptions,
    WizardControls,
    WizardProps,
} from './types';
import { clampStep, splitChildren } from './utils';

/** Structural only; visuals belong to the slot styles. */
const structural = StyleSheet.create({
    // Clips the sliding steps to the step area. `scroll` clips like
    // `hidden`, but Yoga stops capping children at a fixed-height parent's
    // height only for `scroll`. With `hidden`, the active step is measured
    // against the animating height: iOS lays out only the text lines that
    // fit, the step reports a height just above the current one, and the
    // step area grows a line at a time, restarting its timing every time.
    viewport: { overflow: 'scroll' },
});

/**
 * Bind shared behavior to the configured style hooks. The wizard owns its
 * step: it starts at `step`, is navigated through `useWizard()` or a new
 * `step` prop, and reports changes through
 * `onStepChange`. Only the active step is mounted; step changes slide it in
 * from the side it lies on.
 */
export function createWizard<Theme extends string>({
    useStyles,
    useTheme,
}: WizardBuilderOptions<Theme>) {
    function WizardRoot({
        step: stepProp,
        onStepChange,
        onComplete,
        children,
        theme: themeProp,
        style,
        styleOverrides,
        ...props
    }: WizardProps<Theme>) {
        const { theme: ambientTheme } = useTheme();
        const theme = themeProp ?? ambientTheme;
        const { styles, tokens } = useStyles({
            influences: { theme },
            overrides: {
                ...styleOverrides,
                container: [styleOverrides?.container, style],
            },
        });

        const { steps: stepSlots, before, after } = splitChildren(children);
        const steps = stepSlots.length;
        if (__DEV__ && steps === 0) {
            console.warn('Wizard: add at least one Wizard.Step child.');
        }

        const [current, setCurrent] = useState(() =>
            clampStep(stepProp ?? 0, steps)
        );
        // Steps may be removed at runtime; never index past the last one.
        const step = clampStep(current, steps);
        const isLast = step >= steps - 1;

        const {
            entering,
            exiting,
            viewportAnimatedStyle,
            onStepLayout,
            setDirection,
        } = useWizardAnimation();

        const goTo = (target: number) => {
            const nextStep = clampStep(target, steps);
            if (nextStep === step) return;
            setDirection(nextStep > step ? 1 : -1);
            setCurrent(nextStep);
            onStepChange?.(nextStep);
        };

        // A new `step` prop slides in like goTo, from the side it lies on.
        // Not derived during render: the direction is a shared value, which
        // must not be written while rendering. Only a prop change navigates,
        // so `goTo` (new every render) stays out of the dependencies.
        useEffect(() => {
            if (stepProp !== undefined) goTo(stepProp);
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [stepProp]);

        const controls: WizardControls = {
            step,
            steps,
            isFirst: step === 0,
            isLast,
            next: () => (isLast ? onComplete?.() : goTo(step + 1)),
            back: () => goTo(step - 1),
            goTo,
        };

        return (
            <ContextProvider
                value={{
                    styles,
                    tokens,
                    controls,
                    entering,
                    exiting,
                    onStepLayout,
                }}
            >
                <View {...props} style={styles.container}>
                    {before}
                    {/* The first step appears without sliding in, and
                        unmounting the wizard does not slide it out. */}
                    <LayoutAnimationConfig skipEntering skipExiting>
                        <Animated.View
                            style={[
                                structural.viewport,
                                styles.viewport,
                                viewportAnimatedStyle,
                            ]}
                        >
                            {stepSlots[step]}
                        </Animated.View>
                    </LayoutAnimationConfig>
                    {after}
                </View>
            </ContextProvider>
        );
    }

    return Object.assign(WizardRoot, { Step: WizardStep });
}
