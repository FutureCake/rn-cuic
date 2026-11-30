import type { UIComponentDescriptor } from '../../../core';
import type { StyleDefinitionShape } from '../../../providers-and-hooks/styles-manager/types';
import type { ThemeMode } from '../../../shared/types';
import { createProgressIndicator } from './create-progress-indicator';
import { progressIndicatorStyleDefinition } from './styles';
import type { ProgressIndicatorStyleDefinition } from './types';

/** ProgressIndicator entry for core createUI; omit the definition for the preset. */
export function progressIndicatorFactory<
    Theme extends string = ThemeMode,
>(config?: {
    definition?: ProgressIndicatorStyleDefinition<Theme>;
}): UIComponentDescriptor<
    ProgressIndicatorStyleDefinition<Theme>,
    Theme,
    ReturnType<typeof createProgressIndicator<Theme>>
>;
export function progressIndicatorFactory(config?: {
    definition?: StyleDefinitionShape;
}): UIComponentDescriptor<StyleDefinitionShape, string, unknown> {
    const definition = config?.definition ?? progressIndicatorStyleDefinition;
    return {
        definition,
        build: ({ useStyles, useTheme }) =>
            createProgressIndicator<string>({
                useStyles: function useProgressIndicatorStyles(options) {
                    return useStyles(options as never);
                },
                useTheme,
            }),
    };
}
