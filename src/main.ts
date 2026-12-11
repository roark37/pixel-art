import { clearCanvas, createCanvas, paintCell } from "./engine";
import { hexToRgb } from "./utils";

const canvas = document.querySelector<HTMLCanvasElement>("#drawing")!;
const cursorBlock = document.querySelector<HTMLElement>("#cursor-block")!;
const context = canvas.getContext("2d")!;
const colorInput = document.querySelector<HTMLInputElement>("#color")!;
const toolButtons = document.querySelectorAll<HTMLButtonElement>("button[aria-pressed]");
const grid = createCanvas(canvas.width);
let selectedTool = "pencil";
let selectedColor = hexToRgb(colorInput.value);

// The checkerboard is a CSS background. Empty pixels stay transparent in the PNG.
function render() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  grid.forEach((row, y) => {
    row.forEach((color, x) => {
      if (color !== null) {
        context.fillStyle = color;
        context.fillRect(x, y, 1, 1);
      }
    });
  });
}

colorInput.addEventListener("input", () => {
  selectedColor = hexToRgb(colorInput.value);
  colorInput.parentElement!.style.setProperty("--swatch", selectedColor);
});

for (const button of toolButtons) {
  button.addEventListener("click", () => {
    selectedTool = button.id;
    cursorBlock.hidden = true;
    for (const tool of toolButtons) {
      tool.setAttribute("aria-pressed", String(tool === button));
    }
  });
}

type Cell = { row: number; column: number };
let previous: Cell | null = null;

function cellAt(event: PointerEvent): Cell | null {
  const bounds = canvas.getBoundingClientRect();
  const column = Math.floor((event.clientX - bounds.left) / bounds.width * canvas.width);
  const row = Math.floor((event.clientY - bounds.top) / bounds.height * canvas.height);
  if (row < 0 || row >= canvas.height || column < 0 || column >= canvas.width) {
    return null;
  }
  return { row, column };
}

// The hover block sits above the canvas, so it never changes the saved drawing.
function showCursor(cell: Cell | null) {
  cursorBlock.hidden = cell === null || selectedTool === "paint";
  if (cell !== null && !cursorBlock.hidden) {
    cursorBlock.style.left = (cell.column / canvas.width) * 100 + "%";
    cursorBlock.style.top = (cell.row / canvas.height) * 100 + "%";
  }
}

function drawStroke(cell: Cell | null) {
  if (cell === null) {
    previous = null;
    return;
  }

  const color = selectedTool === "eraser" ? null : selectedColor;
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
  previous = cell;
  render();
}

canvas.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  if (selectedTool === "paint") {
    clearCanvas(grid, selectedColor);
    render();
    return;
  }
  previous = null;
  canvas.setPointerCapture(event.pointerId);
  drawStroke(cellAt(event));
});

canvas.addEventListener("pointermove", (event) => {
  const cell = cellAt(event);
  if (event.pointerType !== "touch") showCursor(cell);
  if (canvas.hasPointerCapture(event.pointerId) && event.buttons === 1 && selectedTool !== "paint") {
    drawStroke(cell);
  }
});

canvas.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "touch") showCursor(cellAt(event));
});

canvas.addEventListener("pointerleave", () => showCursor(null));

canvas.addEventListener("lostpointercapture", () => {
  previous = null;
});

document.querySelector("#clear")!.addEventListener("click", () => {
  if (window.confirm("Clear the canvas?")) {
    clearCanvas(grid);
    render();
  }
});

document.querySelector("#download")!.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "pixel-art.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});
