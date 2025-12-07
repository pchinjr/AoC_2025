import type { Day } from "../types.ts";

// For each bank (a line of digits), we need the biggest two-digit number
// we can make by picking two digits in order from left to right. Think of
// it like picking the best "tens" digit we have seen so far, then pairing it
// with the best "ones" digit that comes after it.
function maxPairValue(line: string): number {
  let best = -1;
  let bestTens = -1;

  for (const ch of line.trim()) {
    const digit = ch.charCodeAt(0) - 48; // faster than parseInt for single digit
    if (digit < 0 || digit > 9) continue;

    if (bestTens >= 0) {
      best = Math.max(best, bestTens * 10 + digit);
    }

    // Keep the largest digit we've seen so far for the tens place.
    if (digit > bestTens) {
      bestTens = digit;
    }
  }

  return best;
}

function solvePart1(input: string): number {
  return input
    .trim()
    .split("\n")
    .filter(Boolean)
    .reduce((sum, line) => sum + maxPairValue(line), 0);
}

export const day03: Day = {
  day: 3,
  part1(input: string): number {
    return solvePart1(input);
  },
  part2(_input: string): number {
    throw new Error("Part 2 not implemented yet.");
  },
};

export default day03;
