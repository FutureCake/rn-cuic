# rn-cuic

Customizable UI Components for React Native: a usable default preset out of the
box, typed style overrides at every level, ambient theming, and factory-built
component families when you need your own variant, size, and theme vocabularies.

## Installation

rn-cuic uses React Native Gesture Handler 2, Reanimated 4, React Native
Worklets, and React Native Keyboard Controller. These are peer dependencies so
the consuming app owns the native versions; they are not bundled into the
library. Reanimated 4 requires React Native's New Architecture.

### Expo

Install rn-cuic, then let Expo select SDK-compatible native dependencies:

```sh
npm install rn-cuic
npx expo install react-native-gesture-handler react-native-reanimated react-native-worklets react-native-keyboard-controller
```

Keyboard Controller is a native module, so it needs a development build
(`npx expo run:ios` / `npx expo run:android`); it does not run in Expo Go.

With `babel-preset-expo`, the Worklets Babel plugin is configured automatically.
The example app uses Expo SDK 57 with Gesture Handler 2.32, Reanimated 4.5.1,
and Worklets 0.10.1.

### React Native without Expo

```sh
npm install rn-cuic react-native-gesture-handler react-native-reanimated react-native-worklets react-native-keyboard-controller
cd ios && bundle exec pod install
```

rn-cuic supports Gesture Handler 2.32+ and 3.x, Reanimated 4.5.1+, Worklets 0.10.1+
and Keyboard Controller 1.22+. Each Reanimated release requires one Worklets minor
(for example Reanimated 4.5 → Worklets 0.10, 4.8 → 0.14), so install the Worklets
version listed in your Reanimated version's `peerDependencies`.

Add `react-native-worklets/plugin` **last** in your app's Babel `plugins` array
(not the legacy `react-native-reanimated/plugin`). Follow the
[Reanimated setup guide](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/getting-started/)
for React Native and Worklets version compatibility.

### App root

Wrap your app in `GestureHandlerRootView`, keeping `flex: 1` so it fills the
screen, and `KeyboardProvider`, which BottomSheet and Modal use to follow the
keyboard:

```tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
                {/* Your app and rn-cuic components */}
            </KeyboardProvider>
        </GestureHandlerRootView>
    );
}
```

Restart Metro with its cache cleared after changing Babel configuration. Rebuild
custom native apps after adding or changing native dependencies.

## Quick start

Call `createUI` once at module scope, passing a factory per component your app
uses. A factory called with no arguments applies that component's preset:

```tsx
import { buttonFactory, createUI } from 'rn-cuic';

const { Button, StylesProvider } = createUI({
    theme: 'light',
    components: {
        Button: buttonFactory(),
    },
});

export function App() {
    return (
        <StylesProvider>
            <Button text="Continue" onPress={submit} />
        </StylesProvider>
    );
}
```

The default `Button` accepts three independent style props, plus `disabled`,
an optional per-instance `theme`, and the native `Pressable` props:

- `variant`: `'solid'` (filled, the default), `'outline'` (same footprint,
  bordered instead of filled), `'ghost'` (same footprint, no fill) or `'text'`
  (a bare label with no padding or background).
- `shape`: `'block'` (full width, the default), `'hug'` (content width with the
  regular radius) or `'pill'` (content width with fully rounded corners). `text`
  buttons ignore it.
- `size`: `'s' | 'm' | 'l' | 'xl'` (default `'m'`).

| Use | Props |
| --- | --- |
| Main call to action | `variant="solid" shape="block" size="l"` |
| Secondary option under it | `variant="ghost" shape="block" size="s"` |
| Secondary action next to a main one | `variant="outline" shape="block" size="l"` |
| Action inside a card or row | `variant="solid" shape="pill" size="s"` |
| Quieter action inside a card or row | `variant="ghost" shape="pill" size="s"` |
| Inline text link | `variant="text"` with any `size` |

Pressed/disabled styling and animated style transitions are built in.
Components and hooks throw when used outside their matching `StylesProvider`.

## Components

| Component | Factory | Subpath |
| --- | --- | --- |
| Button | `buttonFactory` | `rn-cuic/button` |
| Chip | `chipFactory` | `rn-cuic/chip` |
| Chips (chip group) | `chipsFactory` | `rn-cuic/chips` |
| Toggle | `toggleFactory` | `rn-cuic/toggle` |
| Switch | `switchFactory` | `rn-cuic/switch` |
| TextField | `textFieldFactory` | `rn-cuic/text-field` |
| TextArea | `textAreaFactory` | `rn-cuic/text-area` |
| OTPField | `otpFieldFactory` | `rn-cuic/otp` |
| Text | `textFactory` | `rn-cuic/text` |
| Icon | `iconFactory` | `rn-cuic/icon` |
| Surface | `surfaceFactory` | `rn-cuic/surface` |
| ProgressIndicator | `progressIndicatorFactory` | `rn-cuic/progress-indicator` |
| BottomSheet | `bottomSheetFactory` | `rn-cuic/bottom-sheet` |
| Modal | `modalFactory` | `rn-cuic/modal` |
| Notifications | `notificationsFactory` | `rn-cuic/notifications` |
| Wizard (multi-step flow, with `useWizard`) | `wizardFactory` | `rn-cuic/wizard` |

Register each one you use in `createUI` (`components: { Modal: modalFactory() }`)
and take it from the returned family. Each factory has a matching
`define<Component>Styles` helper for custom definitions.

The layout primitives `Box`, `HStack`, `VStack`, and `ZStack` (from
`rn-cuic/box` and `rn-cuic/stacks`) are plain components: import them directly,
no `createUI` registration needed. Stacks take a `spacing` prop for the gap
between children.

## Zero setup: `rn-cuic/amitges`

To skip `createUI` entirely, import the ready-made family. Every component
comes with its preset, the Inter font, and a `'light'` initial theme. Text never
grows beyond its design size, whatever the system font scale (see
[Font scaling](#font-scaling)).

The app has to load Inter itself, registered under the names in the exported
`fontFaces`: `Inter-Regular` (400), `Inter-Medium` (500), `Inter-SemiBold`
(600), and `Inter-Bold` (700). Until they are loaded, text falls back to the
system font. With Expo, download the static Inter `.ttf` files and load them
before rendering:

```tsx
import { useFonts } from 'expo-font';

const [fontsLoaded] = useFonts({
    'Inter-Regular': require('./assets/fonts/Inter-Regular.ttf'),
    'Inter-Medium': require('./assets/fonts/Inter-Medium.ttf'),
    'Inter-SemiBold': require('./assets/fonts/Inter-SemiBold.ttf'),
    'Inter-Bold': require('./assets/fonts/Inter-Bold.ttf'),
});
```

Then use the components:

```tsx
import { Button, StylesProvider, Text, VStack } from 'rn-cuic/amitges';

export function App() {
    return (
        <StylesProvider>
            <VStack spacing={12}>
                <Text variant="title">Welcome</Text>
                <Button text="Continue" onPress={submit} />
            </VStack>
        </StylesProvider>
    );
}
```

`StylesProvider` still takes `theme` and per-component `styles` overrides.
The entry also exports the layout primitives, `useWizard`, and the design
constants it is built from (`colors`, `spacings`, `radii`, `fontSizes`,
`fontFaces`). It bundles every component, though. For custom definitions, a
different font, or a smaller bundle, call `createUI` yourself.

## Smaller bundles: subpath imports

Importing from the root `'rn-cuic'` pulls every component into the bundle
(Metro does not tree-shake). The subpath entries expose the exact same API but
bundle only what you import:

```tsx
import { buttonFactory } from 'rn-cuic/button';
import { createUI } from 'rn-cuic/core';

const { Button, StylesProvider } = createUI({
    theme: 'light',
    components: {
        Button: buttonFactory(),
    },
});
```

A factory with no arguments selects the preset; pass `{ definition, defaults }`
for a custom family. `rn-cuic/core` exports `createUI`, the styles manager, and
the shared utilities. Every component subpath in the
[Components](#components) table exports that component's factory,
`define<Component>Styles`, the preset definition, and all its types;
`rn-cuic/box` and `rn-cuic/stacks` export the layout primitives.

## Theming

The theme is ambient: `StylesProvider` owns it and every component inside
follows it. `useTheme` reads and updates it from anywhere in the subtree:

```tsx
import { buttonFactory, createUI } from 'rn-cuic';

const { Button, StylesProvider, useTheme } = createUI({
    theme: 'light',
    components: {
        Button: buttonFactory(),
    },
});

function ThemeSwitch() {
    const { theme, setTheme } = useTheme();
    return (
        <Button
            variant="ghost"
            text={`Switch to ${theme === 'light' ? 'dark' : 'light'}`}
            onPress={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        />
    );
}

export function App() {
    return (
        <StylesProvider>
            <ThemeSwitch />
        </StylesProvider>
    );
}
```

- The provider starts at the `createUI` config's `theme` (`'light'` in the
  examples above).
- Pass `theme` to the provider to drive it from app state instead; the prop
  takes precedence over `setTheme`: `<StylesProvider theme={colorScheme}>`.
- A `theme` prop on a single component instance overrides the ambient theme for
  that instance only.

## Fonts

Fonts are configured once per `createUI` instance and shared by every
component: the Text type scale, button labels, chips and input text alike.
Without `fonts`, everything uses the platform system font.

```tsx
import { buttonFactory, createUI, textFactory } from 'rn-cuic';

const { Button, Text, StylesProvider } = createUI({
    theme: 'light',
    fonts: {
        // One face per weight: each weight resolves to the nearest face.
        default: { 400: 'Inter-Regular', 500: 'Inter-Medium', 700: 'Inter-Bold' },
        // A custom role as a natively registered family: fontWeight passes through.
        display: 'Fraunces',
    },
    components: {
        Button: buttonFactory(),
        Text: textFactory(),
    },
});
```

- **Roles.** Every preset uses the `default` role, which falls back to the
  system font, so `fonts: { default: … }` alone re-fonts the whole app. Any
  other key is a custom role.
- **Two spec forms.** A string is a family name, and `fontWeight` passes
  through. Use it for system families and fonts registered natively with
  several weights. A weight map names one face per weight, for fonts loaded as
  separate files (e.g. with expo-font's `useFonts`). The nearest weight wins,
  ties go to the heavier face, and `fontWeight` is reset to `'normal'` so
  platforms never synthesize bold on top.
- **Loading is the app's job.** Load fonts before rendering components that use
  them, and pass the registered names.
- **Weights come from tokens.** Use `fontWeight` / `headerFontWeight` /
  `feedbackFontWeight` and Text's `weight` prop. A `fontWeight` in
  `styleOverrides` bypasses the weight map.
- **Per-component typeface.** Every text-bearing component has a `font` token
  (default `'default'`). Point it at another role, e.g.
  `styles={{ Button: { defaultTokens: { font: 'display' } } }}`.

### Font scaling

Text follows the system font size setting without a limit by default. Pass
`maxFontSizeMultiplier` to `createUI` to cap how far every component's text can
grow: `1` never exceeds the design size, `1.3` allows up to 130%. Text can still
shrink below its design size. `rn-cuic/amitges` uses `1`.

```tsx
const { Text, StylesProvider } = createUI({
    theme: 'light',
    maxFontSizeMultiplier: 1.3,
    components: {
        Text: textFactory(),
    },
});
```

- **Per element.** The same prop on a Text, a text slot, or an input takes
  precedence, and nested Text inherits it: `<Text maxFontSizeMultiplier={2}>`.
  `0` removes the limit. On an input it applies to the typed text; set it on the
  Header and Feedback slots separately.
- **Your own text is not capped.** A plain React Native `Text` passed as content
  or returned from a render function keeps following the system setting. Use the
  family's `Text` there, or set the prop yourself.

### Text

`textFactory()` adds a themed Text. Its preset type scale is `variant`, from
largest to smallest `title | statement | headers | content | subContent |
detail | caption` (default `statement`), with an optional `weight`
(`regular | medium | semibold | bold`) and `color`:

```tsx
<Text variant="title">Settings</Text>
<Text>
    Signed in as <Text weight="bold">Ada</Text>
</Text>
```

A nested Text inherits its parent's variant, weight, theme and color unless it
sets its own. Color and size changes animate, so theme switches fade.

### Custom roles

Any other key in `fonts` is a custom role. Use it from a custom Text definition,
where the variant map is the type scale (variant and weight names are inferred,
as with `defineButtonStyles`):

```tsx
import { createUI, defineTextStyles, textFactory } from 'rn-cuic';

const textDefinition = defineTextStyles({
    defaultTokens: {
        font: 'default',
        fontWeight: 400,
        fontSize: 16,
        letterSpacing: 0,
        color: '#222',
    },
    influenceResolvers: {
        theme: { light: {}, dark: { color: '#F2F2F5' } },
        variant: {
            body: {},
            code: { font: 'code', fontSize: 14 },
        },
        weight: { regular: { fontWeight: 400 }, bold: { fontWeight: 700 } },
    },
    stateResolvers: {},
    slotStyles: {
        text: (tokens, { font }) => ({
            ...font(tokens.font, tokens.fontWeight),
            fontSize: tokens.fontSize,
            letterSpacing: tokens.letterSpacing,
            color: tokens.color,
        }),
    },
});

const { Text, StylesProvider } = createUI({
    theme: 'light',
    fonts: { default: 'Inter', code: 'JetBrainsMono-Regular' },
    components: {
        Text: textFactory({
            definition: textDefinition,
            defaults: { variant: 'body' },
        }),
    },
});
```

Custom role names are checked at runtime: a role missing from `fonts` falls
back to `default` and logs a development-only warning.

## Overriding styles

Three levels, from narrowest to widest.

### 1. Per instance: `styleOverrides`

Each component exposes a slot-typed `styleOverrides` prop, applied after the
resolved slot styles. Button's slots are `container`, `text`, and `icon`:

```tsx
<Button
    text="Save"
    styleOverrides={{
        container: { borderRadius: 24 },
        text: { textTransform: 'uppercase' },
    }}
/>
```

Slot parts also accept a local `style`, applied after `styleOverrides`.

### 2. Per subtree: partial definitions on the provider

The provider's `styles` prop accepts partial per-component overrides, merged
key-by-key over the factory's definitions. Everything you do not mention keeps
its default:

```tsx
<StylesProvider
    styles={{
        Button: {
            defaultTokens: { radius: 24 },
            influenceResolvers: {
                variant: { outline: { textColor: '#4338ca' } },
            },
        },
    }}
>
    {/* Buttons here are rounded; everything else is unchanged. */}
</StylesProvider>
```

Merging is per section entry: the `variant.outline` resolver above replaces
the default outline resolver, while the other variants, all shapes, sizes,
themes, and state resolvers stay default. Overrides can change styling, not the allowed
prop values or defaults.

### 3. Per family: a custom definition

Replace the whole definition through `createUI`, including your own variant,
size, and theme names — next section.

## Custom Button families

`createUI` builds an independent family: a `Button` bound to your definition,
plus its own `StylesProvider`, `useTheme`, and `useResolveComponentStyles`.
For Button it customizes the allowed **values** of the fixed `variant`,
`shape`, `size`, and `theme` props, not their names. Tokens, states (`pressed`/`disabled`),
slots (`container`/`text`/`icon`), and native behavior stay fixed.

Define and re-export a family once, **at module scope**, never inside a
component. `defineButtonStyles` infers the value unions from the keys of the
required `variant`, `shape`, `size`, and `theme` resolver maps. Every supported value
needs an entry; `{}` declares one without token overrides.

```tsx
import {
    buttonFactory,
    buttonStyleDefinition,
    createUI,
    defineButtonStyles,
} from 'rn-cuic';

export const buttonDefinition = defineButtonStyles({
    defaultTokens: {
        ...buttonStyleDefinition.defaultTokens,
        fontSize: 16,
        radius: 12,
        bgColor: '#4f46e5',
        textColor: '#ffffff',
    },
    influenceResolvers: {
        variant: {
            solid: {},
            outline: ({ theme }) => ({
                bgColor: 'transparent',
                textColor: theme === 'day' ? '#4338ca' : '#c7d2fe',
            }),
        },
        shape: {
            wide: { alignSelf: 'stretch' },
            compact: { alignSelf: 'flex-start' },
        },
        size: {
            // A size resolver reads the other influences, not its own.
            compact: ({ variant }) => ({
                fontSize: 14,
                paddingX: variant === 'outline' ? 12 : 16,
                iconSize: 16,
            }),
            roomy: { fontSize: 18, paddingX: 24, paddingY: 14, iconSize: 22 },
        },
        theme: {
            day: {},
            night: {
                bgColor: '#c7d2fe',
                textColor: '#111827',
            },
        },
    },
    stateResolvers: {
        pressed: ({ variant, theme }) => ({
            bgColor:
                variant === 'outline'
                    ? 'transparent'
                    : theme === 'day'
                      ? '#3730a3'
                      : '#a5b4fc',
        }),
        disabled: {
            bgColor: '#e5e7eb',
            textColor: '#9ca3af',
        },
    },
    slotStyles: buttonStyleDefinition.slotStyles,
    transition: buttonStyleDefinition.transition,
});

export const {
    Button: AppButton,
    StylesProvider: AppStylesProvider,
    useTheme: useAppTheme,
} = createUI({
    theme: 'day',
    components: {
        Button: buttonFactory({
            definition: buttonDefinition,
            defaults: { variant: 'solid', shape: 'wide', size: 'compact' },
        }),
    },
});
```

`theme` is the family's initial ambient theme; `defaults` fill in omitted
`variant`/`shape`/`size` props. All are checked against the definition's inferred value
unions. Use the family's own provider and compound parts:

```tsx
import { AppButton, AppStylesProvider } from './ui';

export function App() {
    return (
        <AppStylesProvider>
            <AppButton text="Defaults: solid / compact / day" />
            <AppButton variant="outline" size="roomy">
                <AppButton.Text>Continue</AppButton.Text>
            </AppButton>
        </AppStylesProvider>
    );
}
```

Each `createUI` call returns an independent family. A component or hook without
its **own matching provider** throws, even inside another family's provider.
Do not mix compound parts from different families. The library ships no
pre-built component instances: every app calls `createUI`, and a factory called
without a `definition` uses its preset (`buttonStyleDefinition`, …). Preset
fallbacks resolve the `light`/`dark` themes, so supply a definition for every
selected component when using custom theme names.

## Button slots

The text shorthand remains available, with an optional leading image:

```tsx
<Button text="Save" icon={saveImage} onPress={save} />
```

For composition, use `Button.Text` and `Button.Icon`. Both read resolved styles
from the nearest Button through a private context, including pressed/disabled
changes. They work through wrappers and fragments; using a part outside Button
throws. The root accepts shorthand `text`/`icon` together with explicit
children; each explicit part overrides only its corresponding prop:

```tsx
<Button onPress={save}>
    <Button.Icon source={saveImage} />
    <Button.Text>Save</Button.Text>
</Button>

<Button onPress={save} accessibilityLabel="Save">
    <Button.Icon source={saveImage} />
</Button>
```

With no overrides, shorthand order is icon then text. When both parts are
supplied as children, their order of appearance wins. Every explicit part is
retained, including multiple instances of the same part; the corresponding
fallback is omitted only once.

Override detection recognizes direct parts, arrays, and fragments — not parts
hidden inside wrappers or custom components. Such nested parts still consume
context and render correctly, but do not suppress the shorthand fallback.
Children are never cloned or reordered; any fallback icon goes before all
children and any fallback text goes after them. An explicit empty part also
suppresses its fallback; a conditional `false`/`null` child does not.

Native text/image props are forwarded by the built-in parts. Built-in images
are decorative (`accessible={false}`) by default. Provide an accessible label
for icon-only buttons.

### Custom icon rendering

`Button.Icon` accepts an image `source`, ordinary children, or a
render-function child. Source and children are mutually exclusive. Plain
children render unchanged, without a wrapper or automatic styles. A render
function receives the complete resolved `tokens`, composed icon `style`, and
effective `pressed`/`disabled` state:

```tsx
<Button onPress={save}>
    <Button.Icon>
        {({ tokens }) => (
            <SaveSvg
                width={tokens.iconSize}
                height={tokens.iconSize}
                fill={tokens.textColor}
            />
        )}
    </Button.Icon>
    <Button.Text>Save</Button.Text>
</Button>
```

Custom renderers map tokens/styles to their renderer's API and own their
accessibility and animation behavior. To honor slot or local style overrides,
use the supplied `style` (mapping image properties such as `tintColor` as
needed), rather than relying only on tokens.

## Custom components

The library does not register or wrap third-party components. Build them as
ordinary React components on top of the same resolver the built-ins use.
`createStylesManager(definitions, defaultTheme, fonts?)` creates an isolated
`StylesProvider`, `useTheme`, and `useResolveComponentStyles` bound to your
definitions — the same machinery `createUI` uses internally:

```tsx
import { Text, type TextProps, type TextStyle } from 'react-native';
import {
    createStylesManager,
    type StyleDefinition,
    type StyleOverrides,
} from 'rn-cuic';

type BadgeSlotStyles = { text: TextStyle };

const badgeDefinition: StyleDefinition<
    { tone: 'info' | 'success' },
    { color: string },
    never,
    BadgeSlotStyles
> = {
    defaultTokens: { color: '#2563eb' },
    influenceResolvers: {
        tone: {
            info: {},
            success: { color: '#15803d' },
        },
    },
    stateResolvers: {},
    slotStyles: {
        text: ({ color }) => ({ color }),
    },
};

export const { StylesProvider, useTheme, useResolveComponentStyles } =
    createStylesManager({ Badge: badgeDefinition }, 'light');

type BadgeProps = TextProps & {
    tone?: 'info' | 'success';
    styleOverrides?: StyleOverrides<BadgeSlotStyles>;
};

export function Badge({
    tone = 'info',
    styleOverrides,
    style,
    ...props
}: BadgeProps) {
    const { styles } = useResolveComponentStyles('Badge', {
        influences: { tone },
        overrides: styleOverrides,
    });
    return <Text {...props} style={[styles.text, style]} />;
}
```

Each component defines its own influences, tokens, states, and slots; none of
Button's props are imposed. Influence values must be strings, numbers, or
symbols; boolean interaction flags belong in `states`. Annotate custom
definitions with `StyleDefinition<Influences, Tokens, States, SlotStyles>` (as
above) so sparse resolver maps still retain the complete typed contract.
Components own prop defaults, native prop forwarding, state tracking,
accessibility, animation, and rendering; definitions alone do not generate
that behavior.

## Resolution model

Resolution starts from the required, complete `defaultTokens`, merges the
selected entry from each influence resolver group in declaration order, merges
active state overrides in declaration order, then invokes each slot's style
callback with the final tokens and a kit whose `font(role, weight)` resolves
font roles against the instance's `fonts`. Later merges win. Resolver entries are partial
tokens or pure callbacks; influence callbacks receive the other influences
(never their own), state callbacks receive all influences. An influence may be
optional (Text's `weight?`); when it is omitted, its resolver is skipped.

An influence value without a matching resolver entry applies no overrides and
logs a development-only warning. Reanimated's `transition` configuration is
spread into every returned slot: apply those styles to `Animated` elements to
animate style changes. The manager does not manage interaction state, worklets,
native behavior, or accessibility.

`useResolveComponentStyles` and the pure `resolveComponentStyles` return
`{ styles, tokens }`. Tokens are read-only and include defaults, influences,
and active states; slot-level `styleOverrides` and local part styles do not
change tokens.

## Utilities

`createSlotContext<Value>(componentName)` creates an isolated typed context for
compound-component families. Call it once at module scope; it returns
`{ ContextProvider, useSlotContext }`. The hook throws without its matching
provider; its optional argument names the consuming part in errors.

```tsx
import { createSlotContext } from 'rn-cuic';

type DisclosureContext = {
    expanded: boolean;
    toggle: () => void;
};

const { ContextProvider, useSlotContext } =
    createSlotContext<DisclosureContext>('Disclosure');
```

`hasSlot(children, Part)` supports per-part fallbacks. It checks element
identity through arrays and fragments without rendering; it intentionally does
not traverse into wrapper components, so parts hidden inside custom components
are not detected.

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT

---

Made with [create-react-native-library](https://github.com/callstack/react-native-builder-bob)
