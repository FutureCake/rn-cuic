import { Fragment, useRef, type ReactNode } from 'react';
import {
    StyleSheet,
    TextInput,
    View,
    type GestureResponderEvent,
    type StyleProp,
    type TextStyle,
    type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import type { ResolvedComponentTokens } from '../../../../../providers-and-hooks';
import { useMaxFontSizeMultiplier } from '../../../../../shared/contexts/max-font-size-multiplier';
import { CappedText } from '../../../../../shared/internal-components/capped-text';
import { CARET_BLINK, SECURE_CHARACTER } from '../constants';
import { useSlotContext } from '../context';
import type { OTPFieldStyleDefinition } from '../types';
import { nearestCellIndex, type CellLayout } from '../utils';

export type OTPFieldCellRenderProps = {
    /** The typed character (unmasked, even when `secure`). */
    char: string | undefined;
    index: number;
    /** The cursor's cell, while focused: typing overwrites it. */
    active: boolean;
    filled: boolean;
    tokens: ResolvedComponentTokens<OTPFieldStyleDefinition>;
    /** Merged `cell` (+ `activeCell`) style. */
    style: StyleProp<ViewStyle>;
    /** Merged `cellText` style. */
    textStyle: StyleProp<TextStyle>;
    /**
     * Glyph the default cells are sized from: render it invisibly in
     * `textStyle` (and overlay the character) to keep cells equal.
     */
    sizingChar: string;
    /**
     * Merged `caret` style plus the blink; render it in an `Animated.View`
     * (while `active`) for the blink to run.
     */
    caretStyle: StyleProp<ViewStyle>;
};

/** Native input props are set on the root; the slot only positions/styles it. */
export type OTPFieldCellsProps = {
    style?: StyleProp<ViewStyle>;
    /** Render each cell yourself; group separators are still rendered. */
    children?: (cell: OTPFieldCellRenderProps) => ReactNode;
};

export function OTPFieldCells({ style, children }: OTPFieldCellsProps) {
    const {
        styles,
        tokens,
        inputProps,
        cells,
        selectCell,
        separatorsAfter,
        activeIndex,
        secure,
        placeholder,
        sizingChar,
    } = useSlotContext('OTPField.Cells');
    /** Set on the root; the cells' text must scale like the input. */
    const fontScaling = {
        allowFontScaling: inputProps.allowFontScaling,
        maxFontSizeMultiplier: useMaxFontSizeMultiplier(
            inputProps.maxFontSizeMultiplier
        ),
    };
    const layouts = useRef<CellLayout[]>([]);
    // RN's ViewStyle has no CSS animation props; Animated.View accepts them.
    const caretStyle = [styles.caret, CARET_BLINK as ViewStyle];
    // Remount the caret on every edit/move so it restarts solid.
    const caretKey = `${activeIndex}:${cells.map((char) => char ?? ' ').join('')}`;

    /** The input covers the cells, so a tap maps to the nearest cell. */
    function handlePressIn(event: GestureResponderEvent) {
        inputProps.onPressIn?.(event);
        selectCell(
            nearestCellIndex(layouts.current, event.nativeEvent.locationX)
        );
    }

    return (
        <Animated.View style={[styles.cells, style]}>
            {cells.map((char, index) => {
                const active = index === activeIndex;
                const cellStyle = [styles.cell, active && styles.activeCell];
                return (
                    <Fragment key={index}>
                        <View
                            accessibilityElementsHidden
                            importantForAccessibility="no-hide-descendants"
                            onLayout={(event) => {
                                layouts.current[index] =
                                    event.nativeEvent.layout;
                            }}
                        >
                            {children ? (
                                children({
                                    char,
                                    index,
                                    active,
                                    filled: char !== undefined,
                                    tokens,
                                    style: cellStyle,
                                    textStyle: styles.cellText,
                                    caretStyle,
                                    sizingChar,
                                })
                            ) : (
                                <Animated.View style={cellStyle}>
                                    <View>
                                        <CappedText
                                            {...fontScaling}
                                            style={[
                                                styles.cellText,
                                                structural.sizer,
                                            ]}
                                        >
                                            {sizingChar}
                                        </CappedText>
                                        <View style={structural.content}>
                                            {char !== undefined ? (
                                                <CappedText
                                                    {...fontScaling}
                                                    style={styles.cellText}
                                                >
                                                    {secure
                                                        ? SECURE_CHARACTER
                                                        : char}
                                                </CappedText>
                                            ) : (
                                                !active &&
                                                placeholder !== undefined && (
                                                    <CappedText
                                                        {...fontScaling}
                                                        style={[
                                                            styles.cellText,
                                                            styles.placeholder,
                                                        ]}
                                                    >
                                                        {placeholder}
                                                    </CappedText>
                                                )
                                            )}
                                            {active && (
                                                <Animated.View
                                                    key={caretKey}
                                                    style={caretStyle}
                                                />
                                            )}
                                        </View>
                                    </View>
                                </Animated.View>
                            )}
                        </View>
                        {separatorsAfter.has(index) && (
                            <Animated.View
                                accessibilityElementsHidden
                                importantForAccessibility="no-hide-descendants"
                                style={styles.separator}
                            />
                        )}
                    </Fragment>
                );
            })}
            {/* The real input: invisible over the cells, so taps focus it
                (and pick a cell) while long-press paste / SMS autofill work
                natively. */}
            <TextInput
                {...inputProps}
                {...fontScaling}
                onPressIn={handlePressIn}
                style={[StyleSheet.absoluteFill, structural.input]}
            />
        </Animated.View>
    );
}

/**
 * Structural, not themeable: the input must stay invisible yet hit-testable
 * (iOS skips views below 0.01 opacity). Each cell is sized by an invisible
 * glyph (so typing, the caret and the active border never resize it); the
 * character and its caret sit side by side, centered over it.
 */
const structural = StyleSheet.create({
    input: {
        opacity: 0.02,
        color: 'transparent',
    },
    sizer: {
        opacity: 0,
    },
    content: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
