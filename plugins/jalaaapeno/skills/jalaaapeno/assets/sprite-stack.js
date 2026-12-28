// Orthographic pixel stacks. Each layer is a horizontal cross-section, bottom first.
// Use one logical pixel per source texel. Enlarge the finished canvas by an integer.
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function pixels(source) {
  const w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
  if (!w || !h) throw new Error('Decode the sprite image first');
  let data = source.data;
  if (!ArrayBuffer.isView(data)) {
    const ctx = canvas(w, h).getContext('2d');
    ctx.drawImage(source, 0, 0);
    data = ctx.getImageData(0, 0, w, h).data;
  }
  if (data.length !== w * h * 4) throw new RangeError('Expected RGBA pixels');
  const rgba = new Uint8ClampedArray(data);
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) rgba.fill(0, i, i + 4);
    else rgba[i + 3] = 255;
  }
  return { w, h, words: new Uint32Array(rgba.buffer) };
}

function shape(w, h, layers, pivot) {
  const [px, py] = pivot ?? [w / 2, h / 2];
  if (![px, py].every(Number.isFinite)) throw new RangeError('Invalid stack pivot');
  return { w, h, layers, px, py };
}

// Count consecutive cells across rows. Use first to select a pose from an atlas.
export function sliceSheet(source, { width, height, layers, first = 0, pivot }) {
  const img = pixels(source);
  if (![width, height, layers, first].every(Number.isSafeInteger) ||
      Math.min(width, height, layers) < 1 || first < 0 || img.w % width || img.h % height ||
      first + layers > (img.w / width) * (img.h / height))
    throw new RangeError('Slice cells must fit a whole, unpadded grid');
  const cols = img.w / width;
  return shape(width, height, Array.from({ length: layers }, (_, z) => {
    const layer = new Uint32Array(width * height);
    const start = (first + z) % cols * width + Math.floor((first + z) / cols) * height * img.w;
    for (let y = 0; y < height; y++) {
      const row = start + y * img.w;
      layer.set(img.words.subarray(row, row + width), y * width);
    }
    return layer;
  }), pivot);
}

// Visual hull from registered alpha masks. Paint hidden cavities by hand afterwards.
export function fromViews({ front, right, back, left, top, pivot }) {
  const [f, r, b, l] = [front, right, back, left].map(pixels), t = top && pixels(top);
  const w = f.w, h = r.w, n = f.h;
  if (b.w !== w || l.w !== h || [b, l, r].some(v => v.h !== n) ||
      (t && (t.w !== w || t.h !== h))) throw new RangeError('Orthographic views disagree in size');
  const layers = Array.from({ length: n }, () => new Uint32Array(w * h));
  for (let z = n - 1; z >= 0; z--) {
    const row = n - 1 - z;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = f.words[row * w + x], c = b.words[row * w + w - 1 - x];
      const d = r.words[row * h + h - 1 - y], e = l.words[row * h + y], i = y * w + x;
      if (!(a && c && d && e) || (t && !t.words[i])) continue;
      const side = Math.min(x, w - 1 - x) < Math.min(y, h - 1 - y);
      layers[z][i] = t && !layers[z + 1]?.[i] ? t.words[i] :
        side ? (x < w / 2 ? e : d) : (y < h / 2 ? c : a);
    }
  }
  return shape(w, h, layers, pivot);
}

const buffers = new WeakMap();

// Draw every overlapping stack in one call. Higher world slices win at a shared
// pixel. Equal-height overlaps resolve by ground Y, then submission order.
export function drawStacks(ctx, items, { tilt = 0.65 } = {}) {
  if (!(tilt > 0 && tilt <= 1)) throw new RangeError('tilt must be in (0, 1]');
  const { width: W, height: H } = ctx.canvas;
  if (!W || !H || !items.length) return;
  let buf = buffers.get(ctx);
  if (!buf || buf.frame.width !== W || buf.frame.height !== H) {
    const temp = canvas(W, H).getContext('2d'), frame = temp.createImageData(W, H);
    buf = { temp, frame, out: new Uint32Array(frame.data.buffer) };
    buffers.set(ctx, buf);
  }
  const { temp, frame, out } = buf;
  out.fill(0);
  const slices = [];
  for (const { stack, x, y, angle = 0, z = 0 } of items) {
    if (![x, y, angle, z].every(Number.isFinite)) throw new RangeError('Invalid sprite transform');
    const { w, h, px, py, layers } = stack, cx = Math.round(x), cy = Math.round(y);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const u = Math.max(Math.abs(px), Math.abs(w - px)), v = Math.max(Math.abs(py), Math.abs(h - py));
    const dx = Math.ceil(Math.abs(cos) * u + Math.abs(sin) * v);
    const dy = Math.ceil((Math.abs(sin) * u + Math.abs(cos) * v) * tilt);
    if (cx + dx <= 0 || cx - dx >= W) continue;
    for (let k = 0; k < layers.length; k++) {
      const level = Math.round(z) + k, row = cy - level;
      if (row + dy > 0 && row - dy < H)
        slices.push({ stack, cx, cy, cos, sin, dx, dy, row, level, layer: layers[k] });
    }
  }
  slices.sort((a, b) => a.level - b.level || a.cy - b.cy);
  for (const { stack: { w, h, px, py }, cx, cos, sin, dx, dy, row, layer } of slices) {
    // Inverse sample at pixel centres. No seams from projecting texel points forward.
    for (let y = Math.max(0, row - dy); y < Math.min(H, row + dy); y++) {
      const v = (y + 0.5 - row) / tilt;
      for (let x = Math.max(0, cx - dx); x < Math.min(W, cx + dx); x++) {
        const u = x + 0.5 - cx;
        const i = Math.floor(px + u * cos + v * sin + 1e-8);
        const j = Math.floor(py - u * sin + v * cos + 1e-8);
        if (i < 0 || i >= w || j < 0 || j >= h) continue;
        const color = layer[j * w + i];
        if (color) out[y * W + x] = color;
      }
    }
  }
  temp.putImageData(frame, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(temp.canvas, 0, 0);
  ctx.restore();
}

// A tiny rally coupe. The nose points up the screen at angle zero.
export function makeRacer() {
  const c = canvas(18 * 10, 32), g = c.getContext('2d');
  for (let z = 0; z < 10; z++) {
    function rect(x, y, w, h, color) {
      g.fillStyle = color;
      g.fillRect(z * 18 + x, y, w, h);
    }
    if (z < 6) for (const x of [0, 15]) for (const y of [5, 21]) {
      rect(x, y, 3, 6, '#0b0c15');
      if (z >= 2 && z <= 3) rect(x, y + 2, 3, 2, '#b7b5c4');
    }
    if (z >= 1 && z <= 5) {
      const paint = ['','#1d2036','#69204b','#bb2946','#e44337','#ff7544'][z];
      rect(1, 3, 16, 26, paint); rect(3, 1, 12, 29, paint);
      rect(6, 1, 3, 29, '#fff1c2');
      if (z === 4 || z === 5) for (const x of [2, 12]) {
        rect(x, 2, 4, 2, '#fffda6'); rect(x, 28, 4, 2, '#ff2351');
      }
      if (z === 5) rect(11, 6, 4, 2, '#712449');
    }
    if (z >= 6 && z <= 8) {
      const p = z - 6;
      rect(2 + p, 9 + p * 2, 14 - p * 2, 16 - p * 3, '#24345a');
      rect(3 + p, 10 + p * 2, 12 - p * 2, 2, p === 1 ? '#74e0db' : '#488ab6');
      rect(2 + p, 17, 14 - p * 2, 1, '#e04441');
      for (const x of [4, 13]) rect(x, 27, 1, 2, '#454379');
      if (z === 8) rect(1, 26, 16, 3, '#53345c');
    }
    if (z === 9) {
      rect(4, 14, 10, 6, '#ff6b41'); rect(6, 14, 3, 6, '#fff1c2');
      rect(1, 26, 16, 1, '#fe7854');
    }
  }
  return sliceSheet(c, { width: 18, height: 32, layers: 10 });
}
