import type { Day } from "../types.ts";

/*
 * Day 03 asks us to pluck out the strongest digits while keeping order. The
 * CS building blocks hiding here are:
 * - Greedy choice: prefer a later bigger digit over an earlier smaller one
 *   because it makes the overall number larger.
 * - Monotonic stack: a stack where we maintain digits in decreasing order by
 *   popping weaker digits when a stronger one arrives (as long as drops remain).
 *
 * Reading this file top-to-bottom should feel like watching a sorting hat: we
 * scan left-to-right, eject weaker picks, and end with the best-length number.
 */

// Pick the lexicographically largest subsequence of exactly `count` digits
// while keeping the original order. Think of it as keeping the "best" digits
// and throwing away some others. A monotonic stack does this neatly:
// - Walk left-to-right.
// - While the current digit is bigger than the last saved digit and we still
//   have drops left, pop the smaller digit (replace it with the bigger one).
// - Push the current digit if we still need more digits.
// This greedy strategy works because a later larger digit always makes the
// overall number larger than an earlier smaller digit in the same position.
function maxDigits(line: string, count: number): string {
  const digits = line.trim();
  // drop budget = how many digits we can throw away to reach the target length.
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
