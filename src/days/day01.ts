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

// Walk through the list of rotations and count how many times we land on 0
// after finishing each rotation. We always keep the dial position between
// 0-99 (mod 100) because the dial is a circle of 100 numbers.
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

// Count how many times we hear the "click" at 0 during the rotation itself,
// not just at the end. Think of wrapping a number line into a circle: every
// time we step over the point labeled 0, we count it. Instead of simulating
// each click (which would be slow for large rotations), we do a tiny bit of
// math to figure out how many full laps we make plus the first time we would
// cross 0.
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
