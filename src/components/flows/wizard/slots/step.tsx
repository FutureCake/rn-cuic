import type { LayoutChangeEvent, ViewProps } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSlotContext } from '../context';

export type WizardStepProps = ViewProps;

/**
 * One page of the wizard. Only the active step is mounted: a step change
 * slides the old step out and the new one in. Must be a direct child of
 * Wizard; call `useWizard()` inside it to navigate.
 */
export function WizardStep({
    children,
    style,
    onLayout,
    ...props
}: WizardStepProps) {
    const { styles, entering, exiting, onStepLayout } =
        useSlotContext('Wizard.Step');

    const handleLayout = (event: LayoutChangeEvent) => {
        onStepLayout(event.nativeEvent.layout.height);
        onLayout?.(event);
    };

    return (
        <Animated.View
            {...props}
            entering={entering}
            exiting={exiting}
            onLayout={handleLayout}
            style={[styles.step, style]}
        >
            {children}
        </Animated.View>
    );
}
