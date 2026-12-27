export type Layer = "hair" | "bun" | "needleLeft" | "needleRight" | "glasses";

export type Shape = {
  layer: Layer;
  polygons: Float64Array[];
};

export const VIEW_BOX = 512;
export const BUN_CENTER = { x: 256, y: 132 };

const CURVE_STEPS = 12;

const PATHS: Record<Layer, string> = {
  needleLeft:
    "M126.7 103.3C123.1 106.5 118.4 108.5 113.2 108.5C102.1 108.5 93.16 99.52 93.16 88.44C93.16 77.36 102.1 68.38 113.2 68.38C122.8 68.38 130.9 75.16 132.8 84.2L161 93.22C158.4 99.36 156.5 105.8 155.2 112.4ZM355.9 155.8L363.5 158.2L397.1 177.1L395.7 181.5L357.4 177.3L349.4 174.8C352.2 168.7 354.4 162.4 355.9 155.8Z",
  needleRight:
    "M356.8 112.4C355.5 105.8 353.6 99.36 351 93.22L379.2 84.2C381.1 75.16 389.2 68.38 398.8 68.38C409.9 68.38 418.8 77.36 418.8 88.44C418.8 99.52 409.9 108.5 398.8 108.5C393.6 108.5 388.9 106.5 385.3 103.3ZM162.6 174.8L154.6 177.3L116.3 181.5L114.9 177.1L148.5 158.2L156.1 155.8C157.6 162.4 159.8 168.7 162.6 174.8Z",
  bun: "M332 84.5Q276.9 83.3 235.3 102.2Q197.3 119.5 169.1 154.3C167.3 147.2 166.3 139.8 166.3 132.1C166.3 82.57 206.5 42.42 256 42.42C288 42.42 316.2 59.22 332 84.5ZM261.3 105Q288.9 124.3 302.2 147.7Q311.7 164.4 316.6 187.1Q288.1 180.5 256 180.5Q219.1 180.5 186.9 189.3C181.5 182.8 177 175.5 173.6 167.6Q201.6 130.5 240.2 113Q250.3 108.4 261.3 105ZM345.7 132.1C345.7 152 339.2 170.3 328.3 185.2Q323 160.3 312.5 141.9Q299.8 119.7 276 101.2Q304.5 95.03 338.3 96.51C343.1 107.4 345.7 119.5 345.7 132.1Z",
  hair: "M256 193.5C378.7 193.5 454.2 271.3 454.2 375.2C454.2 441.3 425.9 483.7 381.1 483.7L364 483.7C385.8 456.9 398.8 420.2 398.8 376.4C398.8 362.2 391.7 352.8 376.4 350.4C338.6 344.5 300.8 328 272.5 292.6C263.1 280.8 248.9 280.8 239.5 292.6C211.2 328 173.4 344.5 135.6 350.4C120.3 352.8 113.2 362.2 113.2 376.4C113.2 420.2 126.2 456.9 148 483.7L130.9 483.7C86.08 483.7 57.76 441.3 57.76 375.2C57.76 271.3 133.3 193.5 256 193.5Z",
  glasses:
    "M383.4 422.4C383.4 455.6 356.5 482.6 323.3 482.6C294.1 482.6 269.7 461.8 264.2 434.2L247.8 434.2C242.3 461.8 217.9 482.6 188.7 482.6C155.5 482.6 128.6 455.6 128.6 422.4C128.6 389.1 155.5 362.2 188.7 362.2C217.9 362.2 242.3 383 247.8 410.6L264.2 410.6C269.7 383 294.1 362.2 323.3 362.2C356.5 362.2 383.4 389.1 383.4 422.4ZM225.3 422.4C225.3 402.2 208.9 385.8 188.7 385.8C168.5 385.8 152.2 402.2 152.2 422.4C152.2 442.6 168.5 459 188.7 459C208.9 459 225.3 442.6 225.3 422.4ZM359.8 422.4C359.8 402.2 343.5 385.8 323.3 385.8C303.1 385.8 286.7 402.2 286.7 422.4C286.7 442.6 303.1 459 323.3 459C343.5 459 359.8 442.6 359.8 422.4Z",
};

function flatten(path: string): Float64Array[] {
  const tokens = path.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? [];
  const polygons: Float64Array[] = [];
  let points: number[] = [];
  let command = "";
  let index = 0;
  let x = 0;
  let y = 0;

  const next = () => Number(tokens[index++]);
  const close = () => {
    if (points.length >= 6) polygons.push(Float64Array.from(points));
    points = [];
  };

  while (index < tokens.length) {
    if (/[A-Za-z]/.test(tokens[index])) {
      command = tokens[index++];
      if (command === "Z") {
        close();
        continue;
      }
    }
    if (command === "M") {
      close();
      x = next();
      y = next();
      points.push(x, y);
      command = "L";
    } else if (command === "L") {
      x = next();
      y = next();
      points.push(x, y);
    } else if (command === "C") {
      const [x1, y1, x2, y2, x3, y3] = [next(), next(), next(), next(), next(), next()];
      for (let step = 1; step <= CURVE_STEPS; step++) {
        const t = step / CURVE_STEPS;
        const u = 1 - t;
        points.push(
          u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
          u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
        );
      }
      x = x3;
      y = y3;
    } else if (command === "Q") {
      const [x1, y1, x2, y2] = [next(), next(), next(), next()];
      for (let step = 1; step <= CURVE_STEPS; step++) {
        const t = step / CURVE_STEPS;
        const u = 1 - t;
        points.push(u * u * x + 2 * u * t * x1 + t * t * x2, u * u * y + 2 * u * t * y1 + t * t * y2);
      }
      x = x2;
      y = y2;
    } else {
      throw new Error(`Unsupported path command: ${command}`);
    }
  }
  close();
  return polygons;
}

export const SHAPES: Shape[] = (Object.keys(PATHS) as Layer[]).map((layer) => ({
  layer,
  polygons: flatten(PATHS[layer]),
}));

export function faviconSvg(): string {
  const paths = (Object.keys(PATHS) as Layer[]).map((layer) => `<path fill-rule="evenodd" d="${PATHS[layer]}"/>`);
  const style =
    "rect { fill: #fff } path { fill: #000 } @media (prefers-color-scheme: dark) { rect { fill: #000 } path { fill: #fff } }";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_BOX} ${VIEW_BOX}"><title>Gitte</title><style>${style}</style><rect width="${VIEW_BOX}" height="${VIEW_BOX}" rx="104"/><g transform="translate(46 40) scale(0.82)">${paths.join("")}</g></svg>`;
}
