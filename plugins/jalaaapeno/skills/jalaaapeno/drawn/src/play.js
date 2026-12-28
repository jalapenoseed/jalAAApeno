// The player: three bodies that change into each other. Moving, throwing, losing, and the camera that follows him round corners and over planets.
import { THREE, V, clamp, lerp, ease, smooth, stand, flat, duel, FORMS, BEATS, LOSES, HUE, TUNE, JUICE } from './core.js';
import { Trail, G, paint } from './render.js';
const a = V(), b = V(), c = V(), n = V(), q0 = new THREE.Quaternion();
export class Player {
  constructor(L, m) { Object.assign(this, { L, game: L.game, form: 'rock', p: V(), v: V(), up: V(0, 1, 0), face: V(0, 0, 1), vu: 0, grounded: false, coyote: 0, buffer: 0, act: null, actT: 0, bench: { rock: 0, paper: 0, scissors: 0 }, safe: 0, busy: null, flapped: false, dashed: false, streak: 0, streakT: 0, best: 0, on: null, stuck: null, grind: null, air: 0, squash: 0, lastSafe: null, wantX: V(), hurtT: 9, shootT: 9 }); this.put(m); this.trail = new Trail(L.stage, { n: 20, wide: 0.42 }); this.mark = new THREE.Mesh(G.ring(0.42, 0.05, '#ffffff', { rot: [Math.PI / 2, 0, 0], around: 20, seg: 5, scale: [1, 0.3, 1] }), paint({ own: true })); this.mark.visible = false; L.scene.add(this.mark); }
  put(m) { this.p.setFromMatrixPosition(m); this.L.up(this.p, this.up); this.face.setFromMatrixColumn(m, 2); flat(this.face, this.up).normalize(); this.v.set(0, 0, 0); this.vu = 0; this.act = this.stuck = this.grind = null; this.busy = null; this.air = 0; this.lastSafe = this.p.clone(); }
  mid(out = V()) { return out.copy(this.p).addScaledVector(this.up, 0.6); }
  heal() { for (const f of FORMS) this.bench[f] = 0; }
  // ---------------------------------------------------------------- the verb
  /** shows the shape and does what that shape does. Pressing the one you already are does it again */
  throw(f) {
    if (this.busy) return false; const g = this.game; if (f === 'paper' && (this.grind || this.stuck)) { this.buffer = TUNE.buffer; return true; }   // off a line or a wall he hops and keeps his blades
    if (this.bench[f] > 0) { if (f === 'paper' && (this.coyote > 0 || this.stuck || this.grind)) { this.buffer = TUNE.buffer; return true; } g.audio.sfx('nope'); g.ui.nope?.(f); return false; }
    if (this.stuck && f === 'scissors') return false; if (this.act === 'dash' && this.actT < 0.08 && f === this.form) return false;
    const was = this.form, foe = this.aim(f), L = this.L; let perfect = false;
    // is something about to hit us, and does this beat it?
    for (const e of L.foes) if (!e.dead && duel(f, e.shape) > 0 && e.p.distanceTo(this.p) < 7.5 && e.threat(this) < TUNE.shootWindow * (g.count > 0.4 ? 1.4 : 1)) { perfect = e; break; }
    if (!perfect) for (const s of L.shots) if (!s.back && duel(f, s.shape) > 0) { const d = a.copy(this.mid()).sub(s.p), t = d.length() / s.v.length(); if (t < TUNE.shootWindow && d.normalize().dot(b.copy(s.v).normalize()) > 0.5) { perfect = s; break; } }
    if (!perfect) for (const t of L.targets) if (t.on && t.threat && duel(f, t.shape) > 0 && t.threat(this) < TUNE.shootWindow) { perfect = t; break; }
    this.form = f; this.grind = this.stuck = null; this.actT = 0; this.act = null; if (f !== was) { g.audio.sfx('shift', { shape: f }); g.shifted?.(f, was); } this.trail.color(HUE[f], 1.3);
    const tgt = perfect || foe; if (tgt) { a.subVectors(this.at(tgt), this.p); flat(a, this.up); if (a.lengthSq() > 0.04) this.face.copy(a.normalize()); } else if (this.wantX.lengthSq() > 0.05) this.face.copy(this.wantX).normalize();
    this.tgt = tgt;
    if (f === 'rock') { if (this.grounded || this.coyote > 0) { this.act = 'roll'; this.v.copy(this.face).multiplyScalar(TUNE.roll); g.audio.sfx('roll'); } else { this.act = 'slam'; this.v.multiplyScalar(0.3); this.vu = 6; g.audio.sfx('slamUp'); } }
    else if (f === 'paper') { if (this.grounded || this.coyote > 0 || !this.flapped) { if (!this.grounded && this.coyote <= 0) this.flapped = true; this.act = 'snap'; this.vu = TUNE.flap; this.coyote = 0; this.leave(); g.audio.sfx('flap'); this.fx('scrap', { n: 8, speed: 4, dir: b.copy(this.up).negate(), color: ['#fffbe9', '#f7e08a'] }); if (tgt) this.v.addScaledVector(this.face, 5); this.sweep(TUNE.snapReach); } else this.act = null; }
    else { const air = !this.grounded && this.coyote <= 0; if (!air || !this.dashed) { if (air) this.dashed = true; this.act = 'dash'; this.v.copy(this.face).multiplyScalar(TUNE.dash); if (air) this.vu = Math.max(this.vu * 0.2, 1.5); g.audio.sfx('dash'); } }
    if (perfect) { this.shootT = 0; g.shoot(this, perfect); if (perfect.beaten) this.win(perfect, perfect.mid(), true); else if (perfect.life) { this.win(perfect, perfect.p, true); perfect.life = -1; } else if (perfect.hit) { this.win(perfect, this.at(perfect), true); } this.act = this.act === 'slam' ? 'slam' : this.act; this.safe = Math.max(this.safe, 0.45); }
    return true;
  }
  at(t) { return t.mid ? t.mid() : t.pos ? t.pos() : t.p; }
  /** the best thing in front that this shape beats */
  aim(f) { const L = this.L; let best = null, s = 0; const look = this.wantX.lengthSq() > 0.05 ? c.copy(this.wantX).normalize() : c.copy(this.face); for (const e of [...L.foes, ...L.targets]) { if (e.dead || e.on === false || e.home === false || duel(f, e.shape) <= 0) continue; const d = a.subVectors(this.at(e), this.mid(b)), l = d.length(); if (l > TUNE.home) continue; flat(d, this.up).normalize(); const k = d.dot(look), v = (k + 0.7) * (1.3 - l / TUNE.home); if (k > 0.1 && v > s || l < 2.2 && v > s) { s = v; best = e; } } return best; }
  /** hit everything in reach that this shape beats */
  sweep(r) { const L = this.L, m = this.mid(V()); for (const e of L.foes) if (!e.dead && duel(this.form, e.shape) > 0 && e.mid(a).distanceTo(m) < r + e.R) this.win(e, e.mid()); for (const t of L.targets) if (t.on && t.cool <= 0) { const p = t.pos(); if (p.distanceTo(m) < r + t.r) { const k = duel(this.form, t.shape); if (k > 0) this.win(t, p); } } for (const s of L.shots) if (!s.back && duel(this.form, s.shape) > 0 && s.p.distanceTo(m) < r) { this.win(s, s.p); s.life = -1; } }
  win(e, p, perfect = false) { if (e.cool > 0 && e.pos) return; if (e.pos) e.cool = e.again ?? 0.35; const g = this.game; this.streak++; this.streakT = 5; this.best = Math.max(this.best, this.streak); g.wins++; g.countUp(perfect ? TUNE.countWin * 1.6 : TUNE.countWin * 0.5); g.feel(perfect ? 1 : e.life ? 0.25 : 0.55); g.audio.sfx('win', { shape: this.form, n: this.streak, perfect }); this.L.stage.particles.emit('spark', p, { n: perfect ? 22 : 12, speed: perfect ? 13 : 8, size: 0.34, long: 0.16, life: 0.35, color: [HUE[this.form], '#ffffff'], glow: 1.5, spin: 0 }); if (e.beaten) e.beaten(this.form); else e.hit?.(this.form, perfect, this); if (this.act === 'dash' || this.act === 'roll') this.v.multiplyScalar(0.75); this.flapped = this.dashed = false; }
  drawFx(p, shape) { const g = this.game; g.audio.sfx('draw', { at: p }); g.feel(0.35); this.L.stage.particles.emit('ring', p, { n: 1, speed: 0, size: 0.7, grow: 7, life: 0.35, color: HUE[shape], spin: 0, glow: 1.4 }); }
  drawWith(e, over) { this.drawFx(this.mid(), e.shape); this.act = null; if (over || !this.grounded || e.type === 'hover') this.launch(TUNE.drawLaunch); else this.knock(e.p, 9); this.safe = Math.max(this.safe, 0.2); }
  launch(power, up = this.up) { this.leave(); this.vu = power; this.act = null; this.stuck = this.grind = null; this.flapped = this.dashed = false; this.coyote = 0; this.squash = -0.5; }
  knock(from, k) { a.subVectors(this.p, from); flat(a, this.up); if (a.lengthSq() < 0.01) a.copy(this.face).negate(); this.v.copy(a.normalize()).multiplyScalar(k); this.vu = Math.max(this.vu, k * 0.6); this.leave(); this.act = null; }
  /** lost to a shape. That body sits out; another one steps in. All three out: back to the flag */
  hurt(by = 'rock', from = null, { fall = false } = {}) {
    if (this.safe > 0 || this.busy) return; const g = this.game, L = this.L; L.losses++; this.bench[this.form] = TUNE.bench; this.safe = TUNE.mercy; this.hurtT = 0; this.streak = 0; g.audio.sfx('hurt', { shape: this.form }); g.feel(1); L.stage.flash = 0.32 * (g.opts?.flash ?? 1); L.stage.flashC.set(HUE[by]); L.breakUp(this.mid(), this.up, this.form, 0.8); if (from) this.knock(from, 10); g.ui.burst(fall ? 'WHOOPS' : { rock: 'WRAPPED', paper: 'SNIPPED', scissors: 'CRUSHED' }[this.form], { at: this.mid(), kind: 'lose', form: by }); g.lost?.(this.form, by);
    const left = FORMS.filter((f) => this.bench[f] <= 0); if (!left.length) { this.out(); return; } const next = left.includes(LOSES[by]) ? LOSES[by] : left[0]; this.form = next; this.act = null; g.shifted?.(next); this.trail.color(HUE[next]);
  }
  out() { const g = this.game; this.busy = { kind: 'out', t: 0 }; g.audio.sfx('out'); g.ui.burst('OUT', { at: this.mid(), kind: 'lose', big: true }); }
  back() { const L = this.L, m = L.check ?? L.start; this.put(m); this.heal(); this.safe = 1.2; L.shots.forEach((s) => (s.life = -1)); L.def.reset?.(L); L.onBack?.(L); this.game.cam.behind(this); }
  /** fell off the page */
  fell() { const L = this.L; this.hurt('paper', null, { fall: true }); if (this.busy?.kind === 'out') return; this.p.copy(L.safeSpot ? L.safeSpot(this.p) : this.lastSafe); L.up(this.p, this.up); this.p.addScaledVector(this.up, 0.5); this.v.set(0, 0, 0); this.vu = 4; this.safe = 1.2; this.game.cam.behind(this); }
  /** wrapped and mailed */
  post(p, up, to, upTo, high, time, then) { this.busy = { kind: 'post', t: 0, time, from: p.clone(), to: to.clone(), up: up.clone(), upTo: upTo.clone(), high, then, mid: V().addVectors(p, to).multiplyScalar(0.5).addScaledVector(V().addVectors(up, upTo).normalize(), high) }; this.v.set(0, 0, 0); this.vu = 0; this.act = null; }
  leave() { this.grounded = false; this.on = null; }
  fx(kind, o) { this.L.stage.particles.emit(kind, a.copy(this.p).addScaledVector(this.up, 0.15), o); }

  // ---------------------------------------------------------------- each step
  step(dt, pad) {
    const L = this.L, g = this.game, T = TUNE[this.form]; this.safe -= dt; this.hurtT += dt; this.shootT += dt; this.squash = ease(this.squash, 0, 10, dt); for (const f of FORMS) if (this.bench[f] > 0) { this.bench[f] -= dt; if (this.bench[f] <= 0) { this.bench[f] = 0; g.audio.sfx('ready', { shape: f }); } } if ((this.streakT -= dt) < 0) this.streak = 0;
    if (this.busy) return this.carried(dt);
    // turn with the ground
    const up0 = b.copy(this.up); L.up(this.p, this.up); q0.setFromUnitVectors(up0, this.up); this.v.applyQuaternion(q0); this.face.applyQuaternion(q0); flat(this.face, this.up).normalize(); g.cam.turn(q0);
    // standing on something that moves
    if (this.on?.moved && this.grounded) { a.copy(this.p).applyMatrix4(this.on.delta); this.p.copy(a); }
    // what the player asks for
    const r = g.cam.right(this.up), f = g.cam.ahead(this.up), w = this.wantX.set(0, 0, 0).addScaledVector(r, pad.x).addScaledVector(f, pad.y); if (w.lengthSq() > 1) w.normalize(); const want = w.length();
    this.buffer = pad.jump ? TUNE.buffer : this.buffer - dt; this.coyote = this.grounded ? TUNE.coyote : this.coyote - dt; for (const s of FORMS) if (pad[s]) this.throw(s);
    this.actT += dt; let grav = T.grav, steer = 1;
    if (this.grind) return this.slide(dt, pad);
    if (this.stuck) return this.climb(dt, pad, want);
    // the three moves
    if (this.act === 'roll') { steer = 0.35; if (this.tgt && !this.tgt.dead && this.tgt.on !== false) { a.subVectors(this.at(this.tgt), this.p); flat(a, this.up).normalize(); this.v.copy(a).multiplyScalar(TUNE.roll); } this.sweep(0.75); this.dust(dt, 30); if (this.actT > TUNE.rollTime) this.act = null; }
    if (this.act === 'dash') { steer = 0.1; grav = 0; if (this.tgt && !this.tgt.dead && this.tgt.on !== false && this.actT < 0.2) { a.subVectors(this.at(this.tgt), this.mid(c)); if (a.length() < TUNE.home) { this.vu = clamp(a.dot(this.up) * 9, -12, 14); flat(a, this.up); if (a.lengthSq() > 0.01) this.v.copy(a.normalize()).multiplyScalar(TUNE.dash); } } this.sweep(TUNE.snipReach * 0.55); if (this.actT > TUNE.dashTime) { this.act = null; this.v.multiplyScalar(0.62); this.vu = Math.min(this.vu, 3); } }
    if (this.act === 'slam') { steer = 0.25; if (this.actT < 0.13) { grav = 0; this.vu = 5 * (1 - this.actT / 0.13); } else { grav = 0; this.vu = -TUNE.slam; if (this.tgt && !this.tgt.dead && this.tgt.on !== false) { a.subVectors(this.at(this.tgt), this.p); flat(a, this.up); this.v.copy(a).multiplyScalar(9); } this.sweep(0.6); } }
    if (this.act === 'snap' && this.actT > 0.3) this.act = null;
    // run
    const speed = T.speed * (this.act ? 0 : 1) * want; if (!this.act || steer < 1) { a.copy(w).multiplyScalar(this.act ? 0 : T.speed); const k = (this.grounded ? T.accel : T.air) * (this.act ? steer * 0.3 : 1) * dt, d = c.subVectors(a, this.v), l = d.length(); if (!this.act || want > 0.2) this.v.addScaledVector(d, l > 0 ? Math.min(1, (k * (want < 0.05 && !this.grounded ? 0.35 : 1)) / l) : 0); } void speed;
    if (want > 0.1 && !this.act) { this.face.lerp(c.copy(w).normalize(), 1 - Math.exp(-(this.form === 'rock' ? 10 : 18) * dt)); flat(this.face, this.up).normalize(); }
    // jump
    if (this.buffer > 0 && this.coyote > 0 && this.act !== 'slam') { this.buffer = this.coyote = 0; this.vu = T.jump; this.act = null; this.jumping = true; this.leave(); this.squash = -0.35; g.audio.sfx('jump', { shape: this.form }); this.fx('puff', { n: 5, speed: 2, size: 0.2, life: 0.3, color: '#fffaf0' }); } if (this.jumping && !pad.hold && this.vu > 3) { this.vu *= Math.exp(-14 * dt); } if (this.vu <= 0) this.jumping = false;
    // wind
    for (const k of L.winds) if (k.on) { a.copy(this.p).applyMatrix4(k.inv); if (Math.abs(a.x) < k.size[0] / 2 && Math.abs(a.z) < k.size[2] / 2 && a.y > -0.5 && a.y < k.size[1]) { const s = this.form === 'paper' ? 1 : this.form === 'scissors' ? 0.22 : 0; if (s) { const uu = k.dir.dot(this.up) * k.power; this.vu = s === 1 && uu > 1 ? ease(this.grounded ? Math.max(this.vu, 1) : this.vu, uu, 5, dt) : this.vu + uu * s * dt * 2; if (s === 1 && uu > 1) { grav = 0; this.leave(); this.flapped = false; } c.copy(k.dir).addScaledVector(this.up, -k.dir.dot(this.up)).multiplyScalar(k.power * s * dt * 5); this.v.add(c); } } }
    // fall
    this.gliding = this.form === 'paper' && !this.grounded && this.vu < 0 && (pad.hold || pad.paperHold); if (this.gliding) this.vu = ease(this.vu, -TUNE.glide, 9, dt); else if (!this.grounded) this.vu = Math.max(-T.fall, this.vu - grav * dt * (this.act === 'dash' ? 0 : 1)); if (this.act === 'slam' && this.actT >= 0.13) this.vu = -TUNE.slam;
    // go, in small bites so nothing gets passed through
    const bites = Math.ceil(((this.v.length() + Math.abs(this.vu)) * dt) / 0.35) || 1, was = this.grounded, fall0 = this.vu, R = 0.48; let ground = null, wall = null;
    for (let i = 0; i < bites; i++) { this.p.addScaledVector(this.v, dt / bites).addScaledVector(this.up, (this.vu * dt) / bites); const m = c.copy(this.p).addScaledVector(this.up, R), hits = L.push(m, R, this.form); this.p.copy(m).addScaledVector(this.up, -R); for (const h of hits) { const k = h.n.dot(this.up); if (k > 0.55) { if (!ground || k > ground.n.dot(this.up)) ground = h; } else if (k < -0.5) { this.vu = Math.min(0, this.vu); } else wall = h; } }
    if (!ground && was && this.vu <= 0.1) { const m = c.copy(this.p).addScaledVector(this.up, R - 0.32), h = L.push(m, R, this.form).find((k) => k.n.dot(this.up) > 0.55); if (h) { ground = h; this.p.copy(m).addScaledVector(this.up, -R); } }
    if (wall) { const k = this.v.dot(wall.n); if (k < 0) { if (this.act === 'roll' && k < -9) { g.feel(0.4); g.audio.sfx('thud'); this.v.addScaledVector(wall.n, -k * 1.5); this.act = null; } else this.v.addScaledVector(wall.n, -k); } if (wall.s.cork && this.form === 'scissors' && !this.grounded) { this.stuck = { n: wall.n.clone(), s: wall.s }; this.act = null; this.vu = 0; this.v.set(0, 0, 0); this.flapped = this.dashed = false; g.audio.sfx('stick'); return; } wall.s.touch?.(this, wall.n); }
    if (ground && this.vu <= 0.5) { this.on = ground.s; if (!was) this.land(fall0, ground); this.grounded = true; this.vu = -1; this.air = 0; this.flapped = this.dashed = false; if (ground.s.bounce) this.launch(ground.s.bounce); ground.s.stand?.(this); if (!ground.s.noSafe && this.act !== 'slam') { this.safeT = (this.safeT ?? 0) + dt; if (this.safeT > 0.3 && !ground.s.moved) { this.safeT = 0; this.lastSafe.copy(this.p); } } } else { if (was && this.vu <= 0) this.vu = Math.min(this.vu, 0); this.grounded = false; this.on = null; this.air += dt; }
    // rails
    if (this.form === 'scissors' && !(this.grindCool > L.time)) for (const k of L.rails) { let bi = -1, bd = 1.1; for (let i = 0; i < k.pt.length; i++) { const d = k.pt[i].distanceTo(this.p); if (d < bd) { bd = d; bi = i; } } if (bi >= 0 && (this.act === 'dash' || this.vu <= 0)) { const u = bi / k.n, tan = k.c.getTangentAt(clamp(u, 0, 1)), s = Math.sign(tan.dot(this.v.lengthSq() > 1 ? this.v : this.face)) || 1; this.grind = { k, u: u * k.len, s }; this.act = null; g.audio.sfx('grind'); break; } }
    if (L.lost?.(this.p, this) || this.air > 6) { this.air = 0; this.fell(); }
    this.after(dt);
  }
  land(vu, h) { const g = this.game; this.squash = clamp(-vu / 26, 0.1, 0.8); if (this.act === 'slam') { this.act = null; g.feel(0.9); g.audio.sfx('slam'); this.L.stage.particles.emit('ring', a.copy(this.p).addScaledVector(this.up, 0.2), { n: 1, speed: 0, size: 1, grow: 13, life: 0.35, color: HUE.rock, spin: 0 }); this.fx('puff', { n: 16, speed: 8, size: 0.4, life: 0.5, color: '#fff3df', drag: 4 }); this.sweep(TUNE.slamRing); h.s.slammed?.(this); this.L.onSlam?.(this); } else { g.audio.sfx('land', { shape: this.form, vol: clamp(-vu / 20, 0.15, 1) }); if (vu < -8) this.fx('puff', { n: 6, speed: 3, size: 0.24, life: 0.35, color: '#fffaf0' }); } }
  slide(dt, pad) { const G0 = this.grind, k = G0.k, L = this.L; G0.u += G0.s * k.speed * dt; const end = !k.closed && (G0.u < 0 || G0.u > k.len), u = k.closed ? ((G0.u / k.len) % 1 + 1) % 1 : clamp(G0.u / k.len, 0, 1), p = k.c.getPointAt(u), t = k.c.getTangentAt(u).multiplyScalar(G0.s); L.up(p, this.up); this.p.copy(p).addScaledVector(this.up, 0.1); this.face.copy(flat(a.copy(t), this.up)).normalize(); this.v.copy(this.face).multiplyScalar(k.speed); this.vu = t.dot(this.up) * k.speed; this.flapped = this.dashed = false; if (Math.random() < dt * 60) this.fx('spark', { n: 1, speed: 6, dir: b.copy(t).negate(), spread: 0.6, color: ['#ffd257', '#fff'], glow: 2, size: 0.24, long: 0.15, life: 0.3 }); if (this.buffer > 0 || end) { this.buffer = 0; this.grind = null; this.grindCool = L.time + 0.35; if (!end || pad.hold) { this.vu = Math.max(this.vu, 0) * 0.5 + TUNE.scissors.jump; this.game.audio.sfx('jump', { shape: 'scissors' }); } this.leave(); } this.after(dt); }
  climb(dt, pad, want) { const s = this.stuck, L = this.L; a.copy(this.up).multiplyScalar(pad.y * 5.4); b.crossVectors(this.up, s.n).normalize(); a.addScaledVector(b, pad.x * 4 * Math.sign(b.dot(this.game.cam.right(this.up)) || 1)); this.p.addScaledVector(a, dt); if (s.s.moved) this.p.applyMatrix4(s.s.delta); this.face.copy(s.n).negate(); this.climbing = want; const m = c.copy(this.p).addScaledVector(this.up, 0.48).addScaledVector(s.n, -0.12), h = L.push(m, 0.48, this.form).find((k) => k.s === s.s); if (Math.random() < want * dt * 8) this.game.audio.sfx('stick', { vol: 0.4 }); if (this.buffer > 0) { this.buffer = 0; this.stuck = null; const up = pad.y > 0.3; this.vu = TUNE.scissors.jump * (up ? 1.05 : 0.85); this.v.copy(s.n).multiplyScalar(up ? 3 : 8.5); if (!up) this.face.copy(s.n); this.leave(); this.game.audio.sfx('jump', { shape: 'scissors' }); } else if (!h) { this.stuck = null; if (pad.y > 0) { this.vu = 8.5; this.v.copy(s.n).multiplyScalar(-4); } } else { this.p.copy(m).addScaledVector(this.up, -0.48); if (h.n.dot(this.up) > 0.55) this.stuck = null; } this.after(dt); }
  carried(dt) { const B = this.busy, L = this.L; B.t += dt; if (B.kind === 'post') { const k = clamp(B.t / B.time), e = k * k * (3 - 2 * k) * 0.35 + k * 0.65; this.p.copy(B.from).multiplyScalar((1 - e) ** 2).addScaledVector(B.mid, 2 * e * (1 - e)).addScaledVector(B.to, e * e); const u = b.lerpVectors(B.up, B.upTo, e).normalize(); q0.setFromUnitVectors(this.up, u); this.up.copy(u); this.face.applyQuaternion(q0); this.game.cam.turn(q0); a.subVectors(B.to, B.from); flat(a, this.up); if (a.lengthSq() > 0.01) this.face.lerp(a.normalize(), 0.1).normalize(); if (Math.random() < dt * 30) L.stage.particles.emit('scrap', this.p, { n: 1, speed: 1, color: '#fff7dd', size: 0.12, life: 0.7 }); if (k >= 1) { this.busy = null; this.vu = -2; this.v.copy(this.face).multiplyScalar(3); L.up(this.p, this.up); this.game.audio.sfx('unwrap'); L.breakUp(this.mid(), this.up, 'paper', 1); this.lastSafe.copy(this.p); this.safe = 0.5; B.then?.(); } }
    else if (B.kind === 'out') { this.game.stage.wipe = smooth(0.5, 1.1, B.t); if (B.t > 1.35) { this.back(); this.busy = { kind: 'in', t: 0 }; } } else if (B.kind === 'in') { this.game.stage.wipe = 1 - smooth(0, 0.6, B.t); if (B.t > 0.6) { this.busy = null; this.game.stage.wipe = 0; } } else B.step?.(this, dt, B); this.after(dt); }
  dust(dt, k) { if (Math.random() < dt * k) this.fx('puff', { n: 1, speed: 1.5, size: 0.26, life: 0.4, color: '#fff3df' }); }
  /** a ring on the ground under him while he is in the air, so landings can be judged */
  land0() { const m = this.mark, h = this.grounded || this.busy || this.stuck || this.grind ? 0 : this.L.down(a.copy(this.p).addScaledVector(this.up, 0.3), 26) - 0.3; m.visible = h > 0.7 && h < 25; if (!m.visible) return; m.position.copy(this.p).addScaledVector(this.up, 0.04 - h); stand(this.up, this.face, m.quaternion); m.scale.setScalar(clamp(1.3 - h * 0.05, 0.6, 1.3)); m.material.own.uTint.value.set(HUE[this.form]); }
  after(dt) { this.land0(); this.trail.push(this.mid(a), this.up, !!this.act || !!this.grind); if (this.grounded && this.v.length() > 5) { this.stepT = (this.stepT ?? 0) + this.v.length() * dt; if (this.stepT > (this.form === 'rock' ? 2.2 : 1.7)) { this.stepT = 0; this.game.audio.sfx('step', { shape: this.form }); if (this.form !== 'paper') this.dust(1, 1); } } }
}

/** One camera. It never turns, zooms or changes angle by itself: that is what makes a camera feel lost.
 *  'top'      looks down on him from a fixed side, like a model on a table. The default, and best on a phone.
 *  'shoulder' sits behind one shoulder. Only the player's own drag, mouse or stick turns it.
 *  A page may give def.cam = { heading:[x,y,z], pitch, dist, fov, chase }. Nearer things are cut away, the camera is never pushed about by walls. */
export const VIEWS = { top: { pitch: 0.95, dist: 22, tall: 29, fov: 46, high: 0.8, lead: 1.6, side: 0 }, shoulder: { pitch: 0.3, dist: 7.4, tall: 8.8, fov: 58, high: 1.35, lead: 0, side: 0.75 } };
export class Cam {
  constructor(game) { this.game = game; this.cam = game.stage.cam; this.f = V(0, 0, 1); this.pitch = VIEWS.top.pitch; this.look = V(); this.up = V(0, 1, 0); this.fov = 46; this.open = 3; }
  get mode() { return this.game.opts?.view === 'shoulder' ? 'shoulder' : 'top'; }
  get set() { const v = VIEWS[this.mode]; return this.mode === 'top' ? { ...v, ...(this.game.def?.cam ?? {}) } : v; }
  /** the ground curved under him: carry the heading along, nothing else */
  turn(q) { this.f.applyQuaternion(q); }
  ahead(up) { return flat(V().copy(this.f), up).normalize(); }
  right(up) { return V().crossVectors(this.ahead(up), up).normalize(); }
  behind(P) { const h = this.mode === 'top' && this.game.def?.cam?.heading; h ? this.f.set(...h) : this.f.copy(P.face); this.up.copy(P.up); this.look.copy(P.p); this.pitch = this.set.pitch; this.snap = true; }
  step(dt, P, pad, L) {
    const v = this.set, C = this.cam, tall = C.aspect < 0.8; flat(this.f, P.up).normalize(); const free = this.mode === 'shoulder' || !pad.byTouch; if (free) { this.f.applyAxisAngle(P.up, -(pad.lookX ?? 0)); if (this.mode === 'shoulder') this.pitch = clamp(this.pitch + (pad.lookY ?? 0), -0.2, 1.1); }
    let z = null; for (const k of L?.zones ?? []) if (k.fix && k.p.distanceTo(P.p) < k.r) z = k; const s = this.snap ? 1 : 1 - Math.exp(-9 * dt); this.up.lerp(P.up, this.snap ? 1 : 1 - Math.exp(-7 * dt)).normalize(); let fov = z?.fov ?? v.fov;
    if (z?.view) { const q = z.view(P, L), e = this.snap ? 1 : 1 - Math.exp(-(q.rate ?? 5) * dt); C.position.lerp(q.from, e); this.look.lerp(q.look, e); C.up.copy(q.up ?? this.up); C.lookAt(this.look); fov = q.fov ?? fov; this.f.copy(flat(c.subVectors(this.look, C.position), P.up)).normalize(); }
    else {
      const f = this.ahead(this.up), r = V().crossVectors(f, this.up).normalize(); a.copy(P.p).addScaledVector(P.up, v.high).addScaledVector(f, v.lead).addScaledVector(r, v.side); const rel = b.subVectors(a, this.look), h = rel.dot(P.up); this.look.addScaledVector(rel.addScaledVector(P.up, -h), this.snap ? 1 : 1 - Math.exp(-16 * dt)).addScaledVector(P.up, h * (this.snap ? 1 : 1 - Math.exp(-(Math.abs(h) > 3 ? 9 : P.grounded || this.mode === 'shoulder' ? 7 : 3) * dt)));
      const w = z ?? v, pitch = this.mode === 'top' ? w.pitch ?? v.pitch : this.pitch, d = tall ? w.tall ?? (w.dist ?? v.dist) * 1.3 : w.dist ?? v.dist; this.p2 = this.snap ? pitch : ease(this.p2 ?? pitch, pitch, 1.6, dt); this.d2 = this.snap ? d : ease(this.d2 ?? d, d, 1.6, dt); C.position.copy(this.look).addScaledVector(f, -Math.cos(this.p2) * this.d2).addScaledVector(this.up, Math.sin(this.p2) * this.d2); C.up.copy(this.up); C.lookAt(this.look);
    }
    // what stands between us and him is cut away; under a roof the hole is wider
    if (L && (this.tick = (this.tick ?? 0) + 1) % 12 === 1) this.roof = P.busy ? 0 : L.ray(c.copy(P.p).addScaledVector(P.up, 1.6), P.up, 12, 0.1) < 11.5; this.open = ease(this.open, z?.view ? 0 : this.roof ? 9 : 2.6, 4, dt); this.game.stage.cutaway(c.copy(P.p).addScaledVector(P.up, 0.7), P.up, this.open);
    this.snap = false; this.fov = ease(this.fov, fov, 6, dt); if (Math.abs(C.fov - this.fov) > 0.05) { C.fov = this.fov; C.updateProjectionMatrix(); }
    const t = performance.now() / 1000, k = JUICE.trauma ** 2 * TUNE.shake * (this.game.opts?.shake ?? 1); if (k > 0) C.position.addScaledVector(this.right(this.up), Math.sin(t * 61) * k * 0.22).addScaledVector(this.up, Math.sin(t * 47 + 2) * k * 0.22);
  }
}
