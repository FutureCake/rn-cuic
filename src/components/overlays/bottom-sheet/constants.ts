/**
 * Fraction of the gap between adjacent snap heights a drag must cross to
 * settle on the next one instead of returning to its origin.
 */
export const SNAP_THRESHOLD = 0.35;
/**
 * Fling velocity (pt/s) that commits a drag in its direction: up expands,
 * down settles on the next snap below the sheet's current height.
 */
export const VELOCITY_THRESHOLD = 1000;
/**
 * A downward fling skips the minimized snap and closes directly only when it
 * is this fast (pt/s) and has travelled at least DISMISS_FLING_DISTANCE of
 * the way from its origin snap down to the minimized snap.
 */
export const DISMISS_FLING_VELOCITY = 2000;
export const DISMISS_FLING_DISTANCE = 0.5;
export const DISMISS_DURATION = 300;
export const SPRING_CONFIG = { damping: 40, stiffness: 220 };
