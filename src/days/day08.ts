import type { Day } from "../types.ts";

/*
 * Day 08 is a "connect the boxes in 3D space" story.
 *
 * At a high level we:
 * - Parse every line into a point in space.
 * - Pretend each pair of boxes is connected by an invisible straight-line wire.
 * - Sort all those wires from shortest to longest (classic Kruskal ordering).
 * - Use a disjoint-set (a.k.a. union–find) to keep track of which boxes have
 *   already been electrically linked together.
 *
 * Part 1 only cares about the first N wires; part 2 wants the exact wire that
 * finally makes the whole network one connected circuit.
 */

type Point = { x: number; y: number; z: number };
type Edge = { a: number; b: number; dist2: number };

/**
 * Disjoint-set union (DSU) keeps "friend groups" of boxes that are already
 * connected. It supports:
 * - find: what group is this box in?
 * - union: merge two groups when we add a wire between them.
 *
 * Path compression + union-by-size are the two little performance tricks that
 * keep these operations effectively constant-time:
 * - Path compression: any time we ask "who is your leader?" we also update the
 *   path so everyone on the chain now points directly at that leader. Future
 *   lookups become single-hop.
 * - Union by size: when gluing two groups, we hang the smaller under the
 *   larger, which keeps the tree short and avoids the "linked list" shape.
 */
class DisjointSet {
  private parent: number[];
  private size: number[];
  private components: number;

  constructor(count: number) {
    this.parent = Array.from({ length: count }, (_, i) => i);
    this.size = Array.from({ length: count }, () => 1);
    this.components = count;
  }

  find(x: number): number {
    if (this.parent[x] !== x) {
      // Path compression in action: chase the leader once, then memoize it so
      // the next lookup is O(1). This is like cutting through a line and
      // walking straight to the front.
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(a: number, b: number): boolean {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return false;
    // Union by size: attach the smaller tree under the larger one so the depth
    // stays tiny. Combined with path compression this makes thousands of joins
    // feel like O(1) in practice.
    if (this.size[rootA] < this.size[rootB]) {
      this.parent[rootA] = rootB;
      this.size[rootB] += this.size[rootA];
    } else {
      this.parent[rootB] = rootA;
      this.size[rootA] += this.size[rootB];
    }
    this.components--;
    return true;
  }

  componentSizes(): number[] {
    const seen = new Set<number>();
    const sizes: number[] = [];
    for (let i = 0; i < this.parent.length; i++) {
      const root = this.find(i);
      if (seen.has(root)) continue;
      seen.add(root);
      sizes.push(this.size[root]);
    }
    return sizes;
  }

  count(): number {
    return this.components;
  }
}

function parsePoints(input: string): Point[] {
  return input.trim().split(/\n+/).filter(Boolean).map((line) => {
    const [x, y, z] = line.split(",").map((part) => Number.parseInt(part, 10));
    if ([x, y, z].some((n) => Number.isNaN(n))) {
      throw new Error(`Bad coordinate: ${line}`);
    }
    return { x, y, z };
  });
}

function buildEdges(points: Point[]): Edge[] {
  // Build the complete graph: every pair of boxes gets one potential wire.
  const edges: Edge[] = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const dx = points[i].x - points[j].x;
      const dy = points[i].y - points[j].y;
      const dz = points[i].z - points[j].z;
      // We store squared distance: same ordering, no slow square roots.
      const dist2 = dx * dx + dy * dy + dz * dz;
      edges.push({ a: i, b: j, dist2 });
    }
  }
  // Classic Kruskal step: shorter edges first, with a tie-breaker for stability.
  edges.sort((p, q) => {
    if (p.dist2 !== q.dist2) return p.dist2 - q.dist2;
    if (p.a !== q.a) return p.a - q.a;
    return p.b - q.b;
  });
  return edges;
}

function productOfTopThree(sizes: number[]): number {
  // The puzzle asks for the product of the three largest circuits.
  const sorted = [...sizes].sort((a, b) => b - a);
  const [a = 0, b = 0, c = 0] = sorted;
  return a * b * c;
}

export function productAfterConnections(
  input: string,
  pairCount: number,
): number {
  const points = parsePoints(input);
  if (points.length === 0) return 0;

  // Imagine laying down wires shortest-first, but only for the first N of them.
  const edges = buildEdges(points);
  const limit = Math.min(pairCount, edges.length);
  const dsu = new DisjointSet(points.length);

  for (let i = 0; i < limit; i++) {
    const { a, b } = edges[i];
    dsu.union(a, b);
  }

  return productOfTopThree(dsu.componentSizes());
}

function finalLinkProduct(points: Point[]): number {
  if (points.length <= 1) return 0;

  const edges = buildEdges(points);
  const dsu = new DisjointSet(points.length);

  for (const edge of edges) {
    // This is the minimum-spanning-tree walk: add edges shortest-first until
    // everything lives in one component. Then multiply the x-coordinates of
    // the two boxes that closed the loop.
    if (dsu.union(edge.a, edge.b) && dsu.count() === 1) {
      return points[edge.a].x * points[edge.b].x;
    }
  }

  throw new Error("Graph never fully connected");
}

export const day08: Day = {
  day: 8,
  part1(input: string): number {
    return productAfterConnections(input, 1000);
  },
  part2(input: string): number {
    const points = parsePoints(input);
    return finalLinkProduct(points);
  },
};

export default day08;
