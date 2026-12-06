import { colors, durations } from '../../../pre-cooked/amitges/style-consts';
import { defineSwitchStyles } from './define-styles';

const themeColors = {
    light: {
        default: {
            bgColor: colors.surfaces.ground.light,
            borderColor: colors.border.strong.light,
            indicatorColor: colors.gray_000,
            textColor: colors.text.primary.light,
            activeTextColor: colors.text.inverse.light,
        },
    },
    dark: {
        default: {
            bgColor: colors.surfaces.ground.dark,
            borderColor: colors.border.strong.dark,
            indicatorColor: colors.gray_1000,
            textColor: colors.text.primary.dark,
            activeTextColor: colors.text.inverse.dark,
        },
    },
};

/**
 * Default preset: a pill-shaped segmented switch. The indicator slides behind
 * the selected option; its position and size follow the options' layout, so
 * they are animated by the component, not by these styles.
 */
export const switchStyleDefinition = defineSwitchStyles({
    defaultTokens: {
        fontSize: 16,
        font: 'default',
        fontWeight: 400,
        borderWidth: 2,
        radius: 30,
        padding: 2,
        optionPaddingX: 22,
        optionPaddingY: 10,
        opacity: 1,
        ...themeColors.light.default,
    },
    influenceResolvers: {
        theme: {
            light: themeColors.light.default,
            dark: themeColors.dark.default,
        },
    },
    stateResolvers: {
        disabled: {
            opacity: 0.2,
        },
    },
    slotStyles: {
        container: (tokens) => ({
            backgroundColor: tokens.bgColor,
            overflow: 'hidden',
            borderRadius: tokens.radius,
            alignSelf: 'flex-start',
            borderWidth: tokens.borderWidth,
            borderColor: tokens.borderColor,
            padding: tokens.padding,
            opacity: tokens.opacity,
        }),
        indicator: (tokens) => ({
            position: 'absolute',
            top: tokens.padding,
            height: '100%',
            borderRadius: tokens.radius,
            backgroundColor: tokens.indicatorColor,
        }),
        option: (tokens) => ({
            alignSelf: 'flex-start',
            overflow: 'hidden',
            alignItems: 'center',
            borderRadius: tokens.radius,
            paddingVertical: tokens.optionPaddingY,
            paddingHorizontal: tokens.optionPaddingX,
        }),
        optionText: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.fontSize,
            color: tokens.textColor,
        }),
    },
    transition: {
        transitionProperty: 'backgroundColor',
        transitionDuration: durations.slow,
    },
});
