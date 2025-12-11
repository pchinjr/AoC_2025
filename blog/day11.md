# Day 11 — Reactor Paths

Devices and wires make a directed graph. We need path counts, not the paths themselves, and the numbers can get large.

## Part 1: Plain path counting
- Each line lists one node and its outbound edges.
- Assume DAG-ish wiring; memoized DFS counts paths without rewalking subgraphs.
- Base: `out` contributes 1 path. For any node, sum the path counts of its children.
- Guard: track a recursion stack and throw if a cycle sneaks in.

## Part 2: Must visit dac and fft
- Paths must go `svr → … → dac` and `… → fft` (any order) before `out`.
- Break the problem into subpaths and multiply:
  - `svr→dac * dac→fft * fft→out`
  - `svr→fft * fft→dac * dac→out`
- Reuse the same memoized counter keyed by destination so repeats stay cheap.

Takeaway: path counting in DAGs is just dynamic programming on graphs; adding required waypoints turns into products of subpath counts.
