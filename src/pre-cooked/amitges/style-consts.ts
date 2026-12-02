import type { FontSpec } from '../../shared/types';

export const colors = {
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
