/*
 * Builds an ink-wash panel off the main thread: a pigment field with a
 * ragged, bleeding edge and a darker rim where the paint pools, plus an
 * "arrival time" for each pixel that drives the spill animation.
 */

type Job = {
  id: number;
  w: number;
  h: number;
  /** the panel the wash should cover, in canvas pixels: x0, y0, x1, y1 */
  panel: [number, number, number, number];
  /** width of the ragged edge band, in canvas pixels */
  edge: number;
  light: [number, number, number];
  deep: [number, number, number];
  ridge: [number, number, number];
  seed: number;
};

function makeNoise(seed: number) {
  let s = Math.floor(seed * 1e6) >>> 0 || 1;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const perm = new Uint8Array(512);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const val = new Float32Array(256).map(() => rnd());
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const X = xi & 255, Y = yi & 255;
    const a = val[perm[perm[X] + Y]], b = val[perm[perm[X + 1] + Y]];
    const c = val[perm[perm[X] + Y + 1]], d = val[perm[perm[X + 1] + Y + 1]];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x: number, y: number, oct = 4) => {
    let sum = 0, amp = 0.5, f = 1, norm = 0;
    for (let o = 0; o < oct; o++) {
      sum += noise(x * f + o * 17.3, y * f - o * 9.1) * amp;
      norm += amp;
      amp *= 0.5;
      f *= 2.03;
    }
    return sum / norm; // 0..1
  };
}

self.onmessage = (e: MessageEvent<Job>) => {
  const { id, w, h, panel, edge, light, deep, ridge, seed } = e.data;
  const fbm = makeNoise(seed);
  const [px0, py0, px1, py1] = panel;
  const rgba = new Uint8ClampedArray(w * h * 4);
  const arr = new Float32Array(w * h).fill(2);
  const lo = 1 / (edge * 1.5), mid = 1 / (edge * 0.75), hi = 1 / (edge * 0.22);
  let aMin = Infinity, aMax = -Infinity;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // signed distance to the panel (negative inside)
      const dx = Math.max(px0 - x, 0, x - px1);
      const dy = Math.max(py0 - y, 0, y - py1);
      const d = dx > 0 || dy > 0 ? Math.hypot(dx, dy) : -Math.min(x - px0, px1 - x, y - py0, py1 - y);
      // bleed the edge in and out with two scales of noise
      const dd = d + (fbm(x * lo, y * lo) - 0.5) * edge * 1.5 + (fbm(x * hi + 31, y * hi - 7, 3) - 0.5) * edge * 0.16;
      // soft, feathered edge band instead of a hard cut
      const band = edge * 0.3;
      if (dd > band) continue;
      const i = y * w + x;
      const f = Math.min(1, Math.max(0, (band - dd) / (2 * band)));
      const cover = f * f * (3 - 2 * f);
      // pigment: uneven mottling between the light and deep tone
      const m = Math.min(1, Math.max(0, (fbm(x * mid + 5, y * mid + 11) - 0.32) * 1.7));
      // rim: paint pools just inside the edge and dries darker
      const rim = Math.exp(-(((dd + edge * 0.28) / (edge * 0.22)) ** 2)) * 0.14;
      for (let c = 0; c < 3; c++) {
        const base = light[c] + (deep[c] - light[c]) * m;
        rgba[i * 4 + c] = base + (ridge[c] - base) * rim;
      }
      rgba[i * 4 + 3] = 255 * cover;
      // arrival: flows from the top-left across and down, with a wandering front
      const ax = (x - px0) / (px1 - px0), ay = (y - py0) / (py1 - py0);
      const a = ax * 0.6 + ay * 0.4 + (fbm(x * lo * 0.8 + 50, y * lo * 0.8) - 0.5) * 0.45;
      arr[i] = a;
      if (a < aMin) aMin = a;
      if (a > aMax) aMax = a;
    }
  }
  // normalise arrival to 0..1 over the painted area
  const span = aMax - aMin || 1;
  for (let i = 0; i < arr.length; i++) if (arr[i] < 2) arr[i] = (arr[i] - aMin) / span;

  (self as unknown as Worker).postMessage({ id, rgba, arr }, [rgba.buffer, arr.buffer]);
};

export {};
