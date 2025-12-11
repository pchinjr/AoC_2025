# Advent of Code 2025 (Deno)

Bootstrapped workspace for solving Advent of Code 2025 puzzles with Deno.

## Getting started

- Requirements: [Deno](https://deno.com/) v1.41+ installed.
- Run a day: `deno task day 1` (defaults to `inputs/day01.txt`), or
  `deno task day 1 path/to/input.txt`.
- Run everything for development: `deno task fmt`, `deno task lint`,
  `deno task test`.

## Project layout

- `src/main.ts` — CLI harness to run a given day.
- `src/days/` — One file per day exporting a solver (`part1` / `part2`).
- `inputs/` — Store your personal puzzle inputs here (ignored by lint/fmt).
- `src/utils/` — Shared helpers for input handling.

## Adding a new day

1. Copy `src/days/day01.ts` to a new file (e.g. `day02.ts`) and update the
   exports.
2. Register it in `src/days/mod.ts`.
3. Save your puzzle input as `inputs/day02.txt` (or pass a custom path to the
   CLI).
4. Add tests alongside the solver (see `src/days/day01.test.ts` for an example)
   and run `deno task test`.

## Style and explanations

- Each solver includes brief, plain-language comments aimed at learners (no
  heavy theory).
- Tests live next to the solver for easy reference and verification.

## TypeScript and testing

- Why TypeScript: we lean on static types for quick feedback (e.g., catching
  misuse of numbers vs strings) while keeping the syntax light enough for puzzle
  speed.
- Runtime model: everything is standard Deno (no bundlers), so files can import
  each other with relative paths and run directly via `deno run`.
- BigInt: used where puzzle counts can overflow normal numbers; outputs are
  formatted as plain strings in the CLI.
- Tests: each `src/days/dayXX.test.ts` lives beside its solver and uses Deno's
  built-in `deno test` plus std asserts. Run all with `deno task test` or a
  single file with `deno test src/days/dayXX.test.ts`.

## CS concepts by day (part 1 + part 2)

- Day 01: modular arithmetic on a circular dial; counting crossings/endpoints
  efficiently without simulating every step.
- Day 02: generating candidate numbers (pattern repetition) instead of
  brute-force search; merging intervals is noted for Part 2.
- Day 03: greedy monotonic stack to pick the lexicographically largest
  subsequence of fixed length.
- Day 04: grid neighbors as graph degrees; iterative "peeling" (like topological
  degree removal) to propagate accessibility.
- Day 05: interval membership checks and interval merging to count covered IDs;
  BigInt for large counts.
- Day 06: parsing column slices and reading in two directions; aggregation with
  BigInt to avoid overflow.
- Day 07: frontier-based simulation on a grid; branching counts with many-worlds
  (DP over rows/columns with splitting).
- Day 08: all-pairs 3D distances sorted shortest-first; disjoint-set unions to
  grow circuits and locate the final connecting edge.
- Day 09: rectangle search over lattice points; scanline filling of an
  orthogonal polygon with interval spans to validate green-only interiors.
- Day 10: toggle puzzles as linear systems over GF(2); Gaussian elimination to
  find a solution and nullspace enumeration to minimize button presses.
- Day 11: path counting in a directed graph; memoized DFS over a DAG with
  BigInt for potentially huge path counts. Part 2 multiplies subpath counts to
  force visits through dac and fft in either order.
