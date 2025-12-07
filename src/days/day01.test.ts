import { assertEquals, assertThrows } from "https://deno.land/std@0.221.0/assert/mod.ts";
import { day01 } from "./day01.ts";

const sample = `
L68
L30
R48
L5
R60
L55
L1
L99
R14
L82
`;

Deno.test("day01 part1 counts zero hits", () => {
  const result = day01.part1(sample);
  assertEquals(result, 3);
});

Deno.test("day01 part2 counts all hits", () => {
  const result = day01.part2(sample);
  assertEquals(result, 6);
});

Deno.test("day01 part2 large rotation counting", () => {
  const single = "R1000";
  const result = day01.part2(single);
  assertEquals(result, 10);
});
