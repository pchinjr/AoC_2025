import { assertEquals } from "https://deno.land/std@0.221.0/assert/mod.ts";
import { day10 } from "./day10.ts";

const sample = `
[.##.] (3) (1,3) (2) (2,3) (0,2) (0,1) {3,5,4,7}
[...#.] (0,2,3,4) (2,3) (0,4) (0,1,2) (1,2,3,4) {7,5,12,7,2}
[.###.#] (0,1,2,3,4) (0,3,4) (0,1,2,4,5) (1,2) {10,11,11,5,10,5}
`;

Deno.test("day10 sample finds minimal presses per machine", () => {
  const result = day10.part1(sample);
  assertEquals(result, 7);
});

Deno.test("day10 sample joltage totals to 33", () => {
  const result = day10.part2(sample);
  assertEquals(result, 33);
});

Deno.test("day10 handles single light single button", () => {
  const input = "[#] (0)";
  assertEquals(day10.part1(input), 1);
});
