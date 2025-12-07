# Advent of Code 2025 (Deno)

Bootstrapped workspace for solving Advent of Code 2025 puzzles with Deno.

## Getting started

- Requirements: [Deno](https://deno.com/) v1.41+ installed.
- Run a day: `deno task day 1` (defaults to `inputs/day01.txt`), or `deno task day 1 path/to/input.txt`.
- Run everything for development: `deno task fmt`, `deno task lint`, `deno task test`.

## Project layout

- `src/main.ts` — CLI harness to run a given day.
- `src/days/` — One file per day exporting a solver (`part1` / `part2`).
- `inputs/` — Store your personal puzzle inputs here (ignored by lint/fmt).
- `src/utils/` — Shared helpers for input handling.

## Adding a new day

1. Copy `src/days/day01.ts` to a new file (e.g. `day02.ts`) and update the exports.
2. Register it in `src/days/mod.ts`.
3. Save your puzzle input as `inputs/day02.txt` (or pass a custom path to the CLI).
4. Add tests alongside the solver (see `src/days/day01.test.ts` for an example) and run `deno task test`.

## Style and explanations

- Each solver includes brief, plain-language comments aimed at learners (no heavy theory).
- Tests live next to the solver for easy reference and verification.
