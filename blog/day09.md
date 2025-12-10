# Day 09 — Rectangles on a Tiled Floor

Red tiles mark corners; green tiles fill edges and interior of an orthogonal loop.

## Part 1: Any Red-to-Red Rectangle
- Any two red tiles define an axis-aligned rectangle.
- Inclusive area is `(abs(dx)+1) * (abs(dy)+1)` because corners count.
- Brute-force all red pairs; track the maximum (BigInt for safety).

## Part 2: Only Red/Green Inside
We must ensure every tile inside/border is red or green. The red path traces an orthogonal polygon; consecutive reds connect by green lines, and the interior is green.

### Scanline Filling
- Collect vertical edges from consecutive red points.
- For any row `y`, find x-crossings of those edges (scanline). Crossings come in pairs; fill the intervals between pairs.
- Rows between vertex y-levels share the same filled intervals; store them as spans (`startY..endY`, with x-intervals).

### Checking Rectangles
- For each red/red pair, get `[x1,x2]` and `[y1,y2]`.
- For every span intersecting `[y1,y2]`, check that `[x1,x2]` is contained in one of the span’s filled intervals.
- If all spans agree, the rectangle is valid; compute its area and keep the best.

## Why it works
Scanlines avoid materializing a huge grid; intervals summarize filled tiles per row range. Validating a rectangle becomes a few interval containment checks, keeping the O(n²) corner pairs tractable.
