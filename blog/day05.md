# Day 05 — Counting Coverage with Intervals

We’re given ranges of “fresh” IDs and need counts of what’s covered.

## Intuition
- Overlaps don’t add new coverage; merging them first makes counting trivial.
- Once merged, each interval contributes `(end - start + 1)` IDs.

## Algorithm
1. Parse intervals, sort by start.
2. Sweep and merge when the next interval overlaps or touches the current.
3. Sum lengths of merged intervals (use BigInt if values are huge).

## Why it works
Intervals are 1D; merging collapses all redundancy. The sweep is O(n log n) for sorting and O(n) to merge, far faster than checking every ID.
