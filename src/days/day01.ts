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

function simulateEndHits(rotations: Rotation[], start: number): number {
  const modulo = 100;
  let position = start;
  let hits = 0;

  for (const rotation of rotations) {
    const delta = rotation.direction === "R" ? rotation.steps : -rotation.steps;
    position = ((position + delta) % modulo + modulo) % modulo;
    if (position === 0) hits += 1;
  }

  return hits;
}

function simulateAllHits(rotations: Rotation[], start: number): number {
  const modulo = 100;
  let position = start;
  let hits = 0;

  for (const rotation of rotations) {
    const steps = rotation.steps;
    const targetOffset = rotation.direction === "R"
      ? (modulo - (position % modulo)) % modulo
      : position % modulo;
    const firstHit = targetOffset === 0 ? modulo : targetOffset;

    if (steps >= firstHit) {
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
