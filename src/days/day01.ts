import type { Day } from "../types.ts";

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
// after finishing a move. We treat the dial like numbers arranged on a circle,
// so adding or subtracting wraps around with modulo arithmetic (think of a
// 100-hour clock labeled 0-99).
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

// Count how many times we hear the "click" at 0 while the dial is moving,
// not just when it stops. Imagine sliding a bead around a circular track: we
// want to know how many laps past the zero marker we make. Brute-forcing every
// click would be slow for big numbers, so we calculate:
// - how far until the first time we would hit 0
// - how many full 100-step laps fit in the remaining distance
function simulateAllHits(rotations: Rotation[], start: number): number {
  const modulo = 100;
  let position = start;
  let hits = 0;

  for (const rotation of rotations) {
    const steps = rotation.steps;
    // How far until we first reach 0 in this direction?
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
