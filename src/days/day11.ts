import type { Day } from "../types.ts";

/*
 * Day 11: Reactor
 *
 * Devices form a directed graph: each line lists one device and the devices
 * its outputs feed into. We need the total number of distinct paths from the
 * start label "you" to the terminal "out".
 *
 * The wiring behaves like a DAG, so we use a memoized DFS to count paths:
 *   paths(out) = 1
 *   paths(node) = sum(paths(child) for each output)
 * We also track the recursion stack to flag accidental cycles instead of
 * recursing forever.
 *
 * Part 2 keeps the same graph but asks for paths that pass through dac and
 * fft in any order. Splitting on the required stops lets us reuse the same
 * path counter: count(svr→dac→fft→out) + count(svr→fft→dac→out).
 */

type Graph = Map<string, string[]>;

function parseGraph(input: string): Graph {
  const graph = new Map<string, string[]>();
  for (const raw of input.trim().split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const [name, outputsRaw] = line.split(":");
    if (!outputsRaw) throw new Error(`Invalid line: ${line}`);
    const from = name.trim();
    const outputs = outputsRaw.trim().length === 0
      ? []
      : outputsRaw.trim().split(/\s+/);
    graph.set(from, outputs);
  }
  return graph;
}

function makePathCounter(graph: Graph): (start: string, target: string) => bigint {
  const memoByTarget = new Map<string, Map<string, bigint>>();

  return (start: string, target: string) => {
    const memo = memoByTarget.get(target) ?? new Map<string, bigint>();
    memoByTarget.set(target, memo);
    const visiting = new Set<string>();

    function dfs(node: string): bigint {
      if (node === target) return 1n;
      if (memo.has(node)) return memo.get(node)!;
      if (visiting.has(node)) {
        throw new Error(`Cycle detected involving ${node}`);
      }

      visiting.add(node);
      let total = 0n;
      for (const next of graph.get(node) ?? []) {
        total += dfs(next);
      }
      visiting.delete(node);
      memo.set(node, total);
      return total;
    }

    return dfs(start);
  };
}

export const day11: Day = {
  day: 11,
  part1(input: string): bigint {
    const graph = parseGraph(input);
    const count = makePathCounter(graph);
    return count("you", "out");
  },
  part2(input: string): bigint {
    const graph = parseGraph(input);
    const count = makePathCounter(graph);

    const start = "svr";
    const dac = "dac";
    const fft = "fft";
    const target = "out";

    const dacThenFft = count(start, dac) * count(dac, fft) * count(fft, target);
    const fftThenDac = count(start, fft) * count(fft, dac) * count(dac, target);

    return dacThenFft + fftThenDac;
  },
};

export default day11;
