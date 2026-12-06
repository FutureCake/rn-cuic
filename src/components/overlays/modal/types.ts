import type { ReactNode } from 'react';
import type { ColorValue, StyleProp, ViewProps, ViewStyle } from 'react-native';
import type {
    ResolveComponentOptions,
    ResolvedComponentResult,
    StyleDefinition,
} from '../../../providers-and-hooks';
import type { StyleOverrides, ThemeMode } from '../../../shared/types';

/** The modal has no boolean runtime states; visibility is mount-driven. */
export type ModalStates = never;

export type ModalSlotStyles = {
    backdrop: ViewStyle;
    card: ViewStyle;
    header: ViewStyle;
    content: ViewStyle;
    footer: ViewStyle;
};

export type ModalTokens = {
    backgroundColor: ColorValue;
    borderColor: ColorValue;
    borderWidth: number;
    borderRadius: number;
    /** Inner padding of the card. */
    padding: number;
    /** Space between the header, content and footer slots that are present. */
    gap: number;
    /** Horizontal gap kept between the card and the screen edges. */
    marginX: number;
    /** Caps the card width on wide screens. */
    maxWidth: number;
    /** Minimum gap kept between the screen top and the card. */
    topSafeArea: number;
    /**
     * Minimum gap kept between the card and the screen bottom, or the
     * keyboard's top edge while it is open.
     */
    bottomSafeArea: number;
    backdropColor: ColorValue;
    /** Backdrop opacity when the modal is fully shown; fades with the entrance. */
    backdropOpacity: number;
};

export type ModalInfluences<Theme extends string = ThemeMode> = {
    theme: Theme;
};

export type ModalStyleDefinition<Theme extends string = ThemeMode> =
    StyleDefinition<
        ModalInfluences<Theme>,
        ModalTokens,
        ModalStates,
        ModalSlotStyles
    >;

/** Supplied by createUI: instance-bound hooks. */
export type ModalBuilderOptions<Theme extends string = ThemeMode> = {
    useStyles: (
        options: ResolveComponentOptions<ModalStyleDefinition<Theme>>
    ) => ResolvedComponentResult<ModalStyleDefinition<Theme>>;
    /** Read-only ambient theme; components consume it but never set it. */
    useTheme: () => { theme: Theme };
};

export type ModalProps<Theme extends string = ThemeMode> = Omit<
    ViewProps,
    'children' | 'style'
> & {
    /**
     * The modal is mount-controlled: it animates in when rendered and plays
     * the exit animation automatically when unmounted. `onClose` is fired
     * by the outside press so the parent can unmount it.
     */
    onClose?: () => void;
    /**
     * Pressing outside the card closes the modal (requires `onClose`). The
     * press catcher also blocks touches on the screen behind. Defaults to
     * true.
     */
    closeOnPressOutside?: boolean;
    /**
     * Render the colored scrim behind the card. Purely visual and
     * independent of `closeOnPressOutside`. Defaults to true.
     */
    backdrop?: boolean;
    /** Minimum card width; the card otherwise hugs its content. */
    minWidth?: number;
    /** Caps the card width; overrides the `maxWidth` token per instance. */
    maxWidth?: number;
    /**
     * Minimum horizontal gap kept between the card and the screen edges;
     * overrides the `marginX` token per instance. Wins over
     * `minWidth`/`maxWidth` when they would push the card past it.
     */
    minHorizontalSpacing?: number;
    /**
     * Space between the header, content and footer slots; overrides the
     * `gap` token per instance.
     */
    gap?: number;
    /**
     * Minimum gap kept between the screen top and the card; overrides the
     * `topSafeArea` token per instance.
     */
    topSafeArea?: number;
    /**
     * Minimum gap kept between the card and the screen bottom, or the
     * keyboard's top edge while it is open; overrides the `bottomSafeArea`
     * token per instance.
     */
    bottomSafeArea?: number;
    /**
     * Move the card up with the keyboard, keeping it centered in the space
     * left above it. Content that no longer fits scrolls. Defaults to true.
     */
    animateWithKeyboard?: boolean;
    /**
     * Slot elements only: Modal.Content (required) plus optional
     * Modal.Header and Modal.Footer, rendered in a fixed order: header,
     * content, footer. Only the content scrolls when the card no longer
     * fits; header and footer stay pinned. Each slot is a singleton — only
     * the first instance renders; extras and non-slot children are ignored
     * with a dev warning.
     */
    children?: ReactNode;
    /** Overrides the ambient theme from StylesProvider for this instance. */
    theme?: Theme;
    /** Merged into the card slot's style. */
    style?: StyleProp<ViewStyle>;
    styleOverrides?: StyleOverrides<ModalSlotStyles>;
};
