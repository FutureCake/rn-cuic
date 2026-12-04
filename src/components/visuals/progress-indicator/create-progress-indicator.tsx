import Animated from 'react-native-reanimated';
import type {
    ProgressIndicatorBuilderOptions,
    ProgressIndicatorProps,
} from './types';

/**
 * Bind shared behavior once, at factory creation. The indicator is a pure,
 * stateless visual: one dot per step with the current one stretched into a
 * pill. Feed it from `useWizard()` or any other step source.
 */
export function createProgressIndicator<Theme extends string>({
    useStyles,
    useTheme,
}: ProgressIndicatorBuilderOptions<Theme>) {
    return function ProgressIndicator({
        step,
        steps,
        animationDelay,
        theme: themeProp,
        style,
        styleOverrides,
        accessible = true,
        accessibilityRole = 'progressbar',
        accessibilityValue,
        ...props
    }: ProgressIndicatorProps<Theme>) {
        const { theme: ambientTheme } = useTheme();
        const theme = themeProp ?? ambientTheme;
        const { styles } = useStyles({
            influences: { theme },
            overrides: {
                ...styleOverrides,
                container: [styleOverrides?.container, style],
            },
        });
        const delayStyle =
            animationDelay === undefined
                ? undefined
                : { transitionDelay: animationDelay };

        return (
            <Animated.View
                // One accessible element: the dots themselves are decorative.
                accessible={accessible}
                accessibilityRole={accessibilityRole}
                accessibilityValue={
                    accessibilityValue ?? {
                        min: 1,
                        max: steps,
                        now: step + 1,
                        text: `Step ${step + 1} of ${steps}`,
                    }
                }
                {...props}
                style={styles.container}
            >
                {Array.from({ length: steps }, (_, index) => (
                    <Animated.View
                        key={index}
                        style={[
                            styles.dot,
                            index === step && styles.activeDot,
                            delayStyle,
                        ]}
                    />
                ))}
            </Animated.View>
        );
    };
}
