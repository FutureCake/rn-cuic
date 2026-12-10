import type { ResolvedComponentResult } from '../../../providers-and-hooks';
import { createSlotContext } from '../../../shared';
import type {
    BottomSheetMinimizedContent,
    BottomSheetStyleDefinition,
} from './types';

/** Fixed tokens/slots: parts can share the default-generic contract. */
type BottomSheetContextValue =
    ResolvedComponentResult<BottomSheetStyleDefinition> & {
        /**
         * The slot that is the minimized content; undefined when the root's
         * `minimizedContent` is unset or its slot is not composed.
         */
        minimizedContent: BottomSheetMinimizedContent | undefined;
        /** Expands a minimized sheet; wired to the minimized slot's press. */
        onMinimizedPress: () => void;
    };

export const { ContextProvider, useSlotContext } =
    createSlotContext<BottomSheetContextValue>('BottomSheet');
