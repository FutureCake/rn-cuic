import {
    Children,
    isValidElement,
    useState,
    type ReactElement,
    type ReactNode,
} from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';
import { hasSlot } from '../../../shared';
import { ContextProvider } from './context';
import { useWizardAnimation } from './hooks/use-wizard-animation';
import { WizardStep } from './slots/step';
import type {
    WizardBuilderOptions,
    WizardControls,
    WizardProps,
} from './types';

/** Structural only; visuals belong to the slot styles. */
const structural = StyleSheet.create({
    // Clips the sliding steps to the step area.
    viewport: { overflow: 'hidden' },
});

const clampStep = (step: number, steps: number) =>
    Math.min(Math.max(step, 0), Math.max(steps - 1, 0));

/**
 * Splits direct children into the ordered Wizard.Step elements and the
 * children rendered before and after the step area, which takes the
 * position of the first step.
 */
function splitChildren(children: ReactNode) {
    const steps: ReactElement[] = [];
    const before: ReactNode[] = [];
    const after: ReactNode[] = [];
    for (const child of Children.toArray(children)) {
        if (isValidElement(child) && child.type === WizardStep) {
            steps.push(child);
            continue;
        }
        if (__DEV__ && hasSlot(child, WizardStep)) {
            console.warn(
                'Wizard: Wizard.Step must be a direct child of Wizard (arrays are fine, fragments are not); nested steps render as plain content.'
            );
        }
        (steps.length === 0 ? before : after).push(child);
    }
    return { steps, before, after };
}

/**
 * Bind shared behavior to the configured style hooks. The wizard owns its
 * step: it starts at `initialStep`, is navigated through `useWizard()` and
 * reports changes through `onStepChange`. Only the active step is mounted;
 * step changes slide it in from the side it lies on.
 */
export function createWizard<Theme extends string>({
    useStyles,
    useTheme,
}: WizardBuilderOptions<Theme>) {
    function WizardRoot({
        initialStep = 0,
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
            clampStep(initialStep, steps)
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
