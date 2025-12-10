# Day 06 — Reading a 2D Worksheet

The input is a 2D sheet: numbers on the first rows, operators on the last row, separated by blank columns.

## Intuition
- A “problem” is a slice of columns that isn’t entirely blank.
- Once you find slices, reading is straightforward: either left-to-right (part 1) or column-wise (part 2).

## Algorithm
1. Pad rows to equal length. Scan columns to find contiguous blocks that contain any non-space character; these are slices.
2. Part 1: in each slice, trim and parse each number row, apply the operator (`+` or `*`), sum results.
3. Part 2: treat each column inside a slice as one digit, read digits top-to-bottom (top row = most significant), build numbers, then apply the operator.

## Why it works
Blank columns are clean separators. Isolating slices first turns a messy grid into small, regular subproblems. Column-wise reading is just a rotated view of the same data.
