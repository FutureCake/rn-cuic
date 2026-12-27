import type { TextProps } from 'react-native';
import { CappedText } from '../../../../shared/internal-components/capped-text';
import { useSlotContext } from '../context';

export type ButtonTextProps = TextProps;

export function ButtonText({ style, ...props }: ButtonTextProps) {
    const { styles } = useSlotContext('Button.Text');
    return <CappedText {...props} style={[styles.text, style]} />;
}
