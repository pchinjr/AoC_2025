# Day 01 — Dial Crossings

Think of a circular dial with digits; a move rotates a pointer. The puzzle asks how many times we pass special angles without simulating every tiny step.

## Intuition
- A rotation of `k` steps is just adding `k mod N` to the current position. That’s modular arithmetic: wrap around when you hit `N`.
- Crossing detection becomes “does this arc include the target angle?” rather than “walk one step at a time”.

## Algorithm
1. Parse moves, accumulate position with `(pos + delta) % N`.
2. For each move, determine if the arc from `pos` to `pos+delta` crosses the interesting point(s).
3. Sum crossings; repeat with any variant rules in part 2.

## Why it works
Positions only matter modulo `N`; counting crossings on arcs matches step-by-step simulation but skips all the wasted micro-moves. This keeps things O(moves) and simple.
