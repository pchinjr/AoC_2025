import day01 from "./day01.ts";
import type { Day } from "../types.ts";

const days: Record<number, Day> = {
  1: day01,
};

export function getDay(day: number): Day | undefined {
  return days[day];
}
