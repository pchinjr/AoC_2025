import type { Day } from "../types.ts";

/*
 * Day 07 sends tachyon beams down a grid. The CS foundations here are:
 * - Grid traversal as a frontier sweep: keep the active columns on a row, move
 *   them one step, repeat. This is like a very simple breadth-first search
 *   where each row is one "layer".
 * - Branching: splitters spawn two beams; merging: beams in the same column
 *   coalesce back into one.
 * - Counting paths: in part 2 we count how many timelines (paths) escape.
 *
 * The narrative reads like a flow-of-water simulation, but under the hood
 * we're just moving sets and maps of column indices row by row.
 */

type Point = { r: number; c: number };

// Day 07: Tachyon beams move downward from S. A splitter ^ stops the incoming
// beam and spawns two new beams that continue from the left and right of the
// splitter going downward. Empty cells (.) let beams pass through. We need to
// count how many splits happen in total.
//
// We can think of each row as a "frontier" of beam columns. At row r we have a
// set of columns that currently carry a beam. To advance to row r+1 we look at
// what sits below each column:
// - empty (.) -> beam continues straight down in same column
// - splitter (^) -> beam stops, two new beams spawn at columns c-1 and c+1
// We deduplicate the next row's columns because if two beams land in the same
// column, they merge and continue as a single beam (per the problem example).
// This row-by-row sweep is linear in grid height and avoids per-beam queues.
function parseGrid(input: string): { grid: string[]; start: Point } {
  const grid = input.trimEnd().split("\n");
  let start: Point | null = null;
  for (let r = 0; r < grid.length; r++) {
    const idx = grid[r].indexOf("S");
    if (idx !== -1) {
      start = { r, c: idx };
      break;
    }
  }
  if (!start) throw new Error("No start S found");
  return { grid, start };
}

function countSplits(grid: string[], start: Point): number {
  const rows = grid.length;
  const cols = grid.reduce((m, row) => Math.max(m, row.length), 0);
  let splits = 0;

  // Active columns carrying beams on the current row.
  let frontier = new Set<number>([start.c]);

  for (let r = start.r; r < rows - 1; r++) {
    const next = new Set<number>();
    for (const c of frontier) {
      if (c < 0 || c >= cols) continue;
      const cell = grid[r + 1][c] ?? ".";
      if (cell === "^") {
        splits++;
        if (c - 1 >= 0) next.add(c - 1);
        if (c + 1 < cols) next.add(c + 1);
      } else {
        next.add(c);
      }
    }
    frontier = next;
    if (frontier.size === 0) break; // nothing left
  }

  return splits;
}

// Part 2: count how many timelines exist if a single particle "takes both"
// paths. This is just like flowing water: every column on a row holds some
// number of timelines. When we step to the next row, we split the count if we
// see a splitter, otherwise we keep it together. If a split would leave the
// grid, that timeline exits immediately and still counts.
function countTimelines(grid: string[], start: Point): bigint {
  const rows = grid.length;
  const cols = grid.reduce((m, row) => Math.max(m, row.length), 0);

  let exitCount = 0n;
  let frontier = new Map<number, bigint>([[start.c, 1n]]); // col -> timelines

  for (let r = start.r; r < rows; r++) {
    const next = new Map<number, bigint>();
    for (const [c, ways] of frontier) {
      const nr = r + 1;
      if (nr >= rows) {
        exitCount += ways;
        continue;
      }
      const cell = grid[nr][c] ?? ".";
      if (cell === "^") {
        // Split timelines into left and right children.
        const left = c - 1;
        const right = c + 1;
        if (left >= 0) {
          next.set(left, (next.get(left) ?? 0n) + ways);
        } else {
          exitCount += ways;
        }
        if (right < cols) {
          next.set(right, (next.get(right) ?? 0n) + ways);
        } else {
          exitCount += ways;
        }
      } else {
        // Keep going straight down.
        next.set(c, (next.get(c) ?? 0n) + ways);
      }
    }
    frontier = next;
    if (frontier.size === 0) break;
  }

  // Whatever is still in the grid exits after the last row.
  for (const ways of frontier.values()) exitCount += ways;
  return exitCount;
}

export const day07: Day = {
  day: 7,
  part1(input: string): number {
    const { grid, start } = parseGrid(input);
    return countSplits(grid, start);
  },
  part2(input: string): bigint {
    const { grid, start } = parseGrid(input);
    return countTimelines(grid, start);
  },
};

export default day07;
