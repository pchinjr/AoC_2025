import { assertEquals, assertThrows } from "https://deno.land/std@0.221.0/assert/mod.ts";
import { day02 } from "./day02.ts";

const example = `
11-22,95-115,998-1012,1188511880-1188511890,222220-222224,
1698522-1698528,446443-446449,38593856-38593862,565653-565659,
824824821-824824827,2121212118-2121212124
`;

Deno.test("day02 part1 sums invalid IDs", () => {
  const result = day02.part1(example);
  assertEquals(result, 1227775554);
});

Deno.test("day02 part2 sums invalid IDs with any repeats", () => {
  const result = day02.part2(example);
  assertEquals(result, 4174379265);
});
