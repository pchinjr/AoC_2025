# Day 02 — Patterned Numbers

We need numbers that follow repeating patterns. Brute-forcing all numbers is hopeless; instead, generate exactly what the pattern allows.

## Intuition
- A pattern like “abc” repeated means valid numbers are `abc`, `abcabc`, `abcabcabc`, etc.
- There are very few such candidates for a given length target, so enumerate them directly.
- In part 2, multiple ranges can overlap; merging intervals avoids double-counting.

## Algorithm
1. Parse each pattern and emit the small set of candidate numbers it can produce.
2. Check each candidate against the rules; collect valid IDs.
3. For range-based counting, sort intervals and merge overlapping/adjacent ones, then sum their lengths.

## Why it works
Generating the constrained set beats exploring the entire number space. Interval merging keeps coverage counting O(n log n) instead of expanding every element.
