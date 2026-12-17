/**
 * Ink paintings that draw themselves (the Skills boat, the Projects pine branches).
 *
 * Each painting is stored as data, not a picture: R = how much ink a pixel holds,
 * G = when it gets drawn (0..1), B = how long its stroke takes to soak in (x2).
 * The files are built by scripts that work out a drawing order for each painting.
 */

/** ink colour shared by the paintings */
const INK: [number, number, number] = [28, 26, 24];

export type InkMask = { cell: number; w: number; h: number; cols: number; rows: number; on: Uint8Array };

type Painting = {
  w: number;
  h: number;
  ink: Float32Array;
  arr: Float32Array;
  front: Float32Array;
  /** the inked pixels only, ordered by when they get drawn */
  order: Uint32Array;
  /** arr of each pixel in `order` (same order), for binary search */
  when: Float32Array;
  /** the longest soak-in of any pixel */
  maxFront: number;
};

/** first position in the sorted `when` whose value is >= v */
function lowerBound(when: Float32Array, v: number) {
  let lo = 0,
    hi = when.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (when[mid] < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

async function loadPainting(src: string): Promise<Painting | null> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const cx = c.getContext("2d", { willReadFrequently: true });
  if (!cx) return null;
  cx.drawImage(img, 0, 0);
  const d = cx.getImageData(0, 0, c.width, c.height).data;
  const n = c.width * c.height;
  const ink = new Float32Array(n),
    arr = new Float32Array(n),
    front = new Float32Array(n);
  let inked = 0,
    maxFront = 0;
  for (let i = 0; i < n; i++) {
    ink[i] = d[i * 4] / 255;
    arr[i] = d[i * 4 + 1] / 255;
    front[i] = Math.max(0.01, d[i * 4 + 2] / 510);
    if (ink[i] > 0) {
      inked++;
      if (front[i] > maxFront) maxFront = front[i];
    }
  }
  const idx: number[] = new Array(inked);
  for (let i = 0, j = 0; i < n; i++) if (ink[i] > 0) idx[j++] = i;
  idx.sort((a, b) => arr[a] - arr[b]);
  const order = Uint32Array.from(idx);
  const when = new Float32Array(inked);
  for (let j = 0; j < inked; j++) when[j] = arr[order[j]];
  return { w: c.width, h: c.height, ink, arr, front, order, when, maxFront };
}

/**
 * Loads a painting into a canvas. Call draw(t) with the drawing progress
 * (0 = blank, about 1 = finished); it is cheap to call often, as it only
 * repaints when t has moved. dispose() stops a load still in flight. color
 * defaults to the ink; pass another for a coloured layer (the vermilion cords).
 */
export function inkCanvas(cv: HTMLCanvasElement, src: string, color: [number, number, number] = INK) {
  const ctx = cv.getContext("2d");
  let pic: Painting | null = null;
  let out: ImageData | null = null;
  let want = 0;
  let drawn = -1;
  let alive = true;

  const paint = () => {
    if (!pic || !out || !ctx || Math.abs(want - drawn) < 0.002) return;
    const { ink, arr, front, order, when, maxFront } = pic,
      px = out.data,
      t = want;
    // Only pixels mid-stroke at either the old or the new progress can change:
    // anything drawn later than both is still blank, anything finished before
    // both is still full. The pixels are sorted by when they start, so that is
    // one slice of the list (the whole list on the first paint).
    const from = drawn < 0 ? 0 : lowerBound(when, Math.min(t, drawn) - maxFront);
    const to = drawn < 0 ? order.length : lowerBound(when, Math.max(t, drawn) + 1e-6);
    drawn = want;
    if (from >= to) return;
    for (let j = from; j < to; j++) {
      const i = order[j];
      const k = (t - arr[i]) / front[i];
      const a = k <= 0 ? 0 : k >= 1 ? ink[i] : ink[i] * k * k * (3 - 2 * k);
      px[i * 4 + 3] = a * 255;
    }
    ctx.putImageData(out, 0, 0);
  };

  loadPainting(src).then((p) => {
    if (!alive || !p || !ctx) return;
    pic = p;
    cv.width = p.w;
    cv.height = p.h;
    out = ctx.createImageData(p.w, p.h);
    for (let i = 0; i < p.w * p.h; i++) {
      out.data[i * 4] = color[0];
      out.data[i * 4 + 1] = color[1];
      out.data[i * 4 + 2] = color[2];
    }
    paint();
  });

  let grid: InkMask | null = null;

  return {
    draw(t: number) {
      want = t;
      paint();
    },
    /**
     * Where the finished painting holds ink, on a coarse grid of cell x cell
     * source pixels (1 = inked). null until the painting has loaded.
     */
    mask(cell = 8): InkMask | null {
      if (!pic) return null;
      if (grid && grid.cell === cell) return grid;
      const { w, h, ink } = pic;
      const cols = Math.ceil(w / cell),
        rows = Math.ceil(h / cell);
      const on = new Uint8Array(cols * rows);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) if (ink[y * w + x] > 0.22) on[((y / cell) | 0) * cols + ((x / cell) | 0)] = 1;
      grid = { cell, w, h, cols, rows, on };
      return grid;
    },
    dispose() {
      alive = false;
    },
  };
}
