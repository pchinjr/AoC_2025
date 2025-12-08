import { assertEquals } from "https://deno.land/std@0.221.0/assert/mod.ts";
import { day08, productAfterConnections } from "./day08.ts";

const sample = `
162,817,812
57,618,57
906,360,560
592,479,940
352,342,300
466,668,158
542,29,236
431,825,988
739,650,466
52,470,668
216,146,977
819,987,18
117,168,530
805,96,715
346,949,466
970,615,88
941,993,340
862,61,35
984,92,344
425,690,689
`;

Deno.test("day08 sample after ten connections", () => {
  const result = productAfterConnections(sample, 10);
  assertEquals(result, 40);
});

Deno.test("day08 part1 uses the first 1000 connections", () => {
  // With only 20 points, using 1000 connections is equivalent to using all
  // possible edges, so everything ends up in a single circuit.
  const result = day08.part1(sample);
  assertEquals(result, 0);
});

Deno.test("day08 part2 finds last link product", () => {
  const result = day08.part2(sample);
  assertEquals(result, 25272);
});
