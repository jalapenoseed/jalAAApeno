// The bot that proves a page can be finished. Not part of the game.
import { V, clamp, flat, FORMS, LOSES, duel } from './core.js';
const a = V(), b = V();
export class Bot {
  constructor(g) { this.g = g; this.t = 0; this.stuck = 0; this.last = V(); this.wait = 0; g.bot = this; }
  toward(o, p, k = 1) { const P = this.g.P, d = flat(a.subVectors(p, P.p), P.up), l = d.length(); if (l < 0.05) { o.x = o.y = 0; return 0; } d.divideScalar(l); o.x = d.dot(this.g.cam.right(P.up)) * k; o.y = d.dot(this.g.cam.ahead(P.up)) * k; return l; }
  pick(o, f) { const P = this.g.P; if (P.bench?.[f] > 0) return false; o[f] = true; return true; }
  run(o, dt) {
    const g = this.g, L = g.L, P = g.P; this.t += dt; this.wait -= dt; o.x = o.y = 0; o.jump = o.hold = false; if (P.busy) return o;
    const q = L.goals[L.goal]; if (q?.bot) { q.bot(L, P, o, dt); return o; }
    // answer what is about to land
    if (this.wait <= 0) { for (const e of L.foes) if (!e.dead && e.type !== 'hover' && e.p.distanceTo(P.p) < 7 && e.threat(P) < 0.3) { if (this.pick(o, LOSES[e.shape])) { this.wait = 0.45; return o; } } for (const s of L.shots) if (!s.back && s.p.distanceTo(P.p) / s.v.length() < 0.35) { if (this.pick(o, LOSES[s.shape])) { this.wait = 0.4; return o; } } }
    let to = L.spot(q); if (!to) return o;
    const foe = L.foes.filter((e) => !e.dead && e.type !== 'hover' && e.p.distanceTo(P.p) < 7 && q.fight !== false).sort((x, y) => x.p.distanceTo(P.p) - y.p.distanceTo(P.p))[0]; if (foe && P.grounded) { to = foe.p; if (foe.p.distanceTo(P.p) < 5 && this.wait <= 0) { if (this.pick(o, LOSES[foe.shape])) this.wait = 0.8; } if (foe.p.distanceTo(P.p) < 2.4) { this.toward(o, to, -1); return o; } }
    const far = this.toward(o, to), dir = flat(b.subVectors(to, P.p), P.up).normalize().clone();
    if (P.p.distanceTo(this.last) > 0.6) { this.last.copy(P.p); this.stuck = 0; } else this.stuck += dt;
    if (!foe && q.form && P.form !== q.form && far < (q.near ?? 6) && this.wait <= 0 && P.grounded) { if (this.pick(o, q.form)) this.wait = 0.5; }
    if (!foe && q.do && FORMS.includes(q.do) && far < (q.near ?? 4) && this.wait <= 0) { if (this.pick(o, q.do)) this.wait = 0.8; }
    if (!foe && q.do === 'throw' && far < (q.near ?? 4) && this.wait <= 0 && this.pick(o, q.form)) this.wait = 0.8;
    const wall = L.targets.find((t) => t.on && t.wall && t.pos().distanceTo(P.p) < 4); if (!foe && wall && this.wait <= 0 && this.pick(o, LOSES[wall.shape])) this.wait = 0.7;
    if (q.do === 'jump' && far < (q.near ?? 4) && P.grounded) o.jump = true;
    // gaps and steps
    if (P.grounded) { const p = P.p.clone().addScaledVector(P.up, 0.8).addScaledVector(dir, 1.3), gap = L.down(p, 8); if (far > 1.6 && gap > 3.2 && q.gap !== false) { o.jump = true; } const h = L.ray(P.p.clone().addScaledVector(P.up, 0.7), dir, 1.5, 0.2); if (far > 1.6 && h < 1.2 && !wall) o.jump = true; if (this.stuck > 1.2) { o.jump = true; if (this.stuck > 2.5 && this.stuck % 1 < dt * 2) this.pick(o, 'paper'); } }
    else { o.hold = true; const land = L.down(P.p.clone().addScaledVector(P.up, 0.3), 9); if (P.vu < 0.5 && far > 1.5 && land > 2.2 || to.clone().sub(P.p).dot(P.up) > 0.8 && P.vu < 0.5) { if (!P.flapped && this.wait <= 0) { this.pick(o, 'paper'); this.wait = 0.3; } else if (!P.dashed && far > 4 && P.vu < -1.5 && q.dash) { this.pick(o, 'scissors'); this.wait = 0.4; } } }
    return o;
  }
}
export async function play(g, max) {
  const log = [], L = g.L, bot = new Bot(g); let done = false, at = 0, t0 = 0, falls = 0; const fin = g.finish.bind(g); g.finish = () => { done = true; }; void fin; const thumbs = globalThis.thumbs; g.input.fake = (o, dt) => { bot.run(o, dt); if (thumbs && !L.def.drive) { if (o.jump) { o.paper = true; o.jump = false; } if (o.hold) o.paperHold = true; o.hold = false; o.count = false; } return o; }; const say = (s) => log.push(`${bot.t.toFixed(0)}s ${s}`); if (!globalThis.realCuts) g.cut = async (s) => s.forEach((q) => q.do?.(L)); const out = g.P.back?.bind(g.P); if (out) g.P.back = () => { falls++; say('OUT, back to flag'); out(); };
  const lost0 = () => L.losses; let losses = 0; for (let n = 0; !done && bot.t < max; n++) { g.frame(1 / 60, false); if (n % 400 === 0) await new Promise((r) => setTimeout(r)); if (L.goal !== at) { say(`goal ${at} done`); at = L.goal; t0 = bot.t; } if (lost0() > losses) { losses = lost0(); say(`lost a body at ${g.P.p.toArray().map((v) => v.toFixed(1))}`); } if (bot.t - t0 > 70) { say(`STUCK on goal ${at} of ${L.goals.length}, at ${g.P.p.toArray().map((v) => v.toFixed(1))} wanting ${L.spot()?.toArray().map((v) => v.toFixed(1))} form ${g.P.form} grounded ${g.P.grounded}`); break; } }
  log.push(done ? `FINISHED in ${bot.t.toFixed(0)} s, ${losses} losses, ${falls} outs, rings ${L.rings}/${L.ringsAll}, shoots ${g.shots}` : 'NOT FINISHED'); g.input.fake = null; return log.join('\n');
}
