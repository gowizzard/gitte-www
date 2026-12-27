import { expect, test } from "bun:test";
import { COLS, ROWS, render } from "../src/ascii";

test("logo layers stay inside the grid and are safe for the HTML template", () => {
  for (const time of [0, 0.6, 1.4, 3, 5.9, 6.7]) {
    for (const layer of Object.values(render(time))) {
      expect(layer).not.toMatch(/[<>&]| +$/m);
      const lines = layer.split("\n");
      expect(lines.length).toBeLessThanOrEqual(ROWS);
      expect(lines.every((line) => line.length <= COLS)).toBe(true);
    }
  }
});

test("reusing scanlines does not retain previous frames", () => {
  const first = render(0);
  expect(first.glint).toBe("");
  expect(render(0.6).glint).toContain("@");
  expect(render(0)).toEqual(first);
});
