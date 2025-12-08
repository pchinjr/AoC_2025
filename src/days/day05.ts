import type { Day } from "../types.ts";

/*
 * Day 05 is a two-parter about ranges and counting how many IDs fall inside
 * them. The CS fundamentals on display:
 * - Interval membership: is value between start and end?
 * - Interval merging: sort by start, then glue overlaps together.
 * - BigInt: when counts can be huge, switch to arbitrary-precision integers.
 *
 * Part 1: check each ID against the list of ranges and count how many are
 * "fresh" (inside a range). Part 2: merge all ranges and sum their lengths to
 * learn how many unique IDs are covered overall.
 */

type Range = { start: number; end: number };
type BigRange = { start: bigint; end: bigint };

// Parse input into two sections: ranges, then ingredient IDs.
// This is a classic "two blocks separated by a blank line" format.
function parseInput(input: string): { ranges: Range[]; ids: number[] } {
  const [rangeBlock, idBlock] = input.trim().split("\n\n");
  if (!rangeBlock || !idBlock) throw new Error("Input missing sections");

  const ranges = rangeBlock
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [a, b] = line.split("-");
      const start = Number.parseInt(a, 10);
      const end = Number.parseInt(b, 10);
      if (Number.isNaN(start) || Number.isNaN(end)) {
        throw new Error(`Bad range: ${line}`);
      }
      return start <= end ? { start, end } : { start: end, end: start };
    });

  const ids = idBlock
    .split("\n")
    .filter(Boolean)
    .map((line) => Number.parseInt(line.trim(), 10));

  return { ranges, ids };
}

// Parse only the range section as BigInt for part 2, so we can safely add
// counts even when ranges span very large IDs.
function parseRangesBig(rangeBlock: string): BigRange[] {
  return rangeBlock
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [a, b] = line.split("-");
      const start = BigInt(a);
      const end = BigInt(b);
      return start <= end ? { start, end } : { start: end, end: start };
    });
}

// Count how many IDs fall inside at least one range. Conceptually, this is
// checking if a value is in any interval. With modest input sizes, a simple
// loop is easiest to read (more advanced data structures like interval trees
// or sweep-line aren't needed here).
function countFresh(ranges: Range[], ids: number[]): number {
  return ids.reduce((fresh, id) => {
    const isFresh = ranges.some((r) => id >= r.start && id <= r.end);
    return fresh + (isFresh ? 1 : 0);
  }, 0);
}

// Part 2: count how many unique IDs are covered by any range. This is the
// classic "merge overlapping intervals, then sum their lengths" pattern:
// - Sort ranges by start
// - Walk through, merging overlaps into a single combined range
// - Add up (end - start + 1) for each merged range
// BigInt keeps us safe from overflow when ranges are huge.
function countCoveredIds(ranges: BigRange[]): bigint {
  const sorted = [...ranges].sort((
    a,
    b,
  ) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  const merged: BigRange[] = [];

  for (const range of sorted) {
    const last = merged[merged.length - 1];
    if (!last || range.start > last.end + 1n) {
      merged.push({ ...range });
    } else {
      if (range.end > last.end) last.end = range.end;
    }
  }

  return merged.reduce((total, r) => total + (r.end - r.start + 1n), 0n);
}

export const day05: Day = {
  day: 5,
  part1(input: string): number {
    const { ranges, ids } = parseInput(input);
    return countFresh(ranges, ids);
  },
  part2(input: string): bigint {
    const [rangeBlock] = input.trim().split("\n\n");
    if (!rangeBlock) throw new Error("Input missing ranges");
    const ranges = parseRangesBig(rangeBlock);
    return countCoveredIds(ranges);
  },
};

export default day05;
