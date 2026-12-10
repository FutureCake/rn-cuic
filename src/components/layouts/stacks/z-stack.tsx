import { Children } from 'react';
import { View } from 'react-native';
import type { StackProps } from './shared';
import { Stack } from './shared';
import { resolvePaddingSides } from '../../../shared/utils/resolve-padding';

/** Shift per layer: a number for both axes, or split `{ x, y }`. */
export type ZStackOffset = number | { x?: number; y?: number };

/** Which layer(s) the stack takes its size from. */
export type ZStackSizeBy = 'first' | 'last' | 'largest';

export type ZStackProps = Omit<StackProps, 'direction' | 'spacing'> & {
    /**
     * Shift applied to each layer relative to the one below it. Negative
     * values fan the pile out to the left / upwards. Defaults to `0`
     * (layers stacked exactly on top of each other).
     */
    offset?: ZStackOffset;
    /**
     * Which layer sizes the stack (plus room for the total offset):
     * - `'first'` (default): the first (bottom) layer; larger later layers
     *   overflow it.
     * - `'last'`: the last (top) layer; larger earlier layers overflow it.
     * - `'largest'`: the stack fills the width its parent gives it and is
     *   as tall as the tallest layer. Every layer is placed by
     *   `align`/`justify` inside that full box. In a row (e.g. an HStack),
     *   give the stack `flex: 1` or a width, or it takes the whole row.
     */
    sizeBy?: ZStackSizeBy;
};

/**
 * Layers children on top of each other (last child on top), each shifted by
 * `offset` relative to the previous one. `sizeBy` picks which layer sizes
 * the stack. `align`/`justify` place every layer the same way, so the pile
 * moves as a whole.
 */
export function ZStack({
    offset = 0,
    sizeBy = 'first',
    padding,
    align,
    justify,
    style,
    children,
    ...stackProps
}: ZStackProps) {
    const x = typeof offset === 'number' ? offset : (offset.x ?? 0);
    const y = typeof offset === 'number' ? offset : (offset.y ?? 0);
    const sides = resolvePaddingSides(padding);
    const layers = Children.toArray(children);
    const steps = Math.max(layers.length - 1, 0);
    const largest = sizeBy === 'largest';
    const sizingIndex = sizeBy === 'last' ? steps : 0;

    // Reserve room for the fanned-out layers on the side they fan towards,
    // on top of the user's padding. Offsets are transforms, which layout
    // never sees.
    const paddingStyle = {
        paddingLeft: sides.left + (x < 0 ? steps * -x : 0),
        paddingRight: sides.right + (x > 0 ? steps * x : 0),
        paddingTop: sides.top + (y < 0 ? steps * -y : 0),
        paddingBottom: sides.bottom + (y > 0 ? steps * y : 0),
    };

    // 'largest': every layer stays in the layout, side by side in a row,
    // each one full-width and pulled back over the first by
    // `marginStart: -100%`. The row is then as tall as its tallest layer and
    // stretches each layer's cell to that height; align/justify place the
    // layer inside its cell.
    // 'first'/'last': only the sizing layer stays in the layout. The others
    // are absolute without insets, so each one sits where the sizing layer
    // does (respecting align/justify), then is shifted.
    return (
        <Stack
            {...stackProps}
            direction={largest ? 'row' : 'column'}
            align={largest ? undefined : align}
            justify={largest ? undefined : justify}
            style={[paddingStyle, style]}
        >
            {layers.map((layer, index) => (
                <View
                    key={index}
                    style={[
                        largest
                            ? {
                                  width: '100%',
                                  marginStart: index > 0 ? '-100%' : 0,
                                  alignItems: align,
                                  justifyContent: justify,
                              }
                            : index !== sizingIndex && { position: 'absolute' },
                        {
                            transform: [
                                { translateX: index * x },
                                { translateY: index * y },
                            ],
                        },
                    ]}
                >
                    {layer}
                </View>
            ))}
        </Stack>
    );
}
