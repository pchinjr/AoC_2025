import type { Day } from "../types.ts";

/*
 * Day 01 is a dial-turning story that sneaks in two core CS ideas:
 * - Modular arithmetic (numbers that wrap like a 0-99 clock face).
 * - State machines (we keep a "current position" and update it for each step).
 *
 * We start at position 50 on a circular dial labeled 0..99. Each instruction
 * says turn Left or Right by some number of ticks. Part 1 counts how many
 * times we stop exactly on 0. Part 2 counts every time we *pass* 0 mid-move,
 * which is like asking "how many laps did we make around the circle?"
 */

type Rotation = {
  direction: "L" | "R";
  steps: number;
};

function parseInput(input: string): Rotation[] {
  return input
    .trim()
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const direction = line[0];
      const steps = Number.parseInt(line.slice(1), 10);
      if ((direction !== "L" && direction !== "R") || Number.isNaN(steps)) {
        throw new Error(`Invalid rotation: ${line}`);
      }
      return { direction, steps } as Rotation;
    });
}

// Walk the dial through every rotation and count how many times we land on 0
// after finishing a move. This is straight modular arithmetic: add or subtract
// then wrap into the 0-99 range with `%`. Wrapping twice ((x % m + m) % m)
// protects us from negative numbers when we spin left.
function simulateEndHits(rotations: Rotation[], start: number): number {
  const modulo = 100;
  let position = start;
  let hits = 0;

  for (const rotation of rotations) {
    const delta = rotation.direction === "R" ? rotation.steps : -rotation.steps;
    // Wrap into 0-99 even if we "step" backwards with a negative delta.
    position = ((position + delta) % modulo + modulo) % modulo;
    if (position === 0) hits += 1;
  }

  return hits;
}

// Count how many times we hear the "click" at 0 while the dial is moving. This
// is the "travel distance" interpretation: every 100 steps is one full lap,
// plus maybe an early hit before the laps start. We avoid simulating each tick
// (which would be O(steps)) by doing math on the distance to the next zero.
function simulateAllHits(rotations: Rotation[], start: number): number {
  const modulo = 100;
  let position = start;
  let hits = 0;

  for (const rotation of rotations) {
    const steps = rotation.steps;
    // Distance to the first 0 if we move in this direction.
    const targetOffset = rotation.direction === "R"
      ? (modulo - (position % modulo)) % modulo
      : position % modulo;
    // If we are already at 0, we only count hits when we actually move over it.
    const firstHit = targetOffset === 0 ? modulo : targetOffset;

    if (steps >= firstHit) {
      // One hit for that first crossing, plus one for every full 100-step loop.
      hits += 1 + Math.floor((steps - firstHit) / modulo);
    }

    position = rotation.direction === "R"
      ? (position + steps) % modulo
      : ((position - steps) % modulo + modulo) % modulo;
  }

  return hits;
}

export const day01: Day = {
  day: 1,
  part1(input: string): number {
    const rotations = parseInput(input);
    return simulateEndHits(rotations, 50);
  },
  part2(input: string): number {
    const rotations = parseInput(input);
    return simulateAllHits(rotations, 50);
  },
};

export default day01;
