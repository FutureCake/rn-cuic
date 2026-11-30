import {
    Children,
    isValidElement,
    type ReactElement,
    type ReactNode,
} from 'react';
import { hasSlot } from '../../../shared';
import { WizardStep } from './slots/step';

export const clampStep = (step: number, steps: number) =>
    Math.min(Math.max(step, 0), Math.max(steps - 1, 0));

/**
 * Splits direct children into the ordered Wizard.Step elements and the
 * children rendered before and after the step area, which takes the
 * position of the first step.
 */
export function splitChildren(children: ReactNode) {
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
