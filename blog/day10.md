# Day 10 — Button Press Optimizer

Buttons control lights (toggle) in part 1 and counters (increment) in part 2. Goal: minimum total presses.

## Part 1: Toggles as GF(2)
- Pressing twice cancels, so each button is either pressed 0 or 1 times.
- Model as a linear system over GF(2): `A * x = target (mod 2)`, where `A` is lights × buttons.
- Run Gaussian elimination to reduced row-echelon form (RREF):
  - Find one particular solution with free variables = 0.
  - Collect nullspace basis vectors (one per free variable).
- Enumerate all combinations of the basis (small in input) to pick the solution with the fewest 1s in `x` (Hamming weight = presses).

Terms: GF(2) is bit arithmetic (0/1 with XOR as “add”). Nullspace vectors map to zero, so adding them keeps a solution valid.

## Part 2: Counters as Integer Equations
- Pressing adds 1 to listed counters; we need exact target integers with non-negative press counts.
- Build a standard linear system `A * x = b` over rationals; `x[i]` is “press button i this many times”.
- RREF expresses pivot variables in terms of free variables. Free variables must be integers ≥ 0.
- Enumerate free-variable assignments (bounded by total required sum). For each:
  - Compute pivot variables; discard if fractional or negative.
  - Sum all variables; keep the minimum total presses.

Why enumeration works: The input has at most ~13 buttons, so the free-variable space is tiny. Buttons that affect nothing are clamped to 0. Bounds from the total target keep the search finite.

## Takeaway
Both parts are linear algebra:
- Toggles live in bit-world (GF(2)).
- Counters live in integer-world. Elimination structures the equations; a small search layer finds the cheapest non-negative integer solution.
