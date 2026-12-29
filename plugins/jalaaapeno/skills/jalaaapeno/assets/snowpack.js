// One bounded patch, metres and seconds. +X across each row, +Z down the rows.
// Use the same diagonal as PlaneGeometry rotated by -PI/2 around X.
const unit = n => Math.max(0, Math.min(1, n));
const smooth = t => t * t * (3 - 2 * t);
const speedOf = wind => {
  if (!Number.isFinite(wind?.[0]) || !Number.isFinite(wind[1])) throw new RangeError('Use [vx, vz] in m/s');
  return Math.hypot(wind[0], wind[1]);
};

function noise(x, z, seed) {
  const i = Math.floor(x), j = Math.floor(z);
  function at(a, b) {
    let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seed, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
  }
  const u = smooth(x - i), v = smooth(z - j);
  return (1 - v) * ((1 - u) * at(i, j) + u * at(i + 1, j)) +
    v * ((1 - u) * at(i, j + 1) + u * at(i + 1, j + 1));
}

// Warp the ridges across the wind. Each has a long windward ramp and a short lee face.
function drift(along, across, seed) {
  const bend = noise(along * .16, across * .25, seed);
  const swell = noise(along * .28, across * .18, seed + 1);
  const phase = along * .21 + .39 * bend + .05 * noise(along, across * .7, seed + 2);
  const d = phase - Math.floor(phase + .7);
  const ridge = smooth(1 - Math.abs(d) / (d < 0 ? .7 : .3));
  return (ridge - .5) * (.64 + .32 * swell) + .37 * swell + .06 * noise(along * 1.4, across, seed + 3);
}

export function createSnowpack({
  size = 24, segments = 128, depth = .35, seed = 1, wind = [4, 1],
  ground = () => 0, exposure = () => 1
} = {}) {
  if (!Number.isInteger(segments) || segments < 1 || segments > 1024 ||
      !Number.isFinite(size) || size <= 0 || !Number.isFinite(depth) || depth < 0 || !Number.isFinite(seed))
    throw new RangeError('Use 1–1024 segments, a positive size, nonnegative depth and finite seed');
  const speed = speedOf(wind), dx = wind[0] / (speed || 1), dz = wind[1] / (speed || 1);
  const n = segments + 1, count = n * n, cell = size / segments, half = size / 2;
  const heights = new Float32Array(count), depths = new Float32Array(count), packed = new Float32Array(count);
  const base = new Float32Array(count), open = new Float32Array(count), flux = new Float32Array(count);
  const rut = new Float32Array(count), profile = new Float32Array(count);
  // Retain sub-micron deposits between ticks even when the render buffers round them away.
  const layer = new Float64Array(count);
  let revision = 0, area = 0;
  function change(i, delta, refill = 0) {
    layer[i] = Math.max(0, layer[i] + delta);
    depths[i] = layer[i];
    heights[i] = base[i] + layer[i];
    rut[i] = Math.max(0, rut[i] - refill);
    if (delta > 0 && packed[i]) packed[i] *= Math.exp(-delta / .1);
  }

  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i, x = i * cell - half, z = j * cell - half;
    base[k] = ground(x, z);
    open[k] = unit(exposure(x, z));
    if (!Number.isFinite(base[k]) || !Number.isFinite(open[k])) throw new RangeError('Invalid snow terrain');
    area += open[k];
    profile[k] = speed ? drift(x * dx + z * dz, z * dx - x * dz, seed) * unit(speed / 5) : 0;
    change(k, depth * open[k] * (1 + profile[k]));
  }

  function sample(x, z) {
    const u = unit((x + half) / size) * segments, v = unit((z + half) / size) * segments;
    const i = Math.min(segments - 1, Math.floor(u)), j = Math.min(segments - 1, Math.floor(v));
    const a = u - i, b = v - j, k = i + j * n;
    const read = f => a + b < 1
      ? f[k] * (1 - a - b) + a * f[k + 1] + b * f[k + n]
      : f[k + n + 1] * (a + b - 1) + (1 - a) * f[k + n] + (1 - b) * f[k + 1];
    return { height: read(heights), depth: read(depths), packed: read(packed) };
  }

  // Return disturbed volume in m³. Repeated pressure exhausts loose powder at each node.
  function stamp(x, z, { radius = .18, pressure = .75 } = {}) {
    if (![x, z, radius, pressure].every(Number.isFinite)) throw new RangeError('Invalid contact');
    if (Math.abs(x) > half || Math.abs(z) > half || radius <= 0 || pressure <= 0) return 0;
    const u = (x + half) / cell, v = (z + half) / cell, r = Math.max(1.25, radius / cell);
    const left = Math.max(0, Math.ceil(u - 1.8 * r)), right = Math.min(segments, Math.floor(u + 1.8 * r));
    const top = Math.max(0, Math.ceil(v - 1.8 * r)), bottom = Math.min(segments, Math.floor(v + 1.8 * r));
    let displaced = 0, rim = 0;
    for (let j = top; j <= bottom; j++) for (let i = left; i <= right; i++) {
      const k = j * n + i, t = Math.hypot(i - u, j - v) / r;
      if (t < 1) {
        const compression = (1 - packed[k]) * unit(pressure) * smooth(1 - t * t);
        const cut = Math.min(.17, layer[k] * .6) * compression;
        if (cut > 0) {
          packed[k] += compression;
          change(k, -cut, -cut);
          displaced += cut;
        }
      } else if (t < 1.8) {
        flux[k] = open[k] * smooth(1 - Math.abs(t - 1.4) / .4);
        rim += flux[k];
      }
    }
    if (!displaced) return 0;
    // Only a fraction piles up at the edges. The rest compacts or leaves as spray.
    if (rim > 0) for (let j = top; j <= bottom; j++) for (let i = left; i <= right; i++) {
      const k = j * n + i, t = Math.hypot(i - u, j - v) / r;
      if (t >= 1 && t < 1.8) {
        const berm = .3 * displaced * flux[k] / rim;
        change(k, berm, berm);
      }
    }
    revision++;
    return displaced * cell * cell;
  }

  // Move only loose snow downwind. Buffer transfers so no vertex can spend an incoming
  // deposit twice, or lose more than it holds. Closed boundaries keep the patch's supply.
  function move(i, j, fraction) {
    // Keep the broad ridges while shifting loose surface snow into lee hollows.
    const excess = layer[i] - layer[j] - .85 * depth * (profile[i] - profile[j]) + .25 * (base[i] - base[j]);
    if (excess <= 0) return;
    const amount = fraction * open[j] * Math.min(excess, layer[i] * (1 - packed[i]));
    flux[i] -= amount;
    flux[j] += amount;
  }

  function weather(seconds, fresh, vx, vz) {
    const speed = Math.hypot(vx, vz);
    const transport = Math.min(.45, seconds * .18 * Math.max(0, speed - 2));
    const fx = transport * Math.abs(vx) / (Math.abs(vx) + Math.abs(vz) || 1), fz = transport - fx;
    flux.fill(0);
    if (transport) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i;
      if (fx && (vx > 0 ? i < segments : i > 0)) move(k, k + Math.sign(vx), fx);
      if (fz && (vz > 0 ? j < segments : j > 0)) move(k, k + Math.sign(vz) * n, fz);
    }
    // Spend the available snowfall once. Prefer the remaining cut, never bury it
    // faster than its deficit and turn a footprint into a mound.
    const extra = k => Math.min(2 * fresh, Math.max(0, rut[k] - Math.max(0, flux[k])));
    let bonus = 0;
    if (fresh) for (let k = 0; k < count; k++) bonus += open[k] * extra(k);
    const scale = bonus ? fresh * area / (fresh * area + bonus) : 1;
    let changed = false;
    for (let k = 0; k < count; k++) {
      const fill = fresh ? scale * open[k] * extra(k) : 0;
      const delta = flux[k] + scale * open[k] * fresh + fill;
      if (!delta) continue;
      change(k, delta, Math.max(0, flux[k]) + fill);
      changed = true;
    }
    if (changed) revision++;
  }

  // Fixed 10 Hz weather, immediate contacts. Coalesce long pauses into at most 32 passes.
  let elapsed = 0, fallen = 0, wx = 0, wz = 0;
  function step(dt, { snowfall = 0, wind: velocity = wind } = {}) {
    if (!Number.isFinite(dt) || dt < 0 || !Number.isFinite(snowfall) || snowfall < 0)
      throw new RangeError('Invalid seconds or snowfall in m/s');
    const speed = speedOf(velocity);
    if (!dt || !area) return;
    // Finish a partial tick using the integrated precipitation and mean wind.
    if (elapsed) {
      const span = Math.min(dt, .1 - elapsed);
      fallen += span * snowfall;
      wx += span * velocity[0];
      wz += span * velocity[1];
      elapsed += span;
      if (elapsed < .1 - 1e-10) return;
      if (fallen || Math.hypot(wx, wz) > .2) weather(.1, fallen, wx * 10, wz * 10);
      dt -= span;
      elapsed = fallen = wx = wz = 0;
    }
    if (dt < 1e-10) return;
    const ticks = Math.floor(dt * 10 + 1e-9);
    elapsed = Math.max(0, dt - ticks / 10);
    fallen = elapsed * snowfall;
    wx = elapsed * velocity[0];
    wz = elapsed * velocity[1];
    if (!ticks || (!snowfall && speed <= 2)) return;
    const passes = Math.min(ticks, 32), seconds = ticks / (10 * passes);
    for (let i = 0; i < passes; i++) weather(seconds, seconds * snowfall, velocity[0], velocity[1]);
  }

  return { size, segments, heights, depths, packed, get revision() { return revision; }, sample, stamp, step };
}
