import type { Day } from "../types.ts";

/*
 * Day 06 looks like a hand-written worksheet: digits stacked in rows with
 * spaces between problems, and a final row of + or * operators. The puzzle is
 * secretly about string slicing and coordinate systems:
 * - We treat the page as a grid of characters.
 * - Blank columns act like fence posts separating problems.
 * - Parsing is about carving the grid into slices and reading the digits
 *   either horizontally (part 1) or as vertical mini-numbers (part 2).
 *
 * This file keeps the narration front-and-center: find the slices, lift out
 * numbers, apply the operator, sum the results.
 */

// The worksheet is four rows tall: many columns of digits/spaces on rows 0..2,
// and a row of operators on the last line. Problems are separated by at least
// one column that is all spaces across every row. Within a problem slice, each
// of the first three rows may contain a number (spaces + digits). The operator
// row contains either '+' or '*'.
//
// Part 1 reading: left-to-right, each slice is one problem; inside a slice we
// read full numbers per row and apply the operator.
// Part 2 reading: right-to-left, each column acts like one digit; top row is
// the most significant digit of that column's number. We still separate
// problems by blank columns.
function parseWorksheet(
  lines: string[],
): { numbers: bigint[][]; ops: string[] } {
  const rows = lines.length;
  if (rows < 2) {
    throw new Error("Expected at least one numbers row and one operator row");
  }
  const opRowIndex = rows - 1;
  const maxLen = Math.max(...lines.map((l) => l.length));
  const padded = lines.map((l) => l.padEnd(maxLen, " "));

  // Identify contiguous column slices that contain any non-space char.
  // Think of this as finding "problem islands" separated by fully blank columns.
  const slices: Array<{ start: number; end: number }> = [];
  let c = 0;
  while (c < maxLen) {
    // Skip separator columns (all spaces in all rows).
    let isBlank = true;
    while (c < maxLen) {
      isBlank = true;
      for (let r = 0; r < rows; r++) {
        if (padded[r][c] !== " ") {
          isBlank = false;
          break;
        }
      }
      if (!isBlank) break;
      c++;
    }
    if (c >= maxLen) break;
    const start = c;
    // Advance until we hit a fully blank column again.
    while (c < maxLen) {
      isBlank = true;
      for (let r = 0; r < rows; r++) {
        if (padded[r][c] !== " ") {
          isBlank = false;
          break;
        }
      }
      if (isBlank) break;
      c++;
    }
    const end = c - 1;
    slices.push({ start, end });
  }

  const problems: bigint[][] = [];
  const ops: string[] = [];

  for (const slice of slices) {
    const nums: bigint[] = [];
    for (let r = 0; r < opRowIndex; r++) {
      const chunk = padded[r].slice(slice.start, slice.end + 1).trim();
      if (chunk.length > 0) nums.push(BigInt(chunk));
    }
    const opChunk = padded[opRowIndex].slice(slice.start, slice.end + 1);
    const op = opChunk.includes("*") ? "*" : opChunk.includes("+") ? "+" : "";
    if (!op) {
      throw new Error(`Missing operator in slice ${slice.start}-${slice.end}`);
    }
    problems.push(nums);
    ops.push(op);
  }

  return { numbers: problems, ops };
}

function evaluateWorksheet(lines: string[]): bigint {
  const { numbers, ops } = parseWorksheet(lines);
  let total = 0n;

  for (let i = 0; i < numbers.length; i++) {
    const op = ops[i];
    const values = numbers[i];
    if (values.length === 0) continue;

    const result = op === "+"
      ? values.reduce((sum, v) => sum + v, 0n)
      : values.reduce((prod, v) => prod * v, 1n);
    total += result;
  }

  return total;
}

// Part 2 reads each problem right-to-left, treating each column as a digit
// where the top row is the most significant digit. We reuse the slice finder,
// but when building numbers we read digits top-to-bottom per column, and the
// least significant digit is closest to the operator row.
// Mental model: imagine rotating your head 90 degrees so each column becomes
// a vertical little number. A blank column still separates problems.
function evaluateWorksheetReversed(lines: string[]): bigint {
  const rows = lines.length;
  if (rows < 2) {
    throw new Error("Expected at least one numbers row and one operator row");
  }
  const opRowIndex = rows - 1;
  const maxLen = Math.max(...lines.map((l) => l.length));
  const padded = lines.map((l) => l.padEnd(maxLen, " "));

  const slices: Array<{ start: number; end: number }> = [];
  let c = maxLen - 1;
  while (c >= 0) {
    let isBlank = true;
    while (c >= 0) {
      isBlank = true;
      for (let r = 0; r < rows; r++) {
        if (padded[r][c] !== " ") {
          isBlank = false;
          break;
        }
      }
      if (!isBlank) break;
      c--;
    }
    if (c < 0) break;
    const end = c;
    while (c >= 0) {
      isBlank = true;
      for (let r = 0; r < rows; r++) {
        if (padded[r][c] !== " ") {
          isBlank = false;
          break;
        }
      }
      if (isBlank) break;
      c--;
    }
    const start = c + 1;
    slices.push({ start, end });
  }

  let total = 0n;

  for (const slice of slices) {
    const numbers: bigint[] = [];
    // Walk columns inside the slice from right to left (top digit at the top row).
    // Each column yields one number by reading its digits top-to-bottom.
    for (let col = slice.end; col >= slice.start; col--) {
      let digits = "";
      for (let r = 0; r < opRowIndex; r++) {
        const ch = padded[r][col];
        if (ch !== " ") digits += ch;
      }
      if (digits.length > 0) numbers.push(BigInt(digits));
    }

    if (numbers.length === 0) continue;

    const opChunk = padded[opRowIndex].slice(slice.start, slice.end + 1);
    const op = opChunk.includes("*") ? "*" : opChunk.includes("+") ? "+" : "";
    if (!op) {
      throw new Error(`Missing operator in slice ${slice.start}-${slice.end}`);
    }

    const result = op === "+"
      ? numbers.reduce((sum, v) => sum + v, 0n)
      : numbers.reduce((prod, v) => prod * v, 1n);
    total += result;
  }

  return total;
}

export const day06: Day = {
  day: 6,
  part1(input: string): bigint {
    const lines = input.split("\n").filter((line) => line.trimEnd().length > 0);
    return evaluateWorksheet(lines);
  },
  part2(input: string): bigint {
    const lines = input.split("\n").filter((line) => line.trimEnd().length > 0);
    return evaluateWorksheetReversed(lines);
  },
};

export default day06;
