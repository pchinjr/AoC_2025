import day01 from "./day01.ts";
import day02 from "./day02.ts";
import type { Day } from "../types.ts";

const days: Record<number, Day> = {
  1: day01,
  2: day02,
};

export function getDay(day: number): Day | undefined {
  return days[day];
}
