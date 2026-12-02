import type { UIComponentDescriptor } from '../../../core';
import type { StyleDefinitionShape } from '../../../providers-and-hooks/styles-manager/types';
import type { ThemeMode } from '../../../shared/types';
import { createBottomSheet } from './create-bottom-sheet';
import { bottomSheetStyleDefinition } from './styles';
import type { BottomSheetStyleDefinition, BottomSheetVariant } from './types';

/**
 * BottomSheet entry for core createUI. Call with no config for the preset
 * definition; a custom definition requires matching defaults.
 */
export function bottomSheetFactory(config?: {
    definition?: undefined;
    defaults?: { variant: BottomSheetVariant };
}): UIComponentDescriptor<
    typeof bottomSheetStyleDefinition,
    ThemeMode,
    ReturnType<typeof createBottomSheet<BottomSheetVariant, ThemeMode>>
>;
export function bottomSheetFactory<
    Variant extends string,
    Theme extends string,
>(config: {
    definition: BottomSheetStyleDefinition<Variant, Theme>;
    defaults: NoInfer<{ variant: Variant }>;
}): UIComponentDescriptor<
    BottomSheetStyleDefinition<Variant, Theme>,
    Theme,
    ReturnType<typeof createBottomSheet<Variant, Theme>>
>;
export function bottomSheetFactory(config?: {
    definition?: BottomSheetStyleDefinition<string, string>;
    defaults?: { variant: string };
}): UIComponentDescriptor<StyleDefinitionShape, ThemeMode, unknown> {
    const definition: StyleDefinitionShape =
        config?.definition ?? bottomSheetStyleDefinition;
    const defaults = config?.defaults ?? { variant: 'grounded' };
    return {
        definition,
        build: ({ useStyles, useTheme }) =>
            createBottomSheet<string, string>({
                defaults,
                useStyles: function useBottomSheetStyles(options) {
                    return useStyles(options as never);
                },
                useTheme,
            }),
    };
}
