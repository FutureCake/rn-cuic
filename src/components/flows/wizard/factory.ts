import type { UIComponentDescriptor } from '../../../core';
import type { StyleDefinitionShape } from '../../../providers-and-hooks/styles-manager/types';
import type { ThemeMode } from '../../../shared/types';
import { createWizard } from './create-wizard';
import { wizardStyleDefinition } from './styles';
import type { WizardStyleDefinition } from './types';

/** Wizard entry for core createUI; omit the definition for the preset. */
export function wizardFactory<Theme extends string = ThemeMode>(config?: {
    definition?: WizardStyleDefinition<Theme>;
}): UIComponentDescriptor<
    WizardStyleDefinition<Theme>,
    Theme,
    ReturnType<typeof createWizard<Theme>>
>;
export function wizardFactory(config?: {
    definition?: StyleDefinitionShape;
}): UIComponentDescriptor<StyleDefinitionShape, string, unknown> {
    const definition = config?.definition ?? wizardStyleDefinition;
    return {
        definition,
        build: ({ useStyles, useTheme }) =>
            createWizard<string>({
                useStyles: function useWizardStyles(options) {
                    return useStyles(options as never);
                },
                useTheme,
            }),
    };
}
