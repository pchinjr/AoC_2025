import type { Day } from "../types.ts";

/*
 * Day 02 is about spotting suspicious IDs that look like a block of digits
 * copy-pasted multiple times (think "123123" or "777777"). We’re working with
 * ranges, which is a gateway into interval reasoning:
 * - A range is just [start, end], inclusive.
 * - To see if a value is covered, we ask "is start <= value <= end?"
 * - When the range count is small, a plain loop beats heavy data structures.
 *
 * The plan:
 * 1) Parse the ranges.
 * 2) Generate the handful of numbers that match the "repeat this block" shape.
 * 3) Keep the ones that fall inside any range and sum them.
 */

type Range = { start: number; end: number };

function parseRanges(input: string): Range[] {
  return input
    .trim()
    .split(",")
    .filter(Boolean)
    .map((part) => part.trim())
    .map((part) => {
      const [startStr, endStr] = part.split("-");
      const start = Number.parseInt(startStr, 10);
      const end = Number.parseInt(endStr, 10);
      if (Number.isNaN(start) || Number.isNaN(end)) {
        throw new Error(`Invalid range: ${part}`);
      }
      return start <= end ? { start, end } : { start: end, end: start };
    });
}

// Check if a number is inside any of the given ranges. With only a few ranges,
// a simple scan (linear search) is the clearest solution—no need for interval
// trees or binary search trees.
function isWithinRanges(value: number, ranges: Range[]): boolean {
  return ranges.some((range) => value >= range.start && value <= range.end);
}

// Build every number formed by repeating a base digit-string multiple times.
// This is a classic "generate candidates, then test them" approach: instead of
// walking every possible ID (too many), we manufacture only the interesting
// shapes (AA, AAA, ABCABC, etc.). We cap at 10 digits so we stay in safe
// integer territory for JavaScript.
//
// How it works, step by step:
// - Pick a base length (baseLen). That length times the repeat count must stay
//   under maxDigits so we don't grow too long.
// - Generate every base chunk of that length without leading zeros
//   (prefix runs from 10^(baseLen-1) to 10^(baseLen)-1).
// - Repeat that chunk 2..maxRepeats times to form the candidate string.
// - Stop if repeating would overshoot maxDigits.
// Using a Set deduplicates any accidental repeats that arise from different
// (baseLen, repeat) combinations producing the same number.
function generateRepeatedNumbers(maxDigits: number, minRepeats = 2): number[] {
  const values = new Set<number>();

  for (let baseLen = 1; baseLen <= maxDigits; baseLen++) {
    const maxRepeats = Math.floor(maxDigits / baseLen);
    if (maxRepeats < minRepeats) continue;

    const factor = 10 ** (baseLen - 1);
    const minPrefix = factor; // no leading zeros
    const maxPrefix = factor * 10 - 1;

    for (let prefix = minPrefix; prefix <= maxPrefix; prefix++) {
      const base = prefix.toString(); // the chunk we repeat, no leading zeros
      for (let repeat = minRepeats; repeat <= maxRepeats; repeat++) {
        const combined = base.repeat(repeat);
        if (combined.length > maxDigits) break;
        values.add(Number.parseInt(combined, 10));
      }
    }
  }

  return [...values];
}

// Part 1: only the AA pattern (repeat exactly twice).
function sumInvalidIds(ranges: Range[]): number {
  let total = 0;

  const candidates = generateRepeatedNumbers(10, 2).filter((value) => {
    const str = value.toString();
    // Keep only "exactly twice" patterns: even length and halves match.
    if (str.length % 2 !== 0) return false;
    const mid = str.length / 2;
    return str.slice(0, mid) === str.slice(mid);
  });

  for (const candidate of candidates) {
    if (isWithinRanges(candidate, ranges)) {
      total += candidate;
    }
  }

  return total;
}

// Part 2: any pattern repeated 2+ times.
function sumInvalidIdsRepeated(ranges: Range[]): number {
  let total = 0;
  const candidates = generateRepeatedNumbers(10, 2);

  for (const candidate of candidates) {
    if (isWithinRanges(candidate, ranges)) {
      total += candidate;
    }
  }

  return total;
}

export const day02: Day = {
  day: 2,
  part1(input: string): number {
    const ranges = parseRanges(input);
    return sumInvalidIds(ranges);
  },
  part2(input: string): number {
    const ranges = parseRanges(input);
    return sumInvalidIdsRepeated(ranges);
  },
};

export default day02;
