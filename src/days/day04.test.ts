import { assertEquals, assertThrows } from "https://deno.land/std@0.221.0/assert/mod.ts";
import { day04 } from "./day04.ts";

const sample = `
..@@.@@@@.
@@@.@.@.@@
@@@@@.@.@@
@.@@@@..@.
@@.@@@@.@@
.@@@@@@@.@
.@.@.@.@@@
@.@@@.@@@@
.@@@@@@@@.
@.@.@@@.@.
`;

Deno.test("day04 part1 counts accessible rolls", () => {
  const result = day04.part1(sample);
  assertEquals(result, 13);
});

Deno.test("day04 part2 placeholder throws", () => {
  assertThrows(() => day04.part2(sample), Error, "Part 2 not implemented yet.");
});
