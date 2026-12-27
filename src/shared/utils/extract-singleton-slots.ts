import {
    Children,
    Fragment,
    isValidElement,
    type ElementType,
    type ReactElement,
    type ReactNode,
} from 'react';

export type ExtractedSlots<Slots extends Record<string, ElementType>> = {
    /** The first instance of each slot, keyed by the given slot name. */
    slots: { [Name in keyof Slots]: ReactElement | undefined };
    /** All remaining children, in order. */
    rest: ReactNode[];
};

/** Direct children with fragments flattened, so slots inside them count. */
export function flattenFragments(children: ReactNode): ReactNode[] {
    return Children.toArray(children).flatMap((child) =>
        isValidElement<{ children?: ReactNode }>(child) &&
        child.type === Fragment
            ? flattenFragments(child.props.children)
            : [child]
    );
}

/**
 * Extract singleton slot elements from direct children (looking through
 * fragments), matched by element type. The first instance of each slot wins;
 * duplicates are dropped with a dev warning. Non-slot children are returned
 * as `rest`.
 */
export function extractSingletonSlots<
    Slots extends Record<string, ElementType>,
>(
    component: string,
    children: ReactNode,
    slotTypes: Slots
): ExtractedSlots<Slots> {
    const slots = {} as { [Name in keyof Slots]: ReactElement | undefined };
    const rest: ReactNode[] = [];
    const entries = Object.entries(slotTypes);
    for (const child of flattenFragments(children)) {
        const match = isValidElement(child)
            ? entries.find(([, type]) => child.type === type)
            : undefined;
        if (match === undefined || !isValidElement(child)) {
            rest.push(child);
            continue;
        }
        const name = match[0] as keyof Slots;
        if (slots[name] === undefined) {
            slots[name] = child;
        } else if (__DEV__) {
            console.warn(
                `${component}: only one ${component}.${String(name)} child is supported; extras are ignored.`
            );
        }
    }
    return { slots, rest };
}

/**
 * Like extractSingletonSlots, but children may only be the given slots: any
 * other child throws, since the root renders its slots in a fixed order and
 * has no place for arbitrary content.
 */
export function extractOnlySlots<Slots extends Record<string, ElementType>>(
    component: string,
    children: ReactNode,
    slotTypes: Slots
): ExtractedSlots<Slots>['slots'] {
    const { slots, rest } = extractSingletonSlots(
        component,
        children,
        slotTypes
    );
    if (rest.length > 0) {
        const allowed = Object.keys(slotTypes)
            .map((name) => `${component}.${name}`)
            .join(', ');
        throw new Error(
            `${component}: only ${allowed} are accepted as children.`
        );
    }
    return slots;
}
