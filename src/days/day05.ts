import type { Day } from "../types.ts";

type Range = { start: number; end: number };

// Parse input into two sections: ranges, then ingredient IDs.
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

// Count how many IDs fall inside at least one range. With modest input sizes,
// a straightforward scan works fine (no need for advanced interval structures).
function countFresh(ranges: Range[], ids: number[]): number {
  return ids.reduce((fresh, id) => {
    const isFresh = ranges.some((r) => id >= r.start && id <= r.end);
    return fresh + (isFresh ? 1 : 0);
  }, 0);
}

export const day05: Day = {
  day: 5,
  part1(input: string): number {
    const { ranges, ids } = parseInput(input);
    return countFresh(ranges, ids);
  },
  part2(_input: string): number {
    throw new Error("Part 2 not implemented yet.");
  },
};

export default day05;
