/** Duration (ms) of the step slide and of the step-area height change. */
export const ANIMATION_DURATION = 300;

/**
 * Step height changes up to this many points keep the current target. One
 * point covers the largest pixel-rounding difference on any screen: a pixel
 * is a whole point at 1x and less on denser screens.
 */
export const HEIGHT_TOLERANCE = 1;
