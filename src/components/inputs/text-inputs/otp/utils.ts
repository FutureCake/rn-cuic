export type CellLayout = { x: number; width: number };

/** Cell indexes followed by a separator; invalid groups render ungrouped. */
export function separatorIndexes(groups: number[] | undefined, length: number) {
    const indexes = new Set<number>();
    if (groups === undefined) return indexes;
    const valid =
        groups.every((size) => Number.isInteger(size) && size > 0) &&
        groups.reduce((sum, size) => sum + size, 0) === length;
    if (!valid) {
        if (__DEV__) {
            console.warn(
                `OTPField: groups [${groups.join(', ')}] must be positive integers summing to length (${length}); rendering ungrouped.`
            );
        }
        return indexes;
    }
    let end = 0;
    for (const size of groups.slice(0, -1)) {
        end += size;
        indexes.add(end - 1);
    }
    return indexes;
}

/** Index of the cell whose horizontal center is closest to `x`. */
export function nearestCellIndex(layouts: CellLayout[], x: number) {
    let nearest = 0;
    let nearestDistance = Infinity;
    layouts.forEach((layout, index) => {
        const distance = Math.abs(layout.x + layout.width / 2 - x);
        if (distance < nearestDistance) {
            nearest = index;
            nearestDistance = distance;
        }
    });
    return nearest;
}
