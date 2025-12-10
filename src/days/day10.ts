import type { Day } from "../types.ts";

/*
 * Day 10: Each line describes one machine.
 *
 * - An indicator diagram in [brackets] gives the target light states, where
 *   '.' = off and '#' = on. All lights start off.
 * - Several buttons in (parentheses) list which light indices they toggle.
 * - Joltage info in {braces} is irrelevant.
 *
 * Pressing a button twice cancels out (toggle-once, toggle-twice = no change),
 * so we only care about whether we press each button 0 or 1 times. That turns
 * the problem into a system of linear equations over GF(2):
 *   A * x = target
 * where A is lights x buttons, x is which buttons we press, and target is the
 * desired on/off pattern. We want the solution with the fewest pressed
 * buttons, i.e., the minimum Hamming weight solution to the linear system.
 *
 * Strategy:
 * 1) Build the matrix with bitmasks (BigInt) for compact GF(2) operations.
 * 2) Gaussian elimination to reduced row-echelon form:
 *    - Find one particular solution (free variables set to 0).
 *    - Collect nullspace basis vectors (one per free variable).
 * 3) Enumerate all combinations of the nullspace basis to find the minimum
 *    Hamming weight solution. With a few dozen buttons this stays tractable,
 *    and the input only has small button counts.
 */

type Machine = {
  targetLights: bigint;
  buttons: bigint[];
  lightCount: number;
  counters: number[];
  counterButtons: number[][];
};
type SolutionSpace = { particular: bigint; basis: bigint[] } | null;

const rhsOffset = (vars: number) => 1n << BigInt(vars);

export function parseMachine(line: string): Machine {
  const diagramMatch = line.match(/\[(.*?)\]/);
  if (!diagramMatch) throw new Error(`Missing diagram: ${line}`);
  const diagram = diagramMatch[1];
  const lightCount = diagram.length;

  let targetLights = 0n;
  for (let i = 0; i < lightCount; i++) {
    if (diagram[i] === "#") {
      targetLights |= 1n << BigInt(i);
    }
  }

  const buttonMatches = line.match(/\(([^)]*)\)/g) ?? [];
  const buttons: bigint[] = buttonMatches.map((chunk) => {
    const inner = chunk.slice(1, -1).trim();
    if (inner.length === 0) return 0n;
    let mask = 0n;
    for (const part of inner.split(",")) {
      const idx = Number.parseInt(part.trim(), 10);
      if (!Number.isInteger(idx)) continue;
      mask |= 1n << BigInt(idx);
    }
    return mask;
  });

  const countersMatch = line.match(/\{([^}]*)\}/);
  const counters = countersMatch
    ? countersMatch[1].split(",").map((v) => Number.parseInt(v.trim(), 10))
    : [];
  const counterButtons = buttonMatches.map((chunk) => {
    const inner = chunk.slice(1, -1).trim();
    if (inner.length === 0) return [];
    return inner.split(",").map((v) => Number.parseInt(v.trim(), 10));
  });

  return { targetLights, buttons, lightCount, counters, counterButtons };
}

function buildMatrix(machine: Machine): bigint[] {
  const rows: bigint[] = [];
  const rhsBit = rhsOffset(machine.buttons.length);

  for (let light = 0; light < machine.lightCount; light++) {
    let row = 0n;
    const lightBit = 1n << BigInt(light);
    machine.buttons.forEach((mask, col) => {
      if (mask & lightBit) row |= 1n << BigInt(col);
    });
    if (machine.targetLights & lightBit) row |= rhsBit;
    rows.push(row);
  }

  return rows;
}

function toRref(rows: bigint[], varCount: number): {
  rows: bigint[];
  pivotRowForCol: number[];
} {
  const pivotRowForCol = Array.from({ length: varCount }, () => -1);
  let r = 0;
  for (let c = 0; c < varCount && r < rows.length; c++) {
    let pivot = r;
    while (pivot < rows.length && ((rows[pivot] >> BigInt(c)) & 1n) === 0n) {
      pivot++;
    }
    if (pivot === rows.length) continue; // no pivot in this column
    [rows[r], rows[pivot]] = [rows[pivot], rows[r]];
    pivotRowForCol[c] = r;

    // Eliminate this column from all other rows.
    for (let i = 0; i < rows.length; i++) {
      if (i === r) continue;
      if (((rows[i] >> BigInt(c)) & 1n) !== 0n) {
        rows[i] ^= rows[r];
      }
    }
    r++;
  }
  return { rows, pivotRowForCol };
}

function extractSolutions(
  rows: bigint[],
  varCount: number,
  pivotRowForCol: number[],
): SolutionSpace {
  const rhsBit = rhsOffset(varCount);
  const rhsMask = rhsBit;
  const coefMask = rhsBit - 1n;

  // Check for inconsistency: 0 = 1 rows.
  for (const row of rows) {
    if ((row & coefMask) === 0n && (row & rhsMask) !== 0n) return null;
  }

  // Identify free columns.
  const freeCols: number[] = [];
  for (let c = 0; c < varCount; c++) {
    if (pivotRowForCol[c] === -1) freeCols.push(c);
  }

  // Particular solution: free vars = 0.
  let particular = 0n;
  for (let c = 0; c < varCount; c++) {
    const rowIdx = pivotRowForCol[c];
    if (rowIdx === -1) continue;
    const row = rows[rowIdx];
    const rhs = (row & rhsMask) !== 0n ? 1n : 0n;
    if (rhs === 1n) particular |= 1n << BigInt(c);
  }

  // Nullspace basis: one vector per free variable.
  const basis: bigint[] = [];
  for (const free of freeCols) {
    let vec = 1n << BigInt(free); // turning this free var on
    for (let c = 0; c < varCount; c++) {
      const rowIdx = pivotRowForCol[c];
      if (rowIdx === -1) continue;
      const row = rows[rowIdx];
      const hasFree = ((row >> BigInt(free)) & 1n) !== 0n;
      if (hasFree) {
        // In row: x_c + x_free + ... = rhs. Flipping the free variable flips x_c.
        vec |= 1n << BigInt(c);
      }
    }
    basis.push(vec);
  }

  return { particular, basis };
}

function bitCount(x: bigint): number {
  let v = x;
  let count = 0;
  while (v) {
    count++;
    v &= v - 1n;
  }
  return count;
}

function minWeightSolution(space: SolutionSpace): number {
  if (!space) return Number.POSITIVE_INFINITY;
  const { particular, basis } = space;
  const k = basis.length;
  let best = Number.POSITIVE_INFINITY;
  const limit = 1 << k;
  for (let mask = 0; mask < limit; mask++) {
    let candidate = particular;
    for (let i = 0; i < k; i++) {
      if ((mask >> i) & 1) candidate ^= basis[i];
    }
    const w = bitCount(candidate);
    if (w < best) best = w;
  }
  return best;
}

function fewestPresses(machine: Machine): number {
  if (machine.buttons.length === 0) {
    return machine.targetLights === 0n ? 0 : Number.POSITIVE_INFINITY;
  }
  const rows = buildMatrix(machine);
  const { rows: rrefRows, pivotRowForCol } = toRref(rows, machine.buttons.length);
  const space = extractSolutions(rrefRows, machine.buttons.length, pivotRowForCol);
  return minWeightSolution(space);
}

function sumPresses(input: string): number {
  return input.trim().split(/\n+/).filter(Boolean).reduce((sum, line) => {
    const machine = parseMachine(line);
    const presses = fewestPresses(machine);
    if (!Number.isFinite(presses)) {
      throw new Error(`Machine is unsolvable: ${line}`);
    }
    return sum + presses;
  }, 0);
}

// --- Part 2: Joltage counters as non-negative integer system --------------

class Fraction {
  num: bigint;
  den: bigint;
  constructor(num: bigint, den: bigint = 1n) {
    if (den === 0n) throw new Error("Division by zero");
    if (den < 0n) {
      num = -num;
      den = -den;
    }
    const g = gcd(BigInt(num), BigInt(den));
    this.num = num / g;
    this.den = den / g;
  }
  static fromNumber(n: number): Fraction {
    return new Fraction(BigInt(n), 1n);
  }
  add(o: Fraction): Fraction {
    return new Fraction(this.num * o.den + o.num * this.den, this.den * o.den);
  }
  sub(o: Fraction): Fraction {
    return new Fraction(this.num * o.den - o.num * this.den, this.den * o.den);
  }
  mul(o: Fraction): Fraction {
    return new Fraction(this.num * o.num, this.den * o.den);
  }
  div(o: Fraction): Fraction {
    return new Fraction(this.num * o.den, this.den * o.num);
  }
}

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    [x, y] = [y, x % y];
  }
  return x === 0n ? 1n : x;
}

type RationalMatrix = Fraction[][];

export function buildCounterMatrix(machine: Machine): {
  matrix: RationalMatrix;
  vars: number;
} {
  const rows = machine.counters.length;
  const cols = machine.counterButtons.length;
  const matrix: RationalMatrix = Array.from({ length: rows }, () =>
    Array.from({ length: cols + 1 }, () => Fraction.fromNumber(0))
  );

  for (let r = 0; r < rows; r++) {
    matrix[r][cols] = Fraction.fromNumber(machine.counters[r]);
  }

  for (let c = 0; c < cols; c++) {
    for (const idx of machine.counterButtons[c]) {
      if (idx >= 0 && idx < rows) {
        matrix[idx][c] = Fraction.fromNumber(1);
      }
    }
  }

  return { matrix, vars: cols };
}

export function rrefFraction(matrix: RationalMatrix, vars: number): {
  matrix: RationalMatrix;
  pivotRowForCol: number[];
  rank: number;
} {
  const rows = matrix.length;
  let r = 0;
  const pivotRowForCol = Array.from({ length: vars }, () => -1);

  for (let c = 0; c < vars && r < rows; c++) {
    let pivot = r;
    while (pivot < rows && matrix[pivot][c].num === 0n) pivot++;
    if (pivot === rows) continue;
    [matrix[r], matrix[pivot]] = [matrix[pivot], matrix[r]];
    const pivotVal = matrix[r][c];
    for (let j = c; j <= vars; j++) {
      matrix[r][j] = matrix[r][j].div(pivotVal);
    }
    for (let i = 0; i < rows; i++) {
      if (i === r) continue;
      const factor = matrix[i][c];
      if (factor.num === 0n) continue;
      for (let j = c; j <= vars; j++) {
        matrix[i][j] = matrix[i][j].sub(factor.mul(matrix[r][j]));
      }
    }
    pivotRowForCol[c] = r;
    r++;
  }

  return { matrix, pivotRowForCol, rank: r };
}

type Equation = { pivotCol: number; rhs: Fraction; coeffs: Map<number, Fraction> };

function buildEquations(
  matrix: RationalMatrix,
  vars: number,
  pivotRowForCol: number[],
): { equations: Equation[]; freeCols: number[] } {
  const freeCols: number[] = [];
  const equations: Equation[] = [];
  for (let c = 0; c < vars; c++) {
    const rowIdx = pivotRowForCol[c];
    if (rowIdx === -1) {
      freeCols.push(c);
      continue;
    }
    const coeffs = new Map<number, Fraction>();
    for (let f = 0; f < vars; f++) {
      if (f === c) continue;
      const entry = matrix[rowIdx][f];
      if (entry.num !== 0n) coeffs.set(f, entry);
    }
    equations.push({
      pivotCol: c,
      rhs: matrix[rowIdx][vars],
      coeffs,
    });
  }
  return { equations, freeCols };
}

function floorFraction(f: Fraction): bigint {
  const q = f.num / f.den;
  // BigInt division floors toward zero; adjust for negative
  return f.num >= 0n || f.num % f.den === 0n ? q : q - 1n;
}

function ceilFraction(f: Fraction): bigint {
  const q = f.num / f.den;
  return f.num % f.den === 0n
    ? q
    : f.num >= 0n
    ? q + 1n
    : q;
}

export function minPressesCounters(machine: Machine): number {
  if (machine.counters.length === 0) return 0;
  const { matrix, vars } = buildCounterMatrix(machine);
  const { matrix: rref, pivotRowForCol, rank } = rrefFraction(matrix, vars);
  const { equations, freeCols } = buildEquations(rref, vars, pivotRowForCol);

  // Check inconsistency: 0 = non-zero rows.
  for (let r = rank; r < rref.length; r++) {
    let allZero = true;
    for (let c = 0; c < vars; c++) {
      if (rref[r][c].num !== 0n) {
        allZero = false;
        break;
      }
    }
    if (allZero && rref[r][vars].num !== 0n) {
      return Number.POSITIVE_INFINITY;
    }
  }

  if (freeCols.length === 0) {
    // Fully determined: x = rhs
    let total = 0;
    for (const eq of equations) {
      if (eq.coeffs.size > 0) continue; // shouldn't happen in full rank
      if (eq.rhs.den !== 1n || eq.rhs.num < 0n) return Number.POSITIVE_INFINITY;
      total += Number(eq.rhs.num);
    }
    return total;
  }

  let best = Number.POSITIVE_INFINITY;
  const assignments = Array<number>(freeCols.length).fill(0);
  const totalCounterSum = machine.counters.reduce((a, b) => a + b, 0);

  const dfs = (idx: number) => {
    if (idx === freeCols.length) {
      let total = 0;
      const pivotValues: number[] = [];
      for (const eq of equations) {
        let value = eq.rhs;
        for (let i = 0; i < freeCols.length; i++) {
          const coeff = eq.coeffs.get(freeCols[i]);
          if (!coeff) continue;
          value = value.sub(coeff.mul(Fraction.fromNumber(assignments[i])));
        }
        if (value.den !== 1n || value.num < 0n) return;
        const intVal = Number(value.num);
        pivotValues.push(intVal);
        total += intVal;
      }
      total += assignments.reduce((a, b) => a + b, 0);
      if (total < best) best = total;
      return;
    }

    // Determine a conservative upper bound for this free variable.
    const currentUsed = assignments.slice(0, idx).reduce((a, b) => a + b, 0);
    let upper = BigInt(totalCounterSum - currentUsed);
    if (best !== Number.POSITIVE_INFINITY) {
      const remainingBest = BigInt(best - currentUsed);
      if (remainingBest < upper) upper = remainingBest;
    }
    if (upper < 0n) upper = 0n;
    const maxIter = upper > 0n ? Number(upper) : 0;
    for (let v = 0; v <= maxIter; v++) {
      assignments[idx] = v;
      const usedSoFar =
        assignments.slice(0, idx + 1).reduce((a, b) => a + b, 0);
      if (usedSoFar >= best) continue;
      dfs(idx + 1);
    }
  };

  dfs(0);
  return best;
}

function sumCounterPresses(input: string): number {
  return input.trim().split(/\n+/).filter(Boolean).reduce((sum, line) => {
    const machine = parseMachine(line);
    const presses = minPressesCounters(machine);
    if (!Number.isFinite(presses)) {
      throw new Error(`Machine is unsolvable: ${line}`);
    }
    return sum + presses;
  }, 0);
}

export const day10: Day = {
  day: 10,
  part1(input: string): number {
    return sumPresses(input);
  },
  part2(input: string): number {
    return sumCounterPresses(input);
  },
};

export default day10;
