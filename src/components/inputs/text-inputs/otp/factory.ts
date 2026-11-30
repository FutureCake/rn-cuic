import type { UIComponentDescriptor } from '../../../../core';
import type { StyleDefinitionShape } from '../../../../providers-and-hooks/styles-manager/types';
import type { ThemeMode } from '../../../../shared/types';
import { createOTPField } from './create-otp-field';
import { otpFieldStyleDefinition } from './styles';
import type { FeedbackVariant, OTPFieldStyleDefinition } from './types';

/**
 * OTPField entry for core createUI. Call with no config for the preset
 * definition; a custom definition requires matching defaults.
 */
export function otpFieldFactory(config?: {
    definition?: undefined;
    defaults?: { feedbackVariant: FeedbackVariant };
}): UIComponentDescriptor<
    typeof otpFieldStyleDefinition,
    ThemeMode,
    ReturnType<typeof createOTPField<FeedbackVariant, ThemeMode>>
>;
export function otpFieldFactory<
    Feedback extends string,
    Theme extends string,
>(config: {
    definition: OTPFieldStyleDefinition<Feedback, Theme>;
    defaults: NoInfer<{ feedbackVariant: Feedback }>;
}): UIComponentDescriptor<
    OTPFieldStyleDefinition<Feedback, Theme>,
    Theme,
    ReturnType<typeof createOTPField<Feedback, Theme>>
>;
export function otpFieldFactory(config?: {
    definition?: OTPFieldStyleDefinition<string, string>;
    defaults?: { feedbackVariant: string };
}): UIComponentDescriptor<StyleDefinitionShape, ThemeMode, unknown> {
    const definition: StyleDefinitionShape =
        config?.definition ?? otpFieldStyleDefinition;
    const defaults = config?.defaults ?? { feedbackVariant: 'info' };
    return {
        definition,
        build: ({ useStyles, useTheme }) =>
            createOTPField<string, string>({
                defaults,
                useStyles: function useOTPFieldStyles(options) {
                    return useStyles(options as never);
                },
                useTheme,
            }),
    };
}
