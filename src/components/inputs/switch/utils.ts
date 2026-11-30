import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { SwitchOption } from './slots/option';
import type { SwitchOptionData } from './types';

/** Collect option metadata from Switch.Option children, through fragments. */
export function collectOptions(
    children: ReactNode
): SwitchOptionData<unknown>[] {
    const options: SwitchOptionData<unknown>[] = [];
    for (const child of Children.toArray(children)) {
        if (!isValidElement<{ children?: ReactNode }>(child)) continue;
        if (child.type === SwitchOption) {
            const { title, value } = child.props as SwitchOptionData<unknown>;
            options.push({ title, value });
        } else if (child.type === Fragment) {
            options.push(...collectOptions(child.props.children));
        }
    }
    return options;
}
