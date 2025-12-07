import day01 from "./day01.ts";
import day02 from "./day02.ts";
import day03 from "./day03.ts";
import day04 from "./day04.ts";
import day05 from "./day05.ts";
import day06 from "./day06.ts";
import type { Day } from "../types.ts";

const days: Record<number, Day> = {
  1: day01,
  2: day02,
  3: day03,
  4: day04,
  5: day05,
  6: day06,
};

export function getDay(day: number): Day | undefined {
  return days[day];
}
