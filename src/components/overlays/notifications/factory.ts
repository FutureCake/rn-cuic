import type { UIComponentDescriptor } from '../../../core';
import type { StyleDefinitionShape } from '../../../providers-and-hooks/styles-manager/types';
import type { ThemeMode } from '../../../shared/types';
import { createNotifications } from './create-notifications';
import { notificationsStyleDefinition } from './styles';
import type {
    NotificationsStyleDefinition,
    NotificationVariant,
} from './types';

/**
 * Notifications entry for core createUI. Call with no config for the preset
 * definition; a custom definition requires matching defaults.
 */
export function notificationsFactory(config?: {
    definition?: undefined;
    defaults?: { variant: NotificationVariant };
}): UIComponentDescriptor<
    typeof notificationsStyleDefinition,
    ThemeMode,
    ReturnType<typeof createNotifications<NotificationVariant, ThemeMode>>
>;
export function notificationsFactory<
    Variant extends string,
    Theme extends string,
>(config: {
    definition: NotificationsStyleDefinition<Variant, Theme>;
    defaults: NoInfer<{ variant: Variant }>;
}): UIComponentDescriptor<
    NotificationsStyleDefinition<Variant, Theme>,
    Theme,
    ReturnType<typeof createNotifications<Variant, Theme>>
>;
export function notificationsFactory(config?: {
    definition?: NotificationsStyleDefinition<string, string>;
    defaults?: { variant: string };
}): UIComponentDescriptor<StyleDefinitionShape, ThemeMode, unknown> {
    const definition: StyleDefinitionShape =
        config?.definition ?? notificationsStyleDefinition;
    const defaults = config?.defaults ?? { variant: 'info' };
    return {
        definition,
        build: ({ useStyles, useTheme }) =>
            createNotifications<string, string>({
                defaults,
                useStyles: function useNotificationsStyles(options) {
                    return useStyles(options as never);
                },
                useTheme,
            }),
    };
}
