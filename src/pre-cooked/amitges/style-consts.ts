import type { FontSpec } from '../../shared/types';

const palette = {
    gray_1000: '#FFFFFF',
    gray_900: '#f9f9f9',
    gray_800: '#dddddd',
    gray_700: '#B3B3B3',
    gray_600: '#999999',
    gray_500: '#808080',
    gray_400: '#666666',
    gray_300: '#4D4D4D',
    gray_200: '#222222',
    gray_100: '#1A1A1A',
    gray_000: '#000000',
    red_1000: '#FF0000',
    red_900: '#FFF4F4',
    red_100: '#2E0F0F',
    yellow_1000: '#FFFF00',
    yellow_900: '#FFFDE8',
    yellow_200: '#b3ad00',
    yellow_100: '#2B2A08',
    green_1000: '#1FA34A',
    green_900: '#F1FBF4',
    green_100: '#0E2A17',
    blue_1000: '#2F6FED',
    blue_900: '#F2F6FF',
    blue_100: '#0F1D3A',
};

/**
 * Raw palette plus role-based groups per theme. Prefer the roles in
 * component presets so related components stay in sync.
 */
export const colors = {
    ...palette,
    /**
     * Status colors. `accent` is the full shade (borders, feedback text,
     * icons); `tint` is the soft background behind status content.
     */
    semantic: {
        info: {
            light: { accent: palette.blue_1000, tint: palette.blue_900 },
            dark: { accent: palette.blue_1000, tint: palette.blue_100 },
        },
        success: {
            light: { accent: palette.green_1000, tint: palette.green_900 },
            dark: { accent: palette.green_1000, tint: palette.green_100 },
        },
        warning: {
            // The bright yellow disappears against light backgrounds; the
            // darker shade keeps it visible.
            light: { accent: palette.yellow_200, tint: palette.yellow_900 },
            dark: { accent: palette.yellow_1000, tint: palette.yellow_100 },
        },
        error: {
            light: { accent: palette.red_1000, tint: palette.red_900 },
            dark: { accent: palette.red_1000, tint: palette.red_100 },
        },
    },
    /** Text colors by role. Disabled text dims via opacity, not a color. */
    text: {
        /** Body text, input values, headers. */
        primary: { light: palette.gray_000, dark: palette.gray_1000 },
        /** Supporting text: helper and neutral feedback messages. */
        secondary: { light: palette.gray_200, dark: palette.gray_800 },
        placeholder: { light: palette.gray_500, dark: palette.gray_500 },
        /** Text on a primary-colored fill (solid buttons, selected chips). */
        inverse: { light: palette.gray_1000, dark: palette.gray_000 },
    },
    /** Neutral outline colors. Status borders use `semantic` accents. */
    border: {
        /** Outlines of inputs, chips, toggles and outline buttons. */
        strong: { light: palette.gray_000, dark: palette.gray_1000 },
    },
    /**
     * Drop shadows of raised overlays. Dark is denser: a shadow barely shows
     * on a dark page, so there the lighter surface carries the elevation.
     */
    shadow: { light: 'rgba(0, 0, 0, 0.3)', dark: 'rgba(0, 0, 0, 0.6)' },
    /** Background fills by elevation, lowest (the app background) first. */
    surfaces: {
        ground: { light: palette.gray_1000, dark: palette.gray_000 },
        first: { light: palette.gray_900, dark: palette.gray_100 },
        second: { light: palette.gray_800, dark: palette.gray_200 },
        third: { light: palette.gray_700, dark: palette.gray_300 },
    },
};

export const spacings = {
    s2: 2,
    s4: 4,
    s6: 6,
    s8: 8,
    s12: 12,
    s16: 16,
    s20: 20,
    s24: 24,
    s28: 28,
    s32: 32,
    s36: 36,
    s40: 40,
};

export const radii = {
    s: 4,
    m: 8,
    l: 16,
    xl: 24,
    xxl: 32,
    xxxl: 64,
    round: 9999,
};

/** Style transition durations (ms): theme, variant and state changes. */
export const durations = {
    /** Rapid feedback that must keep up with typing (OTP cursor). */
    fast: 150,
    /** Overlays and progress. */
    medium: 300,
    /** Default for color and size changes. */
    slow: 500,
};

/** Type scale, largest first: standalone numbers, primary text, descriptors (buttons/headers), details. */
export const fontSizes = {
    standaloneL: 68,
    standaloneM: 44,
    primary: 36,
    primaryS: 32,
    descriptorL: 28,
    descriptorM: 24,
    descriptorS: 22,
    detailL: 18,
    detailM: 16,
    detailS: 14,
};

export const fontFaces = {
    400: 'Inter-Regular',
    500: 'Inter-Medium',
    600: 'Inter-SemiBold',
    700: 'Inter-Bold',
} satisfies FontSpec;
