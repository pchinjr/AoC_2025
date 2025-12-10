# Day 07 — Tachyon Beams as a Frontier Sweep

Beams fall row-by-row and can split. Track “which columns are lit on this row” rather than every beam individually.

## Intuition
- Each row’s active columns form a frontier.
- Splitters spawn left/right beams; beams in the same column merge automatically.

## Algorithm
1. Find the start column. Initialize `frontier = {start}`.
2. For each row:
   - Look at the cell below each active column.
   - If splitter: add `col-1` and `col+1` to the next frontier; count the split.
   - Else: carry the column straight down.
   - Deduplicate columns (use a set).
3. Part 2: track counts per column (`Map<col, bigint>`), splitting counts instead of just presence. Any beam exiting the grid adds to the exit total.

## Why it works
Progressing row-by-row collapses the 2D simulation into simple set/map updates. Merging columns keeps state minimal; splitting only doubles a few entries, so the method stays linear in grid size.
