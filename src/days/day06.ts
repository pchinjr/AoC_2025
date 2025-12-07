import type { Day } from "../types.ts";

// The worksheet is four rows tall: many columns of digits/spaces on rows 0..2,
// and a row of operators on the last line. Problems are separated by at least
// one column that is all spaces across every row. Within a problem slice, each
// of the first three rows may contain a number (spaces + digits). The operator
// row contains either '+' or '*'.
function parseWorksheet(lines: string[]): { numbers: bigint[][]; ops: string[] } {
  const rows = lines.length;
  if (rows < 2) throw new Error("Expected at least one numbers row and one operator row");
  const opRowIndex = rows - 1;
  const maxLen = Math.max(...lines.map((l) => l.length));
  const padded = lines.map((l) => l.padEnd(maxLen, " "));

  // Identify contiguous column slices that contain any non-space char.
  const slices: Array<{ start: number; end: number }> = [];
  let c = 0;
  while (c < maxLen) {
    // Skip separator columns (all spaces in all rows).
    let isBlank = true;
    while (c < maxLen) {
      isBlank = true;
      for (let r = 0; r < rows; r++) {
        if (padded[r][c] !== " ") {
          isBlank = false;
          break;
        }
      }
      if (!isBlank) break;
      c++;
    }
    if (c >= maxLen) break;
    const start = c;
    // Advance until we hit a fully blank column again.
    while (c < maxLen) {
      isBlank = true;
      for (let r = 0; r < rows; r++) {
        if (padded[r][c] !== " ") {
          isBlank = false;
          break;
        }
      }
      if (isBlank) break;
      c++;
    }
    const end = c - 1;
    slices.push({ start, end });
  }

  const problems: bigint[][] = [];
  const ops: string[] = [];

  for (const slice of slices) {
    const nums: bigint[] = [];
    for (let r = 0; r < opRowIndex; r++) {
      const chunk = padded[r].slice(slice.start, slice.end + 1).trim();
      if (chunk.length > 0) nums.push(BigInt(chunk));
    }
    const opChunk = padded[opRowIndex].slice(slice.start, slice.end + 1);
    const op = opChunk.includes("*") ? "*" : opChunk.includes("+") ? "+" : "";
    if (!op) throw new Error(`Missing operator in slice ${slice.start}-${slice.end}`);
    problems.push(nums);
    ops.push(op);
  }

  return { numbers: problems, ops };
}

function evaluateWorksheet(lines: string[]): bigint {
  const { numbers, ops } = parseWorksheet(lines);
  let total = 0n;

  for (let i = 0; i < numbers.length; i++) {
    const op = ops[i];
    const values = numbers[i];
    if (values.length === 0) continue;

    const result = op === "+"
      ? values.reduce((sum, v) => sum + v, 0n)
      : values.reduce((prod, v) => prod * v, 1n);
    total += result;
  }

  return total;
}

export const day06: Day = {
  day: 6,
  part1(input: string): bigint {
    const lines = input.split("\n").filter((line) => line.trimEnd().length > 0);
    return evaluateWorksheet(lines);
  },
  part2(_input: string): bigint {
    throw new Error("Part 2 not implemented yet.");
  },
};

export default day06;
