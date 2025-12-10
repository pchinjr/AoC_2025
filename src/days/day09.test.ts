import { assertEquals } from "https://deno.land/std@0.221.0/assert/mod.ts";
import {
  day09,
  largestGreenRectangle,
  largestRectangleArea,
} from "./day09.ts";

const sample = `
7,1
11,1
11,7
9,7
9,5
2,5
2,3
7,3
`;

Deno.test("day09 sample finds the biggest rectangle", () => {
  const result = day09.part1(sample);
  assertEquals(result, 50n);
});

Deno.test("day09 sample part2 respects green-only interior", () => {
  const points = sample.trim().split("\n").map((line) => {
    const [x, y] = line.split(",").map((n) => Number.parseInt(n, 10));
    return { x, y };
  });
  const result = largestGreenRectangle(points);
  assertEquals(result, 24n);
});

Deno.test("day09 counts inclusive width and height", () => {
  const result = day09.part1("0,0\n0,2\n5,0\n");
  assertEquals(result, 18n);
});

Deno.test("day09 returns zero with fewer than two points", () => {
  const points = [{ x: 4, y: 4 }];
  assertEquals(largestRectangleArea(points), 0n);
});
