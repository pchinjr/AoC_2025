import type { Day } from "../types.ts";

// We need the 1000 shortest straight-line links between boxes. This is a
// classic Kruskal-style sweep: compute every pairwise distance, sort them
// shortest-first, and union boxes as we walk the sorted edges. The circuit
// sizes after the first N edges come straight from the disjoint-set structure.
type Point = { x: number; y: number; z: number };
type Edge = { a: number; b: number; dist2: number };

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
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(a: number, b: number): boolean {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return false;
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
  const edges: Edge[] = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const dx = points[i].x - points[j].x;
      const dy = points[i].y - points[j].y;
      const dz = points[i].z - points[j].z;
      const dist2 = dx * dx + dy * dy + dz * dz; // squared distance
      edges.push({ a: i, b: j, dist2 });
    }
  }
  edges.sort((p, q) => {
    if (p.dist2 !== q.dist2) return p.dist2 - q.dist2;
    if (p.a !== q.a) return p.a - q.a;
    return p.b - q.b;
  });
  return edges;
}

function productOfTopThree(sizes: number[]): number {
  const sorted = [...sizes].sort((a, b) => b - a);
  const [a = 0, b = 0, c = 0] = sorted;
  return a * b * c;
}

export function productAfterConnections(input: string, pairCount: number): number {
  const points = parsePoints(input);
  if (points.length === 0) return 0;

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
