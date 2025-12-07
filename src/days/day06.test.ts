import { assertEquals, assertThrows } from "https://deno.land/std@0.221.0/assert/mod.ts";
import { day06 } from "./day06.ts";

const sample = `
123 328  51 64 
 45 64  387 23 
  6 98  215 314
*   +   *   +  
`;

Deno.test("day06 part1 sums worksheet answers", () => {
  const result = day06.part1(sample);
  assertEquals(result, 4277556n);
});

Deno.test("day06 part2 sums reversed worksheet answers", () => {
  const result = day06.part2(sample);
  assertEquals(result, 3263827n);
});
