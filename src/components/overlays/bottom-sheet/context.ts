import type { ResolvedComponentResult } from '../../../providers-and-hooks';
import { createSlotContext } from '../../../shared';
import type { BottomSheetStyleDefinition } from './types';

/** Fixed tokens/slots: parts can share the default-generic contract. */
type BottomSheetContextValue =
    ResolvedComponentResult<BottomSheetStyleDefinition> & {
        /**
         * Whether the header / footer is (part of) the minimized content;
         * false when the root's `minimizedContent` does not include it or
         * its slot is not composed.
         */
        headerMinimized: boolean;
        footerMinimized: boolean;
        /** Expands a minimized sheet; wired to the minimized slots' press. */
        onMinimizedPress: () => void;
    };

export const { ContextProvider, useSlotContext } =
    createSlotContext<BottomSheetContextValue>('BottomSheet');
