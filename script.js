const canvas = document.getElementById("grid");
const ctx = canvas.getContext("2d");

const rows = 20;
const cols = 20;
const cellSize = canvas.width / cols;

let grid = Array.from({ length: rows }, () => Array(cols).fill(0)); // 0 = empty, 1 = wall
let start = [0, 0];
let end = [rows - 1, cols - 1];
let dragging = null;

// Utility: Check bounds
function inBounds(r, c) {
  return r >= 0 && r < rows && c >= 0 && c < cols;
}

// Utility: Draw a single cell
function drawCell(r, c, color) {
  ctx.fillStyle = color;
  ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
  ctx.strokeStyle = "gray";
  ctx.strokeRect(c * cellSize, r * cellSize, cellSize, cellSize);
}

// Draw entire grid
function drawGrid() {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === start[0] && c === start[1]) drawCell(r, c, "green");
      else if (r === end[0] && c === end[1]) drawCell(r, c, "red");
      else drawCell(r, c, grid[r][c] === 1 ? "black" : "white");
    }
  }
}

// Mouse events
canvas.addEventListener("mousedown", (e) => {
  const c = Math.floor(e.offsetX / cellSize);
  const r = Math.floor(e.offsetY / cellSize);
  if (!inBounds(r, c)) return;

  if (r === start[0] && c === start[1]) dragging = "start";
  else if (r === end[0] && c === end[1]) dragging = "end";
});

canvas.addEventListener("mousemove", (e) => {
  if (!dragging) return;
  const c = Math.floor(e.offsetX / cellSize);
  const r = Math.floor(e.offsetY / cellSize);
  if (!inBounds(r, c) || grid[r][c] === 1) return;

  if (dragging === "start") start = [r, c];
  else if (dragging === "end") end = [r, c];

  drawGrid();
});

canvas.addEventListener("mouseup", () => dragging = null);
canvas.addEventListener("mouseleave", () => dragging = null);

canvas.addEventListener("click", (e) => {
  const c = Math.floor(e.offsetX / cellSize);
  const r = Math.floor(e.offsetY / cellSize);
  if (!inBounds(r, c)) return;

  if ((r === start[0] && c === start[1]) || (r === end[0] && c === end[1])) return;
  grid[r][c] = grid[r][c] === 0 ? 1 : 0;
  drawGrid();
});

// Animation helper
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// BFS Algorithm
async function bfs() {
  drawGrid();
  const queue = [start];
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const prev = Array.from({ length: rows }, () => Array(cols).fill(null));
  visited[start[0]][start[1]] = true;

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    if (r === end[0] && c === end[1]) break;

    for (const [dr, dc] of [[1,0],[0,1],[-1,0],[0,-1]]) {
      const nr = r + dr, nc = c + dc;
      if (inBounds(nr, nc) && !visited[nr][nc] && grid[nr][nc] === 0) {
        queue.push([nr, nc]);
        visited[nr][nc] = true;
        prev[nr][nc] = [r, c];
        if (!(nr === end[0] && nc === end[1])) {
          drawCell(nr, nc, "lightblue");
          await sleep(30);
        }
      }
    }
  }

  await drawPath(prev, "yellow");
}

// DFS Algorithm
async function dfs() {
  drawGrid();
  const stack = [start];
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const prev = Array.from({ length: rows }, () => Array(cols).fill(null));
  visited[start[0]][start[1]] = true;

  while (stack.length > 0) {
    const [r, c] = stack.pop();
    if (r === end[0] && c === end[1]) break;

    for (const [dr, dc] of [[1,0],[0,1],[-1,0],[0,-1]]) {
      const nr = r + dr, nc = c + dc;
      if (inBounds(nr, nc) && !visited[nr][nc] && grid[nr][nc] === 0) {
        stack.push([nr, nc]);
        visited[nr][nc] = true;
        prev[nr][nc] = [r, c];
        if (!(nr === end[0] && nc === end[1])) {
          drawCell(nr, nc, "lightgreen");
          await sleep(30);
        }
      }
    }
  }

  await drawPath(prev, "orange");
}

// Draw path from end to start
async function drawPath(prev, color) {
  let node = end;
  while (node) {
    const [r, c] = node;
    if (!(r === start[0] && c === start[1]) && !(r === end[0] && c === end[1])) {
      drawCell(r, c, color);
      await sleep(30);
    }
    node = prev[r][c];
  }
}

// Public functions
function runBFS() { bfs(); }
function runDFS() { dfs(); }
function resetGrid() { drawGrid(); }
function clearPath() { drawGrid(); }

drawGrid();
