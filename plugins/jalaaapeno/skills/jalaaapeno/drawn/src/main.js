// Splash, title, camera setup, then the page comic and play. Levels are data: see pages/1.js.
import { THREE, V, clamp, ease, TUNE, JUICE, FORMS, HUE } from './core.js';
import { Stage, TIERS, sticker } from './render.js';
import { Level, posOf, upOf, fwdOf } from './kit.js';
import { Player, Cam } from './play.js';
import { Input } from './input.js';
import { Art } from './art.js';
import { HeroBody } from './hero.js';
import { UI } from './ui.js';
import { Sound } from './audio.js';
import { GAME, PAGES } from './pages/index.js';
const Q = new URLSearchParams(location.search), STILL = Q.has('still');
const KEY = GAME.id;

class Game {
  constructor() {
    const small = Math.min(innerWidth, innerHeight) < 560 || matchMedia?.('(pointer:coarse)').matches; this.opts = { shake: 1, flash: 1, lefty: false, music: 0.8, sound: 1, auto: true, tier: '', sense: 1, view: 'top' }; this.save = { done: {}, page: 0 }; try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (s) { Object.assign(this.opts, s.opts); this.save = s.save ?? this.save; } } catch { /* private window */ }
    this.stage = new Stage(Q.get('tier') || this.opts.tier || (small ? 'phone' : 'medium')); this.input = new Input(this.stage.gl.domElement); this.audio = new Sound(this); this.art = new Art(this); this.ui = new UI(this); this.cam = new Cam(this); this.body = null; this.mode = 'boot'; this.count = 0; this.countLeft = TUNE.countMax; this.auto = 0; this.slow = 1; this.wins = 0; this.shots = 0; this.PAGES = PAGES; this.GAME = GAME; this.apply();
  }
  apply() { this.input.lefty = this.opts.lefty; this.input.sense = this.opts.sense; this.audio.levels?.(this.opts); this.ui.layout?.(); }
  store() { try { localStorage.setItem(KEY, JSON.stringify({ opts: this.opts, save: this.save })); } catch { /* fine */ } }
  // ---------------------------------------------------------------- small things pages and the player call
  feel(p) { JUICE.hit(p); this.stage.punch = Math.max(this.stage.punch, p * 0.6); }
  countUp(s) { this.countLeft = Math.min(TUNE.countMax, this.countLeft + s); }
  shifted(f) { this.body?.set(f); }
  lost(f) { this.body?.lose?.(f); }
  /** on time. The whole point */
  shoot(P, e) { this.shots++; this.snapT = 0.42; this.auto = 0; const at = P.at(e); this.ui.burst('SHOOT!', { at, kind: 'shoot', form: P.form, big: true }); this.audio.sfx('shoot', { shape: P.form }); this.stage.flash = 0.35 * this.opts.flash; this.stage.flashC.set(HUE[P.form]); this.stage.particles.emit('ring', at, { n: 1, speed: 0, size: 0.8, grow: 14, life: 0.4, color: '#ffffff', spin: 0, glow: 1.6 }); this.stage.particles.emit('star', at, { n: 10, speed: 9, size: 0.22, life: 0.5, color: [HUE[P.form], '#fff'] }); }
  // ---------------------------------------------------------------- pages
  open(def) { this.stage.clear(); this.stage.setLook(def.look ?? {}); this.def = def; const L = (this.L = new Level(this, def)); this.body = new HeroBody(this.stage, this); if (def.edge !== false) sticker(this.body.group, '#fffaf0', 0.038); def.build(L); L.P = def.drive ? def.drive(L) : new Player(L, L.start); L.bake(); this.P = L.P; this.body.set(this.P.form, true); this.count = this.stage.count = 0; this.countLeft = TUNE.countMax; this.stage.wipe = 0; this.wins = this.shots = 0; this.quiet = false; this.syncBody(0); this.frameStart(); L.def.ready?.(L); return L; }
  frameStart() {
    this.cam.behind(this.P);
    this.cam.fov = this.cam.set.fov;
    this.cam.step(0, this.P, {}, this.L);
    this.stage.focus.copy(this.P.p);
    this.stage.up.copy(this.P.up);
    this.stage.fwd.copy(this.cam.ahead(this.P.up));
  }
  async page(i, { skip = false } = {}) {
    const def = PAGES[i];
    this.index = i;
    this.mode = 'load';
    await this.ui.cover(true);
    this.open(def);
    const panels = skip ? null : typeof def.intro === 'function' ? def.intro(this.L) : def.intro;
    if (!skip && i === 0 && (!Array.isArray(panels) || !panels.length)) {
      const message = 'The first page needs an intro comic. Add a shot to pages/1.js before starting the game.';
      this.ui.cv.textContent = message;
      throw new Error(message);
    }
    this.audio.music(def.music ?? def.id);
    await this.ui.cover(false);
    if (panels?.length) { this.mode = 'comic'; await this.ui.comic(panels); }
    this.input.reset(); this.cam.behind(this.P); this.mode = 'play'; this.ui.hud(true); this.ui.chapter?.(def, i); def.begin?.(this.L);
  }
  /** the hero dives into the way out */
  finish(L, m) { const P = L.P; this.quiet = true; this.ui.hud(false); this.audio.sfx('fasten'); const p = posOf(m), u = upOf(m), from = P.p.clone(); P.busy = { kind: 'pin', t: 0, step: (P, dt, B) => { const k = clamp(B.t / 0.7); P.p.lerpVectors(from, p, k).addScaledVector(u, Math.sin(k * Math.PI) * 3.2); if (k >= 1 && !B.hit) { B.hit = true; this.feel(1); this.audio.sfx('pinned'); this.stage.particles.emit('ring', p, { n: 2, speed: 0, size: 1, grow: 16, life: 0.6, color: '#ffd257', spin: 0, glow: 1.6 }); this.stage.particles.emit('star', p, { n: 30, speed: 10, dir: u, size: 0.24, life: 1, color: ['#ffd257', '#fff', HUE.rock, HUE.paper, HUE.scissors], grav: u.clone().multiplyScalar(-9) }); } if (B.t > 2.6 && !B.end) { B.end = true; this.after(L); } } }; }
  async after(L) {
    const i = this.index, def = this.def, old = this.save.done[def.id] ?? {}, s = { rings: L.rings, all: L.ringsAll, time: L.clock, losses: L.losses, shots: this.shots, best: L.P.best ?? 0, par: def.par ?? 240 }; s.stamps = [L.losses === 0, L.ringsAll > 0 && L.rings >= L.ringsAll * 0.8, L.clock < s.par]; this.save.done[def.id] = { stamps: s.stamps.map((v, k) => v || !!old.stamps?.[k]), time: Math.min(old.time ?? 1e9, s.time), rings: Math.max(old.rings ?? 0, s.rings) }; this.save.page = Math.max(this.save.page, Math.min(PAGES.length - 1, i + 1)); this.store(); this.mode = 'comic'; this.audio.music('stamp');
    if (def.outro) await this.ui.comic(typeof def.outro === 'function' ? def.outro(L) : def.outro); const pick = await this.ui.results(s, def, i); if (this.solo || pick === 'menu') return this.title(); if (pick === 'again') return this.page(i, { skip: true }); if (i + 1 < PAGES.length) return this.page(i + 1); return this.end();
  }
  async end() { this.mode = 'end'; this.save.finished = true; this.store(); await this.ui.ending?.(GAME); this.title(); }
  async title() {
    this.ui.hud(false);
    this.open(PAGES[0]);
    this.quiet = true;
    if (document.getElementById('boot')) {
      this.mode = 'splash';
      await this.ui.splash(GAME.studio);
    }
    const pick = await this.ui.title();
    this.solo = !!pick.solo;
    await this.page(pick.page ?? 0);
  }
  // ---------------------------------------------------------------- each frame
  frame(real, draw = true) {
    real = Math.min(real, 0.05); this.now = (this.now ?? 0) + real; const S = this.stage, pad = this.input.read(real); this.pad = pad; const L = this.L;
    JUICE.trauma = Math.max(0, JUICE.trauma - 1.9 * real); S.punch = ease(S.punch, 0, 11, real); S.flash = ease(S.flash, 0, 12, real);
    if (pad.pause && (this.mode === 'play' || this.mode === 'pause')) this.pause();
    if (this.mode === 'play' && L) {
      const P = this.P, playing = this.mode === 'play'; let want = 0;
      if (playing) { if (pad.count && this.countLeft > 0.05 && !P.busy) { want = 1; this.countLeft -= real; if (!this.counting) { this.counting = true; this.beat = 0; this.beatN = 0; this.audio.sfx('count'); } this.beat += real; if (this.beat > 0.42) { this.beat -= 0.42; this.beatN++; this.audio.sfx('beat', { n: this.beatN % 4 }); this.ui.beat?.(this.beatN % 4); } } else { if (this.counting) { this.counting = false; this.audio.sfx('countEnd'); } this.countLeft = Math.min(TUNE.countMax, this.countLeft + TUNE.countRegen * real); }
        // the world holds its breath when something is about to land
        if (this.opts.auto && !want && !P.busy && P.safe <= 0 && this.autoRest !== true) { let th = 9; for (const f of L.foes) if (f.type !== 'hover' && f.shape !== P.form && f.p.distanceTo(P.p) < 6.5) th = Math.min(th, f.state === 'lunge' ? f.threat(P) : 9); for (const s of L.shots) if (!s.back && s.shape !== P.form && P.form) { const d = s.p.distanceTo(P.p); if (d < 8) th = Math.min(th, d / s.v.length()); } for (const t of L.targets) if (t.on && t.threat) th = Math.min(th, t.threat(P)); if (th < 0.45) { this.auto += real; if (this.auto < TUNE.autoTime) want = 0.75; else this.autoRest = true; } } if (this.autoRest === true && (this.restT = (this.restT ?? 0) + real) > 0.9) { this.autoRest = false; this.restT = 0; this.auto = 0; } }
      this.count = ease(this.count, want, want ? 16 : 9, real); S.count = this.count; let scale = 1 + ((want === 0.75 ? TUNE.autoScale : TUNE.countScale) - 1) * Math.min(1, this.count * (want === 0.75 ? 1.34 : 1)); if (this.snapT > 0) { this.snapT -= real; scale = Math.min(scale, 0.22); } this.slow = scale; const held = Math.min(JUICE.freeze, real); JUICE.freeze -= held; const dt = (real - held) * scale;
      if (this.def.drive && pad.byTouch) this.slideDrift(pad, real); const live = playing && !this.cutting; if (dt > 0) { const none = { x: 0, y: 0, lookX: 0, lookY: 0 }, p = live ? pad : none, n = dt > 0.02 ? 2 : 1; for (let i = 0; i < n; i++) { L.step(dt / n); P.step(dt / n, i ? { ...p, jump: false, rock: false, paper: false, scissors: false } : p); } if (live && !P.busy) L.clock += dt; } else if (live) for (const f of FORMS) if (pad[f]) P.throw?.(f);
      S.particles.step(dt); S.uTimeAdd = dt; this.time = (this.time ?? 0) + dt; this.syncBody(dt); S.focus.copy(P.p); S.up.copy(P.up); if (this.mode !== 'comic' && !this.cutting) this.cam.step(real, P, live ? pad : { lookX: 0, lookY: 0 }, L); this.cutStep?.(real); S.fwd.copy(this.cam.ahead(P.up)); S.speed = ease(S.speed, clamp((P.v.length() - 14) / 12) * (P.act || P.grind || P.fast ? 1 : 0.4), 8, real); if (playing) this.ui.update({ form: P.form, bench: P.bench, count: this.countLeft / TUNE.countMax, counting: want === 1, slow: this.count, rings: L.rings, streak: P.streak, P, L }, real);
    } else if (this.mode === 'title') {
      // Idle art only. Enemies, clocks and proximity triggers wait for control.
      this.time = (this.time ?? 0) + real;
      this.syncBody(real);
    }
    if (this.mode !== 'play') this.ui.navigate(pad);
    this.ui.tick?.(real); this.audio.step?.(real, { count: this.count, danger: L ? L.foes.filter((f) => !f.dead && f.state !== 'idle' && f.state !== undefined).length : 0, speed: S.speed });
    // Warm the scene once under the mark. Opaque menus and comics own their frames.
    if (draw && (this.mode === 'play' || this.mode === 'title' || this.mode === 'pause' || (this.mode === 'splash' && !this.warmed))) {
      this.warmed = true;
      S.uf = 0; this.clockU(); S.render();
    }
  }
  clockU() { this.stage.skyU.uTime.value = this.time ?? 0; }   // the world's own clock: it slows with the count
  syncBody(dt) { const P = this.P, B = this.body; if (!B || !P) return; B.step(dt, P); B.group.visible = P.hide !== true && !(P.safe > 0 && P.hurtT < TUNE.mercy && Math.floor(P.hurtT * 14) % 2 === 1); }
  /** thumbs have no drift button: hold the stick hard over and he drifts */
  slideDrift(pad, dt) { const hard = Math.abs(pad.x) > 0.82; this.hardT = hard ? (this.hardT ?? 0) + dt : 0; if (this.hardT > 0.16) pad.hold = true; }
  pause(on = this.mode !== 'pause') { if (on) { this.mode = 'pause'; this.audio.duck?.(true); this.ui.pause(true); } else { this.mode = 'play'; this.audio.duck?.(false); this.ui.pause(false); } }
  /** the events and words of a camera move, without taking the camera or the controls away */
  beats(shots) { let i = -1, t = 0; const L = this.L; L.tick((dt) => { if (i >= shots.length) return; t -= dt; while (t <= 0 && ++i < shots.length) { const s = shots[i]; t = s.time; s.do?.(L); if (s.say) this.ui.say(s.who ?? '', s.say, null, { time: s.time }); } }); }
  /** camera moves inside the living page. shots: [{from:V, to?:V, look:V, lookTo?:V, fov, time, say, who, do(L)}] */
  cut(shots) { if (this.mode === 'play' && !this.def.cuts) { this.beats(shots); return Promise.resolve(); } return new Promise((done) => { let i = -1, t = 0; this.cutting = true; const shown = this.mode === 'play' && !this.quiet; if (shown) this.ui.hud(false); const C = this.stage.cam; const next = () => { i++; t = 0; const s = shots[i]; if (!s) { this.cutting = false; this.cutStep = null; this.cam.snap = true; if (shown && this.mode === 'play' && !this.quiet) this.ui.hud(true); done(); return; } s.do?.(this.L); if (s.say) this.ui.say(s.who ?? '', s.say, null, { time: s.time }); }; this.cutStep = (dt) => { const s = shots[i]; if (!s) return; t += dt; const k = clamp(t / s.time), e = k * k * (3 - 2 * k); C.position.copy(s.from).lerp(s.to ?? s.from, e); C.up.copy(s.up ?? this.P.up); C.lookAt(V().copy(s.look).lerp(s.lookTo ?? s.look, e)); C.fov = s.fov ?? 45; C.updateProjectionMatrix(); if (t >= s.time) next(); }; next(); this.input.any = null; }); }
}
const game = new Game(); window.game = game; const P0 = (globalThis.__game = { game, stage: game.stage, frame: (dt = 1 / 60, quiet) => game.frame(dt, !quiet), advance(s) { const n = Math.max(1, Math.round(s * 60)); for (let i = 0; i < n; i++) game.frame(1 / 60, i === n - 1); }, open: (i, m = 'play') => { game.index = i; game.open(PAGES[i]); game.mode = m; game.ui.hud(m === 'play'); PAGES[i].begin?.(game.L); return game.L; }, tp: (m) => { game.P.put(m.isMatrix4 ? m : game.L.frame(m, V(0, 0, 1))); game.cam.behind(game.P); }, THREE, V, posOf, upOf, fwdOf });
void P0; void TIERS;
let last = performance.now();
// Capture tools can open a page or the title directly.
if (STILL || Q.get('page')) document.getElementById('boot')?.remove();
if (STILL) { const at = Q.get('page'); if (at) globalThis.__game.open(+at - 1); else game.title(); } else { const loop = (t) => { const ms = t - last; last = t; game.frame(ms / 1000); if (document.visibilityState === 'visible' && ms < 250) game.stage.pace(ms); requestAnimationFrame(loop); }; requestAnimationFrame(loop); const h = Q.get('page'); if (h) game.page(+h - 1, { skip: Q.has('skip') }); else game.title(); }
globalThis.__ready = true;
