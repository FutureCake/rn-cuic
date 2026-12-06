import type { ResolvedComponentResult } from '../../../providers-and-hooks';
import { createSlotContext } from '../../../shared';
import type { ModalStyleDefinition } from './types';

/** Fixed tokens/slots: parts can share the default-generic contract. */
export const { ContextProvider, useSlotContext } =
    createSlotContext<ResolvedComponentResult<ModalStyleDefinition>>('Modal');
