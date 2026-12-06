import type { ReactNode } from 'react';
import type { ColorValue, StyleProp, TextStyle, ViewStyle } from 'react-native';
import type {
    ResolveComponentOptions,
    ResolvedComponentResult,
    ResolvedComponentTokens,
    StyleDefinition,
} from '../../../providers-and-hooks';
import type {
    FontRole,
    FontWeight,
    StyleOverrides,
    ThemeMode,
} from '../../../shared/types';

export type NotificationVariant = 'info' | 'success' | 'warning' | 'error';

/** Only bars with an `onPress` report `pressed`. */
export type NotificationsStates = 'pressed';

export type NotificationsSlotStyles = {
    /** The column stacking the bars along the screen edge. */
    viewport: ViewStyle;
    /** Each notification bar. */
    bar: ViewStyle;
    /** The text of a `message` bar; also handed to custom content. */
    message: TextStyle;
    /** The default ✕ glyph of the close button. */
    close: TextStyle;
};

export type NotificationsTokens = {
    bgColor: ColorValue;
    borderColor: ColorValue;
    borderWidth: number;
    radius: ViewStyle['borderRadius'];
    /** Color of the shadow each bar casts; `transparent` for none. */
    shadowColor: ColorValue;
    shadowOffsetY: number;
    shadowBlur: number;
    paddingX: ViewStyle['padding'];
    paddingY: ViewStyle['padding'];
    /** Space between the content and the close button. */
    gap: number;
    textColor: ColorValue;
    /** Role from createUI fonts; falls back to default, then the system font. */
    font: FontRole;
    fontWeight: FontWeight;
    fontSize: number;
    closeColor: ColorValue;
    closeSize: number;
    /** Caps the bar width on wide screens. */
    maxWidth: number;
    /** Horizontal gap kept between the bars and the host's side edges. */
    marginX: number;
    /** Gap kept between the stack and the host's top or bottom edge. */
    edgeSpacing: number;
    /** Space between stacked bars. */
    stackGap: number;
    /** Bar scale transform; used for pressed feedback. */
    scale: number;
};

export type NotificationsInfluences<
    Variant extends string = NotificationVariant,
    Theme extends string = ThemeMode,
> = { variant: Variant; theme: Theme };

export type NotificationsStyleDefinition<
    Variant extends string = NotificationVariant,
    Theme extends string = ThemeMode,
> = StyleDefinition<
    NotificationsInfluences<Variant, Theme>,
    NotificationsTokens,
    NotificationsStates,
    NotificationsSlotStyles
>;

/** Supplied by createUI: configured defaults plus instance-bound hooks. */
export type NotificationsBuilderOptions<
    Variant extends string = NotificationVariant,
    Theme extends string = ThemeMode,
> = {
    defaults: { variant: Variant };
    useStyles: (
        options: ResolveComponentOptions<
            NotificationsStyleDefinition<Variant, Theme>
        >
    ) => ResolvedComponentResult<NotificationsStyleDefinition<Variant, Theme>>;
    /** Read-only ambient theme; components consume it but never set it. */
    useTheme: () => { theme: Theme };
};

/** The screen edge the stack is anchored to. */
export type NotificationPosition = 'top' | 'bottom';

/**
 * Why a notification left: its timer ran out, the ✕ was pressed, it was
 * swiped toward the edge, `dismiss`/`dismissAll` was called, or a newer
 * notification pushed it past `maxVisible`.
 */
export type NotificationDismissReason =
    'timeout' | 'close' | 'swipe' | 'programmatic' | 'overflow';

export type NotificationContentRenderProps<
    Variant extends string = NotificationVariant,
> = {
    tokens: ResolvedComponentTokens<NotificationsStyleDefinition>;
    /** The resolved message text style, for text inside custom content. */
    style: StyleProp<TextStyle>;
    variant: Variant;
    /** Dismisses this notification (onDismiss reason `'close'`). */
    dismiss: () => void;
};

export type NotificationContent<Variant extends string = NotificationVariant> =
    ReactNode | ((props: NotificationContentRenderProps<Variant>) => ReactNode);

/**
 * One notification, passed to `Notifications.show`. Provide a `message`, a
 * custom `content`, or both: content replaces the text inside the bar while
 * the message is still announced to screen readers.
 */
export type NotificationShowOptions<
    Variant extends string = NotificationVariant,
> = (
    | { message: string; content?: NotificationContent<Variant> }
    | { message?: string; content: NotificationContent<Variant> }
) & {
    /**
     * Showing an id that is already visible updates that bar in place and
     * restarts its timer instead of stacking a duplicate. Generated when
     * omitted.
     */
    id?: string;
    /** Falls back to the configured default variant. */
    variant?: Variant;
    /**
     * Milliseconds before the bar dismisses itself; `Infinity` keeps it
     * until closed. Falls back to the host's `duration`.
     */
    duration?: number;
    /** Render the ✕ close button. Falls back to the host's `closable`. */
    closable?: boolean;
    /** Makes the whole bar pressable; the bar stays visible afterwards. */
    onPress?: () => void;
    /** Fired once when the notification leaves, with the reason. */
    onDismiss?: (reason: NotificationDismissReason) => void;
};

/** Static methods on the built Notifications component. */
export type NotificationsControls<
    Variant extends string = NotificationVariant,
> = {
    /** Shows (or updates, by `id`) a notification and returns its id. */
    show: (options: NotificationShowOptions<Variant>) => string;
    /** Dismisses one notification (onDismiss reason `'programmatic'`). */
    dismiss: (id: string) => void;
    /** Dismisses every notification (onDismiss reason `'programmatic'`). */
    dismissAll: () => void;
};

export type NotificationsProps<Theme extends string = ThemeMode> = {
    /** The edge the bars stack against. Defaults to `'top'`. */
    position?: NotificationPosition;
    /**
     * Default milliseconds before a bar dismisses itself; `Infinity` keeps
     * bars until closed. Defaults to 4000.
     */
    duration?: number;
    /** Default for showing the ✕ close button. Defaults to true. */
    closable?: boolean;
    /**
     * Most bars shown at once; a newer notification beyond it dismisses the
     * oldest (onDismiss reason `'overflow'`). Defaults to 3.
     */
    maxVisible?: number;
    /** Accessibility label of the close button. Defaults to "Dismiss". */
    closeAccessibilityLabel?: string;
    /** Overrides the ambient theme from StylesProvider for this instance. */
    theme?: Theme;
    /** Applied to the viewport and to every bar. */
    styleOverrides?: StyleOverrides<NotificationsSlotStyles>;
};
