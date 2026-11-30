import type { ResolvedComponentResult } from '../../../../providers-and-hooks';
import { createSlotContext } from '../../../../shared';
import type { FieldContextBase } from '../shared/types';
import type { OTPCells } from './hooks/use-otp-cells';
import type { OTPFieldStyleDefinition } from './types';

/** Fixed OTPField tokens/slots: parts can share the default-generic contract. */
type OTPFieldContextValue = ResolvedComponentResult<OTPFieldStyleDefinition> &
    FieldContextBase & {
        /** One entry per cell; `undefined` is empty. */
        cells: OTPCells;
        /** Move the cursor to a tapped cell. */
        selectCell: (index: number) => void;
        /** Cell indexes followed by a group separator. */
        separatorsAfter: ReadonlySet<number>;
        /** The cursor's cell (gets the caret); undefined while not focused. */
        activeIndex: number | undefined;
        secure: boolean;
        placeholder: string | undefined;
        /** Invisible glyph that sizes every cell (see SIZING_CHARACTER). */
        sizingChar: string;
    };

export const { ContextProvider, useSlotContext } =
    createSlotContext<OTPFieldContextValue>('OTPField');
