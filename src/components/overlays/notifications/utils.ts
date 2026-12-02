import type {
    NotificationDismissReason,
    NotificationShowOptions,
} from './types';

export type NotificationEntry<Variant extends string> = {
    id: string;
    options: NotificationShowOptions<Variant>;
    /** Bumped when `show` updates the entry in place; restarts its timer. */
    version: number;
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

    return {
        subscribe(listener: () => void) {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        getSnapshot: () => entries,
        show(options: NotificationShowOptions<Variant>): string {
            const id = options.id ?? `rn-cuic-notification-${++generatedIds}`;
            const existing = entries.find((entry) => entry.id === id);
            entries = existing
                ? entries.map((entry) =>
                      entry === existing
                          ? { id, options, version: entry.version + 1 }
                          : entry
                  )
                : [...entries, { id, options, version: 0 }];
            emit();
            return id;
        },
        dismiss(id: string, reason: NotificationDismissReason) {
            const removed = entries.find((entry) => entry.id === id);
            if (removed === undefined) return;
            entries = entries.filter((entry) => entry !== removed);
            emit();
            removed.options.onDismiss?.(reason);
        },
        dismissAll() {
            const removed = entries;
            if (removed.length === 0) return;
            entries = [];
            emit();
            removed.forEach((entry) =>
                entry.options.onDismiss?.('programmatic')
            );
        },
    };
}

export type NotificationsStore<Variant extends string> = ReturnType<
    typeof createNotificationsStore<Variant>
>;
