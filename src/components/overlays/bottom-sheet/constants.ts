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
/**
 * Height (pt) above the minimized snap over which everything but the
 * minimized slot fades in, so nothing peeks out below a minimized header.
 */
export const CONTENT_FADE_DISTANCE = 48;
/**
 * Critically damped (damping = 2·√(stiffness·mass)) so the sheet settles
 * without bouncing; overshootClamping stops a fling's momentum from carrying
 * it past the snap. `mass` must be explicit: Reanimated 4 defaults it to 4,
 * which would make this config underdamped.
 */
export const SPRING_CONFIG = {
    mass: 1,
    stiffness: 300,
    damping: 35,
    overshootClamping: true,
};
