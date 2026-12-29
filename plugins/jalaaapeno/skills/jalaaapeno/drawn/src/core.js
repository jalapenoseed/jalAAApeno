// Numbers, maths and shapes everything else shares. Units: metres, seconds. "up" is whatever the level says it is.
import * as THREE from 'three';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = (x, goal, rate, dt) => goal + (x - goal) * Math.exp(-rate * dt);
export const TAU = Math.PI * 2;
export function rng(seed = 1) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ------------------------------------------------------------------ the rule
export const FORMS = ['rock', 'paper', 'scissors'];
export const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
export const LOSES = { rock: 'paper', paper: 'scissors', scissors: 'rock' };   // LOSES[x] is the shape that beats x
/** 1 a beats b, 0 a draw, -1 a loses */
export const duel = (a, b) => (a === b ? 0 : BEATS[a] === b ? 1 : -1);
export const HUE = { rock: '#e23b2a', paper: '#f7c81e', scissors: '#2456d6' };

// ------------------------------------------------------------------ every number worth playing with
export const TUNE = {
  rock: { speed: 7.2, accel: 30, air: 12, jump: 9.4, grav: 30, fall: 34 },
  paper: { speed: 7.8, accel: 34, air: 24, jump: 11.2, grav: 24, fall: 15 },
  scissors: { speed: 10.2, accel: 60, air: 26, jump: 10.6, grav: 29, fall: 30 },
  roll: 17, rollTime: 0.46, slam: 30, slamRing: 4.2,
  flap: 11.5, glide: 2.1, snapReach: 2.6,
  dash: 23, dashTime: 0.24, snipReach: 2.2,
  home: 6.5,                 // how far a throw reaches out to help you hit
  coyote: 0.11, buffer: 0.14,
  drawLaunch: 14.5,          // how high a tie throws you
  bench: 7,                  // seconds a beaten body sits out
  mercy: 1.4,
  shootWindow: 0.5,          // seconds before contact that count as on time
  countScale: 0.2, countMax: 3.2, countRegen: 0.22, countWin: 0.9,
  autoScale: 0.3, autoTime: 0.55,
  warn: 0.55, lunge: 0.5,
  freeze: 0.05, shake: 1,
  camDist: 8.6, camHigh: 0.42, camFov: 58,
};

// ------------------------------------------------------------------ noise
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise3(x, y = 0, z = 0) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), g = (a, b, c) => h3(i + a, j + b, k + c); return lerp(lerp(lerp(g(0, 0, 0), g(1, 0, 0), u), lerp(g(0, 1, 0), g(1, 1, 0), u), v), lerp(lerp(g(0, 0, 1), g(1, 0, 1), u), lerp(g(0, 1, 1), g(1, 1, 1), u), v), w); }
export function fbm3(x, y, z, o = 4) { let v = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { v += a * noise3(x, y, z); n += a; a *= 0.5; x = x * 2 + 9.1; y = y * 2 + 3.7; z = z * 2 + 5.3; } return v / n; }

// ------------------------------------------------------------------ frames: a place, which way is up, which way you face
const _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4();
/** quaternion that stands on `up` and looks along `fwd` (+Z forward, +Y up) */
export function stand(up, fwd, out = new THREE.Quaternion()) { _y.copy(up).normalize(); _z.copy(fwd).addScaledVector(_y, -_y.dot(fwd)); if (_z.lengthSq() < 1e-8) { _z.set(1, 0, 0).addScaledVector(_y, -_y.x); if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1).addScaledVector(_y, -_y.z); } _z.normalize(); _x.crossVectors(_y, _z); return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
/** remove the part of v that points along up */
export const flat = (v, up) => v.addScaledVector(up, -v.dot(up));

// ------------------------------------------------------------------ solid things, as signed distances
const _p = V(), _q = V();
export class Solid {
  /** type 'box' (half sizes h), 'ball' (r), 'drum' (r, half height hy). m places it. pass: a form that goes straight through. */
  constructor(type, m, o = {}) { Object.assign(this, { type, m: m.clone(), inv: m.clone().invert(), on: true, pass: null, tag: null, h: V(1, 1, 1), r: 1, hy: 1, round: 0, delta: new THREE.Matrix4(), moved: false, bounce: 0, ice: 0, cork: false }, o); this.mid = V(); this.size(); }
  size() { this.mid.setFromMatrixPosition(this.m); this.far = this.type === 'box' ? this.h.length() : this.type === 'ball' ? this.r : Math.hypot(this.r, this.hy); }
  /** carry it somewhere new. Whoever stands on it comes along. */
  move(m) { this.delta.multiplyMatrices(m, this.inv); this.m.copy(m); this.inv.copy(m).invert(); this.moved = true; this.mid.setFromMatrixPosition(m); }
  /** distance from p to the surface, n gets the way out */
  dist(p, n) {
    _p.copy(p).applyMatrix4(this.inv); let d;
    if (this.type === 'ball') { d = _p.length() - this.r; n.copy(_p).normalize(); }
    else if (this.type === 'drum') { const a = Math.hypot(_p.x, _p.z), dx = a - this.r, dy = Math.abs(_p.y) - this.hy, sy = Math.sign(_p.y) || 1; if (dx > 0 && dy > 0) { d = Math.hypot(dx, dy); n.set((_p.x / a) * dx, sy * dy, (_p.z / a) * dx).divideScalar(d); } else if (dx > dy) { d = dx; n.set(_p.x / (a || 1), 0, _p.z / (a || 1)); } else { d = dy; n.set(0, sy, 0); } }
    else { const h = this.h, k = this.round, qx = Math.abs(_p.x) - h.x + k, qy = Math.abs(_p.y) - h.y + k, qz = Math.abs(_p.z) - h.z + k, ax = Math.max(qx, 0), ay = Math.max(qy, 0), az = Math.max(qz, 0), o = Math.hypot(ax, ay, az), sx = Math.sign(_p.x) || 1, sy = Math.sign(_p.y) || 1, sz = Math.sign(_p.z) || 1; if (o > 0) { d = o - k; n.set(sx * ax, sy * ay, sz * az).divideScalar(o); } else { const m = Math.max(qx, qy, qz); d = m - k; if (m === qx) n.set(sx, 0, 0); else if (m === qy) n.set(0, sy, 0); else n.set(0, 0, sz); } }
    n.transformDirection(this.m); return d;
  }
}
/** A little planet. pow 2 is a ball, 6 is a cube with soft edges. `dip(dir)` adds hills. */
export class Planet {
  constructor({ at = V(), r = 24, pow = 2, dip = null } = {}) { Object.assign(this, { at: at.clone(), r, pow, dip, on: true, tag: 'planet' }); }
  norm(p) { const w = this.pow; return w === 2 ? p.length() : Math.pow(Math.pow(Math.abs(p.x), w) + Math.pow(Math.abs(p.y), w) + Math.pow(Math.abs(p.z), w), 1 / w); }
  up(p, out = V()) { out.subVectors(p, this.at); if (this.pow !== 2) { const k = this.pow - 1, s = Math.max(Math.abs(out.x), Math.abs(out.y), Math.abs(out.z)) || 1; out.divideScalar(s); out.set(Math.sign(out.x) * Math.abs(out.x) ** k, Math.sign(out.y) * Math.abs(out.y) ** k, Math.sign(out.z) * Math.abs(out.z) ** k); } return out.normalize(); }
  /** where a direction meets the ground */
  ground(dir, out = V()) { out.copy(dir).normalize(); const d = this.dip ? this.dip(out) : 0; return out.multiplyScalar((this.r + d) / this.norm(out)).add(this.at); }
  dist(p, n) { this.up(p, n); _q.subVectors(p, this.at); const l = this.norm(_q), d = this.dip ? this.dip(_q.clone().normalize()) : 0; const rad = _q.length() * (1 - (this.r + d) / l); return rad * Math.max(0.55, n.dot(_q.normalize())); }
}
export const JUICE = { trauma: 0, freeze: 0, hit(p) { this.freeze = Math.max(this.freeze, 0.02 + TUNE.freeze * p); this.trauma = Math.min(1, this.trauma + 0.15 + 0.45 * p); } };
