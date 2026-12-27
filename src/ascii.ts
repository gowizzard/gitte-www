import { BUN_CENTER, SHAPES, VIEW_BOX, type Layer } from "./logo";

export const COLS = 100;
export const ROWS = 50;

export type Frame = {
  body: string;
  edge: string;
  accent: string;
  glint: string;
};

type Matrix = [number, number, number, number, number, number];

const CELL_WIDTH = VIEW_BOX / COLS;
const CELL_HEIGHT = VIEW_BOX / ROWS;
const SUBSAMPLES = 4;
const EMPTY_BELOW = 0.12;
const SOLID_FROM = 0.8;

const EDGE = "·:~+=*";
const FILL = "ox*%$@@";
const YARN = "~=+*%";

const coverage: Record<Layer, Float32Array> = {
  hair: new Float32Array(COLS * ROWS),
  bun: new Float32Array(COLS * ROWS),
  needleLeft: new Float32Array(COLS * ROWS),
  needleRight: new Float32Array(COLS * ROWS),
  glasses: new Float32Array(COLS * ROWS),
};

const scanlines = Array.from({ length: ROWS * SUBSAMPLES }, (): number[] => []);
const scratch = new Map<Float64Array, Float64Array>();

function multiply(m: Matrix, n: Matrix): Matrix {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}

function rotateAbout(degrees: number, cx: number, cy: number): Matrix {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return [cos, sin, -sin, cos, cx - cos * cx + sin * cy, cy - sin * cx - cos * cy];
}

function scaleAbout(factor: number, cx: number, cy: number): Matrix {
  return [factor, 0, 0, factor, cx - factor * cx, cy - factor * cy];
}

function pose(time: number): Record<Layer, Matrix> {
  const bob: Matrix = [1, 0, 0, 1, 0, Math.sin(time * 1.1) * 6];
  const sway = rotateAbout(Math.sin(time * 0.7) * 1.6, 256, 420);
  const base = multiply(bob, multiply(sway, scaleAbout(0.94, 256, 263)));
  const knit = Math.sin(time * 2.6) * (0.55 + 0.45 * Math.sin(time * 0.45)) * 5;
  const wobble = rotateAbout(Math.sin(time * 2.6 + 0.8) * 2.5, BUN_CENTER.x, BUN_CENTER.y);
  return {
    hair: base,
    glasses: base,
    bun: multiply(base, wobble),
    needleLeft: multiply(base, rotateAbout(knit, BUN_CENTER.x, BUN_CENTER.y)),
    needleRight: multiply(base, rotateAbout(-knit, BUN_CENTER.x, BUN_CENTER.y)),
  };
}

function rasterize(polygons: Float64Array[], matrix: Matrix, target: Float32Array): void {
  for (const crossings of scanlines) crossings.length = 0;
  for (const polygon of polygons) {
    let points = scratch.get(polygon);
    if (!points) {
      points = new Float64Array(polygon.length);
      scratch.set(polygon, points);
    }
    for (let i = 0; i < polygon.length; i += 2) {
      points[i] = matrix[0] * polygon[i] + matrix[2] * polygon[i + 1] + matrix[4];
      points[i + 1] = matrix[1] * polygon[i] + matrix[3] * polygon[i + 1] + matrix[5];
    }
    for (let i = 0; i < points.length; i += 2) {
      const j = (i + 2) % points.length;
      const y0 = points[i + 1];
      const y1 = points[j + 1];
      const first = Math.max(0, Math.ceil((Math.min(y0, y1) * SUBSAMPLES) / CELL_HEIGHT - 0.5));
      const end = Math.min(scanlines.length, Math.ceil((Math.max(y0, y1) * SUBSAMPLES) / CELL_HEIGHT - 0.5));
      for (let line = first; line < end; line++) {
        const y = ((line + 0.5) * CELL_HEIGHT) / SUBSAMPLES;
        scanlines[line].push(points[i] + ((y - y0) / (y1 - y0)) * (points[j] - points[i]));
      }
    }
  }

  for (let line = 0; line < scanlines.length; line++) {
    const crossings = scanlines[line];
    if (crossings.length < 2) continue;
    crossings.sort((a, b) => a - b);
    const row = Math.floor(line / SUBSAMPLES) * COLS;
    for (let k = 0; k + 1 < crossings.length; k += 2) {
      const from = Math.max(0, crossings[k] / CELL_WIDTH);
      const to = Math.min(COLS, crossings[k + 1] / CELL_WIDTH);
      for (let col = Math.floor(from); col < to; col++) {
        target[row + col] += (Math.min(to, col + 1) - Math.max(from, col)) / SUBSAMPLES;
      }
    }
  }
}

function hash(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(ramp: string, value: number): string {
  return ramp[Math.min(ramp.length - 1, Math.max(0, Math.floor(value * ramp.length)))];
}

export function render(time: number): Frame {
  const matrices = pose(time);
  for (const shape of SHAPES) {
    const target = coverage[shape.layer];
    target.fill(0);
    rasterize(shape.polygons, matrices[shape.layer], target);
  }

  const cycle = time % 6;
  const glintAt = cycle < 1.4 ? -12 + (cycle / 1.4) * (COLS + ROWS * 2 + 24) : -1000;
  const twinkle = Math.floor(time * 5);

  const body: string[] = [];
  const edge: string[] = [];
  const accent: string[] = [];
  const glint: string[] = [];

  for (let row = 0; row < ROWS; row++) {
    let bodyLine = "";
    let edgeLine = "";
    let accentLine = "";
    let glintLine = "";
    for (let col = 0; col < COLS; col++) {
      const cell = row * COLS + col;
      const hair = coverage.hair[cell];
      const bun = coverage.bun[cell];
      const needles = coverage.needleLeft[cell] + coverage.needleRight[cell];
      const glasses = coverage.glasses[cell];
      const total = Math.min(1, hair + bun + needles + glasses);

      if (total < EMPTY_BELOW) continue;
      if (total < SOLID_FROM) {
        edgeLine = edgeLine.padEnd(col) + pick(EDGE, (total - EMPTY_BELOW) / (SOLID_FROM - EMPTY_BELOW));
        continue;
      }

      const shimmer = Math.abs(col + row * 2 - glintAt) < 4.5;
      const flow = 0.5 + 0.5 * Math.sin(col * 0.17 + row * 0.26 - time * 1.5 + 2 * Math.sin(row * 0.15 + time * 0.5));
      const noise = 0.7 * flow + 0.3 * hash(col, row, twinkle);
      if (bun >= hair && bun >= needles && bun >= glasses) {
        accentLine = accentLine.padEnd(col) + pick(YARN, noise);
      } else if (glasses >= hair && glasses >= needles) {
        if (shimmer) glintLine = glintLine.padEnd(col) + "#";
        else bodyLine = bodyLine.padEnd(col) + (noise > 0.35 ? "@" : "$");
      } else if (shimmer && hair > needles) {
        glintLine = glintLine.padEnd(col) + pick(FILL, noise);
      } else {
        bodyLine = bodyLine.padEnd(col) + pick(FILL, noise);
      }
    }
    body.push(bodyLine);
    edge.push(edgeLine);
    accent.push(accentLine);
    glint.push(glintLine);
  }

  return {
    body: body.join("\n").trimEnd(),
    edge: edge.join("\n").trimEnd(),
    accent: accent.join("\n").trimEnd(),
    glint: glint.join("\n").trimEnd(),
  };
}
