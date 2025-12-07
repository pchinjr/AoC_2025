import { assertEquals, assertThrows } from "https://deno.land/std@0.221.0/assert/mod.ts";
import { day03 } from "./day03.ts";

const sample = `
987654321111111
811111111111119
234234234234278
818181911112111
`;

Deno.test("day03 part1 sums max pair per bank", () => {
  const result = day03.part1(sample);
  assertEquals(result, 357);
});

Deno.test("day03 part2 sums max 12-digit per bank", () => {
  const result = day03.part2(sample);
  assertEquals(result, 3121910778619);
});
