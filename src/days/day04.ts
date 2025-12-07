import type { Day } from "../types.ts";

const OFFSETS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], /*self*/ [0, 1],
  [1, -1], [1, 0], [1, 1],
];

// Think of the grid as an adjacency problem: each roll has up to 8 neighbors
// (like a king moving in chess). A roll is "accessible" if it has fewer than
// 4 neighbor rolls. We simply count how many rolls satisfy that rule.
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

// Repeatedly remove accessible rolls. This is like peeling an onion layer by
// layer (or doing "degree peeling" on a graph): each time we remove a roll,
// its neighbors lose one connection, which might make them accessible next.
function removeAccessible(gridLines: string[]): number {
  const rows = gridLines.length;
  const cols = gridLines[0]?.length ?? 0;
  const grid: string[][] = gridLines.map((line) => line.split(""));
  const neighborCount: number[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 0)
  );

  // Precompute neighbor counts for all rolls. This is like building a degree
  // table for nodes in a graph.
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== "@") continue;
      let count = 0;
      for (const [dr, dc] of OFFSETS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (grid[nr][nc] === "@") count++;
      }
      neighborCount[r][c] = count;
    }
  }

  const queue: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === "@" && neighborCount[r][c] < 4) {
        queue.push([r, c]);
      }
    }
  }

  let removed = 0;

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    if (grid[r][c] !== "@") continue; // might have been removed already
    if (neighborCount[r][c] >= 4) continue; // no longer accessible

    grid[r][c] = "."; // remove roll
    removed++;

    // Removing this roll reduces neighbor counts of adjacent rolls. If any
    // neighbor drops below 4, it becomes newly accessible, so enqueue it.
    for (const [dr, dc] of OFFSETS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (grid[nr][nc] !== "@") continue;
      neighborCount[nr][nc]--;
      if (neighborCount[nr][nc] < 4) {
        queue.push([nr, nc]);
      }
    }
  }

  return removed;
}

export const day04: Day = {
  day: 4,
  part1(input: string): number {
    const grid = input.trim().split("\n").filter(Boolean);
    return countAccessible(grid);
  },
  part2(input: string): number {
    const grid = input.trim().split("\n").filter(Boolean);
    return removeAccessible(grid);
  },
};

export default day04;
