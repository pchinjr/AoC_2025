import type { Day } from "../types.ts";

// Pick the lexicographically largest subsequence of exactly `count` digits
// while keeping the original order. This uses a "monotonic stack" trick:
// imagine building the answer left-to-right and throwing away smaller digits
// whenever a bigger one arrives (as long as we are allowed to drop digits).
// It is greedy, but still safe because any smaller digit to the left would
// always make the final number worse than a larger digit that appears later.
function maxDigits(line: string, count: number): string {
  const digits = line.trim();
  const toDrop = digits.length - count;
  if (toDrop < 0) throw new Error("Not enough digits in bank");

  const stack: string[] = [];
  let drop = toDrop;

  for (const ch of digits) {
    if (ch < "0" || ch > "9") continue;

    while (drop > 0 && stack.length > 0 && stack[stack.length - 1] < ch) {
      // Replace a smaller earlier digit with this larger one to improve the number.
      stack.pop();
      drop--;
    }

    if (stack.length < count) {
      stack.push(ch);
    } else {
      // Already have enough digits; skipping this one consumes a drop.
      drop--;
    }
  }

  return stack.slice(0, count).join("");
}

function solvePart1(input: string): number {
  return input
    .trim()
    .split("\n")
    .filter(Boolean)
    .reduce((sum, line) => sum + Number.parseInt(maxDigits(line, 2), 10), 0);
}

function solvePart2(input: string): number {
  return input
    .trim()
    .split("\n")
    .filter(Boolean)
    .reduce((sum, line) => sum + Number.parseInt(maxDigits(line, 12), 10), 0);
}

export const day03: Day = {
  day: 3,
  part1(input: string): number {
    return solvePart1(input);
  },
  part2(input: string): number {
    return solvePart2(input);
  },
};

export default day03;
