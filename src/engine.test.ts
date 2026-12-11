import { expect, test } from "vitest";
import { clearCanvas, createCanvas, paintCell } from "./engine";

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
