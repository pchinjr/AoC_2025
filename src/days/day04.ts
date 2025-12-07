import type { Day } from "../types.ts";

const OFFSETS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], /*self*/ [0, 1],
  [1, -1], [1, 0], [1, 1],
];

function countAccessible(grid: string[]): number {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  let accessible = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== "@") continue;

      let neighbors = 0;
      for (const [dr, dc] of OFFSETS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (grid[nr][nc] === "@") neighbors++;
      }

      if (neighbors < 4) accessible++;
    }
  }

  return accessible;
}

export const day04: Day = {
  day: 4,
  part1(input: string): number {
    const grid = input.trim().split("\n").filter(Boolean);
    return countAccessible(grid);
  },
  part2(_input: string): number {
    throw new Error("Part 2 not implemented yet.");
  },
};

export default day04;
