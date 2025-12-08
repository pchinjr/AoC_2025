# Repository Guidelines

## Project Structure & Module Organization

- `src/` holds all TypeScript sources; per-day solvers live in
  `src/days/dayXX.ts` with matching tests `src/days/dayXX.test.ts`.
- `inputs/` stores puzzle inputs (`dayXX.txt`). `src/main.ts` is the CLI entry;
  `src/utils/` contains shared helpers.
- `deno.json` defines tasks (`day`, `fmt`, `lint`, `test`) and formatting/lint
  exclusions.

## Build, Test, and Development Commands

- Run a specific day: `deno task day <N> [inputs/dayNN.txt]` (e.g.,
  `deno task day 7 inputs/day07.txt`).
- Run all tests: `deno task test`.
- Format and lint: `deno task fmt` and `deno task lint`.
- Direct run: `deno run -A src/main.ts <day> [inputPath]`.

## Coding Style & Naming Conventions

- Language: TypeScript (Deno). Prefer BigInt when counts can overflow; CLI
  prints BigInt as plain strings.
- File naming: `dayXX.ts` / `dayXX.test.ts` with zero-padded day numbers.
- Keep comments learner-friendly, explaining algorithm ideas (avoid heavy
  theory). Default to concise code with rare clarifying comments.
- Use built-in Deno formatter/linter (`deno fmt` / `deno lint`); 2-space
  indentation by default.

## Testing Guidelines

- Tests co-located per day, using Deno’s built-in `deno test` and std asserts.
- Add sample-based assertions and placeholder checks for unimplemented parts
  when applicable.
- Run `deno task test` before committing.

## Commit & Pull Request Guidelines

- Commit messages in this repo are short and imperative (e.g., “Add Day 07
  tachyon manifold split counter”, “Format BigInt outputs as plain strings in
  CLI”).
- Bundle related changes (solver + tests + input + registry update). Avoid
  unrelated churn in the same commit.
- For PRs: include a brief summary, list of key changes, and mention test runs
  (`deno task test` / day command) plus any outstanding TODOs.

## Agent Tips

- Register new days in `src/days/mod.ts` and add inputs under `inputs/`.
- Keep algorithms efficient but simple; prefer sets/maps/frontier sweeps over
  heavyweight structures unless needed.
- When BigInt outputs appear, rely on CLI formatting in `src/main.ts` to display
  without the trailing `n`.

## Solution Writing Guidance

- Write solvers as if you’re narrating to a curious reader: top-to-bottom flow,
  blog-style comments that name the CS concepts (e.g., greedy choice, union–find,
  interval merge, modular arithmetic) without heavy theory.
- Favor plain language and small, purposeful comments that explain *why* an
  approach works, not just what the code does. Avoid academic jargon; keep it
  accessible to non-academics.
- Keep code concise and readable; comments should clarify thinking, not bloat
  the file. Prefer short paragraphs at logical boundaries over inline chatter.
- Use consistent structure per day: parse input, core helpers, part1/part2
  exports. Co-locate tests in `src/days/dayXX.test.ts` and add sample-based
  assertions.
- Default to TypeScript + Deno std libs; avoid dependencies unless necessary.
