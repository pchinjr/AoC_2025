import type { Day } from "../types.ts";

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

// Check if a number is inside any of the given ranges. Ranges are small in
// count, so a simple scan is fine (no need for interval trees here).
function isWithinRanges(value: number, ranges: Range[]): boolean {
  return ranges.some((range) => value >= range.start && value <= range.end);
}

// Build every number formed by repeating a base digit-string multiple times.
// Picture writing a block of digits like "123" over and over: 123123, 123123123, etc.
// We cap at 10 digits because the puzzle inputs stay within safe JS integers.
// This is a "generate the candidates" approach: instead of scanning every ID
// in the ranges, we build the handful of interesting numbers (AA, AAA, ...)
// and then ask whether each lands inside any range.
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
