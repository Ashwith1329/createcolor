import { describe, expect, it } from "vitest";

import { buildLineAlpha, fitSize, floodFill, normalizeHex } from "@/lib/colouring/engine";

const W = 20;
const H = 20;
const RED = [255, 0, 0, 255] as const;

/** A 20x20 page with a black square outline from (5,5) to (14,14). */
function boxPage() {
  const line = new Uint8Array(W * H);
  for (let i = 5; i <= 14; i++) {
    line[5 * W + i] = 255;
    line[14 * W + i] = 255;
    line[i * W + 5] = 255;
    line[i * W + 14] = 255;
  }
  return { line, paint: new Uint8ClampedArray(W * H * 4) };
}

const alphaAt = (paint: Uint8ClampedArray, x: number, y: number) => paint[(y * W + x) * 4 + 3];

describe("paint bucket", () => {
  it("colours the tapped region and stays inside its outline", () => {
    const { line, paint } = boxPage();
    const count = floodFill(paint, line, W, H, 10, 10, RED, { grow: 0 });
    expect(count).toBe(8 * 8);
    expect(alphaAt(paint, 6, 6)).toBe(255);
    expect(alphaAt(paint, 13, 13)).toBe(255);
    expect(alphaAt(paint, 2, 2)).toBe(0);
    expect(alphaAt(paint, 16, 10)).toBe(0);
  });

  it("never leaks past the outline even when creeping under its edge", () => {
    const { line, paint } = boxPage();
    floodFill(paint, line, W, H, 10, 10, RED, { grow: 2 });
    expect(alphaAt(paint, 5, 10)).toBe(255);
    expect(alphaAt(paint, 4, 10)).toBe(0);
    expect(alphaAt(paint, 15, 10)).toBe(0);
  });

  it("does nothing when the outline itself is tapped or the colour is already there", () => {
    const { line, paint } = boxPage();
    expect(floodFill(paint, line, W, H, 5, 10, RED)).toBe(0);
    expect(floodFill(paint, line, W, H, 10, 10, RED)).toBeGreaterThan(0);
    expect(floodFill(paint, line, W, H, 10, 10, RED)).toBe(0);
  });

  it("stops at a differently coloured brush stroke", () => {
    const { line, paint } = boxPage();
    for (let y = 6; y <= 13; y++) paint.set([0, 0, 255, 255], (y * W + 10) * 4);
    floodFill(paint, line, W, H, 7, 8, RED, { grow: 0 });
    expect(alphaAt(paint, 9, 8)).toBe(255);
    expect(paint[(8 * W + 9) * 4]).toBe(255);
    expect(paint[(8 * W + 10) * 4 + 2]).toBe(255);
    expect(alphaAt(paint, 12, 8)).toBe(0);
  });
});

describe("page helpers", () => {
  it("reads black lines as walls and white paper as empty", () => {
    const px = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255, 0, 0, 0, 0]);
    expect(Array.from(buildLineAlpha(px, 3))).toEqual([255, 0, 0]);
  });

  it("fits a picture without changing its proportions", () => {
    expect(fitSize(2000, 1000)).toEqual({ width: 1000, height: 500 });
    expect(fitSize(300, 600)).toEqual({ width: 500, height: 1000 });
  });

  it("accepts short and long HEX colours and rejects anything else", () => {
    expect(normalizeHex("f80")).toBe("#ff8800");
    expect(normalizeHex("#12ABef")).toBe("#12abef");
    expect(normalizeHex("blue")).toBeNull();
  });
});
