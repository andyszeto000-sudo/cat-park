import { Coord } from './types';

/**
 * Normalize polyomino coordinates so minX = 0 and minY = 0,
 * sorted canonically by (y, x).
 */
export function normalizeCells(cells: Coord[]): Coord[] {
  let minX = Infinity;
  let minY = Infinity;
  for (const [x, y] of cells) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
  }
  const shifted: Coord[] = cells.map(([x, y]) => [x - minX, y - minY]);
  shifted.sort((a, b) => (a[1] !== b[1] ? a[1] - b[1] : a[0] - b[0]));
  return shifted;
}

/**
 * Rotate cells 90 degrees clockwise `times` times (0..3).
 */
export function rotateCells(cells: Coord[], times = 1): Coord[] {
  const steps = ((times % 4) + 4) % 4;
  let result = cells.map(([x, y]): Coord => [x, y]);
  for (let i = 0; i < steps; i++) {
    result = result.map(([x, y]): Coord => [-y, x]);
  }
  return normalizeCells(result);
}

/**
 * Flip cells horizontally (axis = 'x') or vertically (axis = 'y').
 */
export function flipCells(cells: Coord[], axis: 'x' | 'y' = 'x'): Coord[] {
  const result: Coord[] =
    axis === 'x'
      ? cells.map(([x, y]) => [-x, y])
      : cells.map(([x, y]) => [x, -y]);
  return normalizeCells(result);
}

/**
 * Apply flip + rotation transform from base cells.
 */
export function transformCells(
  baseCells: Coord[],
  rotation: number,
  flippedX: boolean,
  flippedY: boolean
): Coord[] {
  let cells = baseCells;
  if (flippedX) cells = flipCells(cells, 'x');
  if (flippedY) cells = flipCells(cells, 'y');
  if (rotation % 4 !== 0) cells = rotateCells(cells, rotation);
  return normalizeCells(cells);
}

/**
 * Canonical string key for deduplicating orientations.
 */
export function cellsKey(cells: Coord[]): string {
  return normalizeCells(cells)
    .map(([x, y]) => `${x},${y}`)
    .join('|');
}

/**
 * Bounding box { width, height } of normalized cells.
 */
export function getBoundingBox(cells: Coord[]): { width: number; height: number } {
  const norm = normalizeCells(cells);
  let maxX = 0;
  let maxY = 0;
  for (const [x, y] of norm) {
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return { width: maxX + 1, height: maxY + 1 };
}

export interface OrientationVariant {
  cells: Coord[];
  rotation: number;
  flippedX: boolean;
  flippedY: boolean;
}

/**
 * Enumerate all unique geometric orientations (up to 8: 4 rotations x 2 flips).
 */
export function getUniqueOrientations(baseCells: Coord[]): OrientationVariant[] {
  const seen = new Set<string>();
  const variants: OrientationVariant[] = [];

  for (const flippedX of [false, true]) {
    for (let rotation = 0; rotation < 4; rotation++) {
      const cells = transformCells(baseCells, rotation, flippedX, false);
      const key = cellsKey(cells);
      if (!seen.has(key)) {
        seen.add(key);
        variants.push({ cells, rotation, flippedX, flippedY: false });
      }
    }
  }
  return variants;
}
