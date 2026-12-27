import type { ComponentRef, Ref, RefObject } from 'react';
import type { TextInput, TextInputProps } from 'react-native';
import type { ResolvedComponentResult } from '../../../../providers-and-hooks';
import { createSlotContext } from '../../../../shared';
import type { FieldContextBase } from '../shared/types';
import type { TextFieldStyleDefinition } from './types';

/** The native instance, exposing `focus`. */
export type TextInputInstance = ComponentRef<typeof TextInput>;

/** Fixed TextField tokens/slots: parts can share the default-generic contract. */
type TextFieldContextValue = ResolvedComponentResult<TextFieldStyleDefinition> &
    Omit<FieldContextBase, 'inputProps'> & {
        /** Root-owned native input props, including a consumer's ref. */
        inputProps: TextInputProps & { ref?: Ref<TextInputInstance> };
        /** Lets the root focus the input when the row around it is pressed. */
        inputRef: RefObject<TextInputInstance | null>;
        focused: boolean;
        disabled: boolean;
    };

export const { ContextProvider, useSlotContext } =
    createSlotContext<TextFieldContextValue>('TextField');
