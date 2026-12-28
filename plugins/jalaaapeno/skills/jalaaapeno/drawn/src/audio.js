// Everything you hear. Sounds are worked out once (audio-synth.js, in a worker), then only played back: no oscillators and no reverb run while you play.
// The band reads its notes from audio-score.js a fifth of a second ahead.
//
// MOVING THINGS TO THE MUSIC
//   audio.beatTime   seconds into the current track at its written speed. It is the MUSIC's clock, not the world's: it runs with real time whatever L.time does,
//                    drops to half speed while the count is held (so does the band), stops on the pause screen, and starts from 0 at music(id). It never jumps back (except to follow the boss).
//                    It runs the same with the sound locked, off or headless. What you hear at a moment is what beatTime says at that moment.
//   audio.beats      beatTime counted in beats. On Broadway: beat = audio.beatTime * BPM.broadway / 60, a bar is 4, the blues is 48, the whole thing is 144.
//                    A page that keeps its own count can say so instead: sfx('beat', { n: 0 1 2, boss: true }) for ONE TWO THREE and the band takes its place and speed from it,
//                    then waits in the hole until the next ONE. That is how page 5 does it.
//   audio.bossBeat   { count 0 1 2 = ONE TWO THREE, 3 = the hole where SHOOT goes; phase 0..1 inside this count; cycle 0..1 over all four; bar; until: seconds to the next SHOOT }.
//                    Counted in game.time since music('boss'), so it slows in the count and freezes with the hits, and the boss's band is steered to follow it.
//
// sfx('beat', { n }): 1 2 3 then 0 for SHOOT. With boss:true or a shape: 0 1 2, then 3 for SHOOT ({ empty: true }: only a heartbeat).   sfx('tick', { n }): a quiet beat of such a count.
import { render, FX, FXKEYS } from './audio-synth.js';
import { BPM, KEY, MOTIF, TRACKS, score, near } from './audio-score.js';
export { BPM };

const AHEAD = 0.2, MAXSFX = 18, MAXBAND = 34;
/** [volume, how gently notes start, how long they take to stop]. Volumes bring all tracks to one loudness (measured) */
const MIX = { title: 1.58, main: 1.2, broadway: 1.26, desert: 1.1, house: 1.5, ink: 1.08, boss: 1, stamp: 1.57, dawn: 1.9, end: 1.44 };
const TOUCH = { felt: [0, 0.22], piano: [0, 0.07], guitar: [0, 0.28], banjo: [0, 0.2], pizz: [0, 0.2], clar: [0, 0.05], ubass: [0, 0.07], saw: [0, 0.03], sawhot: [0, 0.03], blip: [0, 0.25], pad: [0.7, 0.8], glass: [0.4, 0.7], choir: [0.06, 0.07], brass: [0, 0.09], mute: [0, 0.06], vib: [0, 0.5], marimba: [0, 0.35], lead: [0.03, 0.12], strings: [0, 0.06] };
const PENTA = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10] };
/** effects with a pitch of their own follow the key; the rest just vary */
const TUNED = new Set(['shift', 'ready', 'draw', 'note', 'ring', 'stab', 'out', 'beat', 'beatGo', 'flag', 'open', 'pinned', 'bell', 'fasten', 'boost', 'plate', 'launch']);
const HELD = { engine: 0.3, drift: 0.4, wind: 0.3, grindloop: 0.12 };           // called over and over while they last
/** names nobody planned for */
const GUESS = [[/glass|shatter|window|ice/i, 'glass'], [/tear|rip|unfold/i, 'tear'], [/paper|page|fold|card|letter/i, 'page'], [/bell|chime|ding/i, 'bell'], [/thunder|storm|lightning/i, 'thunder'], [/chain|metal|clank|clang|rattle/i, 'chain'], [/cape|cloak/i, 'capeWhoosh'], [/whoosh|swoosh|swish|swing|fly|launch|throw/i, 'capeWhoosh', 0.5], [/crumble|rubble|collapse|quake/i, 'crumble'], [/break|smash|crash|explode|boom/i, 'break'], [/horn|honk|train|whistle/i, 'horn'], [/tick|clock/i, 'tick'], [/open|unlock|door/i, 'open'], [/press|button|switch|lever/i, 'plateUp'], [/thud|bump|knock|hit|drop|fall|stomp/i, 'thud', 0.8], [/cut|snip|slice/i, 'snip'], [/pop|pick|coin|collect|bubble/i, 'ring'], [/bounce|spring/i, 'draw', 0.7], [/stamp|staple|punch/i, 'stamp'], [/rev|motor/i, 'boost', 0.6]];
/** name → what variants it has */
const KINDS = {}; for (const k of Object.keys(FX)) { const [n, a, b] = k.split('.'), q = (KINDS[n] ??= { shape: false, mode: false, n: 0 }); if (a === 'rock') q.shape = true; if (a === 'maj') q.mode = true; const v = b ?? (/^\d$/.test(a ?? '') ? a : null); if (v !== null && v !== undefined) q.n = Math.max(q.n, +v + 1); }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), semi = (s) => 2 ** (s / 12);

// ---------------------------------------------------------------- the shelf of finished sounds
class Shelf {
  constructor(direct) { this.direct = direct; this.got = new Map(); this.line = []; this.busy = new Set(); this.dead = new Set(); this.worker = null; this.ctx = null; }
  open(ctx) { this.ctx = ctx; if (this.direct) return; try { this.worker = new Worker(new URL('./audio-synth.js', import.meta.url), { type: 'module' }); this.worker.onmessage = (e) => { this.busy.delete(e.data.key); this.put(e.data.key, e.data); this.heard = true; this.pump(); }; this.worker.onerror = () => this.slow(); setTimeout(() => { if (!this.heard) this.slow(); }, 4000); } catch { this.worker = null; } }
  /** no worker here: make them on the page, one at a time, between frames */
  slow() { if (!this.worker) return; this.worker.terminate?.(); this.worker = null; this.line.unshift(...this.busy); this.busy.clear(); this.pump(); }
  put(key, r) { if (!r?.data) { this.dead.add(key); return; } const b = this.ctx.createBuffer(1, r.data.length, r.sr); b.copyToChannel(r.data, 0); b.loops = r.loop; this.got.set(key, b); }
  want(keys, first = false) { if (!this.ctx) return; const l = keys.filter((k) => !this.got.has(k) && !this.busy.has(k) && !this.dead.has(k)); if (this.direct) { for (const k of l) if (!this.got.has(k)) this.put(k, render(k)); return; } if (first) { const s = new Set(l); this.line = [...s, ...this.line.filter((k) => !s.has(k))]; } else { const s = new Set(this.line); for (const k of l) if (!s.has(k)) { s.add(k); this.line.push(k); } } this.pump(); }
  pump() { if (this.worker) { while (this.busy.size < 2 && this.line.length) { const k = this.line.shift(); this.busy.add(k); this.worker.postMessage(k); } } else if (this.line.length && !this.timer) this.timer = setTimeout(() => { this.timer = 0; const k = this.line.shift(); if (k && !this.got.has(k)) { try { this.put(k, render(k)); } catch { this.dead.add(k); } } this.pump(); }, 14); }
  get(k) { const b = this.got.get(k); if (!b && !this.dead.has(k)) this.want([k], true); return b ?? (this.direct ? this.got.get(k) : undefined); }
  /** a phone has not got room for every band at once */
  keep(set) { for (const k of this.got.keys()) if (!k.startsWith('x.') && !k.startsWith('say.') && !set.has(k)) this.got.delete(k); this.line = this.line.filter((k) => k.startsWith('x.') || k.startsWith('say.') || set.has(k)); }
}
const sample = (e) => (e.m === undefined ? e.k : e.k + ':' + near(e.m));
const tray = {}; const samples = (id) => (tray[id] ??= [...new Set([...score(id, 0).ev, ...score(id, 1).ev].map(sample).concat(Object.keys(score(id, 0).beds ?? {})))]);

// ---------------------------------------------------------------- one band, playing one tune
class Band {
  constructor(S, id) { this.S = S; this.id = id; this.pass = 0; this.i = 0; this.page = score(id, 0); this.next = null; this.T = 60 / this.page.bpm; this.chan = null; this.layer = { danger: 0, speed: 0 }; this.first = [...new Set(this.page.ev.filter((e) => e.b < 8).map(sample))]; }
  /** plug it in */
  wire() {
    const S = this.S, c = S.ctx; this.out = c.createGain(); this.out.gain.value = 0; this.out.gain.setTargetAtTime(MIX[this.id], c.currentTime, 0.2); this.out.connect(S.band); this.chan = {}; this.beds = [];
    const d = c.createDelay(2), f = c.createBiquadFilter(), g = c.createGain(); d.delayTime.value = this.T * 0.75; f.type = 'lowpass'; f.frequency.value = 2200; g.gain.value = 0.36; d.connect(f); f.connect(g); g.connect(d); f.connect(this.out); this.echo = d; this.wires = [this.out, d, f, g];
    for (const [n, [level, pan, send = 0, o]] of Object.entries(this.page.chans)) { const q = c.createGain(); q.gain.value = o?.when ? 0 : level; let to = this.out; if (pan && c.createStereoPanner) { to = c.createStereoPanner(); to.pan.value = clamp(pan * 1.8, -0.8, 0.8); to.connect(this.out); this.wires.push(to); } q.connect(to); if (send) { const s = c.createGain(); s.gain.value = send; q.connect(s); s.connect(d); this.wires.push(s); } this.wires.push(q); this.chan[n] = { g: q, level, when: o?.when, now: 0 }; }
  }
  /** rain, river, lamp: the same buffer from two places at once is wide enough */
  bed() { const S = this.S, c = S.ctx; if (this.laid) return; const l = Object.entries(this.page.beds ?? {}); if (!l.every(([k]) => S.shelf.get(k))) return; this.laid = true; for (const [k, v] of l) for (const side of [-0.75, 0.75]) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = S.shelf.get(k); s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(v, c.currentTime, 0.5); s.connect(g); let to = this.out; if (c.createStereoPanner) { to = c.createStereoPanner(); to.pan.value = side; to.connect(this.out); this.wires.push(to); } g.connect(to); s.start(0, side > 0 ? s.buffer.duration * 0.47 : 0); this.beds.push(s); this.wires.push(g); } }
  /** play what falls between here and a little ahead. rate: how fast the tune runs just now */
  play(pos, rate, now, cap) {
    if (rate < 0.04) return; const end = Math.min(cap, pos + AHEAD * rate), S = this.S; for (let guard = 0; guard < 400; guard++) { if (this.i >= this.page.ev.length) { const w = (this.pass + 1) * this.page.len * this.T; if (w > end) break; this.pass++; this.page = this.next ?? score(this.id, this.pass); this.next = null; this.i = 0; continue; }
      const e = this.page.ev[this.i], t = (this.pass * this.page.len + e.b) * this.T; if (t > end) break; this.i++; const at = now + (t - pos) / rate; if (at < now - 0.06) continue; const ch = this.chan[e.c]; if (!ch || (ch.when && ch.now < 0.02)) continue; const b = S.shelf.get(sample(e)); if (b) S.note(this, ch.g, e, b, Math.max(at, now), (e.d * this.T) / rate); }
    if (!this.next && this.i > this.page.ev.length * 0.6) this.next = score(this.id, this.pass + 1);
  }
  /** catch up after playing silently */
  seek(pos) { const L = this.page.len * this.T, p = Math.max(0, Math.floor(pos / L + 1e-6)); if (p !== this.pass) { this.pass = p; this.page = score(this.id, p); this.next = null; } const b = (pos - 0.012 - p * L) / this.T; this.i = this.page.ev.findIndex((e) => e.b >= b); if (this.i < 0) this.i = this.page.ev.length; }
  layers(danger, speed, now) { for (const n in this.chan) { const q = this.chan[n]; if (!q.when) continue; const x = q.when === 'danger' ? danger : speed; if (Math.abs(x - q.now) > 0.015 || (x === 0 && q.now)) { q.now = x; q.g.gain.setTargetAtTime(q.level * x, now, 0.08); } } }
  leave(t = 0.8) { if (!this.out) return; const S = this.S, n = S.ctx.currentTime; this.gone = true; this.out.gain.cancelScheduledValues(n); this.out.gain.setTargetAtTime(0, n, t / 4); const end = () => { for (const s of this.beds) { try { s.stop(); } catch { /* already */ } } for (const w of this.wires) w.disconnect(); }; if (S.direct) S.later.push([n + t * 1.4, end]); else setTimeout(end, t * 1400 + 200); }
}

export class Sound {
  /** o.ctx and o.direct are for the tests: an offline context, sounds made on the spot */
  constructor(game, o = {}) {
    Object.assign(this, { game, ctx: null, direct: !!o.direct, id: null, now: null, band: null, vol: { music: 0.8, sound: 1 }, pos: -0.1, rate: 1, beatTime: 0, bend: 1, count: 0, danger: 0, speed: 0, paused: false, voices: [], shots: [], held: new Map(), last: {}, turn: {}, later: [], bossT0: 0, ringN: 0, ringT: -9, heartT: 0, waited: 0, talk: new Map(), boss: { count: 0, phase: 0, cycle: 0, bar: 0, until: 0, shoot: false } }); this.shelf = new Shelf(this.direct);
    if (o.ctx) this.start(o.ctx); else if (typeof addEventListener === 'function') { this.wake = () => this.unlock(); for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, this.wake, { capture: true, passive: true }); globalThis.document?.addEventListener('visibilitychange', () => { if (!this.ctx) return; if (document.hidden) this.ctx.suspend?.().catch(() => {}); else this.ctx.resume?.().catch(() => {}); }); }
  }
  get live() { return !!this.ctx && (this.direct || this.ctx.state === 'running'); }
  /** the first touch or key. Safe to call as often as you like */
  unlock() { try { if (!this.ctx) { const C = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!C) return; this.start(new C({ latencyHint: 'interactive' })); } if (this.ctx.state !== 'running' && !globalThis.document?.hidden) this.ctx.resume?.().catch(() => {}); } catch { this.ctx = null; } }
  start(ctx) {
    this.ctx = ctx; const g = (v, to) => { const n = ctx.createGain(); n.gain.value = v; n.connect(to); return n; };
    // the last thing before the speaker: leaves everything alone under 0.6 and never lets anything past 0.94
    const w = ctx.createWaveShaper(), n = 4097, c = new Float32Array(n); for (let i = 0; i < n; i++) { const y = ((i / (n - 1)) * 2 - 1) * 2, a = Math.abs(y); c[i] = a < 0.6 ? y : Math.sign(y) * (0.6 + 0.34 * Math.tanh((a - 0.6) / 0.34)); } w.curve = c; w.connect(ctx.destination); this.end = g(0.5, w);
    this.fx = g(1, this.end); this.music1 = g(1, this.end); this.dip = g(1, this.music1); this.low = ctx.createBiquadFilter(); this.low.type = 'lowpass'; this.low.frequency.value = 20000; this.low.Q.value = 0.5; this.low.connect(this.dip); this.band = this.low; this.levels(this.vol);
    this.shelf.open(ctx); this.shelf.want(['x.click']); if (this.id) this.shelf.want(samples(this.id)); this.shelf.want(FXKEYS); this.shelf.want(['heart', ...samples('stamp')]); if (this.now) this.seat();
  }
  /** the band sits down. If nobody was listening yet, and nothing moves to this tune, it starts from the top */
  seat() { const b = this.now; b.wire(); if (this.id !== 'boss' && this.id !== 'broadway') { this.pos = -0.08; this.beatTime = 0; b.waiting = true; this.waited = 0; } b.seek(this.pos); }

  // ---------------------------------------------------------------- music
  music(id) {
    if (id === this.id) return; if (this.now) { this.now.leave(); this.now = null; } this.id = TRACKS.includes(id) ? id : null; this.pos = -0.08; this.beatTime = 0; this.rate = 1; if (id === 'boss') { this.bossT0 = this.game?.time ?? 0; this.lead = null; } if (!this.id) return;
    this.now = new Band(this, id); if (this.ctx) { const after = { title: 'main', main: 'broadway', broadway: 'desert', desert: 'house', house: 'ink', ink: 'boss', boss: 'dawn', dawn: 'end' }[id], keep = new Set([...samples(id), ...samples('stamp'), ...(after ? samples(after) : [])]); this.shelf.keep(keep); this.shelf.want(samples(id), true); this.seat(); this.follow = after; }
  }
  /** one note from the band */
  note(band, to, e, buf, at, dur) {
    const c = this.ctx; if (this.voices.length > MAXBAND) { if (e.v < 0.75) return; const old = this.voices.shift(); try { old.g.gain.setTargetAtTime(0, at, 0.02); old.s.stop(at + 0.12); } catch { /* gone */ } }
    const s = c.createBufferSource(), g = c.createGain(), r = e.m === undefined ? 1 : semi(e.m - near(e.m)); s.buffer = buf; s.loop = !!buf.loops; s.playbackRate.value = r * this.bend; const [a, z] = TOUCH[e.k] ?? [0, 0];
    if (a) { g.gain.setValueAtTime(0, at); g.gain.setTargetAtTime(e.v, at, a / 3); } else g.gain.setValueAtTime(e.v, at); s.connect(g); g.connect(to); s.start(at); if (e.m !== undefined) { g.gain.setTargetAtTime(0, at + dur, z); s.stop(at + dur + z * 7); }
    const v = { s, g, r }; this.voices.push(v); s.onended = () => { const i = this.voices.indexOf(v); if (i >= 0) this.voices.splice(i, 1); s.disconnect(); g.disconnect(); };
  }
  key() { return KEY[this.id] ?? [0, 'maj']; }

  // the boss counts, and he is not always steady. The band watches his hand
  conduct(n) { const B = 60 / BPM.boss, t = this.game?.time ?? 0, was = this.lead, p = this.bossPos(t) / B; let len = this.bossLen ?? 0.7; if (was && n > 0 && n < 3 && was.n === n - 1) len = this.bossLen = clamp(t - was.t, 0.35, 1.1); const b = Math.max(0, Math.round((p - n) / 4) * 4 + n); this.lead = { t, n, len, pos: b * B, cap: (Math.floor(b / 4) + 1) * 4 * B }; this.struck = true; }
  /** where the boss's tune should be at world time t */
  bossPos(t) { const l = this.lead; return l ? Math.min(l.cap - 0.012, l.pos + ((t - l.t) * 60) / BPM.boss / l.len) : t - this.bossT0; }

  // ---------------------------------------------------------------- effects
  /** { at: where in the world, shape, vol, n, perfect, foe, pitch in semitones, delay in seconds } */
  sfx(name, o = {}) { if (!this.live || !name) return; try { this.cue(String(name), o ?? {}); } catch { /* a sound never stops the game */ } }
  cue(name, o) {
    const now = this.ctx.currentTime, [, mode] = this.key(), pent = PENTA[mode];
    if (HELD[name]) return this.hold(name, o); const tag = name + (o.shape ?? '') + (o.foe ? 'f' : ''); if (name !== 'win' && now - (this.last[tag] ?? -1) < (name === 'step' || name === 'stick' ? 0.07 : 0.03)) return; this.last[tag] = now;
    if (name === 'win') { const i = Math.min((o.n ?? 1) - 1, 11 + ((o.n ?? 1) % 2)), d = o.perfect ? 0.11 : 0, up = (j) => 12 * Math.floor(j / 5) + pent[((j % 5) + 5) % 5] - 12; this.fire('win', { ...o, delay: d, vol: (o.vol ?? 1) * (o.perfect ? 0.7 : 1) }); this.fire('note', { at: o.at, vol: o.vol, pitch: up(i), delay: d }); if (o.perfect) { this.fire('note', { at: o.at, vol: 0.8, pitch: up(i + 2), delay: d + 0.07 }); this.fire('note', { at: o.at, vol: 0.7, pitch: up(i + 4), delay: d + 0.14 }); } return; }
    if (name === 'ring') { if (now - this.ringT > 1.1) this.ringN = 0; this.ringT = now; const i = Math.min(this.ringN++, 13); this.fire('ring', { ...o, pitch: 12 * Math.floor(i / 5) + pent[i % 5] - (i > 9 ? 12 : 0) }); return; }
    if (name === 'tick' && o.n !== undefined) { this.fire('beat', { at: o.at, vol: 0.55 * (o.vol ?? 1), pitch: MOTIF[mode][clamp(o.n | 0, 0, 2)], bent: true }); return; }
    if (o.boss && (name === 'beat' || name === 'countEnd') && this.id === 'boss') this.conduct(o.n ?? 0); if (o.boss && name === 'countEnd') { this.fire('beatGo', { at: o.at, vol: o.vol, pitch: 0 }); return; }
    if (name === 'beat') { const from0 = o.boss || o.shape, n = (((o.n ?? 1) % 4) + 4) % 4, go = n === (from0 ? 3 : 0), i = from0 ? n : n - 1; if (o.empty) { this.thump(0.55); return; } this.fire(go ? 'beatGo' : 'beat', { at: o.at, vol: o.vol, pitch: go ? MOTIF[mode][3] : o.boss ? [0, 7, 12][i] : MOTIF[mode][i], bent: true }); return; }
    if (name === 'shoot') { this.fire('shoot', o); this.fire('stab', { delay: 0.11, vol: o.vol }); const g = this.dip.gain; g.cancelScheduledValues(now); g.setTargetAtTime(0.3, now, 0.02); g.setTargetAtTime(1, now + 0.5, 0.35); return; }
    if (name === 'shift' && o.foe) { this.fire('shift', { ...o, vol: (o.vol ?? 1) * 0.6, pitch: -5 }); return; }
    if (name === 'pinned' || name === 'out') { const g = this.dip.gain; g.cancelScheduledValues(now); g.setTargetAtTime(0.35, now, 0.04); g.setTargetAtTime(1, now + 1.9, 0.5); }
    if (KINDS[name]) { this.fire(name, o); return; } const q = GUESS.find(([r]) => r.test(name)); if (q) this.fire(q[1], { ...o, vol: (o.vol ?? 1) * (q[2] ?? 1) }); else this.fire('click', { ...o, vol: (o.vol ?? 1) * 0.7 });
  }
  /** where it is, heard from the camera → [volume, left or right] */
  place(at) { if (!at) return [1, 0]; const m = this.game?.stage?.cam?.matrixWorld?.elements; if (!m) return [1, 0]; let { x, y, z } = at; if (at.isMatrix4) [x, y, z] = at.elements.slice(12, 15); if (typeof x !== 'number' || Number.isNaN(x + y + z)) return [1, 0]; x -= m[12]; y -= m[13]; z -= m[14]; const d = Math.hypot(x, y, z) || 1, side = (x * m[0] + y * m[1] + z * m[2]) / d; return [d < 11 ? 1 : 1 / (1 + ((d - 11) / 10) ** 2), clamp(side * 0.85, -0.85, 0.85)]; }
  file(name, o) { const q = KINDS[name]; let k = name; if (q.shape) k += '.' + (o.shape === 'paper' || o.shape === 'scissors' ? o.shape : 'rock'); if (q.mode) k += '.' + this.key()[1]; if (q.n) { this.turn[k] = ((this.turn[k] ?? -1) + 1) % q.n; k += '.' + this.turn[k]; } return 'x.' + k; }
  fire(name, o = {}) {
    const [near, pan] = this.place(o.at); let v = near * (o.vol ?? 1), p0 = 0; if (v < 0.035) return null; const buf = this.shelf.get(this.file(name, o)); if (!buf) return null; const c = this.ctx, small = name === 'step' || name === 'stick' || name === 'land' || name === 'type' || name === 'talk';
    if (o.big) p0 = -2; if (o.far) { p0 = -3; v *= 0.45; } if (this.shots.length >= MAXSFX) { if (small || v < 0.4) return null; const old = this.shots.shift(); try { old.g.gain.setTargetAtTime(0, c.currentTime, 0.01); old.s.stop(c.currentTime + 0.06); } catch { /* gone */ } }
    let p = (o.pitch ?? 0) + p0; const tuned = TUNED.has(name); if (tuned) { const k = this.key()[0]; p += k + (Math.random() - 0.5) * 0.14; } else p += (Math.random() - 0.5) * (small ? 2.4 : 1.3); let r = semi(p); if (o.bent) r *= this.bend;
    const s = c.createBufferSource(), g = c.createGain(), at = c.currentTime + (o.delay ?? 0); s.buffer = buf; s.playbackRate.value = r; g.gain.value = v * (small ? 0.85 + Math.random() * 0.3 : 1); s.connect(g); let w = null; if (Math.abs(pan) > 0.04 && c.createStereoPanner) { w = c.createStereoPanner(); w.pan.value = pan; g.connect(w); w.connect(this.fx); } else g.connect(this.fx);
    s.start(at); const h = { s, g }; this.shots.push(h); s.onended = () => { const i = this.shots.indexOf(h); if (i >= 0) this.shots.splice(i, 1); s.disconnect(); g.disconnect(); w?.disconnect(); }; return h;
  }
  /** a sound that lasts as long as you keep asking for it, every frame or so: engine (shape, n 0..1 = revs), drift, wind */
  hold(name, o = {}) { if (!this.live) return; const now = this.ctx.currentTime, file = this.file(name, o); let h = this.held.get(file); if (o.auto) { if (now - (this.last['!' + name] ?? -9) < 0.25) return; } else this.last['!' + name] = now; const [near, pan] = this.place(o.at), v = near * (o.vol ?? 1), r = semi(o.pitch ?? 0) * (name === 'engine' ? 0.7 + 0.8 * clamp(o.n ?? 0.4) : 1) * (0.6 + 0.4 * this.bend); if (!h) { const buf = this.shelf.get(file); if (!buf || v < 0.03) return; const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = r; g.gain.value = 0; s.connect(g); let w = null; if (c.createStereoPanner) { w = c.createStereoPanner(); g.connect(w); w.connect(this.fx); } else g.connect(this.fx); s.start(now, Math.random()); h = { s, g, w, keep: HELD[name] ?? 0.3 }; this.held.set(file, h); s.onended = () => { s.disconnect(); g.disconnect(); w?.disconnect(); }; } h.t = now; if (Math.abs((h.v ?? -1) - v) > 0.01) { h.v = v; h.g.gain.setTargetAtTime(v, now, 0.05); } if (Math.abs((h.r ?? 0) - r) > 0.004) { h.r = r; h.s.playbackRate.setTargetAtTime(r, now, 0.06); } if (h.w && Math.abs((h.p ?? 0) - pan) > 0.03) { h.p = pan; h.w.pan.setTargetAtTime(pan, now, 0.05); } }

  // ---------------------------------------------------------------- talk
  /** little muffled horn-and-reed syllables, in key. voice: 'BRAD', 'LATE HAND', or a number for each neighbour */
  murmur(voice, text) {
    if (!this.live || !text) return; const c = this.ctx, s = String(voice ?? 1), brad = /brad/i.test(s), late = /late|hand/i.test(s) || (typeof voice === 'number' && voice < 0.7); let h = 0; for (const x of s) h = (h * 31 + x.charCodeAt(0)) % 997; const n = Number.isFinite(+s) ? Math.round(+s) : h, base = brad ? -7 : late ? -12 : [0, 4, -3, 7, 2, 9, -5][((n % 7) + 7) % 7], gap = brad ? 0.088 : late ? 0.135 : 0.074 + (h % 4) * 0.006, kind = brad || late ? 'mute' : 'reed', [k, mode] = this.key(), pent = PENTA[mode];
    const was = this.talk.get(s); if (was) { was.gain.setTargetAtTime(0, c.currentTime, 0.015); this.talk.delete(s); } const g = c.createGain(); g.gain.value = late ? 1.15 : 0.9; g.connect(this.fx); this.talk.set(s, g); let t = c.currentTime + 0.02, j = 2, left = 0, made = 0; const words = String(text).split(/\s+/), ask = /\?\s*$/.test(text);
    for (let w = 0; w < words.length && made < 16; w++) { const v = words[w].toLowerCase().match(/[aeiouy]+/g) ?? ['e']; for (const q of v.slice(0, 3)) { const buf = this.shelf.get(`say.${kind}.${/[ie]/.test(q[0]) ? 'ee' : /[ou]/.test(q[0]) ? 'oh' : 'ah'}`); if (!buf) break; j = clamp(j + Math.floor(Math.random() * 3) - 1, 0, 5); if (w === words.length - 1) j = ask ? 5 : Math.min(j, 1); const src = c.createBufferSource(); src.buffer = buf; src.playbackRate.value = semi(k - (k > 3 ? 5 : 0) + base - 5 + 12 * Math.floor(j / 5) + pent[j % 5]) * (late ? 0.94 : 1); src.connect(g); src.start(t); made++; left++; src.onended = () => { src.disconnect(); if (!--left) { g.disconnect(); if (this.talk.get(s) === g) this.talk.delete(s); } }; t += gap; } t += /[.!?,:]$/.test(words[w]) ? gap * 1.6 : gap * 0.35; } if (!made) { g.disconnect(); this.talk.delete(s); }
  }

  // ---------------------------------------------------------------- each frame
  step(dt, { count = 0, danger = 0, speed = 0 } = {}) {
    const live = this.live, G = this.game, boss = this.id === 'boss'; let adv = dt; const c = this.ctx, now = live ? c.currentTime : 0; if (live) { adv = this.lastNow === undefined ? 0 : Math.min(0.25, now - this.lastNow); this.lastNow = now; } else this.lastNow = undefined;
    this.count = count; this.danger += clamp(Math.min(1, danger / 2) - this.danger, -dt * 0.3, dt * 1.6); this.speed += clamp(speed - this.speed, -dt * 0.7, dt * 1.5);
    // how fast the tune runs
    const lag = live && !this.direct ? Math.min(0.12, c.outputLatency || c.baseLatency || 0) : 0, B = this.now;
    if (B?.waiting && live) { this.waited += dt; if (this.waited > 2.5 || B.first.every((k) => this.shelf.got.has(k))) { B.waiting = false; this.shelf.want(FXKEYS); if (this.follow) this.shelf.want(samples(this.follow)); } }
    if (boss) {
      const t = G?.time ?? 0; if (this.lead && t - this.lead.t > 2.6) { this.bossT0 = t - this.lead.cap; this.lead = null; } const cap = this.lead ? this.lead.cap - 0.012 : 1e9, at = this.bossPos(t), was = this.bossWas ?? at, d = at < was || at > was + 0.35 ? dt : at - was; this.bossWas = at; this.stopAt = cap;
      if (live) { this.flow = (this.flow ?? 1) + ((dt > 0 ? Math.min(d / dt, 2) : 0) - (this.flow ?? 1)) * (1 - Math.exp(-14 * dt)); const want = Math.min(cap, at + lag), off = want - this.pos; if (this.struck || Math.abs(off) > 0.45) { if (Math.abs(off) > 0.1) B?.seek(want); this.pos = want; this.rate = this.flow = 1; } else { this.rate = clamp(this.flow + off * 3, 0, 1.6); this.pos = Math.min(cap, this.pos + adv * this.rate); } } else this.pos = at; this.struck = false; this.beatTime = Math.max(0, at);
    }
    else { this.gameT = undefined; const want = this.paused ? 0 : 1 - 0.5 * count; this.rate += (want - this.rate) * (1 - Math.exp(-(this.paused ? 20 : 12) * dt)); if (this.paused && this.rate < 0.02) this.rate = 0; if (B?.waiting && live) this.beatTime = 0; else { this.pos += adv * this.rate; const real = Math.max(0, this.pos - lag); let b = this.beatTime + dt * this.rate; b += (real - b) * (Math.abs(real - b) > 0.12 ? 1 : Math.min(1, dt * 6)); this.beatTime = Math.max(this.beatTime, b); } }
    if (!live) return;
    for (let i = this.later.length - 1; i >= 0; i--) if (this.later[i][0] <= now) this.later.splice(i, 1)[0][1]();
    // the count: the whole band goes under water and down a fourth, and a heart comes up
    const bend = semi(-5 * count); if (Math.abs(bend - this.bend) > 0.002 || (count < 0.01 && this.bend !== 1)) { this.bend = count < 0.01 ? 1 : bend; for (const v of this.voices) v.s.playbackRate.setTargetAtTime(v.r * this.bend, now, 0.02); this.low.frequency.setTargetAtTime(this.wet(), now, 0.03); }
    this.heartT -= dt; if (count > 0.4 && this.heartT <= 0) { this.heartT = 0.84; this.thump(0.75 * Math.min(1, count)); } else if (count < 0.1) this.heartT = 0;
    if (B && !B.waiting) { B.bed(); B.layers(this.danger, this.speed, now); B.play(this.pos, this.rate, now, boss ? this.stopAt : 1e9); }
    // sounds that hang on the player
    const P = G?.P; if (P && G.mode === 'play' && !this.paused) { if (P.grind && !P.busy) this.hold('grindloop', { vol: 0.9, auto: true }); if (P.gliding) this.hold('wind', { vol: 0.75, auto: true }); else if (this.speed > 0.12) this.hold('wind', { vol: this.speed * 0.8, pitch: this.speed * 5, auto: true }); }
    for (const [k, h] of this.held) if (now - h.t > h.keep || this.paused) { h.g.gain.setTargetAtTime(0, now, 0.05); try { h.s.stop(now + 0.35); } catch { /* gone */ } this.held.delete(k); }
  }
  /** one heartbeat */
  thump(v) { const b = this.shelf.get('heart'), c = this.ctx; if (!b) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = v; s.connect(g); g.connect(this.fx); s.start(); s.onended = () => { s.disconnect(); g.disconnect(); }; }
  /** how far under water the band is */
  wet() { return (this.paused ? 520 : 20000) * (420 / 20000) ** (this.paused ? 0 : clamp(this.count * 1.02) ** 0.45); }
  get beats() { return this.id ? (this.beatTime * BPM[this.id]) / 60 : 0; }
  get bossBeat() { const T = 60 / BPM.boss, t = Math.max(0, this.bossPos(this.game?.time ?? 0)) / T, o = this.boss, n = Math.floor(t); o.count = n % 4; o.phase = t - n; o.cycle = (t % 4) / 4; o.bar = Math.floor(t / 4); o.shoot = o.count === 3; o.until = ((3 - (t % 4) + 4) % 4) * T; return o; }

  // ---------------------------------------------------------------- knobs
  /** the pause screen: the band stops mid-bar and picks up exactly there */
  duck(on) { this.paused = !!on; if (!this.live) return; const n = this.ctx.currentTime; this.music1.gain.setTargetAtTime(this.loud() * (on ? 0.45 : 1), n, 0.06); this.low.frequency.setTargetAtTime(this.wet(), n, 0.05); for (const g of this.talk.values()) if (on) g.gain.setTargetAtTime(0, n, 0.03); }
  loud() { return this.vol.music ** 1.5; }
  levels({ music, sound } = {}) { if (typeof music === 'number') this.vol.music = clamp(music); if (typeof sound === 'number') this.vol.sound = clamp(sound); if (!this.ctx) return; const n = this.ctx.currentTime; this.music1.gain.setTargetAtTime(this.loud() * (this.paused ? 0.45 : 1), n, 0.03); this.fx.gain.setTargetAtTime(this.vol.sound ** 1.5, n, 0.03); }
  /** silence, now */
  stop() { this.now?.leave(0.1); this.now = null; this.id = null; for (const h of [...this.shots, ...this.held.values()]) try { h.s.stop(); } catch { /* gone */ } this.held.clear(); for (const g of this.talk.values()) g.disconnect(); this.talk.clear(); }
}
