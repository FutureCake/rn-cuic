import type { UIComponentDescriptor } from '../../../core';
import type { StyleDefinitionShape } from '../../../providers-and-hooks/styles-manager/types';
import type { ThemeMode } from '../../../shared/types';
import { createChip } from './create-chip';
import { chipStyleDefinition } from './styles';
import type { ChipSize, ChipStyleDefinition, ChipVariant } from './types';

/**
 * Chip entry for core createUI. Call with no config for the preset
 * definition; a custom definition requires matching defaults.
 */
export function chipFactory(config?: {
    definition?: undefined;
    defaults?: { variant: ChipVariant; size: ChipSize };
}): UIComponentDescriptor<
    typeof chipStyleDefinition,
    ThemeMode,
    ReturnType<typeof createChip<ChipVariant, ChipSize, ThemeMode>>
>;
export function chipFactory<
    Variant extends string,
    Sizes extends string,
    Theme extends string,
>(config: {
    definition: ChipStyleDefinition<Variant, Sizes, Theme>;
    defaults: NoInfer<{ variant: Variant; size: Sizes }>;
}): UIComponentDescriptor<
    ChipStyleDefinition<Variant, Sizes, Theme>,
    Theme,
    ReturnType<typeof createChip<Variant, Sizes, Theme>>
>;
export function chipFactory(config?: {
    definition?: ChipStyleDefinition<string, string, string>;
    defaults?: { variant: string; size: string };
}): UIComponentDescriptor<StyleDefinitionShape, ThemeMode, unknown> {
    const definition: StyleDefinitionShape =
        config?.definition ?? chipStyleDefinition;
    const defaults = config?.defaults ?? { variant: 'pill', size: 'm' };
    return {
        definition,
        build: ({ useStyles, useTheme }) =>
            createChip<string, string, string>({
                defaults,
                useStyles: function useChipStyles(options) {
                    return useStyles(options as never);
                },
                useTheme,
            }),
    };
}
