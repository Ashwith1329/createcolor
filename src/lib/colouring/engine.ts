/**
 * Pure pixel helpers for the colouring canvas. No DOM access, so they run in tests.
 */
export type Rgba = readonly [number, number, number, number];

/** Long side, in pixels, of every drawing surface. */
export const CANVAS_LONG_SIDE = 1000;

export function normalizeHex(input: string): string | null {
  const value = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(value)) {
    return `#${value
      .split("")
      .map((c) => c + c)
      .join("")
      .toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(value)) return `#${value.toLowerCase()}`;
  return null;
}

export function hexToRgba(hex: string): Rgba {
  const value = (normalizeHex(hex) ?? "#000000").slice(1);
  const n = Number.parseInt(value, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

/** Scales a picture to the canvas long side without changing its proportions. */
export function fitSize(width: number, height: number, longSide = CANVAS_LONG_SIDE) {
  const w = width > 0 ? width : longSide;
  const h = height > 0 ? height : longSide;
  const scale = longSide / Math.max(w, h);
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  };
}

/**
 * Turns a picture's RGBA pixels into a "how dark is the line here" map:
 * 0 for white paper, 255 for a solid black outline.
 */
export function buildLineAlpha(rgba: Uint8ClampedArray, pixelCount: number): Uint8Array {
  const out = new Uint8Array(pixelCount);
  for (let i = 0; i < pixelCount; i++) {
    const p = i * 4;
    const lum =
      0.299 * (rgba[p] as number) + 0.587 * (rgba[p + 1] as number) + 0.114 * (rgba[p + 2] as number);
    const darkness = ((255 - lum) * (rgba[p + 3] as number)) / 255;
    // Ignore paper grain and compression noise.
    out[i] = darkness < 14 ? 0 : Math.round(darkness);
  }
  return out;
}

export type FillOptions = {
  /** How different a painted pixel may be from the tapped one and still be filled (0-255). */
  tolerance?: number;
  /** Line darkness at or above which a pixel is an outline the fill cannot cross. */
  wall?: number;
  /** Pixels the fill creeps under the outline's soft edge, so no white halo is left. */
  grow?: number;
};

/**
 * Scanline flood fill on the paint layer, bounded by the outline map.
 * Mutates `paint` and returns how many pixels were coloured (0 when nothing changed).
 */
export function floodFill(
  paint: Uint8ClampedArray,
  lineAlpha: Uint8Array,
  width: number,
  height: number,
  startX: number,
  startY: number,
  color: Rgba,
  options: FillOptions = {},
): number {
  const tolerance = options.tolerance ?? 48;
  const wall = options.wall ?? 72;
  const grow = options.grow ?? 2;
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return 0;

  const total = width * height;
  const start = sy * width + sx;
  if ((lineAlpha[start] as number) >= wall) return 0;

  const s4 = start * 4;
  const r0 = paint[s4] as number;
  const g0 = paint[s4 + 1] as number;
  const b0 = paint[s4 + 2] as number;
  const a0 = paint[s4 + 3] as number;
  const [r, g, b, a] = color;
  if (r0 === r && g0 === g && b0 === b && a0 === a) return 0;

  const visited = new Uint8Array(total);
  const filled = new Int32Array(total);
  let count = 0;

  const matches = (i: number) => {
    if (visited[i] !== 0 || (lineAlpha[i] as number) >= wall) return false;
    const p = i * 4;
    return (
      Math.abs((paint[p] as number) - r0) <= tolerance &&
      Math.abs((paint[p + 1] as number) - g0) <= tolerance &&
      Math.abs((paint[p + 2] as number) - b0) <= tolerance &&
      Math.abs((paint[p + 3] as number) - a0) <= tolerance
    );
  };

  const stack: number[] = [start];
  while (stack.length > 0) {
    const i = stack.pop() as number;
    if (!matches(i)) continue;
    const y = (i / width) | 0;
    const rowStart = y * width;
    const rowEnd = rowStart + width - 1;
    let left = i;
    while (left > rowStart && matches(left - 1)) left--;
    let right = i;
    while (right < rowEnd && matches(right + 1)) right++;
    let upOpen = false;
    let downOpen = false;
    for (let j = left; j <= right; j++) {
      visited[j] = 1;
      filled[count++] = j;
      if (y > 0) {
        if (matches(j - width)) {
          if (!upOpen) stack.push(j - width);
          upOpen = true;
        } else upOpen = false;
      }
      if (y < height - 1) {
        if (matches(j + width)) {
          if (!downOpen) stack.push(j + width);
          downOpen = true;
        } else downOpen = false;
      }
    }
  }

  // Creep under the outline only: the outline is drawn on top, so this hides the pale rim.
  let from = 0;
  let to = count;
  for (let pass = 0; pass < grow; pass++) {
    for (let k = from; k < to; k++) {
      const i = filled[k] as number;
      const x = i % width;
      const take = (n: number) => {
        if (visited[n] === 0 && (lineAlpha[n] as number) > 0) {
          visited[n] = 1;
          filled[count++] = n;
        }
      };
      if (x > 0) take(i - 1);
      if (x < width - 1) take(i + 1);
      if (i >= width) take(i - width);
      if (i < total - width) take(i + width);
    }
    from = to;
    to = count;
  }

  for (let k = 0; k < count; k++) {
    const p = (filled[k] as number) * 4;
    paint[p] = r;
    paint[p + 1] = g;
    paint[p + 2] = b;
    paint[p + 3] = a;
  }
  return count;
}
