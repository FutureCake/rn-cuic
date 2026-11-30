import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';

/** The input's resolved font metrics, so hidden measuring text matches it. */
export function pickTypography(style: StyleProp<TextStyle>): TextStyle {
    const { fontFamily, fontWeight, fontSize, letterSpacing } =
        StyleSheet.flatten(style) ?? {};
    return { fontFamily, fontWeight, fontSize, letterSpacing };
}
