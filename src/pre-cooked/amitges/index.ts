import { wizardFactory } from '../../components/flows/wizard';
import { buttonFactory } from '../../components/inputs/button';
import { chipFactory } from '../../components/inputs/chip';
import { chipsFactory } from '../../components/inputs/chips';
import { switchFactory } from '../../components/inputs/switch';
import { otpFieldFactory } from '../../components/inputs/text-inputs/otp';
import { textAreaFactory } from '../../components/inputs/text-inputs/text-area';
import { textFieldFactory } from '../../components/inputs/text-inputs/text-field';
import { toggleFactory } from '../../components/inputs/toggle';
import { bottomSheetFactory } from '../../components/overlays/bottom-sheet';
import { modalFactory } from '../../components/overlays/modal';
import { notificationsFactory } from '../../components/overlays/notifications';
import { iconFactory } from '../../components/visuals/icon';
import { progressIndicatorFactory } from '../../components/visuals/progress-indicator';
import { surfaceFactory } from '../../components/visuals/surface';
import { textFactory } from '../../components/visuals/text';
import { createUI } from '../../core';
import { fontFaces } from './style-consts';

// Layout primitives need no createUI registration; re-exported so this entry
// covers every component.
export * from '../../components/layouts/box';
export * from '../../components/layouts/stacks';

// The Wizard's step hook resolves any Wizard root, so it needs no family.
export { useWizard } from '../../components/flows/wizard';

// Style constants: colors, spacings, and radii.
export * from './style-consts';

/**
 * Ready-made family: every component with its preset definition, Inter as
 * the font (the app must load the `fontFaces` names), a light initial theme
 * and text that never grows beyond its design size, whatever the system font
 * scale. Wrap the app in this StylesProvider (its `styles` and `theme` props
 * still apply). For custom definitions, fonts, or a smaller bundle, call
 * createUI from 'rn-cuic/core' instead.
 */
export const {
    BottomSheet,
    Button,
    Chip,
    Chips,
    Icon,
    Modal,
    Notifications,
    OTPField,
    ProgressIndicator,
    Surface,
    Switch,
    Text,
    TextArea,
    TextField,
    Toggle,
    Wizard,
    StylesProvider,
    useTheme,
    useResolveComponentStyles,
} = createUI({
    theme: 'light',
    fonts: { default: fontFaces },
    maxFontSizeMultiplier: 1,
    components: {
        BottomSheet: bottomSheetFactory(),
        Button: buttonFactory(),
        Chip: chipFactory(),
        Chips: chipsFactory(),
        Icon: iconFactory(),
        Modal: modalFactory(),
        Notifications: notificationsFactory(),
        OTPField: otpFieldFactory(),
        ProgressIndicator: progressIndicatorFactory(),
        Surface: surfaceFactory(),
        Switch: switchFactory(),
        Text: textFactory(),
        TextArea: textAreaFactory(),
        TextField: textFieldFactory(),
        Toggle: toggleFactory(),
        Wizard: wizardFactory(),
    },
});
