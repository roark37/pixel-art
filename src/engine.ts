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

export type Cell = { row: number; column: number };
export type Tool = "pencil" | "eraser" | "paint";

export function applyTool(
  grid: Grid,
  tool: Tool,
  selectedColor: string,
  cell: Cell,
  previous: Cell | null = null,
): void {
  if (tool === "paint") {
    clearCanvas(grid, selectedColor);
    return;
  }

  const color = tool === "eraser" ? null : selectedColor;
  const start = previous ?? cell;
  const rows = cell.row - start.row;
  const columns = cell.column - start.column;
  // Fast drags can skip pointer events. Paint the cells between events too.
  const steps = Math.max(1, Math.abs(rows), Math.abs(columns));
  for (let step = 1; step <= steps; step++) {
    const row = start.row + Math.round(rows * step / steps);
    const column = start.column + Math.round(columns * step / steps);
    paintCell(grid, row, column, color);
  }
}
