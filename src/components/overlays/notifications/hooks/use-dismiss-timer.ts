import { useCallback, useEffect, useRef } from 'react';

/**
 * A pausable auto-dismiss countdown. Starts on mount and restarts from the
 * full `duration` whenever `restartKey` changes (an in-place update). While
 * held the countdown pauses, keeping the time left; releasing resumes it. A
 * non-finite duration (`Infinity`) never fires. `onTimeout` must be stable.
 */
export function useDismissTimer(
    duration: number,
    restartKey: number,
    onTimeout: () => void
) {
    const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined
    );
    const remaining = useRef(duration);
    const startedAt = useRef(0);
    const held = useRef(false);

    const stop = useCallback(() => {
        if (timeout.current === undefined) return;
        clearTimeout(timeout.current);
        timeout.current = undefined;
        remaining.current -= Date.now() - startedAt.current;
    }, []);

    const start = useCallback(() => {
        if (
            held.current ||
            timeout.current !== undefined ||
            !Number.isFinite(remaining.current)
        ) {
            return;
        }
        startedAt.current = Date.now();
        timeout.current = setTimeout(
            () => {
                timeout.current = undefined;
                onTimeout();
            },
            Math.max(0, remaining.current)
        );
    }, [onTimeout]);

    useEffect(() => {
        remaining.current = duration;
        start();
        return () => {
            clearTimeout(timeout.current);
            timeout.current = undefined;
        };
    }, [duration, restartKey, start]);

    const hold = useCallback(() => {
        held.current = true;
        stop();
    }, [stop]);

    const release = useCallback(() => {
        held.current = false;
        start();
    }, [start]);

    return { hold, release };
}
