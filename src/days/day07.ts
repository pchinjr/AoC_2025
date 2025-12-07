import type { Day } from "../types.ts";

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

export const day07: Day = {
  day: 7,
  part1(input: string): number {
    const { grid, start } = parseGrid(input);
    return countSplits(grid, start);
  },
  part2(_input: string): number {
    throw new Error("Part 2 not implemented yet.");
  },
};

export default day07;
