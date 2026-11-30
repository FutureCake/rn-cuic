import { useState } from 'react';
import { REJECTED_CHARACTERS } from '../constants';
import type { OTPFieldCharacters } from '../types';

/** One entry per cell; `undefined` is an empty cell (possibly a gap). */
export type OTPCells = (string | undefined)[];

type CellsState = { cells: OTPCells; cursor: number };

/** Drop rejected characters (paste/autofill may add spaces or dashes). */
function sanitize(text: string, characters: OTPFieldCharacters) {
    return text.toUpperCase().replace(REJECTED_CHARACTERS[characters], '');
}

/** The code: filled cells in order, gaps skipped. */
function join(cells: OTPCells) {
    return cells.filter((char) => char !== undefined).join('');
}

/** Cells filled from the start; the cursor sits on the next empty cell. */
function fromCode(code: string, length: number): CellsState {
    const cells = Array.from({ length }, (_, index) => code[index]);
    return { cells, cursor: Math.max(0, Math.min(code.length, length - 1)) };
}

/** Overwrite from the cursor; the cursor moves past the written cells. */
function write(state: CellsState, chars: string): CellsState {
    const cells = [...state.cells];
    for (let offset = 0; offset < chars.length; offset++) {
        const index = state.cursor + offset;
        if (index >= cells.length) break;
        cells[index] = chars[offset];
    }
    return {
        cells,
        cursor: Math.min(state.cursor + chars.length, cells.length - 1),
    };
}

/** Clear the cursor's cell, or step back and clear the previous one. */
function erase(state: CellsState): CellsState {
    const cells = [...state.cells];
    if (cells[state.cursor] !== undefined) {
        cells[state.cursor] = undefined;
        return { cells, cursor: state.cursor };
    }
    if (state.cursor === 0) return state;
    cells[state.cursor - 1] = undefined;
    return { cells, cursor: state.cursor - 1 };
}

/**
 * Per-cell code editing on top of one hidden input. The input only reports
 * what was typed, pasted or deleted; where it lands is decided by the
 * cursor, so a tapped middle cell can be overwritten or cleared. Clearing a
 * middle cell leaves a gap: the emitted code skips it and stays incomplete
 * until the gap is filled.
 */
export function useOTPCells({
    value,
    defaultValue,
    length,
    characters,
    onChangeText,
    onComplete,
}: {
    value: string | undefined;
    defaultValue: string | undefined;
    length: number;
    characters: OTPFieldCharacters;
    onChangeText: (code: string) => void;
    onComplete: ((code: string) => void) | undefined;
}) {
    const [state, setState] = useState(() =>
        fromCode(sanitize(defaultValue ?? '', characters), length)
    );
    const controlled =
        value === undefined
            ? undefined
            : sanitize(value, characters).slice(0, length);
    // An external value (or length change) that no longer matches the cells
    // resets them; a matching value keeps any gaps in place.
    const current =
        state.cells.length === length &&
        (controlled === undefined || controlled === join(state.cells))
            ? state
            : fromCode(controlled ?? join(state.cells), length);
    const code = join(current.cells);

    function commit(next: CellsState) {
        setState(next);
        const nextCode = join(next.cells);
        if (nextCode === code) return;
        onChangeText(nextCode);
        if (next.cells.every((char) => char !== undefined)) {
            onComplete?.(nextCode);
        }
    }

    return {
        cells: current.cells,
        cursor: current.cursor,
        code,
        /** Diff the input's text against the code: insertion or deletion. */
        handleChangeText(text: string) {
            let start = 0;
            while (
                start < code.length &&
                start < text.length &&
                code[start] === text[start]
            ) {
                start++;
            }
            let end = 0;
            while (
                end < code.length - start &&
                end < text.length - start &&
                code[code.length - 1 - end] === text[text.length - 1 - end]
            ) {
                end++;
            }
            const inserted = sanitize(
                text.slice(start, text.length - end),
                characters
            );
            if (inserted.length >= length) {
                // A full paste or SMS autofill replaces the whole code.
                commit(fromCode(inserted.slice(0, length), length));
            } else if (inserted.length > 0) {
                commit(write(current, inserted));
            } else if (code.length - start - end > 0) {
                commit(erase(current));
            }
        },
        /**
         * Move the cursor to a tapped cell. Filled cells, gaps and the cell
         * after the last character are reachable; a tap further right lands
         * on the first empty cell.
         */
        selectCell(index: number) {
            let lastFilled = -1;
            current.cells.forEach((char, cellIndex) => {
                if (char !== undefined) lastFilled = cellIndex;
            });
            const cursor =
                index <= lastFilled + 1
                    ? index
                    : current.cells.findIndex((char) => char === undefined);
            setState({ cells: current.cells, cursor });
        },
    };
}
