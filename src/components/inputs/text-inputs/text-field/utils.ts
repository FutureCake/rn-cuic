import {
    isValidElement,
    type ElementType,
    type ReactElement,
    type ReactNode,
} from 'react';
import { flattenFragments } from '../../../../shared/utils/extract-singleton-slots';

/**
 * Split the actions from the other children by their position relative to the
 * input. Without an explicit input, the default one follows the first action.
 */
export function splitActions(
    children: ReactNode,
    actionType: ElementType,
    inputType: ElementType
) {
    const before: ReactElement[] = [];
    const after: ReactElement[] = [];
    const rest: ReactNode[] = [];
    const all = flattenFragments(children);
    const hasInput = all.some(
        (child) => isValidElement(child) && child.type === inputType
    );
    let passedInput = false;

    for (const child of all) {
        if (isValidElement(child) && child.type === actionType) {
            (passedInput ? after : before).push(child);
            passedInput ||= !hasInput;
            continue;
        }
        if (isValidElement(child) && child.type === inputType) {
            passedInput = true;
        }
        rest.push(child);
    }
    return { before, after, rest };
}
