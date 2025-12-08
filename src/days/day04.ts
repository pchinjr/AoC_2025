import type { Day } from "../types.ts";

// OFFSETS lists the 8 neighbor directions around a cell (king moves in chess).
// Each pair is (deltaRow, deltaCol): e.g., [-1, 0] is one row up, same column.
const OFFSETS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  /*self*/ [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

// Think of the grid as an adjacency problem: each roll has up to 8 neighbors
// (like a king moving in chess). A roll is "accessible" if it has fewer than
// 4 neighbor rolls. We simply count how many rolls satisfy that rule.
function countAccessible(grid: string[]): number {
  // rows is the number of lines in the grid (e.g., 3 for ["@..", ".@@", "..@"])
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  let accessible = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== "@") continue;

      let neighbors = 0;
      // Walk the 8 surrounding offsets; bounds checks rely on rows/cols.
      // Example: at (1,1) in ["@..", ".@@", "..@"], valid neighbors include
      // (0,0), (1,2), (2,2). Any "@" among them bumps neighbors.
      for (const [deltaRow, deltaCol] of OFFSETS) {
        // deltaRow/deltaCol are relative steps from (r, c) to a neighbor.
        // nextRow/nextCol are the absolute neighbor coordinates to test.
        const nextRow = r + deltaRow;
        const nextCol = c + deltaCol;
        if (
          nextRow < 0 || nextRow >= rows || nextCol < 0 || nextCol >= cols
        ) {
          // Skip any neighbor that would land off the grid (above, below,
          // left, or right of the valid indices 0..rows-1 and 0..cols-1).
          // Example: from top-left corner (0,0), offsets with -1 go out of
          // bounds and are ignored.
          continue;
        }
        if (grid[nextRow][nextCol] === "@") neighbors++;
      }

      // A roll is accessible if it touches fewer than 4 neighbor rolls.
      // Using the same example, (0,0) sees 1 neighbor, (1,1) sees 3, so both count.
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
  const neighborCount: number[][] = Array.from(
    { length: rows },
    () => Array.from({ length: cols }, () => 0),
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
