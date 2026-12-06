import type {
    NotificationDismissReason,
    NotificationShowOptions,
} from './types';

export type NotificationEntry<Variant extends string> = {
    id: string;
    options: NotificationShowOptions<Variant>;
    /** Bumped when `show` updates the entry in place; restarts its timer. */
    version: number;
    /**
     * Dismissed but still fading out. The bar keeps its place in the stack
     * (so newer bars push it along instead of overlapping it) until the host
     * calls `remove` once the fade ends.
     */
    leaving: boolean;
};

/**
 * The notification list of one built Notifications component, oldest first.
 * Lives outside React so `show`/`dismiss` work from anywhere; the host reads
 * it through `useSyncExternalStore`. Notifications shown before the host
 * mounts wait here and appear once it does.
 */
export function createNotificationsStore<Variant extends string>() {
    let entries: readonly NotificationEntry<Variant>[] = [];
    let generatedIds = 0;
    const listeners = new Set<() => void>();
    const emit = () => listeners.forEach((listener) => listener());

    const update = (next: readonly NotificationEntry<Variant>[]) => {
        entries = next;
        emit();
    };

    return {
        subscribe(listener: () => void) {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        getSnapshot: () => entries,
        /** Showing a leaving id brings that bar back instead of stacking. */
        show(options: NotificationShowOptions<Variant>): string {
            const id = options.id ?? `rn-cuic-notification-${++generatedIds}`;
            const existing = entries.find((entry) => entry.id === id);
            update(
                existing
                    ? entries.map((entry) =>
                          entry === existing
                              ? {
                                    id,
                                    options,
                                    version: entry.version + 1,
                                    leaving: false,
                                }
                              : entry
                      )
                    : [...entries, { id, options, version: 0, leaving: false }]
            );
            return id;
        },
        /** Starts the fade-out; a no-op for unknown or already leaving ids. */
        dismiss(id: string, reason: NotificationDismissReason) {
            const dismissed = entries.find(
                (entry) => entry.id === id && !entry.leaving
            );
            if (dismissed === undefined) return;
            update(
                entries.map((entry) =>
                    entry === dismissed ? { ...entry, leaving: true } : entry
                )
            );
            dismissed.options.onDismiss?.(reason);
        },
        dismissAll() {
            const dismissed = entries.filter((entry) => !entry.leaving);
            if (dismissed.length === 0) return;
            update(entries.map((entry) => ({ ...entry, leaving: true })));
            dismissed.forEach((entry) =>
                entry.options.onDismiss?.('programmatic')
            );
        },
        /** Drops a leaving entry once its fade-out has finished. */
        remove(id: string) {
            if (!entries.some((entry) => entry.id === id && entry.leaving)) {
                return;
            }
            update(entries.filter((entry) => entry.id !== id));
        },
        /** Drops every leaving entry at once, e.g. while no host shows them. */
        removeLeaving() {
            if (!entries.some((entry) => entry.leaving)) return;
            update(entries.filter((entry) => !entry.leaving));
        },
    };
}

export type NotificationsStore<Variant extends string> = ReturnType<
    typeof createNotificationsStore<Variant>
>;
