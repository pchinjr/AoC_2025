import type { Day } from "../types.ts";

/*
 * Day 09 is a grid geometry puzzle.
 *
 * Part 1: we only care about picking any two red tiles as opposite corners of
 * an axis-aligned rectangle. Once you pick the corners, the inclusive width
 * and height (we count the corner tiles) give the area directly. That means an
 * O(n^2) sweep over all red-tile pairs is enough.
 *
 * Part 2 tightens the rule: every tile inside the rectangle (and along its
 * border) must be red or green. The input describes a closed, axis-aligned
 * loop of red tiles; consecutive red tiles are connected by straight green
 * runs, and the whole interior of that loop is also green. The easiest mental
 * model is: the red points are vertices of an orthogonal polygon, its edges
 * lie on grid lines, and the filled interior marks exactly the green tiles.
 *
 * Our job becomes: given many candidate rectangles (still defined by two red
 * corners), find the largest one whose rows are completely covered by that
 * filled polygon.
 *
 * We avoid building an enormous full-grid mask (coordinates can be ~1e5 apart)
 * by working row-by-row with intervals:
 * - Vertical edges tell us where a scanline at row y crosses the polygon.
 * - Those crossings come in pairs; we fill every tile between each pair.
 * - Because the polygon only changes at vertex y-coordinates, the set of
 *   filled intervals stays constant across ranges of rows. We store those row
 *   ranges (“spans”) so rectangle checks touch each span at most once.
 *
 * With ~500 points, this stays comfortably fast: ~O(n^2 * spans).
 */

type Point = { x: number; y: number };
type Interval = [number, number]; // inclusive x-range on a row
type Span = { startY: number; endY: number; intervals: Interval[] };

function parsePoints(input: string): Point[] {
  if (!input.trim()) return [];
  return input.trim().split(/\n+/).map((line) => {
    const [xStr, yStr] = line.split(",");
    const x = Number.parseInt(xStr, 10);
    const y = Number.parseInt(yStr, 10);
    if (Number.isNaN(x) || Number.isNaN(y)) {
      throw new Error(`Bad coordinate: ${line}`);
    }
    return { x, y };
  });
}

function rectangleArea(a: Point, b: Point): bigint {
  // +1 because the tiles themselves are part of the rectangle.
  const width = BigInt(Math.abs(a.x - b.x) + 1);
  const height = BigInt(Math.abs(a.y - b.y) + 1);
  return width * height;
}

export function largestRectangleArea(points: Point[]): bigint {
  if (points.length < 2) return 0n;
  let best = 0n;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const area = rectangleArea(points[i], points[j]);
      if (area > best) best = area;
    }
  }
  return best;
}

// --- Part 2 helpers: polygon filling via row intervals --------------------

type VerticalEdge = { x: number; y1: number; y2: number };

function buildEdges(points: Point[]): {
  verticals: VerticalEdge[];
  horizontals: Map<number, Interval[]>;
  yValues: number[];
} {
  const verticals: VerticalEdge[] = [];
  const horizontals = new Map<number, Interval[]>();
  const yValues = new Set<number>();

  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    yValues.add(a.y);
    // Every edge is axis-aligned per the prompt.
    if (a.x === b.x) {
      const y1 = Math.min(a.y, b.y);
      const y2 = Math.max(a.y, b.y);
      verticals.push({ x: a.x, y1, y2 });
    } else if (a.y === b.y) {
      const y = a.y;
      const start = Math.min(a.x, b.x);
      const end = Math.max(a.x, b.x);
      const row = horizontals.get(y) ?? [];
      row.push([start, end]);
      horizontals.set(y, row);
    } else {
      throw new Error("Edges must be horizontal or vertical");
    }
  }

  return { verticals, horizontals, yValues: Array.from(yValues).sort((a, b) => a - b) };
}

// Merge overlapping/adjacent intervals so lookups are O(k) with small k.
function mergeIntervals(list: Interval[]): Interval[] {
  if (list.length === 0) return [];
  const sorted = list.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: Interval[] = [];
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1];
    if (!last || start > last[1] + 1) {
      merged.push([start, end]);
    } else {
      last[1] = Math.max(last[1], end);
    }
  }
  return merged;
}

function intervalsFromVerticals(y: number, verticals: VerticalEdge[]): Interval[] {
  const xs: number[] = [];
  for (const edge of verticals) {
    // Classic scanline trick: include the lower endpoint, exclude the upper,
    // so we don't double-count vertices where two edges meet.
    if (y >= edge.y1 && y < edge.y2) {
      xs.push(edge.x);
    }
  }
  xs.sort((a, b) => a - b);
  if (xs.length % 2 !== 0) {
    throw new Error(`Unpaired scanline crossings at y=${y}`);
  }
  const spans: Interval[] = [];
  for (let i = 0; i < xs.length; i += 2) {
    spans.push([xs[i], xs[i + 1]]);
  }
  return spans;
}

function spanContains(spanIntervals: Interval[], startX: number, endX: number): boolean {
  for (const [s, e] of spanIntervals) {
    if (startX >= s && endX <= e) return true;
  }
  return false;
}

function buildSpans(points: Point[]): Span[] {
  const { verticals, horizontals, yValues } = buildEdges(points);
  const spans: Span[] = [];
  const cache = new Map<number, Interval[]>();

  const getVerticalIntervals = (y: number): Interval[] => {
    if (!cache.has(y)) cache.set(y, intervalsFromVerticals(y, verticals));
    return cache.get(y)!;
  };

  for (let idx = 0; idx < yValues.length; idx++) {
    const y = yValues[idx];
    const withHoriz = mergeIntervals([
      ...getVerticalIntervals(y),
      ...(horizontals.get(y) ?? []),
    ]);
    spans.push({ startY: y, endY: y, intervals: withHoriz });

    const nextY = yValues[idx + 1];
    if (nextY !== undefined && nextY > y + 1) {
      // Between vertex rows nothing changes, so one span covers the gap.
      const gapIntervals = getVerticalIntervals(y + 1);
      spans.push({ startY: y + 1, endY: nextY - 1, intervals: gapIntervals });
    }
  }

  // Spans are already in ascending order; no overlaps.
  return spans;
}

function rectangleFits(
  x1: number,
  x2: number,
  y1: number,
  y2: number,
  spans: Span[],
): boolean {
  for (const span of spans) {
    if (span.endY < y1) continue;
    if (span.startY > y2) break;
    if (!spanContains(span.intervals, x1, x2)) return false;
  }
  return true;
}

export function largestGreenRectangle(points: Point[]): bigint {
  if (points.length < 2) return 0n;
  const spans = buildSpans(points);
  let best = 0n;

  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const minX = Math.min(points[i].x, points[j].x);
      const maxX = Math.max(points[i].x, points[j].x);
      const minY = Math.min(points[i].y, points[j].y);
      const maxY = Math.max(points[i].y, points[j].y);
      if (!rectangleFits(minX, maxX, minY, maxY, spans)) continue;
      const area = rectangleArea(points[i], points[j]);
      if (area > best) best = area;
    }
  }

  return best;
}

export const day09: Day = {
  day: 9,
  part1(input: string): bigint {
    const points = parsePoints(input);
    return largestRectangleArea(points);
  },
  part2(input: string): bigint {
    const points = parsePoints(input);
    return largestGreenRectangle(points);
  },
};

export default day09;
