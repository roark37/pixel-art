// Each row contains one entry per pixel. Empty pixels are transparent.
export type Grid = (string | null)[][];

export function createCanvas(size: number): Grid {
  const grid: Grid = [];
  for (let row = 0; row < size; row++) {
    grid.push(Array(size).fill(null));
  }
  return grid;
}

export function paintCell(grid: Grid, row: number, column: number, color: string | null) {
  grid[row][column] = color;
}

export function clearCanvas(grid: Grid, color: string | null = null) {
  for (const row of grid) {
    row.fill(color);
  }
}
