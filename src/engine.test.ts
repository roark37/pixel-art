import { expect, test } from "vitest";
import { applyTool, clearCanvas, createCanvas, paintCell } from "./engine";

test("pencil changes only the chosen cell", () => {
  const grid = createCanvas(2);
  paintCell(grid, 1, 0, "red");
  expect(grid).toEqual([[null, null], ["red", null]]);
});

test("eraser makes one painted cell transparent", () => {
  const grid = createCanvas(2);
  clearCanvas(grid, "red");
  paintCell(grid, 0, 1, null);
  expect(grid).toEqual([["red", null], ["red", "red"]]);
});

test("paint fills both empty and previously painted cells", () => {
  const grid = createCanvas(2);
  paintCell(grid, 0, 1, "red");
  clearCanvas(grid, "blue");
  expect(grid).toEqual([["blue", "blue"], ["blue", "blue"]]);
});

test("clear restores transparency to the entire canvas", () => {
  const grid = createCanvas(2);
  clearCanvas(grid, "blue");
  clearCanvas(grid);
  expect(grid).toEqual([[null, null], [null, null]]);
});

test("pencil connects sparse drag events along a diagonal", () => {
  const grid = createCanvas(3);
  const start = { row: 2, column: 0 };
  applyTool(grid, "pencil", "red", start);
  applyTool(grid, "pencil", "red", { row: 0, column: 2 }, start);
  expect(grid).toEqual([
    [null, null, "red"],
    [null, "red", null],
    ["red", null, null],
  ]);
});

test("eraser clears a continuous stroke regardless of the selected color", () => {
  const grid = createCanvas(3);
  clearCanvas(grid, "blue");
  const start = { row: 1, column: 0 };
  applyTool(grid, "eraser", "red", start);
  applyTool(grid, "eraser", "red", { row: 1, column: 2 }, start);
  expect(grid).toEqual([
    ["blue", "blue", "blue"],
    [null, null, null],
    ["blue", "blue", "blue"],
  ]);
});

test("paint replaces the whole grid from one click", () => {
  const grid = createCanvas(2);
  paintCell(grid, 0, 0, "blue");
  applyTool(grid, "paint", "red", { row: 1, column: 1 });
  expect(grid).toEqual([["red", "red"], ["red", "red"]]);
});
