/** Duration (ms) of the entrance, exit and stack reflow animations. */
export const ANIMATION_DURATION = 250;
/** Distance (pt) a bar travels in from (and back out toward) its edge. */
export const ENTER_DISTANCE = 24;
/** Drag distance (pt) toward the edge that dismisses on release. */
export const SWIPE_DISTANCE = 40;
/** Fling velocity (pt/s) toward the edge that dismisses on release. */
export const SWIPE_VELOCITY = 800;
/** Fraction of the drag applied when pulling away from the edge. */
export const SWIPE_RESISTANCE = 0.2;
/** Distance (pt) a swiped bar keeps travelling while it fades out. */
export const SWIPE_EXIT_DISTANCE = 80;
/** Settles a bar released short of the swipe thresholds. */
export const SPRING_CONFIG = { damping: 30, stiffness: 300 };
