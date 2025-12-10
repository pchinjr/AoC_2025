# Day 03 — Best Digits with a Monotonic Stack

Pick the lexicographically largest subsequence of fixed length. A greedy “keep the biggest you can” rule solves it.

## Intuition
- When scanning left-to-right, a smaller digit before a larger future digit hurts us.
- If we still have removals left, pop that smaller digit; this is the monotonic stack trick.

## Algorithm
1. Keep a stack (the building answer) and a counter of how many removals remain.
2. For each digit:
   - While the top is smaller and we can still remove, pop.
   - Push the current digit.
3. Trim to the needed length if the stack got too big.

## Why it works
Any earlier smaller digit blocking a larger later one makes the result worse. Popping it when allowed preserves optimality, so the greedy loop is correct and linear-time.
