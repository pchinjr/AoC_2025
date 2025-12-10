# Advent of Code 2025 – Guided Notes

This is a friendly walk-through of each day’s solution so far. The goal is to build intuition, define the ideas we’re using, and keep the CS terms approachable.

## Day 01 — Dial Crossings
Think of a circular dial with digits; moves rotate a pointer. We count how many times the pointer passes an “interesting” angle. Instead of simulating every step, we use modular arithmetic: a move of `k` steps just adds `k mod N` to the current position. Crossing detection becomes arithmetic on ranges, not per-step walks. Part 2 repeats with different rules but the same idea: stay in math land, avoid micro-simulation.

## Day 02 — Patterned Numbers
We need numbers that fit a repeating pattern. Instead of brute-forcing every candidate, we generate the handful of options a pattern allows (like “repeat the prefix until length ≥ L”). Intervals matter in part 2: we merge overlapping ranges to avoid double-counting and keep things linear.

## Day 03 — Pick the Best Digits
We want the lexicographically largest subsequence of fixed length. A monotonic stack does the job: walk digits left-to-right, pop smaller digits while we still have removals left, then push the current digit. This greedy rule is optimal because any earlier small digit blocks a better future digit.

## Day 04 — Rolling Stones on a Grid
Stones roll if they have support. Model each cell as a graph node; degree = how many neighbors support it. Peeling (like topological sort): repeatedly remove nodes with too-low degree, updating neighbors. What remains is the stable set. Part 2 repeats until no change.

## Day 05 — Coverage by Intervals
We’re given ranges of “fresh” ingredients. To count how many IDs are covered, merge intervals (sort by start, then merge overlaps). Membership checks are fast once merged. Part 2 extends to larger counts, so we use BigInt.

## Day 06 — Reading a Worksheet
Input is a 2D grid with numbers separated by blank columns. We first find slices: columns that are not all spaces form a “problem island”. Part 1 reads each slice left-to-right as normal numbers; part 2 reads columns top-to-bottom as digits (turn your head 90°). Aggregation is just sums/products, guarded by BigInt for safety.

## Day 07 — Tachyon Beams
Beams fall row-by-row. The active set is “which columns have a beam on this row?”. Move to the next row by examining cells below each column:
- Empty: beam continues.
- Splitter: beam stops and spawns left/right.
We deduplicate columns because beams merge. Part 2 counts “timelines” (number of ways beams propagate), using a map `column -> bigint count`.

## Day 08 — Wiring Boxes in 3D
Every pair of boxes forms a potential wire; distance is squared Euclidean to dodge square roots. Sort edges shortest-first (Kruskal order). A disjoint-set union (DSU) tracks connected components:
- `find` locates a component leader (path compression flattens trees).
- `union` merges components (union-by-size keeps trees shallow).
Part 1 multiplies sizes after adding the first N edges; part 2 walks edges until the graph becomes connected and multiplies the x-coordinates of the final linking edge.

## Day 09 — Rectangles on a Tiled Floor
Part 1: any two red tiles define an axis-aligned rectangle. Inclusive area is `(dx+1) * (dy+1)`. Brute-force all pairs; BigInt avoids overflow.

Part 2: only red/green tiles may lie inside. The reds trace an orthogonal polygon; consecutive reds connect with green lines, and the interior is filled green. We avoid building a huge grid:
- Build vertical edges and, per scanline `y`, find crossing x-positions (scanline fill).
- Between successive vertex rows, the set of filled x-intervals is constant; store these as row spans.
- A rectangle fits if, for every span it touches, the rectangle’s `[x1,x2]` is contained in one of that span’s intervals.
Checking each red/red pair against these spans yields the max green-only rectangle.

## Day 10 — Button Press Optimizer
We have buttons that toggle lights (part 1) or increment counters (part 2). Goal: minimum total presses.

Part 1 (lights):
- Each press toggles listed lights; pressing twice cancels. This is linear algebra over GF(2): `A * x = target (mod 2)`.
- Run Gaussian elimination to RREF, get one particular solution plus a basis for the nullspace (free variables).
- Enumerate all nullspace combinations (small in the input) to find the minimum Hamming weight (fewest pressed buttons).

Terms: GF(2) is arithmetic with bits: 0/1 with XOR as addition. Nullspace = vectors that map to zero; adding them keeps solutions valid.

Part 2 (counters):
- Now each press adds 1 to listed counters; we need exact target integers.
- Build a standard linear system `A * x = b` over rationals. Variables are button press counts, constrained to non-negative integers.
- RREF gives equations in terms of free variables. We then search free-variable assignments:
  - The search is bounded by total required count; buttons that affect nothing are clamped to 0.
  - For each assignment, compute pivot variables; discard non-integer or negative results.
  - Track the minimum total presses (sum of all variables).
Because inputs are small (≤13 buttons), the enumeration is fast and exact.

Key intuition: toggles live in bit-world (press 0/1 times), while counters live in integer-world (press N times). Gaussian elimination structures both problems; the search layer finds the cheapest valid press counts.
