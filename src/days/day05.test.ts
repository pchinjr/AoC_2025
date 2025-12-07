import { assertEquals, assertThrows } from "https://deno.land/std@0.221.0/assert/mod.ts";
import { day05 } from "./day05.ts";

const sample = `
3-5
10-14
16-20
12-18

1
5
8
11
17
32
`;

Deno.test("day05 part1 counts fresh ingredients", () => {
  const result = day05.part1(sample);
  assertEquals(result, 3);
});

Deno.test("day05 part2 placeholder throws", () => {
  assertThrows(() => day05.part2(sample), Error, "Part 2 not implemented yet.");
});
