import type { ReactNode } from 'react';
import type { StyleProp, TextProps, TextStyle } from 'react-native';
import type { ResolvedComponentTokens } from '../../../../../providers-and-hooks';
import { SharedHeaderSlot } from '../../shared/header-slot';
import { useSlotContext } from '../context';
import type { OTPFieldStyleDefinition } from '../types';

export type OTPFieldHeaderRenderProps = {
    tokens: ResolvedComponentTokens<OTPFieldStyleDefinition>;
    style: StyleProp<TextStyle>;
};

export type OTPFieldHeaderProps = Omit<TextProps, 'children'> & {
    /** A render function receives the resolved tokens and slot style. */
    children?: ReactNode | ((props: OTPFieldHeaderRenderProps) => ReactNode);
};

export function OTPFieldHeader(props: OTPFieldHeaderProps) {
    const { styles, tokens } = useSlotContext('OTPField.Header');
    return (
        <SharedHeaderSlot
            {...props}
            tokens={tokens}
            slotStyle={styles.header}
        />
    );
}
