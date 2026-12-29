// The music, as notes. No sound in here: score(id, pass) → { bpm, len (beats), chans, ev: [{ b beat, c channel, k sample, m midi, d beats, v }] }.
// Every tune hides the same five notes, the motif: 1 2 3 then a jump to 6, and a bend down to 5. ONE, TWO, THREE, SHOOT, and settle. It never gets home to 1 until `end`.
export const BPM = { title: 60, main: 104, broadway: 126, desert: 140, house: 92, ink: 96, boss: 100, stamp: 116, dawn: 60, end: 66 };
/** where home is, in semitones from C, and which 3rd. Effects follow this so they are always in tune with the band */
export const KEY = { title: [5, 'maj'], main: [-5, 'maj'], broadway: [0, 'maj'], desert: [2, 'min'], house: [4, 'maj'], ink: [0, 'min'], boss: [0, 'min'], stamp: [5, 'maj'], dawn: [5, 'maj'], end: [5, 'maj'] };
export const MOTIF = { maj: [0, 2, 4, 9, 7], min: [0, 2, 3, 8, 7] };
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = (s) => { const [, n, a, o] = /^([A-G])([#b]?)(-?\d)$/.exec(s); return PC[n] + (a === '#' ? 1 : a === 'b' ? -1 : 0) + 12 * (+o + 1); };
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14], add9: [0, 4, 7, 14], 6: [0, 4, 7, 9], 69: [0, 4, 7, 9, 14], m6: [0, 3, 7, 9], 9: [0, 4, 7, 10, 14], 13: [0, 4, 9, 10, 14], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], '7b9': [0, 4, 7, 10, 13], '7sus': [0, 5, 7, 10], '9sus': [0, 5, 7, 10, 14], sus2: [0, 2, 7], '7#5': [0, 4, 8, 10] };
const chord = (s) => { const [q, b] = s.split('/'), [, r, a, k] = /^([A-G])([#b]?)(.*)$/.exec(q), n = PC[r] + (a === '#' ? 1 : a === 'b' ? -1 : 0), bs = b ? midi(b + '0') % 12 : n % 12; return { root: (n + 12) % 12, bass: (bs + 12) % 12, tones: QUAL[k].map((i) => (n + i + 12) % 12) }; };
const above = (pc, lo) => lo + ((((pc - lo) % 12) + 12) % 12);
/** spread a chord upwards from `lo`, without its root if asked, never leaving two notes a semitone apart at the bottom of it */
const voice = (s, lo, { root = true, n = 4 } = {}) => { const c = chord(s); let t = c.tones.filter((p, i) => root || i > 0 || c.tones.length < 4); if (t.length > n) t = t.filter((p) => p !== c.tones[2]).slice(0, n); let v = t.map((p) => above(p, lo)).sort((a, b) => a - b); for (let i = 0; i < v.length - 1; i++) if (v[i + 1] - v[i] === 1) { v[i] += 12; v = v.sort((a, b) => a - b); } if (v.length > 2 && v[v.length - 1] - v[v.length - 2] === 1) { v[v.length - 2] -= 12; v.sort((a, b) => a - b); } return v; };

const dice = (n) => { let s = (n * 2654435761 + 12345) >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** a page of music being written. chans: { name: [level, pan, echo, {when:'danger'|'speed'}] } */
class Page {
  constructor(id, bars, chans, { meter = 4, swing = 0.5, loose = 0.006, pass = 0 } = {}) { Object.assign(this, { id, bpm: BPM[id], meter, len: bars * meter, chans, swing, loose, pass, ev: [] }); this.R = dice(pass * 97 + id.length * 31 + id.charCodeAt(0)); }
  add(c, k, b, m, d, v = 1) { this.ev.push({ b, c, k, m, d, v }); return this; }
  hit(c, k, b, v = 1) { return this.add(c, k, b, undefined, 0.5, v); }
  /** a tune in words: 'F4:.5 G4:.5 r:1 A4+C5:2'. Beats after the colon, '!' leans on it */
  line(c, k, b, str, v = 1, { up = 0, cut = 0.94 } = {}) { for (const w of str.trim().split(/\s+/)) { if (w === '|') continue; const [n, d0] = w.split(':'), d = parseFloat(d0), hard = w.endsWith('!'); if (n !== 'r') for (const q of n.split('+')) this.add(c, k, b, midi(q) + up, d * cut, v * (hard ? 1.25 : 1)); b += d; } return b; }
  /** chords given as names, one entry per change: ['Fadd9:4', …] → fn(name, beat, beats, index, next) */
  over(b, list, fn) { const l = list.trim().split(/\s+/).map((w) => { const i = w.lastIndexOf(':'); return [w.slice(0, i), +w.slice(i + 1)]; }); l.forEach(([s, d], i) => { fn(s, b, d, i, l[(i + 1) % l.length][0]); b += d; }); return b; }
  chance(p) { return this.R() < p; }
  end() { const s = this.swing, T = 60 / this.bpm; for (const e of this.ev) { const f = e.b - Math.floor(e.b); if (s !== 0.5) e.b = Math.floor(e.b) + (f < 0.5 ? f * 2 * s : s + (f - 0.5) * 2 * (1 - s)); e.b = Math.max(0, e.b + ((this.R() - 0.5) * 2 * this.loose) / T); e.v *= 0.92 + this.R() * 0.16; } this.ev = this.ev.filter((e) => e.b < this.len).sort((x, y) => x.b - y.b); return this; }
}
const walk = (P, c, k, b, list, v, lo = 28) => P.over(b, list, (s, at, d, i, next) => { const q = chord(s), r = above(q.bass, lo), n = above(chord(next).bass, lo), T = q.tones, up = P.chance(0.5); const third = above(T[1], r), fifth = above(T[2], r), sev = above(T[3] ?? T[0], r + 1); const near = n + (Math.abs(n + 1 - fifth) < Math.abs(n - 1 - fifth) ? 1 : -1); const l = d === 2 ? [r, P.chance(0.5) ? near : fifth] : d === 4 ? [r, up ? third : fifth, up ? fifth : P.chance(0.5) ? sev : third, near] : [r, third, fifth, sev, r + 12, sev, fifth, near]; l.slice(0, d).forEach((m, j) => P.add(c, k, at + j, m, 0.9, v * (j % 2 ? 0.88 : 1))); });

const SCORES = {
  // Sunday, late. One lamp. The clock on the desk ticks once a second, because that is what clocks do, so this is at 60.
  title(pass) {
    const P = new Page('title', 16, { left: [0.5, -0.15, 0.1], right: [0.72, 0.15, 0.25], clock: [0.22, 0.55, 0], glass: [0.1, 0, 0.2], bed: [0.09, 0, 0] }, { loose: 0.012, pass });
    const ch = 'Fadd9:4 Dm7:4 Bbmaj7:4 C7sus:4 F/A:4 Bbmaj7:4 Gm9:4 C7sus:2 C7:2 Dm7:4 Am7:4 Bbmaj7:4 F/A:4 Gm9:4 Bbm6:4 Fadd9/C:4 C7sus:4';
    P.over(0, ch, (s, b, d, i) => { const q = chord(s), r = above(q.bass, 34), v = voice(s, 50, { root: false, n: 3 }); P.add('left', 'felt', b, r, d, 0.8); if (d > 2) { P.add('left', 'felt', b + 1, v[0], d - 1, 0.42); P.add('left', 'felt', b + 1.5, v[1], d - 1.5, 0.36); P.add('left', 'felt', b + 2.5, v[2] ?? r + 12, 1.4, 0.4); if (P.chance(0.4)) P.add('left', 'felt', b + 3.5, v[1], 0.5, 0.28); } else { v.forEach((m, j) => P.add('left', 'felt', b + 0.5 + j * 0.04, m, 1.4, 0.36)); } if (i > 7) P.add('glass', 'glass', b, v[v.length - 1] + 12, d, 0.8); });
    P.line('right', 'felt', 0, 'r:1 F4:.5 G4:.5 A4:2 | D5:1.5 C5:2.5 | r:1 Bb4:.5 C5:.5 D5:2 | G5:1.5 F5:2.5 | r:1 A4:.5 G4:.5 F4:2 | D4:1.5 F4:.5 A4:2 | Bb4:1 A4:1 G4:1 D5:1 | C5:3 r:1', 0.9);
    P.line('right', 'felt', 32, 'r:1 D5:.5 E5:.5 F5:2 | E5:1.5 C5:.5 G4:2 | r:1 F4:.5 G4:.5 A4:2 | D5:1.5 C5:2.5 | r:1 Bb4:.5 A4:.5 D5:2 | Db5:1.5 Bb4:.5 G4:2 | F4:.5 G4:.5 A4:1 D5:1 C5:1 | r:4', 0.9);
    if (pass % 2) P.line('right', 'felt', 32, 'r:1 D6:.5 E6:.5 F6:2 | E6:1.5 C6:.5 G5:2 | r:1 F5:.5 G5:.5 A5:2 | D6:1.5 C6:2.5', 0.3); if (P.chance(0.6)) P.line('right', 'felt', 61, 'C6:.5 G5:.5 F5:2', 0.35);
    for (let b = 0; b < 64; b++) P.hit('clock', b % 2 ? 'tock' : 'clock', b, b % 2 ? 0.8 : 1); P.beds = { hum: 0.075 }; return P;
  },
  // October, a porch swing that wants oiling. Guitar, a clarinet that learned by ear, brushes, a banjo two gardens away
  main(pass) {
    const P = new Page('main', 32, { bass: [0.52, 0, 0], guitar: [0.46, -0.3, 0.08], banjo: [0.3, 0.42, 0.12], clar: [0.34, 0.14, 0.16], kit: [0.2, 0.1, 0], alarm: [0.36, 0.3, 0.05, { when: 'danger' }] }, { swing: 0.6, loose: 0.011, pass });
    const A = 'G:4 G/B:4 C6:4 C#dim7:4 G/D:4 E7:4 A7:4 D7:4 ', A2 = 'G:4 G/B:4 C6:4 C#dim7:4 G/D:4 E7:4 A7:2 D7:2 G6:4 ', B = 'C:4 Cm6:4 G:4 E7:4 A7:4 A7:4 D7:4 D7:4 ', all = A + A2 + B + A2;
    P.over(0, all, (s, b, d, i, nx) => { const q = chord(s), r = above(q.bass, 31), f = above(q.tones[2], 31), v = voice(s, 52, { n: 4 }); P.add('bass', 'ubass', b, r, 1.2, 1); if (d > 2) P.add('bass', 'ubass', b + 2, q.bass === q.root ? f : above(q.root, 31), 1.1, 0.85); if (d > 2 && P.chance(0.3)) P.add('bass', 'ubass', b + 3.5, above(chord(nx).bass, 31) - 1, 0.45, 0.6);
      for (let j = 1; j < d; j += 2) v.slice(1).forEach((m, k) => P.add('guitar', 'guitar', b + j + k * 0.02, m, 0.8, 0.62)); P.add('guitar', 'guitar', b + 0.5, v[0], 0.5, 0.4); if (d > 2) { P.add('guitar', 'guitar', b + 2, v[1], 0.6, 0.42); P.add('guitar', 'guitar', b + 2.5, v[2 % v.length], 0.5, 0.45); if (P.chance(0.5)) P.add('guitar', 'guitar', b + 3.5, v[v.length - 1], 0.5, 0.5); }
      const w = voice(s, 62, { n: 3 }); if (b >= 32 && b < 64 || b >= 96) [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].slice(0, d * 2).forEach((o, j) => { if (j % 4 !== 3 || P.chance(0.5)) P.add('banjo', 'banjo', b + o, w[[0, 1, 2, 1, 0, 2, 1, 2][j] % w.length], 0.45, j % 2 ? 0.6 : 0.85); }); });
    const a1 = 'G4:.5 A4:.5 B4:1 E5:1.5 D5:.5 | B4:1 r:.5 D5:.5 B4:.5 A4:.5 G4:1 | C5:1 E5:1 G5:1.5 E5:.5 | Bb4:1 C#5:1 E5:1.5 C#5:.5 | ';
    P.line('clar', 'clar', 0, a1 + 'D5:1.5 B4:.5 G4:2 | G#4:.5 B4:.5 D5:1 E5:1 D5:1 | C#5:1 A4:.5 C#5:.5 E5:1 G4:1 | F#4:1 A4:1 C5:.5 A4:.5 F#4:1', 0.95);
    P.line('clar', 'clar', 32, a1 + 'D5:1 B4:.5 D5:.5 G5:2 | E5:1 D5:.5 B4:.5 G#4:2 | C#5:1 E5:1 C5:.5 A4:.5 F#4:1 | G4:2.5 r:1.5', 0.95);
    P.line('clar', 'clar', 64, 'E5:1.5 C5:.5 G4:2 | Eb5:1.5 C5:.5 A4:2 | D5:.5 B4:.5 G4:1 B4:1 D5:1 | E5:1 D5:1 B4:1 G#4:1 | A4:.5 B4:.5 C#5:1 F#5:1.5 E5:.5 | r:1 C#5:.5 B4:.5 A4:2 | D4:.5 E4:.5 F#4:1 B4:1.5 A4:.5 | C5:1 B4:1 A4:1 F#4:1', 0.95);
    if (pass % 2 === 0) P.line('clar', 'clar', 96, a1 + 'D5:1 B4:.5 D5:.5 G5:2 | E5:1 D5:.5 B4:.5 G#4:2 | C#5:1 E5:1 C5:.5 A4:.5 F#4:1 | G4:2.5 r:1.5', 0.95); else { P.line('banjo', 'banjo', 96, a1 + 'D5:1 B4:.5 D5:.5 G5:2 | E5:1 D5:.5 B4:.5 G#4:2 | C#5:1 E5:1 C5:.5 A4:.5 F#4:1 | G4:2.5 r:1.5', 1.5); P.line('clar', 'clar', 96, 'D4:4 | G4:3 r:1 | E4:4 | G4:3 r:1 | B4:3 r:1 | G#4:3 r:1 | G4:2 F#4:2 | D4:3 r:1', 0.55); }
    for (let b = 0; b < 128; b++) { P.hit('kit', 'swish', b, b % 2 ? 0.55 : 0.8); if (b % 2) P.hit('kit', 'brush', b, 0.8); if (b % 4 === 0) P.hit('kit', 'thump', b, 0.8); if (P.chance(0.16)) P.hit('kit', 'brush', b + 0.5, 0.3); if (b % 32 === 31) { P.hit('kit', 'brush', b + 0.5, 0.7); P.hit('kit', 'log', b + 0.5, 0.5); } P.hit('alarm', 'log', b, b % 2 ? 0.6 : 0.9); P.hit('alarm', 'wood', b + 0.5, 0.45); }
    P.beds = { leaves: 0.025 }; return P;
  },
  // Three times round the blues, eight to the bar. Things on this page move to it, so it does not wander: exactly 126
  broadway(pass) {
    const P = new Page('broadway', 36, { left: [0.46, -0.2, 0], right: [0.6, 0.2, 0.06], brass: [0.34, -0.35, 0.1], kit: [0.3, 0, 0], ride: [0.1, 0.35, 0], alarm: [0.24, 0.3, 0, { when: 'danger' }], alarm2: [0.32, -0.3, 0.08, { when: 'danger' }] }, { swing: 0.6, loose: 0.003, pass });
    const blues = 'C:4 F:4 C:4 C7:4 F:4 F7:4 C:4 A7:4 Dm7:4 G7:4 C:4 G7:4';
    for (let c = 0; c < 3; c++) P.over(c * 48, blues, (s, b, d, i) => {
      const r = above(chord(s).root, 36), m3 = s.includes('m') ? 3 : 4, stop = c === 2 && i < 4, pat = c === 1 ? [0, 12, m3, m3 + 12, 7, 19, 9, 21] : i % 2 && s !== 'A7' ? [12, 10, 9, 7, 4, 7, 4, 2].map((x) => (x === 4 ? m3 : x)) : [0, m3, 7, 9, 10, 9, 7, m3];
      if (stop) { P.add('left', 'piano', b, r, 0.4, 1.2); P.add('left', 'piano', b, r + 12, 0.4, 1); } else pat.forEach((n, j) => { P.add('left', 'piano', b + j / 2, r + n, 0.46, j % 2 ? 0.72 : 1); });
      const v = voice(s === 'C' ? 'C6' : s === 'F' ? 'F6' : s, 57, { n: 4 });
      if (c === 1) for (const o of i % 2 ? [0.5, 1.5, 2.5] : [0, 1.5, 3]) v.forEach((m) => P.add('right', 'piano', b + o, m, 0.3, 0.5)); if (stop) v.forEach((m) => { P.add('brass', 'mute', b, m, 0.35, 0.7); P.add('right', 'piano', b, m + 12, 0.3, 0.5); });
      if (c > 0 && i > 3 && i % 2 === 0) v.slice(0, 3).forEach((m) => { P.add('brass', 'mute', b + 3.5, m, 0.4, 0.6); }); v.slice(1).forEach((m) => { P.add('alarm2', 'mute', b + 0.5, m + 12, 0.25, 0.5); P.add('alarm2', 'mute', b + 2.5, m + 12, 0.25, 0.42); }); });
    P.line('right', 'piano', 0, 'C5:.5 D5:.5 E5:1 A5:1.5 G5:.5 | r:.5 A5:.5 C6:.5 A5:.5 F5:1 r:1 | Eb5:.5 E5:.5 G5:1 E5:.5 C5:.5 r:1 | r:.5 Bb5:.5 A5:.5 G5:.5 E5:1 r:1 | F5:.5 G5:.5 A5:1 D6:1.5 C6:.5 | r:.5 Eb6:.5 C6:.5 A5:.5 F5:1 r:1 | E5:1 G5:1 C6:1.5 G5:.5 | C#6:.5 A5:.5 G5:.5 E5:.5 C#5:1 r:1 | D5:.5 F5:.5 A5:1 C6:1.5 A5:.5 | B5:.5 G5:.5 F5:.5 D5:.5 B4:1 r:1 | C5:.5 D5:.5 E5:.5 G5:.5 A5:.5 G5:.5 E5:.5 D5:.5 | C5:1 r:1 G5:1 r:1', 0.95);
    P.line('brass', 'mute', 48, 'r:4 | r:4 | C5:.5 D5:.5 E5:1 A5:1.5 G5:.5 | r:4 | r:4 | F5:.5 G5:.5 A5:1 D6:1 C6:1 | r:4 | r:2 E5:.5 G5:.5 A5:1 | F5:3 r:1 | D5:3 r:1 | E5:1 r:.5 C5:.5 G4:1 r:1 | r:4', 1.1);
    P.line('right', 'piano', 96, 'r:1 C6:.5 D6:.5 E6:.5 G6:.5 E6:.5 C6:.5 | r:1 A5:.5 C6:.5 D6:.5 C6:.5 A5:.5 F5:.5 | r:1 C6:.5 D6:.5 Eb6:.5 E6:.5 C6:.5 A5:.5 | r:1 Bb5:.5 G5:.5 E5:.5 G5:.5 Bb5:.5 C6:.5 | F5:.5 G5:.5 A5:1 D6:1.5 C6:.5 | r:.5 C6:.5 Eb6:.5 C6:.5 A5:.5 F5:.5 r:1 | C5+E5:.5 D5:.5 E5+G5:1 A5+C6:1.5 G5:.5 | C#6:.5 A5:.5 G5:.5 E5:.5 C#5:.5 E5:.5 G5:.5 A5:.5 | D6:1 A5:.5 F5:.5 D5:1 F5:1 | D6:.5 B5:.5 G5:.5 F5:.5 D5:.5 B4:.5 G4:1 | C5:.5 D5:.5 E5:1 A5:1.5 G5:.5 | C6:1 r:3', 0.95);
    for (let b = 0; b < 144; b++) { const quiet = b >= 96 && b < 112; if (!quiet || b % 4 === 0) P.hit('kit', 'kick', b, b % 2 ? 0.6 : 0.95); if (b % 2) P.hit('kit', quiet ? 'clap' : 'snare', b, quiet ? 0.5 : 0.42); if (!quiet) { P.hit('ride', 'ride', b, 1); if (b % 2) P.hit('ride', 'ride', b + 0.5, 0.6); } if (b % 16 === 15) { P.hit('kit', 'snare', b + 0.5, 0.36); } P.hit('alarm', 'hat', b, 0.6); P.hit('alarm', 'hat', b + 0.5, 0.9); }
    return P;
  },
  // A straight line to the end of the world. The band never turns; the sky does
  desert(pass) {
    const P = new Page('desert', 48, { pulse: [0.3, 0, 0], pad: [0.24, -0.3, 0], pad2: [0.2, 0.35, 0], lead: [0.28, 0.1, 0.4], blip: [0.24, 0.4, 0.45], kit: [0.34, 0, 0], hats: [0.11, 0.25, 0], fast: [0.26, -0.1, 0.05, { when: 'speed' }], rush: [0.28, -0.35, 0.3, { when: 'speed' }], fhat: [0.15, -0.25, 0, { when: 'speed' }] }, { loose: 0.002, pass });
    const ch = 'Dm9:16 G/D:16 Bbmaj9:16 C6:16 Dm9:16 G/D:16 Fmaj9:16 C6:8 Am7:8 Bbmaj9:16 C6:16 Dm7:16 Am7:16'; const arp = [0, 2, 1, 3, 2, 1, 3, 0];
    P.over(0, ch, (s, b, d) => { const q = chord(s), r = above(q.bass, 36), v = voice(s, 55, { root: false, n: 4 }), w = voice(s, 67, { n: 4 }); P.add('pad', 'pad', b, v[0], d, 1); P.add('pad', 'pad', b, v[v.length - 1], d, 0.7); P.add('pad2', 'pad', b, v[1], d, 1); if (v[2] !== undefined && v.length > 3) P.add('pad2', 'pad', b, v[2], d, 0.7); P.add('pad', 'pad', b, v.some((m) => Math.abs(m - r - 12) === 1) ? r : r + 12, d, 0.6);
      for (let j = 0; j < d * 2; j++) { const o = j % 8 === 7 ? 12 : j % 8 === 3 ? 7 : 0; P.add('pulse', 'saw', b + j / 2, r + o, 0.45, j % 2 ? 0.7 : 1); P.add('fast', 'sawhot', b + j / 2, r + o, 0.4, j % 2 ? 0.75 : 1); P.add('rush', 'blip', b + j / 2 + 0.25, w[j % w.length] + (j % 3 === 2 ? 12 : 0), 0.25, 0.7); if (b >= 64 && (j % 8 !== 5 || P.chance(0.4))) P.add('blip', 'blip', b + j / 2, w[arp[j % 8] % w.length], 0.4, j % 4 ? 0.65 : 0.95); } });
    P.line('lead', 'lead', 0, 'r:16 | D5:2 E5:2 F5:4 B5:5 A5:3', 0.9, { cut: 1 }); P.line('lead', 'lead', 32, 'r:4 A5:2 G5:2 F5:4 D5:4 | E5:6 G5:2 E5:4 C5:4', 0.8, { cut: 1 });
    P.line('lead', 'lead', 80, 'D5:2 E5:2 F5:4 B5:5 A5:3 | r:2 C6:3 A5:3 G5:4 E5:4 | G5:6 E5:2 A5:6 r:2', 0.9, { cut: 1 }); P.line('lead', 'lead', 128, 'r:4 D5:2 F5:2 A5:4 D6:4 | E6:5 D6:1 C6:4 G5:6 | D5:2 E5:2 F5:4 B5:5 A5:3 | ' + (pass % 2 ? 'A5:4 G5:4 E5:6 r:2' : 'E5:8 C5:6 r:2'), 0.85, { cut: 1 });
    for (let b = 0; b < 192; b++) { const n = b % 4; if (n !== 1 || b % 8 === 5) P.hit('kit', 'kick', b, n === 0 ? 1 : 0.8); P.hit('kit', 'kick', b + 0.5, n === 0 || n === 2 ? 0.55 : 0); if (n % 2) P.hit('kit', 'snare', b, 0.32); P.hit('hats', 'hat', b, 1); P.hit('hats', 'hat', b + 0.5, 0.65); for (const o of [0.25, 0.75]) P.hit('fhat', 'shaker', b + o, 0.8); if (b % 32 === 31) for (const o of [0.25, 0.5, 0.75]) P.hit('kit', 'snare', b + o, 0.2 + o * 0.2); if (b % 64 === 0) P.hit('hats', 'ride', b, 2); }
    P.ev = P.ev.filter((e) => e.v > 0); P.beds = { air: 0.05 }; return P;
  },
  // Built on 3 + 3 + 2, like bricks. Marimba for the wood, glass for the glass, and the river goes right through the living room
  house(pass) {
    const P = new Page('house', 32, { low: [0.36, 0, 0.05], mar: [0.3, -0.32, 0.12], mar2: [0.3, 0.34, 0.12], glass: [0.17, 0.05, 0.2], tune: [0.42, 0.05, 0.25], tick: [0.11, 0.45, 0.1], alarm: [0.24, 0, 0.05, { when: 'danger' }], alarm2: [0.2, -0.3, 0.1, { when: 'danger' }] }, { loose: 0.004, pass });
    const ch = 'E69:4 Emaj9:4 C#m9:4 C#m9:4 Amaj9:4 Amaj9:4 B9sus:4 B9sus:4 E69:4 Emaj9/G#:4 A69:4 F#m9:4 C#m9:4 G#m7:4 Amaj9:4 B9sus:4 F#m7:4 F#m7:4 G#m7:4 G#m7:4 A69:4 Amaj9:4 B9sus:4 B9sus:4 E69:4 Emaj9/G#:4 A69:4 F#m9:4 C#m9:4 Amaj9:4 B9sus:4 B9sus:4';
    P.over(0, ch, (s, b, d, i) => { const q = chord(s), r = above(q.bass, 40), v = voice(s, 57, { root: false, n: 4 }), w = voice(s, 64, { root: false, n: 4 }); for (const o of [0, 1.5, 3]) P.add('low', 'marimba', b + o, o === 1.5 ? above(q.tones[2], r) : r, 0.9, o ? 0.75 : 1);
      [0, 1, 2, 0, 1, 2, 3, 1].forEach((n, j) => P.add('mar', 'marimba', b + j / 2, v[n % v.length], 0.4, [1, 0.55, 0.6, 0.95, 0.55, 0.6, 0.9, 0.55][j])); if (i > 3) [0.75, 1.75, 2.25, 3.25, 3.75].forEach((o, j) => { if (P.chance(0.8)) P.add('mar2', 'marimba', b + o, w[(j * 2 + i) % w.length] + (j === 3 ? 12 : 0), 0.3, j % 2 ? 0.6 : 0.8); });
      P.add('glass', 'glass', b, v[1], 4, 0.8); P.add('glass', 'glass', b, v[v.length - 1], 4, 0.6);
      for (let j = 0; j < 8; j++) P.add('alarm', 'marimba', b + j / 2, r, 0.3, j % 3 === 0 && j < 7 ? 1.1 : 0.6); for (const o of [0, 1.5, 3, 3.5]) P.add('alarm2', 'strings', b + o, r + (o === 3.5 ? 13 : 12), 0.4, o === 3.5 ? 0.6 : 0.9); });
    P.line('tune', 'vib', 0, 'E4:1.5 F#4:1.5 G#4:1 | C#5:1.5 B4:2.5 | r:4 | r:1.5 G#4:1.5 B4:1 | E5:1.5 C#5:1.5 G#4:1 | B4:4 | r:4 | F#4:1.5 A4:1.5 C#5:1', 0.9); P.line('tune', 'vib', 32, 'B4:1.5 G#4:1.5 E4:1 | B4:3 G#4:1 | A4:1.5 B4:1.5 C#5:1 | F#5:1.5 E5:2.5 | r:1.5 G#4:1.5 B4:1 | F#5:1.5 D#5:2.5 | C#5:3 B4:1 | F#4:4', 0.9);
    P.line('tune', 'glass', 64, 'F#4:3 A4:3 C#5:2 | B4:5 F#4:3 | A4:3 B4:3 C#5:2 | F#5:3 E5:5', 0.8, { cut: 1 }); P.line('tune', 'vib', 96, 'E5:1.5 F#5:1.5 G#5:1 | C#6:1.5 B5:2.5 | A5:1.5 G#5:1.5 E5:1 | C#5:4 | E4:1.5 F#4:1.5 G#4:1 | C#5:1.5 B4:2.5 | A4:3 F#4:1 | ' + (pass % 2 ? 'C#5:1.5 B4:2.5' : 'F#4:4'), 0.9);
    for (let b = 0; b < 128; b++) { if (b % 4 === 0) { P.hit('tick', 'log', b, 1); P.hit('tick', 'log', b + 1.5, 0.7); P.hit('tick', 'log', b + 3, 0.8); } P.hit('tick', 'shaker', b, 0.7); P.hit('tick', 'shaker', b + 0.5, 0.45); if (b % 32 === 30) P.hit('tick', 'wood', b + 0.5, 0.7); P.hit('alarm', 'wood', b + 0.5, b % 4 === 3 ? 0.5 : 0.2); }
    P.beds = { falls: 0.07 }; return P;
  },
  // Rain on a tin roof, a bass that has seen things, and the same five notes gone sour
  ink(pass) {
    const P = new Page('ink', 32, { bass: [0.5, 0, 0], vib: [0.24, -0.35, 0.15], brass: [0.24, -0.1, 0.08], horn: [0.3, 0.18, 0.3], kit: [0.2, 0.12, 0], alarm: [0.25, 0, 0, { when: 'danger' }], alarm2: [0.13, 0.35, 0.1, { when: 'danger' }] }, { swing: 0.62, loose: 0.008, pass });
    const A = 'Cm6:4 Ab6:4 Dm7b5:4 G7b9:4 Cm7:4 Cm/Bb:4 Ab7:4 G7b9:4 ', all = A + A + 'Fm7:2 Db6:2 Fm7:4 Cm7:2 Ab6:2 Cm6:4 Ab7:4 Ab7:4 Dm7b5:4 G7#5:4 ' + A;
    walk(P, 'bass', 'ubass', 0, all, 1, 31); P.over(0, all, (s, b, d, i) => { const v = voice(s, 55, { root: false, n: 3 }); for (const o of d < 4 ? [0.5] : [[1.5], [1, 2.5], [0.5, 3.5], [2]][Math.floor(P.R() * 4)]) v.forEach((m, k) => P.add('vib', 'vib', b + o + k * 0.012, m, Math.min(1.8, d - o), 0.8)); if (d > 2 && (b % 16 === 4 || b % 32 === 24)) { const q = chord(s), r = above(q.root, 36); P.add('brass', 'brass', b, r, 3.6, 1); P.add('brass', 'brass', b, above(q.tones[2], r), 3.6, 0.6); P.add('brass', 'brass', b + 0.02, above(q.tones[3] ?? q.tones[1], r + 8), 3.6, 0.5); }
      const r = above(chord(s).bass, 36); for (const o of [0, 0.5, 1, 2, 2.5, 3]) if (o < d) P.add('alarm', 'strings', b + o, r, 0.4, o === 0 || o === 2 ? 1 : 0.7); });
    const t = 'r:1 C4:.5 D4:.5 Eb4:2 | Ab4:2 G4:2 | r:1 F4:.5 Ab4:.5 C5:1.5 Ab4:.5 | G4:1 F4:.5 D4:.5 B3:2 | ', u = 'r:1 Eb4:.5 G4:.5 Bb4:2 | G4:1.5 F4:.5 Eb4:1 D4:1 | C4:1 Eb4:.5 Gb4:.5 Ab4:1 Eb4:1 | D4:3 r:1';
    P.line('horn', 'mute', 0, t + u, 1); P.line('horn', 'mute', 32, 'r:1 C5:.5 D5:.5 Eb5:2 | Ab5:2 G5:2 | r:1 F5:.5 D5:.5 C5:1.5 Ab4:.5 | B4:1 D5:.5 F5:.5 Ab5:1 G5:1 | Eb5:1.5 D5:.5 C5:2 | Bb4:1.5 G4:.5 Eb4:2 | C5:1 Bb4:.5 Ab4:.5 Gb4:1 Eb4:1 | D4:3 r:1', 1);
    P.line('horn', 'mute', 64, 'F4:.5 G4:.5 Ab4:1 Db5:1.5 C5:.5 | r:4 | C4:.5 D4:.5 Eb4:1 Ab4:1.5 G4:.5 | r:4 | r:1 C5:.5 Eb5:.5 Gb5:2 | F5:1 Eb5:.5 C5:.5 Ab4:2 | D5:1 C5:.5 Ab4:.5 F4:2 | Eb4:2 B3:2', 1); P.line('horn', pass % 2 ? 'vib' : 'mute', 96, t + 'r:1 Eb4:.5 G4:.5 Bb4:2 | G4:1.5 F4:.5 Eb4:1 D4:1 | C4:1 Eb4:.5 Gb4:.5 Ab4:1 Eb4:1 | D4:.5 F4:.5 Ab4:1 G4:2', 1);
    for (let b = 0; b < 128; b++) { P.hit('kit', 'swish', b, b % 2 ? 0.7 : 0.9); if (b % 2) { P.hit('kit', 'ride', b, 0.22); P.hit('kit', 'brush', b + 0.5, 0.28); } else P.hit('kit', 'ride', b, 0.28); if (b % 16 === 15) P.hit('kit', 'brush', b + 0.5, 0.8); P.hit('alarm2', 'hat', b + 0.5, 1); P.hit('alarm2', 'log', b, b % 4 === 0 ? 1 : 0.4); }
    P.beds = { rain: 0.1 }; return P;
  },
  // ONE. TWO. THREE. ( ). Every bar leaves a hole on the fourth beat, and the hole is where you throw
  boss(pass) {
    const P = new Page('boss', 32, { slab: [0.68, 0, 0], count: [0.3, 0.1, 0.05], brass: [0.34, -0.12, 0], brass2: [0.34, 0.2, 0], str: [0.26, -0.3, 0], choir: [0.2, 0.1, 0], suck: [0.16, 0, 0], kit: [0.36, 0, 0], alarm: [0.2, 0.35, 0, { when: 'danger' }] }, { loose: 0.002, pass });
    const A = 'Cm:4 Ab:2 Cm:2 Ab:4 G7:4 ', B = 'Fm:4 Cm:4 Dm7b5:4 G7:4 ', all = A + A + B + A + A + B + 'Ab:4 Bb:4 Cm:4 Ab:2 Cm:2 Ab:4 Bb:4 Dm7b5:4 G7:4 ';
    P.over(0, all, (s, b, d) => { const q = chord(s), r = above(q.root, 31), v = voice(s, 55, { n: 3 }), w = voice(s, 48, { n: 3 }), big = b >= 48, at = b % 4, long = Math.min(d, 3 - at) - 0.15;
      for (let o = 0; o < d; o++) if (at + o < 3) { const j = at + o; P.hit('slab', 'slab', b + o, j ? 0.75 : 1); P.hit('kit', 'kick', b + o, 0.9); P.add('count', 'marimba', b + o, v[j] + 12, 0.5, 1); P.hit('count', 'wood', b + o, 0.8); P.add('str', 'strings', b + o, r + 12, 0.45, 1); P.add('str', 'strings', b + o + 0.5, j === 2 ? above(q.tones[2], r + 12) : r + 12, 0.38, 0.7); if (big) P.add('str', 'strings', b + o + 0.5, r + 24, 0.3, 0.5); P.hit('alarm', 'hat', b + o + 0.5, 1); }
      if (b >= 16) v.forEach((m) => P.add('choir', 'choir', b, m, long, big ? 1 : 0.7)); P.add('brass', 'brass', b, r, long, 0.85); if (big) P.add('brass', 'brass', b, w[1], long, 0.4); });
    for (let b = 0; b < 128; b += 4) { P.hit('suck', 'suck', b + 3.05, 1); if (b % 8 || b >= 48) P.hit('kit', 'snare', b + 1, 0.4); }
    const t = 'C4:1 D4:1 Eb4:.9 r:1.1 | Ab4:1.8! G4:1 r:1.2 | C4:1 Eb4:1 Ab4:.9 r:1.1 | G4:1 F4:1 D4:.9 r:1.1 | ', f = 'F4:1 G4:1 Ab4:.9 r:1.1 | G4:1 Eb4:1 C4:.9 r:1.1 | D4:1 F4:1 Ab4:.9 r:1.1 | B3:1 D4:1 G4:.9 r:1.1 | ';
    P.line('brass2', 'brass', 0, t + t + f + t, 1); P.line('brass2', 'brass', 64, t + f, 1); P.line('brass2', 'mute', 48, t + t + f, 0.8, { up: 12 }); P.line('brass2', 'brass', 96, 'C4:1 Eb4:1 Ab4:.9 r:1.1 | D4:1 F4:1 Bb4:.9 r:1.1 | C4:1 D4:1 Eb4:.9 r:1.1 | Ab4:1.8! G4:1 r:1.2 | C4:1 Eb4:1 Ab4:.9 r:1.1 | D4:1 F4:1 Bb4:.9 r:1.1 | F4:1 Ab4:1 D5:.9 r:1.1 | B4:1 G4:1 D4:.9 r:1.1', 1);
    P.line('brass2', 'mute', 96, 'r:4 | r:4 | C5:1 D5:1 Eb5:.9 r:1.1 | Ab5:1.8 G5:1 r:1.2 | r:4 | r:4 | r:4 | r:4', 0.8); P.beds = { rain: 0.03 }; return P;
  },
  // Three rubber stamps and a grin
  stamp(pass) {
    const P = new Page('stamp', 16, { bass: [0.46, 0, 0], pizz: [0.5, -0.3, 0.1], mar: [0.4, 0.25, 0.12], clar: [0.24, 0.05, 0.12], kit: [0.2, 0.1, 0] }, { swing: 0.58, loose: 0.006, pass });
    const ch = 'F:4 Dm7:4 Gm7:4 C7:4 F:4 D7:4 Gm7:2 C7:2 F6:4 Bb:4 Bbm6:4 F/A:4 D7:4 Gm7:4 C7:4 F6:2 D7:2 Gm7:2 C7:2';
    P.over(0, ch, (s, b, d) => { const q = chord(s), r = above(q.bass, 36), v = voice(s, 55, { n: 4 }); P.add('bass', 'ubass', b, r, 0.9, 1); if (d > 2) P.add('bass', 'ubass', b + 2, above(q.tones[2], 34), 0.9, 0.85); for (let j = 1; j < d; j += 2) v.slice(1).forEach((m) => P.add('pizz', 'pizz', b + j, m, 0.4, 0.55)); });
    P.line('mar', 'marimba', 0, 'F4:.5 G4:.5 A4:1 D5:1.5 C5:.5 | A4:1 r:.5 C5:.5 F5:1 r:1 | Bb4:.5 C5:.5 D5:1 G5:1.5 F5:.5 | E5:1 C5:1 Bb4:1 r:1 | F4:.5 G4:.5 A4:1 D5:1.5 C5:.5 | A4:1 C5:.5 D5:.5 F#5:1 r:1 | F5:.5 D5:.5 Bb4:1 E5:.5 C5:.5 Bb4:1 | A4:1 F4:1 r:2', 1); P.line('clar', 'clar', 32, 'D5:1.5 F5:.5 D5:1 Bb4:1 | Db5:1.5 F5:.5 Db5:1 Bb4:1 | C5:2 A4:1 C5:1 | F#4:1 A4:1 C5:1 D5:1 | F5:1.5 D5:.5 Bb4:2 | E5:1.5 C5:.5 Bb4:2 | A4:1 C5:1 A4:1 F#4:1 | G4:1 Bb4:1 E4:1 r:1', 0.9); P.line('mar', 'marimba', 56, 'F4:.5 G4:.5 A4:1 D5:1.5 C5:.5 | Bb4:.5 A4:.5 G4:1 C5:1 r:1', 0.8);
    for (let b = 0; b < 64; b++) { P.hit('kit', 'swish', b, 0.6); if (b % 2) P.hit('kit', 'brush', b, 0.7); if (b % 8 === 6) { P.hit('kit', 'wood', b, 0.6); P.hit('kit', 'log', b + 0.5, 0.6); } } return P;
  },
  // the rain has stopped and nobody has said anything yet
  dawn(pass) {
    const P = new Page('dawn', 12, { left: [0.42, -0.15, 0.15], right: [0.55, 0.15, 0.35], glass: [0.2, 0.2, 0.2], glass2: [0.16, -0.3, 0.2], bird: [0.1, 0.55, 0.3] }, { loose: 0.015, pass });
    P.over(0, 'Bb69:4 Bb69:4 Fadd9:4 F/A:4 Gm7:4 Bb69:4 C7sus:4 C7sus:4 Dm7:4 Bb69:4 F/C:4 C7sus:4', (s, b, d) => { const q = chord(s), r = above(q.bass, 34), v = voice(s, 57, { root: false, n: 3 }); P.add('left', 'felt', b, r, d, 0.8); P.add('left', 'felt', b + 2, v[0], 2, 0.4); P.add('glass', 'glass', b, v[1], d, 1); P.add('glass2', 'glass', b, v[v.length - 1], d, 0.9); });
    P.line('right', 'felt', 0, 'r:4 | r:4 | r:1 F4:.5 G4:.5 A4:2 | D5:1.5 C5:2.5 | r:4 | r:2 D5:2 | C5:4 | r:4 | r:1 A4:.5 C5:.5 F5:2 | D5:4 | r:1 F4:.5 G4:.5 A4:2 | G4:4', 0.9); for (const b of [1, 6, 17.5, 26, 33, 41]) if (P.chance(0.8)) P.hit('bird', 'bird', b + P.R(), 0.5 + P.R() * 0.5); P.beds = { air: 0.03 }; return P;
  },
  // 7:59. The clock has stopped mattering. The tune finally goes home
  end(pass) {
    const P = new Page('end', 20, { left: [0.5, -0.15, 0.1], right: [0.64, 0.12, 0.22], guitar: [0.36, 0.35, 0.12], glass: [0.15, 0, 0.2], clar: [0.3, -0.25, 0.2], bass: [0.36, 0, 0], bird: [0.1, 0.6, 0.3] }, { loose: 0.012, pass });
    const ch = 'Fadd9:4 F/A:4 Bbmaj7:4 C7sus:4 Dm7:4 Am7:4 Bbmaj7:4 C7sus:2 C7:2 Fadd9:4 F/A:4 Gm7:4 Bbm6:4 F/C:4 C7sus:2 C7:2 Fadd9:4 Bb69:4 F/A:4 Gm7:2 C7:2 F6:4 Fadd9:4';
    P.over(0, ch, (s, b, d, i) => { const q = chord(s), r = above(q.bass, 34), v = voice(s, 50, { root: false, n: 3 }), g = voice(s, 60, { n: 4 }); P.add('left', 'felt', b, r, d, 0.8); v.forEach((m, j) => { const o = (d > 2 ? 1 : 0.5) + j * 0.5; if (o < d) P.add('left', 'felt', b + o, m, d - o, 0.42); }); if (b >= 32) { for (let j = 0; j < d * 2; j++) P.add('guitar', 'guitar', b + j / 2, g[[0, 2, 1, 3, 2, 1, 3, 2][j % 8] % g.length], 0.6, j % 4 ? 0.6 : 0.85); P.add('bass', 'ubass', b, r, d * 0.8, 0.9); } P.add('glass', 'glass', b, v[v.length - 1] + 12, d, 0.7); });
    P.line('right', 'felt', 0, 'r:1 F4:.5 G4:.5 A4:2 | D5:1.5 C5:2.5 | r:1 Bb4:.5 C5:.5 D5:2 | G5:1.5 F5:2.5 | r:1 D5:.5 E5:.5 F5:2 | E5:1.5 C5:.5 G4:2 | r:1 F4:.5 G4:.5 A4:2 | Bb4:2 G4:2 | r:1 F4:.5 G4:.5 A4:2 | D5:1.5 C5:2.5 | r:1 Bb4:.5 C5:.5 D5:2 | Db5:1.5 Bb4:.5 G4:2 | A4:2 F4:1 A4:1 | G4:2 E4:2 | F4:.5 G4:.5 A4:1 D5:1.5 C5:.5 | D5:1 F5:1 A4:2 | C5:2 A4:2 | Bb4:1 A4:1 G4:2 | F4:4 | r:4', 0.9);
    P.line('clar', 'clar', 32, 'C5:4 | A4:3 r:1 | D5:4 | G4:3 r:1 | F4:4 | F4:2 E4:2 | r:4 | r:2 F4:.5 G4:.5 A4:1 | F5:3 r:1 | D5:2 C5:2 | A4:4 | r:4', 0.6); for (const b of [2, 9.5, 21, 34, 45.5, 58, 70, 74]) if (P.chance(0.75)) P.hit('bird', 'bird', b + P.R(), 0.6 + P.R() * 0.4); return P;
  },
};
export const TRACKS = Object.keys(SCORES);
export const score = (id, pass = 0) => SCORES[id]?.(pass).end();
/** the sample that is nearest to a note: one is kept for every fourth semitone */
export const near = (m) => Math.round(m / 4) * 4;
