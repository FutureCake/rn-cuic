import type { EntryExitAnimationFunction } from 'react-native-reanimated';
import type { ResolvedComponentResult } from '../../../providers-and-hooks';
import { createSlotContext } from '../../../shared';
import type { WizardControls, WizardStyleDefinition } from './types';

/** Fixed tokens/slots: parts can share the default-generic contract. */
type WizardContextValue = ResolvedComponentResult<WizardStyleDefinition> & {
    controls: WizardControls;
    /** Direction-aware slide worklets shared by every Wizard.Step. */
    entering: EntryExitAnimationFunction;
    exiting: EntryExitAnimationFunction;
    /** Reports the active step's height so the step area can follow it. */
    onStepLayout: (height: number) => void;
};

export const { ContextProvider, useSlotContext } =
    createSlotContext<WizardContextValue>('Wizard');

/**
 * Step state and navigation for any descendant of a Wizard: steps, nav
 * buttons, or a ProgressIndicator placed around the steps.
 */
export function useWizard(): WizardControls {
    return useSlotContext('useWizard()').controls;
}
