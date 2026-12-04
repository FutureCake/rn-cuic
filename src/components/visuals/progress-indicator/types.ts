import type { ColorValue, StyleProp, ViewProps, ViewStyle } from 'react-native';
import type {
    ResolveComponentOptions,
    ResolvedComponentResult,
    StyleDefinition,
} from '../../../providers-and-hooks';
import type { StyleOverrides, ThemeMode } from '../../../shared/types';

/** No boolean runtime states; which dot is active comes from `step`. */
export type ProgressIndicatorStates = never;

export type ProgressIndicatorSlotStyles = {
    /** The row holding every dot. */
    container: ViewStyle;
    /** Every dot, the active one included. */
    dot: ViewStyle;
    /** Layered over `dot` for the current step. */
    activeDot: ViewStyle;
};

export type ProgressIndicatorTokens = {
    /** Diameter of an inactive dot; also the height of the active pill. */
    dotSize: number;
    /** Width of the current step's pill. */
    activeDotWidth: number;
    /** Space between dots. */
    gap: number;
    dotColor: ColorValue;
    activeDotColor: ColorValue;
};

export type ProgressIndicatorInfluences<Theme extends string = ThemeMode> = {
    theme: Theme;
};

export type ProgressIndicatorStyleDefinition<Theme extends string = ThemeMode> =
    StyleDefinition<
        ProgressIndicatorInfluences<Theme>,
        ProgressIndicatorTokens,
        ProgressIndicatorStates,
        ProgressIndicatorSlotStyles
    >;

/** Supplied by createUI: instance-bound hooks. */
export type ProgressIndicatorBuilderOptions<Theme extends string = ThemeMode> =
    {
        useStyles: (
            options: ResolveComponentOptions<
                ProgressIndicatorStyleDefinition<Theme>
            >
        ) => ResolvedComponentResult<ProgressIndicatorStyleDefinition<Theme>>;
        /** Read-only ambient theme; components consume it but never set it. */
        useTheme: () => { theme: Theme };
    };

export type ProgressIndicatorProps<Theme extends string = ThemeMode> = Omit<
    ViewProps,
    'children' | 'style'
> & {
    /** The current step, 0-based (matches `useWizard().step`). */
    step: number;
    /** Total number of steps; one dot is rendered per step. */
    steps: number;
    /** Delay in ms before the dots animate to a new step. Defaults to none. */
    animationDelay?: number;
    /** Overrides the ambient theme from StylesProvider for this instance. */
    theme?: Theme;
    /** Merged into the container slot's style. */
    style?: StyleProp<ViewStyle>;
    styleOverrides?: StyleOverrides<ProgressIndicatorSlotStyles>;
};
