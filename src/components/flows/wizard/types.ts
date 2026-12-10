import type { ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import type {
    ResolveComponentOptions,
    ResolvedComponentResult,
    StyleDefinition,
} from '../../../providers-and-hooks';
import type { StyleOverrides, ThemeMode } from '../../../shared/types';

/** No boolean runtime states; the current step is internal behavior. */
export type WizardStates = never;

export type WizardSlotStyles = {
    /** The root column holding the step area and any sibling children. */
    container: ViewStyle;
    /** The clipped step area; its height follows the active step. */
    viewport: ViewStyle;
    /** Each Wizard.Step wrapper. */
    step: ViewStyle;
};

export type WizardTokens = {
    /**
     * Space between the step area and sibling children, such as a
     * ProgressIndicator placed above or below the steps.
     */
    gap: number;
};

export type WizardInfluences<Theme extends string = ThemeMode> = {
    theme: Theme;
};

export type WizardStyleDefinition<Theme extends string = ThemeMode> =
    StyleDefinition<
        WizardInfluences<Theme>,
        WizardTokens,
        WizardStates,
        WizardSlotStyles
    >;

/** Supplied by createUI: instance-bound hooks. */
export type WizardBuilderOptions<Theme extends string = ThemeMode> = {
    useStyles: (
        options: ResolveComponentOptions<WizardStyleDefinition<Theme>>
    ) => ResolvedComponentResult<WizardStyleDefinition<Theme>>;
    /** Read-only ambient theme; components consume it but never set it. */
    useTheme: () => { theme: Theme };
};

/** Step state and navigation, returned by `useWizard()` inside a Wizard. */
export type WizardControls = {
    /** The current step, 0-based. */
    step: number;
    /** Number of Wizard.Step children. */
    steps: number;
    isFirst: boolean;
    isLast: boolean;
    /** Advances one step; on the last step it fires `onComplete` instead. */
    next: () => void;
    /** Goes back one step; does nothing on the first step. */
    back: () => void;
    /**
     * Jumps to a step (clamped to the valid range); the slide direction
     * follows whether the target lies ahead or behind.
     */
    goTo: (step: number) => void;
};

export type WizardProps<Theme extends string = ThemeMode> = Omit<
    ViewProps,
    'children' | 'style'
> & {
    /**
     * The step shown on mount, 0-based and clamped to the valid range;
     * defaults to 0. A later change slides there like `goTo`, for
     * navigation that can't sit inside the wizard (like chips stuck to a
     * parent ScrollView). Navigation through `useWizard()` still works and
     * is reported through `onStepChange`; the wizard keeps its own step,
     * so a parent that changes `step` but ignores `onStepChange` drifts out
     * of sync when something inside the wizard navigates.
     */
    step?: number;
    /**
     * Fired after every step change with the new step, including one made
     * through the `step` prop.
     */
    onStepChange?: (step: number) => void;
    /** Fired when `next()` is called on the last step. */
    onComplete?: () => void;
    /**
     * Wizard.Step children, in order, plus any other content. Only the
     * active step is mounted, so keep form state that must survive a step
     * change in the parent. Other children render in place; the step area
     * takes the position of the first Wizard.Step. Steps must be direct
     * children (arrays are fine, fragments are not).
     */
    children?: ReactNode;
    /** Overrides the ambient theme from StylesProvider for this instance. */
    theme?: Theme;
    /**
     * Merged into the container slot's style. The wizard sizes to the
     * active step; for full-screen steps pass `flex: 1` here and in the
     * `viewport` and `step` style overrides.
     */
    style?: StyleProp<ViewStyle>;
    styleOverrides?: StyleOverrides<WizardSlotStyles>;
};
