import {
  assertEquals,
  assertThrows,
} from "https://deno.land/std@0.221.0/assert/mod.ts";
import { day11 } from "./day11.ts";

const sample = `
aaa: you hhh
you: bbb ccc
bbb: ddd eee
ccc: ddd eee fff
ddd: ggg
eee: out
fff: out
ggg: out
hhh: ccc fff iii
iii: out
`;

Deno.test("day11 sample counts all paths from you to out", () => {
  const result = day11.part1(sample);
  assertEquals(result, 5n);
});

Deno.test("day11 part2 sample counts paths visiting dac and fft", () => {
  const input = `
svr: aaa bbb
aaa: fft
fft: ccc
bbb: tty
tty: ccc
ccc: ddd eee
ddd: hub
hub: fff
eee: dac
dac: fff
fff: ggg hhh
ggg: out
hhh: out
`;
  const result = day11.part2(input);
  assertEquals(result, 2n);
});

Deno.test("day11 part2 returns zero when one device unreachable", () => {
  const input = `
svr: aaa
aaa: dac
dac: out
`;
  assertEquals(day11.part2(input), 0n);
});

Deno.test("day11 returns zero when out is unreachable", () => {
  const input = `
you: aaa
aaa: bbb
bbb: ccc
`;
  assertEquals(day11.part1(input), 0n);
});

Deno.test("day11 detects cycles to avoid infinite loops", () => {
  const cyc = `
you: aaa
aaa: you
`;
  assertThrows(() => day11.part1(cyc));
});
