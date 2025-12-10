# Day 04 — Rolling Stones as Graph Peeling

Stones in a grid roll or fall based on support. Model each cell as a node with degree = number of supporting neighbors.

## Intuition
- Unstable stones are like nodes with too-low degree.
- Removing an unstable node can make neighbors unstable. This mirrors topological “peeling.”

## Algorithm
1. Build neighbor counts (degrees) for each stone cell.
2. Queue cells whose degree is below the stability threshold.
3. Pop from the queue, remove it, decrement neighbor degrees; enqueue any that become unstable.
4. The survivors are the stable stones; iterate as needed for part 2.

## Why it works
Support only changes when a neighbor disappears. Peeling in waves finds the fixed point without simulating physics step-by-step, keeping the work linear in cells plus edges.
