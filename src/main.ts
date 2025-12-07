import { getDay } from "./days/mod.ts";
import { readInput } from "./utils/read_input.ts";

function padDay(day: number): string {
  return day.toString().padStart(2, "0");
}

function usage(): never {
  console.error("Usage: deno run -A src/main.ts <day> [inputPath]");
  console.error("Example: deno task day 1 inputs/day01.txt");
  Deno.exit(1);
}

const [dayArg, inputArg] = Deno.args;
if (!dayArg) usage();

const dayNumber = Number.parseInt(dayArg, 10);
if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 25) usage();

const daySolver = getDay(dayNumber);
if (!daySolver) {
  console.error(`Day ${padDay(dayNumber)} is not implemented yet.`);
  Deno.exit(1);
}

const inputPath = inputArg ?? `inputs/day${padDay(dayNumber)}.txt`;
const input = await readInput(inputPath);

console.log(`Day ${padDay(dayNumber)} (${inputPath})`);
console.log("Part 1:", daySolver.part1(input));
try {
  console.log("Part 2:", daySolver.part2(input));
} catch (error) {
  if (error instanceof Error && /not implemented/i.test(error.message)) {
    console.warn("Part 2 not implemented yet.");
  } else {
    throw error;
  }
}
