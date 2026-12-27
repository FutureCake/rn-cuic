import type { ReactNode } from 'react';
import type { StyleProp, TextProps, TextStyle } from 'react-native';
import type { ResolvedComponentTokens } from '../../../../providers-and-hooks';
import { CappedText } from '../../../../shared/internal-components/capped-text';
import { useSlotContext } from '../context';
import type { ChipStyleDefinition } from '../types';

export type ChipTextRenderProps = {
    tokens: ResolvedComponentTokens<ChipStyleDefinition>;
    style: StyleProp<TextStyle>;
    selected: boolean;
    disabled: boolean;
};

export type ChipTextProps = Omit<TextProps, 'children'> & {
    children?: ReactNode | ((props: ChipTextRenderProps) => ReactNode);
};

export function ChipText({ children, style, ...props }: ChipTextProps) {
    const { styles, tokens, selected, disabled } = useSlotContext('Chip.Text');

    if (typeof children === 'function') {
        return (
            <>
                {children({
                    tokens,
                    style: [styles.text, style],
                    selected,
                    disabled,
                })}
            </>
        );
    }

    return (
        <CappedText {...props} style={[styles.text, style]}>
            {children}
        </CappedText>
    );
}
