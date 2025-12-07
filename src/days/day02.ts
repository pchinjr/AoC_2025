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

// An "invalid ID" is any number made by taking some digits and writing them
// twice in a row (AA). Instead of scanning every number in the ranges, we
// generate every possible AA number up to 10 digits (safe in JS number range),
// then see if it falls inside any of the ranges.
function sumInvalidIds(ranges: Range[]): number {
  let total = 0;

  // Generate all repeated-digit numbers up to 10 digits (since inputs stay within Number safe range).
  for (let halfLength = 1; halfLength <= 5; halfLength++) {
    const factor = 10 ** halfLength;
    const minPrefix = factor / 10; // 10^(halfLength-1)
    const maxPrefix = factor - 1;

    for (let prefix = minPrefix; prefix <= maxPrefix; prefix++) {
      const candidate = prefix * (factor + 1); // e.g., 123 -> 123123
      if (isWithinRanges(candidate, ranges)) {
        total += candidate;
      }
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
  part2(_input: string): number {
    throw new Error("Part 2 not implemented yet.");
  },
};

export default day02;
