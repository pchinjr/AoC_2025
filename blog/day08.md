# Day 08 — Building Circuits with DSU

Every pair of boxes defines a possible wire in 3D. Sort wires shortest-first (Kruskal order) and connect components with a disjoint-set union (DSU).

## Intuition
- DSU keeps track of which boxes are already connected.
- Path compression + union-by-size make `find/union` nearly constant-time.

## Algorithm
1. Parse points; build all edges with squared distances (avoid square roots).
2. Sort edges by distance (and stable tie-breakers).
3. Part 1: union the first N edges, then multiply the sizes of the three largest components.
4. Part 2: walk edges shortest-first until the graph becomes fully connected; multiply the x-coordinates of the edge that achieves this.

## Why it works
Kruskal’s order ensures we see the “cheapest” connections first. DSU efficiently merges components and can report when only one remains. Squared distances keep comparisons correct without expensive math.
