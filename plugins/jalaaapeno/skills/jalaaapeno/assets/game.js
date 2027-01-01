// jalAAApeno: story, loot, talk, screens, cutscenes, creator, saves. Give it a world (see world.js) and it is a game.
import * as K from './kit.js'; import { TUNE, Solids, house, prop, WEAPONS, weaponModel, Hero, Foe, Being } from './play.js';
const { THREE, clamp, lerp, smooth, ease, rng, surface, block } = K; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), wait = (s) => new Promise((r) => setTimeout(r, s * 1000)), $ = (q, e = document) => e.querySelector(q);
const CSS = `:root{--ink:#f4efe6;--dim:#f4efe6b0;--hot:#ffb15c;--veil:#0b0a09}*{box-sizing:border-box}html,body{margin:0;height:100%;background:#000;color:var(--ink);font:17px/1.45 var(--body,Georgia,serif);overflow:hidden;-webkit-user-select:none;user-select:none}#c{position:fixed;inset:0;width:100%;height:100%;display:block}.ui{position:fixed;inset:0;pointer-events:none;padding:max(18px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left))}
.ui *{text-shadow:0 1px 3px #000a}button{font:inherit;color:var(--ink);background:none;border:0;padding:10px 14px;min-height:44px;cursor:pointer;pointer-events:auto;text-align:left}button:focus-visible{outline:2px solid var(--hot)}.goal{position:absolute;top:max(18px,env(safe-area-inset-top));left:max(22px,env(safe-area-inset-left));max-width:min(420px,70vw);opacity:0;transition:opacity .8s}.goal b{display:block;font-weight:400;color:var(--dim);font-size:14px}.on{opacity:1!important}.near{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;white-space:nowrap;padding:8px 14px;border-radius:99px;background:#0b0a09b8;font-size:16px;opacity:0;transition:opacity .15s}.near i{font-style:normal;color:var(--hot);margin-right:8px}
.say{position:absolute;left:50%;bottom:max(7vh,28px);transform:translateX(-50%);width:min(680px,90vw);text-align:center;font-size:19px;opacity:0;transition:opacity .25s}.say b{display:block;font-weight:400;font-size:15px;color:var(--hot)}.pick{position:absolute;right:max(5vw,20px);bottom:22vh;display:flex;flex-direction:column;gap:6px;width:min(400px,86vw)}.pick button{background:#0b0a09c8;border-radius:6px}.pick button:hover,.pick button:focus{background:#2a221acc;color:#fff}.got{position:absolute;right:max(22px,env(safe-area-inset-right));top:20vh;text-align:right}.got div{animation:got 3.4s both}@keyframes got{0%{opacity:0;transform:translateX(16px)}8%,80%{opacity:1;transform:none}100%{opacity:0}}
.pain{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 45%,#5a0a04 130%);opacity:0}.bar{position:absolute;left:max(22px,env(safe-area-inset-left));bottom:max(22px,env(safe-area-inset-bottom));opacity:0;transition:opacity .5s;display:flex;gap:14px;align-items:center;font-size:15px}.bar u{display:block;width:150px;height:5px;background:#0008;border-radius:3px;overflow:hidden}.bar u s{display:block;height:100%;background:var(--ink)}.sheet{position:absolute;inset:0;background:#0b0a09e6;pointer-events:auto;display:flex;flex-direction:column;justify-content:center;padding:5vh max(6vw,24px);overflow:auto}.sheet h1{font:var(--title,400 clamp(44px,9vw,104px)/.95 Georgia,serif);margin:0 0 .3em}.sheet h2{font-weight:400;font-size:28px;margin:0 0 .6em}.sheet.clear{background:linear-gradient(90deg,#0b0a09d0,transparent 65%)}@media(orientation:portrait){.sheet.clear{background:linear-gradient(0deg,#0b0a09e8 15%,transparent 75%);justify-content:flex-end}}.list button{display:block;font-size:20px;padding:7px 0}.list button:hover,.list button:focus{color:var(--hot);outline:0}.row{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin:5px 0;pointer-events:auto}.row label{width:120px;color:var(--dim)}.row input[type=range]{width:min(240px,50vw);accent-color:var(--hot);height:32px}.sw{width:36px;height:36px;min-height:36px;padding:0;border-radius:50%;border:2px solid #fff3}.sw.me{border-color:#fff}.make{justify-content:flex-start;padding-top:max(3vh,16px)}.make .row{flex-wrap:nowrap;margin:0;gap:4px 10px;min-height:42px}.make .row label{flex:none;width:76px}.make .sw{flex:none;width:32px;height:32px;min-height:32px}.make .row button:not(.sw){padding:6px 9px;min-height:36px}@media(orientation:portrait){.sheet.make{top:46vh;padding:10px 18px 20px;background:#0b0a09d8;justify-content:flex-start}.make .row{overflow-x:auto}.make .sw{width:30px;height:30px;min-height:30px}}.items{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;max-width:900px}.items button{background:#ffffff0d;border-radius:6px}.items small{display:block;color:var(--dim)}.items .me{background:#ffb15c30}.load{background:var(--veil);transition:opacity .9s;align-items:flex-start;justify-content:flex-end}.load u{display:block;width:min(420px,70vw);height:2px;background:#fff2;margin:14px 0}.load u s{display:block;height:100%;width:0;background:var(--hot);transition:width .25s}.bars::before,.bars::after{content:'';position:absolute;left:0;right:0;height:11vh;background:#000}.bars::before{top:0}.bars::after{bottom:0}@media(orientation:portrait){.bars::before,.bars::after{height:7vh}}.rec{position:absolute;right:22px;top:18px;font:14px/1.3 ui-monospace,monospace;text-align:right;display:none}.hush .goal,.hush .bar,.hush .near,.hush .rec{opacity:0!important}@media(prefers-reduced-motion:reduce){*{animation-duration:.01ms!important}}
.curtain,.splash{position:absolute;inset:0;z-index:5;pointer-events:auto;background:var(--veil)}
.splash{align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 42%,#183026,transparent 68%),var(--veil)}
.mark{display:grid;place-items:center;text-align:center;animation:appear .75s ease-out both}
.mark svg{max-height:48vh;overflow:visible}.mark strong{font-size:clamp(24px,6vw,48px);font-weight:400}
.mark:focus-visible{outline:0}.progress{position:absolute;width:min(420px,80vw);bottom:max(6vh,env(safe-area-inset-bottom));text-align:center;color:var(--dim)}
.progress .tip{font-style:italic}.progress u{width:100%}.progress small{letter-spacing:.04em}
.title>svg,.title>h1{animation:appear .9s ease-out both;max-height:35vh;flex-shrink:0}
.title .list,.select .list{width:fit-content;max-width:100%}
.title .list button,.select .list button{padding:9px 18px 9px 0;line-height:1.25}
.title .list button:is(:hover,:focus-visible),.select .list button:is(:hover,:focus-visible){color:var(--hot);text-decoration:underline;text-underline-offset:5px}
.select small{display:block;margin-top:4px;color:var(--dim);font-size:15px}
.ui[data-phase=settings] .sheet,.sheet.select{justify-content:safe center}
.sheet.make{padding-bottom:max(14px,env(safe-area-inset-bottom));padding-left:max(20px,env(safe-area-inset-left))}
.make>div{width:100%}.make .actions{display:flex;justify-content:space-between;position:sticky;bottom:0;background:var(--veil);margin-top:10px;padding:0 16px}
.make [data-a=ok]{color:var(--hot)}.make .row button{white-space:nowrap}
.make .row{overflow-x:auto}.make input{min-width:0}
.skip{position:absolute;top:max(10px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right));background:#080c0dbf;border:1px solid #f4efe64d;border-radius:4px}
.ui[data-phase=intro] .say{bottom:14vh;text-wrap:balance}
@keyframes appear{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media(max-height:510px){.progress .tip{display:none}.title>svg{max-height:27vh}.title.clear{justify-content:safe center}}
@media(prefers-reduced-motion:reduce){
  *{animation-delay:0s!important;transition:none!important}
  .mark,.title>svg,.title>h1{animation:none!important}
}
`;

export class Game {
  constructor(world) {
    this.world = world; this.choices = Object.create(null); this.playing = false;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.tick = []; this.things = []; this.houses = []; this.foes = []; this.folk = {}; this.bag = {}; this.flags = {}; this.opt = { shake: 1, sense: 1, volume: 0.7, left: false, flip: false, words: 1, ...this.load('opt') }; this.fight = 0; this.time = 0; this.turns = new Set(); this.on = {}; this.luck = {}; this.view = world.view ?? 'third'; this.calm = false; this.R = rng(world.seed ?? 7);
    const st = document.createElement('style'); st.textContent = CSS + (world.css ?? ''); document.head.append(st); document.body.insertAdjacentHTML('beforeend', '<canvas id="c"></canvas><div class="ui"><div class="pain"></div><div class="goal"></div><div class="near"></div><div class="got" aria-live="polite"></div><div class="say" aria-live="polite"></div><div class="bar"></div><div class="rec"></div><div class="pick"></div></div>'); this.ui = $('.ui');
    this.stage = new K.Stage($('#c')); this.stage.style(this.opt.look ?? world.look ?? 'ps5'); this.hands = new K.Hands($('#c')); this.feel = new K.Feel(); this.ears = new K.Ears(); this.ears.vol = this.opt.volume; this.puffs = new K.Puffs(this.stage); this.ears.onready = () => this.music();
    this.goalLight = new THREE.PointLight('#ffd9a0', 0, 7, 1.6); this.stage.scene.add(this.goalLight); this.shine = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 5, 2.6) })); this.shine.visible = false; this.stage.scene.add(this.shine); addEventListener('keydown', (e) => { if (e.code === 'F2') this.tools(); }); $('#c').addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && this.playing && !this.locked && !this.paused && !this.kitbox) $('#c').requestPointerLock?.()?.catch?.(() => {}); }); document.addEventListener('visibilitychange', () => { if (document.hidden && this.playing && !this.sheet) this.pause(); });
  }
  // ---------- saving
  key(k) { return `${this.world.id}:${k}`; } load(k) { try { return JSON.parse(localStorage.getItem(this.key(k))) ?? null; } catch { return null; } } store(k, v) { try { localStorage.setItem(this.key(k), JSON.stringify(v)); } catch { /* private window */ } }
  save(quiet) { const h = this.hero; this.store('save', { v: 1, choices: this.choices,
    doors: this.houses.map(({ id, door }) => ({ id, locked: door.locked, open: door.open })),
    at: [h.p.x, h.p.y, h.p.z, h.yaw], hp: h.hp, bag: this.bag, flags: this.flags, weapon: this.weapon, step: this.stepNow, look: this.look, done: this.things.filter((t) => t.once && t.used).map((t) => t.id), dead: this.world.foes?.map((f, i) => (this.fallen?.has(i) ? i : -1)).filter((i) => i >= 0) }); if (!quiet) this.got('Saved'); }
  // ---------- events, things, loot
  emit(n, a) { (this.on[n] ??= []).forEach((f) => f(a)); this.world.rules?.[n]?.(this, a); this.quest(); }
  touchable(t) { t.id ??= `t${this.things.length}`; this.things.push(t); return t; }
  has(id, n = 1) { return (this.bag[id] ?? 0) >= n; }
  give(id, n = 1, quiet) { const it = this.world.items?.[id] ?? { name: id }; this.bag[id] = (this.bag[id] ?? 0) + n; if (!quiet) { this.got(`${esc(it.name)}${n > 1 ? ` × ${n}` : ''}`); this.ears.play({ tone: 520, to: 780, noise: 0.05, time: 0.22, gain: 0.16, type: 'triangle' }); } if (it.weapon && (!this.weapon || (WEAPONS[it.weapon].power > (this.gun()?.power ?? 0)))) this.equip(id); this.emit('got', id); }
  take(id, n = 1) { this.bag[id] = Math.max(0, (this.bag[id] ?? 0) - n); if (!this.bag[id]) delete this.bag[id]; }
  gun(id = this.weapon) { const it = this.world.items?.[id]; return it?.weapon ? { ...WEAPONS[it.weapon], ...(it.stats ?? {}), name: it.name } : null; }
  equip(id) { this.weapon = id; const w = this.gun(id) ?? WEAPONS.fists; this.hero.arms.equip(w); this.bar(); }
  /** a table: { always: ['id'], some: [['id', chance, n]] }. Bad luck raises the odds, a win resets them */
  loot(name) { const t = this.world.loot?.[name]; if (!t) return []; const out = (t.always ?? []).map((q) => (Array.isArray(q) ? q : [q, 1])); for (const [id, p, n = 1] of t.some ?? []) { const k = `${name}/${id}`, miss = this.luck[k] ?? 0, c = p * p * 1.02 + p * 0.0 + p * 0.38; if (this.R() < Math.min(1, c * (1 + miss * 0.9))) { out.push([id, n]); this.luck[k] = 0; } else this.luck[k] = miss + 1; } return out; }
  chest(at, table, turn = 0, id) { const g = new THREE.Group(), wood = surface('wood', { tint: '#8a6440' }), iron = surface('metal', { tint: '#8a8478' }), y = at.y ?? this.solids.at(at.x, at.z), add = (p, w, h, d, x, yy, z, m) => { const q = new THREE.Mesh(block(w, h, d, 0.015), m); q.position.set(x, yy, z); q.castShadow = q.receiveShadow = true; p.add(q); }; add(g, 0.9, 0.42, 0.52, 0, 0.21, 0, wood); for (const x of [-0.32, 0.32]) add(g, 0.06, 0.44, 0.54, x, 0.21, 0, iron); const lid = new THREE.Group(); lid.position.set(0, 0.42, -0.26); add(lid, 0.92, 0.16, 0.54, 0, 0.08, 0.27, wood); for (const x of [-0.32, 0.32]) add(lid, 0.06, 0.18, 0.56, x, 0.08, 0.27, iron); add(lid, 0.12, 0.14, 0.03, 0, 0.0, 0.545, iron); g.add(lid); g.position.set(at.x, y, at.z); g.rotation.y = turn; this.stage.scene.add(g); this.solids.box(at.x, y + 0.29, at.z, 0.92, 0.58, 0.54, turn); let k = 0, open = 0; this.tick.push((dt) => { k = ease(k, open, 5, dt); lid.rotation.x = -k * 1.75; }); const T = this.touchable({ id: id ?? `chest${at.x}`, once: true, at: V(at.x, y + 0.5, at.z), label: 'Open', reach: 1.6, use: () => { open = 1; this.ears.play({ tone: 110, to: 70, noise: 0.6, cut: 1100, time: 0.4, gain: 0.3 }); setTimeout(() => { this.puffs.emit(T.at, { n: 14, speed: 0.5, up: 1.4, size: 0.05, life: 1.1, color: '#ffce7a', glow: 5, fall: -0.2 }); this.loot(table).forEach(([q, n], i) => setTimeout(() => this.give(q, n), i * 260)); this.emit('opened', T.id); }, 380); }, already: () => { open = 1; } }); return T; }
  /** something lying about. at: a point; model: a Group. Each item may supply a model() factory for repeated drops. */
  item(id, at, { turn = 0, n = 1, model, tid } = {}) { const it = this.world.items[id], g = model ?? (typeof it.model === 'function' ? it.model() : null) ?? (it.weapon ? weaponModel({ ...WEAPONS[it.weapon], ...(it.stats ?? {}) }) : (() => { const q = new THREE.Group(), m = new THREE.Mesh(block(...(it.size ?? [0.16, 0.12, 0.16]), 0.02), surface(it.look ?? 'leather', { tint: it.tint ?? '#c89a5a' })); m.castShadow = true; q.add(m); return q; })()); g.position.copy(at); if (at.y === undefined || at.y === 0) g.position.y = this.solids.at(at.x, at.z) + 0.08; g.rotation.y = turn; this.stage.scene.add(g); return this.touchable({ id: tid ?? `${id}@${at.x.toFixed(1)}`, once: true, item: id, at: g.position, label: `Take ${it.name}`, reach: 1.5, glow: true, use: () => { g.removeFromParent(); this.give(id, n); }, already: () => g.removeFromParent() }); }
  // ---------- fighting
  askTurn(f) { if (this.turns.has(f)) return true; if (this.turns.size < (this.world.crowd ?? 2)) { this.turns.add(f); return true; } return false; } freeTurn(f) { this.turns.delete(f); }
  nearestFoe(p, far, dir) { let b = null, s = 1e9; for (const f of this.foes) { if (f.down) continue; const d = f.p.clone().sub(p); d.y = 0; const l = d.length(); if (l > far) continue; const q = l * (1.7 - d.normalize().dot(dir)); if (q < s) { s = q; b = f; } } return b; }
  whoosh(w) { this.ears.play({ tone: 0, noise: 1, cut: lerp(1500, 420, w.weight), q: 1.2, time: 0.2, gain: 0.2 + w.weight * 0.14, attack: 0.05 }); }
  glint(f, k) { if (k > 0.35 && !f.glinted) { f.glinted = true; this.puffs.emit(f.arms.tip(), { n: 1, speed: 0, size: 0.34, grow: -0.6, life: 0.28, color: '#fff2d0', glow: 9 }); } if (k < 0.2) f.glinted = false; }
  strike(who, them, arms) { const w = arms.w; for (const t of them) { if (t.down || arms.hitList.has(t)) continue; const d = t.p.clone().sub(who.p); const y = Math.abs(d.y); d.y = 0; const l = d.length(), hero = who === this.hero, r = w.reach + (hero ? 0.35 : 0.05); if (l > r || y > 1.4 || d.normalize().dot(V(Math.sin(who.yaw), 0, Math.cos(who.yaw))) < (hero ? 0.15 : 0.5)) continue; arms.hitList.add(t); this.hurt(t, w.power * (0.88 + this.R() * 0.24) * (arms.combo === 2 ? 1.35 : 1), who, w.weight); } if (who === this.hero) for (const b of this.things) if (b.breaks && !b.used && b.at.distanceTo(who.p) < w.reach + 0.6 && !arms.hitList.has(b)) { arms.hitList.add(b); this.smash(b); } }
  smash(b) { b.used = true; b.off = true; this.feel.hit(0.3); this.ears.play({ tone: 150, to: 60, noise: 1, cut: 1300, time: 0.3, gain: 0.4 }); this.puffs.emit(b.at, { n: 22, speed: 2.2, up: 1.5, size: 0.14, life: 0.9, color: '#a88a62', alpha: 0.6, fall: 3 }); b.breaks(); }
  hurt(t, n, from, weight = 0.5) { if (t === this.hero && (this.hero.safe > 0 || this.locked || t.down)) { if (this.hero.safe > 0 && from) { this.feel.slow = 0.35; this.ears.play({ tone: 900, to: 1300, noise: 0, time: 0.2, gain: 0.14, type: 'triangle' }); this.hero.safe = 0.3; } return; } t.hp -= n; this.fight = 5; this.feel.hit(weight * (t === this.hero ? 1.05 : 0.9)); const at = t.p.clone().add(V(0, 1.25, 0)), d = from ? t.p.clone().sub(from.p).setY(0).normalize() : V(); at.addScaledVector(d, -0.22); this.puffs.emit(at, { n: 6 + 12 * weight, speed: 2.8, spread: 0.7, dir: d, size: 0.045, life: 0.4, color: '#ffd08a', glow: 7, fall: 6, drag: 1.2 }); this.puffs.emit(at, { n: 5, speed: 0.9, size: 0.2, life: 0.5, color: '#b8a894', alpha: 0.35 }); const pan = this.pan(t.p); this.ears.play({ tone: lerp(170, 62, weight), to: 34, noise: 0.8, cut: lerp(1700, 520, weight), time: 0.2 + weight * 0.14, gain: 0.5 + weight * 0.3, pan }); if (from?.arms.w.kind === 'blade') this.ears.play({ tone: 2300, to: 1700, noise: 0.2, cut: 5200, time: 0.24, gain: 0.08, type: 'triangle', pan }); t.v.addScaledVector(d, 2.2 + weight * 4.5); if (t === this.hero) { this.pain = Math.min(1, (this.pain ?? 0) + 0.55); this.hero.stagger = 0.2 + weight * 0.18; this.hero.arms.t = -1; this.bar(); this.emit('hurt', n); } else { t.eyes = this.hero.p; t.reel?.(weight + n / 90); } if (t.hp <= 0) this.fell(t, d); }
  fell(t, d) { t.hp = 0; t.down = 0.001; t.fallBack = V(Math.sin(t.yaw), 0, Math.cos(t.yaw)).dot(d) < 0 ? 1 : -1; t.arms.t = -1; this.feel.freeze = 0.09; if (t === this.hero) { this.lost(); return; } this.feel.slow = this.foes.every((f) => f.down) ? 0.25 : 0.7; t.state = 'dead'; this.freeTurn(t); const i = t.index; (this.fallen ??= new Set()).add(i); setTimeout(() => { this.ears.play({ tone: 60, to: 34, noise: 0.8, cut: 300, time: 0.35, gain: 0.4 }); this.puffs.emit(t.p, { n: 14, speed: 1, size: 0.3, alpha: 0.3 }); for (const [id, n] of this.loot(t.kind.loot ?? 'foe')) this.item(id, V(t.p.x + this.R() - 0.5, 0, t.p.z + this.R() - 0.5), { n, tid: `drop${i}${id}` }); }, 480); this.emit('beat', t.kind.id); if (t.kind.boss) this.emit('boss', t.kind.id); }
  shoot(who, at) { const a = who.arms, w = a.w; if (who === this.hero && a.shots <= 0) { this.reload(); return; } const s = this.stage; let o, d; if (who === this.hero) { a.shots--; this.hero.aimUntil = this.time + 2.5; a.aim = Math.max(a.aim, 0.8); o = s.camera.position.clone(); d = V(0, 0, -1).applyQuaternion(s.camera.quaternion); if (this.view === 'top') { const f = this.nearestFoe(who.p, w.reach, V(Math.sin(who.yaw), 0, Math.cos(who.yaw))); o = who.p.clone().add(V(0, 1.4, 0)); d = f ? f.p.clone().add(V(0, 1.05, 0)).sub(o).normalize() : V(Math.sin(who.yaw), 0, Math.cos(who.yaw)); if (f) who.yaw = Math.atan2(d.x, d.z); } } else { o = who.p.clone().add(V(0, 1.4, 0)); d = at.p.clone().add(V((this.R() - 0.5) * 0.9, 1.1, (this.R() - 0.5) * 0.9)).addScaledVector(at.v, 0.1).sub(o).normalize(); } let l = this.solids.ray(o, d, w.reach + 5, 0), hit = null; const T = who === this.hero ? this.foes : [this.hero]; for (const t of T) { if (t.down) continue; const m = t.p.clone().add(V(0, 0.95, 0)).sub(o), k = m.dot(d); if (k < 0 || k > l) continue; const q = m.addScaledVector(d, -k); if (Math.hypot(q.x, q.z) < 0.36 && Math.abs(q.y) < 0.98) { l = k; hit = t; hit.high = q.y < -0.55; } } const m = a.model?.userData.muzzle ? a.model.localToWorld(a.model.userData.muzzle.clone()) : who.p.clone().add(V(0, 1.4, 0)), e = o.clone().addScaledVector(d, l); a.kick = 1; a.t = 0; a.combo = 0; a.hitList = new Set(); this.puffs.emit(m, { n: 2, speed: 0.2, size: 0.32, grow: 1, life: 0.07, color: '#ffc878', glow: 14 }); this.puffs.emit(m, { n: 5, speed: 0.8, dir: d, size: 0.14, life: 0.9, color: '#cfc8c0', alpha: 0.3 }); for (let i = 1; i < 7; i++) this.puffs.emit(m.clone().lerp(e, i / 7), { n: 1, speed: 0, size: 0.05, life: 0.06, color: '#ffe0a0', glow: 6 }); this.flashLight ??= (() => { const q = new THREE.PointLight('#ffc070', 0, 9, 1.8); s.scene.add(q); this.tick.push((dt) => (q.intensity = ease(q.intensity, 0, 28, dt))); return q; })(); this.flashLight.position.copy(m); this.flashLight.intensity = 26; this.ears.play({ tone: 130, to: 32, noise: 1, cut: 1500, q: 0.3, time: 0.38, gain: 0.85, pan: this.pan(who.p), attack: 0.001 }); this.ears.play({ tone: 0, noise: 0.5, cut: 380, time: 1.2, gain: 0.16, attack: 0.05 }); if (who === this.hero) { this.feel.trauma = Math.min(1, this.feel.trauma + 0.2 + w.weight * 0.2); this.hero.cam.pitch -= 0.018 + w.weight * 0.02; this.bar(); } if (hit) this.hurt(hit, w.power * (hit.high ? 2.2 : 1), who, w.weight); else this.puffs.emit(e, { n: 9, speed: 1.6, up: 1.4, size: 0.12, life: 0.6, color: '#b8a890', alpha: 0.5, fall: 2 }); for (const f of this.foes) if (!f.down && f.state === 'idle' && f.p.distanceTo(who.p) < 26) { f.state = 'notice'; f.t = 0; } }
  reload() { const a = this.hero.arms; if (this.loading) return; this.loading = true; this.hero.cool = this.time + a.w.reload; this.ears.play({ tone: 700, to: 420, noise: 0.6, cut: 2600, time: 0.07, gain: 0.2 }); setTimeout(() => { a.shots = a.w.ammo; this.loading = false; this.ears.play({ tone: 420, to: 640, noise: 0.6, cut: 3000, time: 0.08, gain: 0.24 }); this.bar(); }, a.w.reload * 1000); }
  footstep(p, who) { const inn = this.houses.some((h) => h.has(who.p)), wet = p.y < K.G.uWater.value + 0.05, near = clamp(1.2 - p.distanceTo(this.stage.camera.position) / 16, 0, 1), s = who.v.length(); if (near > 0.02) this.ears.play({ tone: inn ? 105 : 62, to: 42, noise: 0.9, cut: wet ? 1500 : inn ? 480 : 820, q: 0.7, time: inn ? 0.1 : 0.14, gain: near * (0.05 + s * 0.02), pan: this.pan(p) }); if (wet) this.puffs.emit(p.clone().setY(K.G.uWater.value), { n: 8, speed: 1.2, up: 1.8, size: 0.07, life: 0.5, color: '#e8f0f4', alpha: 0.7, fall: 6 }); else if (!inn && s > 2.4) this.puffs.emit(p, { n: 3, speed: 0.4, size: 0.14, alpha: 0.16, color: this.world.dust ?? '#a8987c' }); }
  pan(p) { const c = this.stage.camera, d = p.clone().sub(c.position).normalize(); return clamp(d.dot(V(1, 0, 0).applyQuaternion(c.quaternion)), -0.9, 0.9); }
  // ---------- goals. world.quest: [{ id, say, note, at, when: (G) => bool, start, done }]
  get now() { return this.world.quest?.[this.stepNow]; }
  quest() { const q = this.now; if (!q || this.busyQ || !this.playing) return; if (q.when?.(this)) { this.busyQ = true; Promise.resolve(q.done?.(this)).then(() => { this.stepNow++; this.stuck = 0; this.busyQ = false; this.beginStep(); }); } }
  async beginStep(quiet) { const q = this.now; this.stuck = 0; if (!q) { return; } if (!quiet) await q.start?.(this); this.goalText(q); if (!quiet) this.save(true); this.quest(); }
  goalText(q = this.now, s = 6) { if (!q?.say) return; const e = $('.goal', this.ui); e.innerHTML = `${esc(q.say)}${q.note ? `<b>${esc(q.note)}</b>` : ''}`; e.classList.add('on'); clearTimeout(this.goalT); this.goalT = setTimeout(() => e.classList.remove('on'), s * 1000); }
  /** where the goal is now. A step with item: 'id' points at that thing once it lies in the world */
  spot() { const it = this.now?.item && this.things.find((t) => t.item === this.now.item && !t.used); if (it) return it.at.clone().add(V(0, 0.3, 0)); const a = this.now?.at; return typeof a === 'function' ? a(this) : a ? V(a[0], a[2] ?? this.solids.at(a[0], a[1]) + 1.2, a[1]) : null; }
  // ---------- words
  got(t) { const d = document.createElement('div'); d.innerHTML = t; $('.got', this.ui).append(d); setTimeout(() => d.remove(), 3400); }
  say(t, who, s) { const e = $('.say', this.ui); e.innerHTML = `${who ? `<b>${esc(who)}</b>` : ''}${esc(t)}`; e.style.fontSize = `${19 * this.opt.words}px`; e.classList.add('on'); clearTimeout(this.sayT); this.sayT = setTimeout(() => e.classList.remove('on'), (s ?? 1.6 + t.length * 0.055) * 1000); return s ?? 1.6 + t.length * 0.055; }
  murmur(v = 1, n = 5) { for (let i = 0; i < n; i++) setTimeout(() => this.ears.play({ tone: (118 + 40 * Math.random()) * v, to: (96 + 36 * Math.random()) * v, noise: 0.16, cut: 900 + 700 * Math.random(), time: 0.11, gain: 0.1, type: 'sawtooth', attack: 0.02 }), i * 105 + Math.random() * 30); }
  /** world.talk[id]: { start: 'a' or (G) => 'a', a: { say: [lines], pick: [{ text, to, if, do }], do, to } } */
  async talk(id) { const T = this.world.talk[id], f = this.folk[id]; if (!T || this.locked) return; this.lock(true); const h = this.hero, a = Math.atan2(h.p.x - f.p.x, h.p.z - f.p.z); f.want = a; h.want = a + Math.PI; f.eyes = h.p.clone().add(V(0, 1.6 * (h.rig.size ?? 1), 0)); h.eyes = f.p.clone().add(V(0, 1.6 * (f.rig.size ?? 1), 0)); let k = typeof T.start === 'function' ? T.start(this) : T.start, turn = 0; const mid = f.p.clone().lerp(h.p, 0.5), ax = h.p.clone().sub(f.p).setY(0).normalize(), side = V(-ax.z, 0, ax.x).multiplyScalar(this.opt.left ? -1 : 1), up = (b) => 1.56 * (b.rig.size ?? 1); while (k) { const n = T[k]; for (const line of [].concat(n.say ?? [])) { const mine = line.startsWith('>'), t = mine ? line.slice(1).trim() : line, s = mine ? h : f, o = mine ? f : h, dir = s === f ? 1 : -1; this.shot = { at: s.p.clone().add(V(0, up(s) - 0.02, 0)).addScaledVector(ax, dir * (1.25 + (turn % 3) * 0.12)).addScaledVector(side, 0.5), look: s.p.clone().add(V(0, up(s) - 0.03, 0)), fov: 30, near: 1.1 }; void o; void mid; this.murmur(s.look.voice ?? (s.look.female ? 1.55 : 1), Math.min(9, 2 + t.length / 11)); s.talking = Math.min(3, t.length * 0.05); const sec = this.say(t, mine ? this.look?.name ?? this.world.hero?.name ?? 'You' : f.name); await this.press(sec); turn++; } n.do?.(this); const P = (n.pick ?? []).filter((q) => !q.if || q.if(this)); if (P.length) { this.shot = { at: mid.clone().add(V(0, 1.62, 0)).addScaledVector(side, 1.9), look: mid.clone().add(V(0, 1.42, 0)), fov: 42, near: 1.6 }; k = await new Promise((r) => { const e = $('.pick', this.ui); P.forEach((q, i) => { const b = document.createElement('button'); b.textContent = q.text; b.onclick = () => { e.innerHTML = ''; q.do?.(this); r(q.to ?? null); }; e.append(b); if (!i) b.focus(); }); this.pickKeys = (d) => { const all = [...e.children]; const i = all.indexOf(document.activeElement); all[(i + d + all.length) % all.length]?.focus(); }; }); } else k = typeof n.to === 'function' ? n.to(this) : n.to; } $('.say', this.ui).classList.remove('on'); f.eyes = null; h.eyes = null; h.want = undefined; this.shot = null; this.lock(false); this.stage.cut(); this.emit('talked', id); }
  press(s) { return new Promise((r) => { let t = 0; const f = (dt) => { t += dt; if ((t > 0.25 && ['act', 'hit', 'jump'].some((n) => this.hands.pressed(n, 0.1))) || t > s) { this.tick.splice(this.tick.indexOf(f), 1); r(); } }; this.tick.push(f); }); }
  lock(on) { this.locked = on; if (on) document.exitPointerLock?.(); this.ui.classList.toggle('hush', on); }
  // ---------- cutscenes. shots: [{ from: [x,y,z], to, look, lookTo, fov, fovTo, time, say, who, do, ease }]. Points may be functions
  async cut(shots, opening = false) {
    this.lock(true);
    this.ui.classList.add('bars');
    this.skip = false;
    let skip;
    if (opening) {
      skip = document.createElement('button');
      skip.className = 'skip';
      skip.dataset.a = 'skip';
      skip.textContent = 'Skip intro';
      skip.disabled = true;
      skip.onclick = () => { this.skip = true; };
      this.ui.append(skip);
    }
    const P = q => typeof q === 'function' ? q(this) : q instanceof THREE.Vector3 ? q : V(...q);
    for (const s of shots) {
      s.do?.(this);
      if (this.skip) continue;
      const pose = u => {
        const e = this.reduced ? 0 : s.ease === 'line' ? u : u * u * (3 - 2 * u);
        const a = P(s.from), c = P(s.look);
        this.shot = { at: a.clone().lerp(s.to ? P(s.to) : a, e), look: c.clone().lerp(s.lookTo ? P(s.lookTo) : c, e),
          fov: lerp(s.fov ?? 38, s.fovTo ?? s.fov ?? 38, e), near: 0.5, hand: this.reduced ? 0 : s.hand ?? 0.5 };
      };
      this.stage.cut();
      pose(0);
      if (opening && skip.disabled) {
        await this.reveal('intro');
        this.hands.release();
        skip.disabled = false;
        skip.focus({ preventScroll: true });
      }
      if (s.say) this.say(s.say, s.who, s.time - 0.2);
      await new Promise(done => {
        let t = 0;
        const frame = dt => {
          t += dt;
          pose(clamp(t / s.time));
          if (this.hands.pressed('pause', 0.1)) this.skip = true;
          if (t >= s.time || this.skip) {
            this.tick.splice(this.tick.indexOf(frame), 1);
            done();
          }
        };
        this.tick.push(frame);
      });
    }
    if (opening) {
      skip.disabled = true;
      await this.cover();
      skip.remove();
    }
    clearTimeout(this.sayT);
    $('.say', this.ui).classList.remove('on');
    this.shot = null;
    this.ui.classList.remove('bars');
    if (!opening) this.lock(false);
    this.stage.cut();
  }
  // ---------- screens
  page(html, clear) { this.close(); document.exitPointerLock?.(); const s = document.createElement('div'); s.className = 'sheet' + (clear ? ' clear' : ''); s.innerHTML = html; this.ui.append(s); this.sheet = s; if (!this.curtain) $('button', s)?.focus({ preventScroll: true }); return s; } close() { this.sheet?.remove(); this.sheet = null; }
  // Present the mark and real loading progress on the same layer. A second
  // opaque loading sheet would hide the mark on the slowest devices.
  async loading(jobs) {
    if (this.still) {
      for (const [, run] of jobs) await run();
      return;
    }
    const w = this.world, splash = document.createElement('div');
    this.ui.dataset.phase = 'splash';
    splash.className = 'sheet load splash';
    const brand = w.studioLogo || `<strong>${esc(w.studio || w.name)}</strong>`;
    splash.innerHTML = `<button class="mark" aria-label="Skip logo">${brand}</button>
      <div class="progress"><p class="tip"></p><u><s></s></u><small role="status"></small></div>`;
    this.ui.append(splash);
    $('.tip', splash).textContent = w.tips?.[Math.floor(Math.random() * w.tips.length)] ?? '';
    $('.mark', splash).focus();
    this.logoReady = Promise.race([
      wait(w.studioTime ?? 2.4),
      new Promise(done => splash.addEventListener('click', done, { once: true }))
    ]);
    for (const [i, [label, run]] of jobs.entries()) {
      $('small', splash).textContent = label;
      await new Promise(done => requestAnimationFrame(() => setTimeout(done)));
      await run();
      $('u s', splash).style.width = `${100 * (i + 1) / jobs.length}%`;
    }
    this.curtain = splash;
  }
  // Only one screen accepts input. Change the camera under cover and reveal
  // the next screen after a frame so the previous view never flashes through.
  async cover() {
    if (this.sheet) this.sheet.inert = true;
    const veil = this.curtain = document.createElement('div');
    veil.className = 'curtain';
    this.ui.append(veil);
    if (!this.reduced) await veil.animate([{ opacity: 0 }, { opacity: 1 }], 160).finished;
    this.close();
  }
  async reveal(phase, focus) {
    const veil = this.curtain;
    if (phase) this.ui.dataset.phase = phase;
    if (veil) {
      if (this.sheet) this.sheet.inert = true;
      veil.inert = true;
      await new Promise(done => requestAnimationFrame(done));
      if (!this.reduced) await veil.animate([{ opacity: 1 }, { opacity: 0 }], phase === 'title' ? 520 : 240).finished;
      veil.remove();
      this.curtain = null;
      if (this.sheet) this.sheet.inert = false;
    }
    focus?.focus({ preventScroll: true });
  }
  async title() {
    const sv = this.load('save'), w = this.world;
    this.playing = false;
    this.lock(true);
    for (;;) {
      const s = this.page(`${w.logo || `<h1>${esc(w.name)}</h1>`}
        <div class="list">${sv ? '<button data-a="go">Continue</button>' : ''}
        <button data-a="new">${sv ? 'New game' : 'Begin'}</button>
        <button data-a="opt">Settings</button></div>`, true);
      s.classList.add('title');
      await this.reveal('title', $('button', s));
      const action = await new Promise(done => {
        s.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a) done(a); };
      });
      await this.cover();
      if (action === 'go') return sv;
      if (action === 'opt') {
        await new Promise(done => {
          this.settings(done);
          this.reveal('settings', $('[data-a=back]', this.sheet));
        });
        await this.cover();
      } else if (await this.setup()) return null;
    }
  }
  async selectStep(step) {
    const s = this.page(`<h2>${esc(step.title)}</h2><div class="list">${step.options.map(o =>
      `<button data-option="${esc(o.id)}">${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</button>`
    ).join('')}<button data-a="back">Back</button></div>`, true);
    s.classList.add('select');
    await this.reveal('setup', $('button', s));
    return new Promise(done => {
      s.onclick = e => { const b = e.target.closest('button'); if (b) done(b.dataset.option ?? null); };
    });
  }
  // Only include choices the game uses. Back discards downstream answers,
  // including any that no longer apply after a different branch is selected.
  async setup() {
    const w = this.world, titleShot = this.shot, original = this.look;
    const steps = w.setup ?? (w.creator === false ? [] : ['creator']), history = [];
    this.choices = Object.create(null);
    let index = 0;
    while (index < steps.length) {
      const step = steps[index];
      if (step.when && !step.when(this)) { index++; continue; }
      const isCreator = step === 'creator' || step.type === 'creator';
      const answer = isCreator ? await this.creator() : await this.selectStep(step);
      await this.cover();
      this.shot = titleShot;
      if (answer === null) {
        // Once we leave the creator backwards, a different earlier choice
        // may remove it entirely. Restore both the data and the preview rig.
        if (isCreator) {
          this.look = original;
          this.applyLook(original ?? w.hero?.look ?? {});
        }
        if (!history.length) return false;
        const previous = history.pop();
        index = previous.index;
        if (!previous.isCreator) delete this.choices[steps[index].id];
      } else {
        if (!isCreator) this.choices[step.id] = answer;
        history.push({ index, isCreator });
        index++;
      }
    }
    if (this.look) this.store('look', this.look);
    return true;
  }
  settings(back) { const o = this.opt, s = this.page(`<h2>Settings</h2><div class="row"><label>Picture</label><select data-k="look" style="font:inherit;background:#222;color:#fff;padding:8px;pointer-events:auto">${Object.keys(K.STYLES).map((k) => `<option ${k === this.stage.styleName ? 'selected' : ''}>${k}</option>`).join('')}</select></div><div class="row"><label for="ov">Look from above</label><input id="ov" type="checkbox" ${this.view === 'top' ? 'checked' : ''} data-k="view"></div>${[['volume', 'Volume', 0, 1], ['sense', 'Look speed', 0.3, 2.5], ['shake', 'Screen shake', 0, 1], ['words', 'Text size', 0.85, 1.6]].map(([k, n, a, b]) => `<div class="row"><label for="o${k}">${n}</label><input id="o${k}" type="range" min="${a}" max="${b}" step="0.05" value="${o[k]}" data-k="${k}"></div>`).join('')}<div class="row"><label for="ol">Left-handed</label><input id="ol" type="checkbox" ${o.left ? 'checked' : ''} data-k="left"></div><div class="row"><label for="of">Invert look</label><input id="of" type="checkbox" ${o.flip ? 'checked' : ''} data-k="flip"></div><p style="color:var(--dim);max-width:620px">Move W A S D · Jump Space · Hit F or left button · Dodge C · Use E · Bag I · Heal Q<br>Touch: drag one side to walk, the other to look. Tap to hit, flick up to jump, flick sideways to dodge. No buttons on the screen.</p><div class="list"><button data-a="back">Back</button></div>`); s.oninput = (e) => { const k = e.target.dataset.k; if (!k) return; o[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +e.target.value : e.target.value; if (k === 'view') { o.view = e.target.checked ? 'top' : 'third'; this.first(); } if (k === 'look') { this.stage.style(o.look); this.first(); } if (k === 'left') this.hands.mirror = o.left; if (k === 'volume' && this.ears.out) this.ears.out.gain.value = o.volume; this.ears.vol = o.volume; this.feel.shake = o.shake; this.store('opt', o); }; $('[data-a=back]', s).onclick = back; }
  first() { this.view = this.stage.styleName === 'bodycam' ? 'first' : this.opt.view || this.world.view || 'third'; this.stage.fog.density = (this.world.fog?.density ?? 0.0022) * (this.view === 'top' ? 0.15 : 1); $('.rec', this.ui).style.display = this.stage.styleName === 'bodycam' ? 'block' : 'none'; }
  pause() { if (this.locked) return; this.paused = true; const s = this.page(`<h2>${esc(this.now?.say ?? this.world.name)}</h2><div class="list"><button data-a="on">Resume</button><button data-a="bag">Bag</button><button data-a="save">Save</button><button data-a="opt">Settings</button></div>`); s.onclick = (e) => { const a = e.target.dataset?.a; if (a === 'on') { this.close(); this.paused = false; } if (a === 'bag') this.sack(); if (a === 'save') { this.save(); this.close(); this.paused = false; } if (a === 'opt') this.settings(() => this.pause()); }; }
  sack() { this.paused = true; const I = this.world.items ?? {}, s = this.page(`<h2>Bag</h2><div class="items">${Object.entries(this.bag).map(([k, n]) => `<button data-i="${esc(k)}" class="${k === this.weapon ? 'me' : ''}">${esc(I[k]?.name ?? k)}${n > 1 ? ` × ${n}` : ''}<small>${esc(I[k]?.note ?? '')}</small></button>`).join('') || '<p>Nothing yet.</p>'}</div><div class="list" style="margin-top:22px"><button data-a="on">Close</button></div>`); s.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) { this.close(); this.paused = false; return; } const k = b.dataset.i, it = I[k]; if (it?.weapon) this.equip(k); else if (it?.heal) this.heal(k); else if (it?.read) { this.page(`<div style="max-width:620px"><h2>${esc(it.name)}</h2><p>${esc(it.read).replace(/\n/g, '<br>')}</p><div class="list"><button>Close</button></div></div>`).querySelector('button').onclick = () => this.sack(); return; } this.sack(); }; }
  heal(k) { k ??= Object.keys(this.bag).find((q) => this.world.items[q]?.heal); if (!k || this.hero.hp >= this.hero.max || this.hero.down) return; this.take(k); this.hero.hp = Math.min(this.hero.max, this.hero.hp + this.world.items[k].heal); this.pain = 0; this.ears.play({ tone: 300, to: 480, noise: 0.1, time: 0.4, gain: 0.16, type: 'triangle' }); this.puffs.emit(this.hero.p.clone().add(V(0, 1.1, 0)), { n: 14, speed: 0.4, up: 1.5, size: 0.05, life: 1, color: '#a8ffb0', glow: 4 }); this.bar(); }
  bar() { const h = this.hero, w = h.arms.w, e = $('.bar', this.ui); e.innerHTML = `<u role="img" aria-label="health"><s style="width:${(h.hp / h.max) * 100}%"></s></u>${w.ammo ? `<span>${'●'.repeat(h.arms.shots)}${'○'.repeat(w.ammo - h.arms.shots)}</span>` : ''}`; this.barT = 4; }
  async lost() { this.lock(true); this.feel.slow = 0.3; await wait(this.still ? 0 : 2.2); const s = this.page(`<h1 style="font-size:clamp(34px,6vw,64px)">${esc(this.world.lostLine ?? 'Down, not done')}</h1><div class="list"><button>Get up</button></div>`, true); $('button', s).onclick = () => { this.close(); const h = this.hero, sv = this.load('save'), at = sv?.at ?? this.world.start; h.p.set(at[0], at[1] ?? 0, at[2]); h.p.y = Math.max(h.p.y, this.solids.at(h.p.x, h.p.z)); h.hp = h.max; h.down = 0; h.rig.group.rotation.set(0, h.yaw, 0); h.gait.feet.forEach((f) => (f.p = null)); this.pain = 0; this.fight = 0; for (const f of this.foes) if (!f.down) { f.state = 'idle'; f.eyes = null; f.p.copy(f.home); f.hp = f.max; } this.turns.clear(); this.lock(false); this.stage.cut(); this.bar(); }; }
  // ---------- the character creator: every slot of person() and head()
  applyLook(L) { const h = this.hero; const old = h.rig; h.look = L; const f = new Being(this, L, h.p, h.yaw); h.rig = f.rig; h.gait = f.gait; h.gait.at = (x, z) => h.under(x, z); const a = h.arms; a.rig = h.rig; h.gait.act = (r, dt) => { a.update(dt); }; a.equip(a.w); this.stage.scene.remove(old.group); old.group.traverse((q) => q.geometry?.dispose()); h.sync(0.001); }
  async creator(start) { const L = (this.look = { ...(this.world.hero?.look ?? {}), ...(start ?? this.look ?? {}) }), SK = ['#f0c8ac', '#d9a889', '#b98566', '#9a6a4a', '#7a4e34', '#4e3022'], HR = ['#15100d', '#3a2418', '#6a3a1c', '#a8703a', '#d8b878', '#8a8784', '#8a2a1c', '#2a4a6a'], CL = ['#1f2226', '#3a3f4a', '#2f4a52', '#4a5a3a', '#8a3b2a', '#a8762a', '#5a3a2a', '#c8b89a'], sw = (k, C, none) => `<div class="row"><label>${none ? none[0] : k[0].toUpperCase() + k.slice(1)}</label>${none ? `<button class="sw" data-k="${k}" data-v="" aria-label="none" style="background:#0000">×</button>` : ''}${C.map((c) => `<button class="sw ${L[k] === c ? 'me' : ''}" data-k="${k}" data-v="${c}" aria-label="${k} ${c}" style="background:${c};color:transparent"></button>`).join('')}</div>`, rg = (k, n, a, b, d) => `<div class="row"><label for="k${k}">${n}</label><input id="k${k}" type="range" min="${a}" max="${b}" step="0.01" value="${L[k] ?? d}" data-k="${k}"></div>`;
    const h = this.hero, make = () => this.applyLook(L); make(); h.want = undefined; let spin = 0.35, zoom = 0; const F = () => V(Math.sin(h.yaw + spin), 0, Math.cos(h.yaw + spin)), base = () => { const f = F(), wide = innerWidth > innerHeight, q = wide ? -0.5 * (1 - zoom * 0.62) : 0, o = V(f.z * q, 0, -f.x * q), y = wide ? lerp(0.95, 1.6, zoom) : lerp(0.3, 1.4, zoom); this.shot = { at: h.p.clone().add(V(0, lerp(1.15, 1.6, zoom), 0)).addScaledVector(f, wide ? lerp(3.6, 1.15, zoom) : lerp(4.9, 1.2, zoom)).add(o), look: h.p.clone().add(V(0, y, 0)).add(o), fov: 32, near: 0.8 }; }; base();
    const draw = () => { const s = this.page(`<div style="max-width:480px"><div class="row"><label for="nm">Name</label><input id="nm" value="${esc(L.name ?? this.world.hero?.name ?? '')}" maxlength="18" style="font:inherit;background:#0006;color:#fff;border:1px solid #fff4;border-radius:5px;padding:8px;width:180px"></div><div class="row"><label>Body</label><button data-k="female" data-v="0">${L.female ? 'A' : '<b>A</b>'}</button><button data-k="female" data-v="1">${L.female ? '<b>B</b>' : 'B'}</button><button data-a="zoom">${zoom ? 'Whole body' : 'Face'}</button><button data-a="spin">Turn</button></div>${sw('skin', SK)}${sw('hair', HR)}<div class="row"><label>Style</label>${['short', 'long', 'bun', 'bald'].map((q) => `<button data-k="style" data-v="${q}">${L.style === q ? `<b>${q}</b>` : q}</button>`).join('')}</div>${zoom ? sw('beard', HR.slice(0, 6), ['Beard']) + rg('jaw', 'Jaw', 0.8, 1.25, 1) + rg('nose', 'Nose', 0.75, 1.35, 1) + rg('brow', 'Brow', 0.7, 1.5, 1) + rg('lips', 'Lips', 0.7, 1.4, 1) + rg('age', 'Age', 0, 1, 0.3) : rg('tall', 'Height', 1.52, 1.98, L.female ? 1.67 : 1.78) + rg('wide', 'Build', 0.86, 1.28, 1) + sw('shirt', CL) + sw('coat', CL, ['Coat']) + sw('trousers', CL) + sw('hat', CL, ['Hat']) + sw('gloves', CL, ['Gloves'])}<div class="list actions"><button data-a="back">Back</button><button data-a="ok">Done</button></div></div>`, true); s.classList.add('make'); return s; };
    const viewport = window.visualViewport;
    const resize = () => {
      if (!viewport) return;
      const s = this.sheet, active = $('#nm', s) === document.activeElement;
      if (active && (viewport.height < innerHeight - 32 || viewport.offsetTop > 0)) {
        s.style.top = viewport.offsetTop + 'px';
        s.style.height = viewport.height + 'px';
        s.scrollTop = 0;
      } else {
        s.style.removeProperty('top');
        s.style.removeProperty('height');
      }
    };
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return new Promise(done => {
      const bind = s => {
        const name = $('#nm', s);
        name.onfocus = name.onblur = () => requestAnimationFrame(() => { if (this.sheet === s) resize(); });
        s.onclick = e => {
          const b = e.target.closest('button');
          if (!b) return;
          const a = b.dataset.a;
          L.name = name.value.trim() || this.world.hero?.name || 'You';
          if (a === 'ok' || a === 'back') {
            viewport?.removeEventListener('resize', resize);
            viewport?.removeEventListener('scroll', resize);
            done(a === 'ok' ? L : null);
            return;
          }
          if (a === 'zoom') zoom = zoom ? 0 : 1;
          else if (a === 'spin') spin += 0.8;
          else {
            const k = b.dataset.k;
            L[k] = k === 'female' ? b.dataset.v === '1' : b.dataset.v || null;
            if (k === 'female') delete L.tall;
            make();
          }
          base();
          const y = s.scrollTop, replacement = draw();
          bind(replacement);
          const next = [...replacement.querySelectorAll('button')].find(q => a ? q.dataset.a === a :
            q.dataset.k === b.dataset.k && q.dataset.v === b.dataset.v);
          next?.focus({ preventScroll: true });
          replacement.scrollTop = y;
          next?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        };
        s.onchange = e => { if (e.target.type === 'range') { L[e.target.dataset.k] = +e.target.value; make(); } };
      };
      const s = draw();
      bind(s);
      this.reveal('setup', $('button', s));
    });
  }
  // ---------- creator tools: F2, or ?tools
  tools() { if (this.kitbox) { this.kitbox.remove(); this.kitbox = null; this.free = false; this.stage.show('final'); return; } const s = document.createElement('div'); s.style.cssText = 'position:absolute;right:12px;top:12px;width:min(330px,88vw);max-height:92vh;overflow:auto;background:#0b0a09e0;padding:14px;border-radius:8px;pointer-events:auto;font-size:15px'; const rows = []; const walk = (o, p) => { for (const k in o) if (typeof o[k] === 'number') rows.push([p + k, o, k]); else if (o[k] && !Array.isArray(o[k])) walk(o[k], p + k + '.'); }; walk(TUNE, ''); s.innerHTML = `<b>Creator tools</b><div class="row">${['final', 'wire', 'clay', 'normals', 'depth', 'light'].map((k) => `<button data-v="${k}" style="padding:4px 7px;min-height:34px">${k}</button>`).join('')}</div><div class="row"><label>Hour</label><input type="range" min="4" max="22" step="0.1" value="${this.world.sky?.hour ?? 17}" data-sky="hour"></div><div class="row"><label>Clouds</label><input type="range" min="0" max="1" step="0.02" value="${this.world.sky?.cover ?? 0.4}" data-sky="cover"></div><div class="row"><label>Haze</label><input type="range" min="0.5" max="9" step="0.1" value="${this.world.sky?.haze ?? 1.6}" data-sky="haze"></div>${rows.map(([n, , ], i) => `<div class="row" style="margin:0"><label style="width:130px">${n}</label><input data-t="${i}" type="number" step="0.01" value="${rows[i][1][rows[i][2]]}" style="width:84px;font:inherit;background:#222;color:#fff;border:0;padding:4px"></div>`).join('')}<div class="row"><button data-c="1">Copy numbers</button><button data-f="1">Free camera</button></div><small class="at"></small>`; this.ui.append(s); this.kitbox = s; s.onclick = (e) => { const d = e.target.dataset; if (d.v) this.stage.show(d.v); if (d.f) { this.free = !this.free; this.freeAt = this.stage.camera.position.clone(); } if (d.c) navigator.clipboard?.writeText(JSON.stringify({ TUNE, sky: this.world.sky, here: this.hero.p }, null, 1)).catch(() => {}); }; s.oninput = (e) => { const d = e.target.dataset; if (d.t) { const [, o, k] = rows[d.t]; o[k] = +e.target.value; } if (d.sky) { (this.world.sky ??= {})[d.sky] = +e.target.value; this.stage.setSky(this.world.sky); } }; }
  // ---------- music that follows the danger: a slow bed, a pulse when there is a fight
  music() { const e = this.ears, c = e.c, m = this.world.music ?? {}; if (!c || m === false) return; const root = m.root ?? 55, S = (m.scale ?? [0, 3, 5, 7, 10]).map((q) => 2 ** (q / 12)), out = c.createGain(); out.gain.value = m.gain ?? 0.16; out.connect(e.out); this.wind = e.bed({ cut: 380, gain: 0.035 }); const R = rng(m.seed ?? 3); let beat = 0; const note = (f, t, l, g, type, cut) => { const o = c.createOscillator(), a = c.createGain(), q = c.createBiquadFilter(); o.type = type; o.frequency.value = f; o.detune.value = (R() - 0.5) * 9; q.type = 'lowpass'; q.frequency.value = cut; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + l * 0.3); a.gain.exponentialRampToValueAtTime(1e-4, t + l); o.connect(q); q.connect(a); a.connect(out); o.start(t); o.stop(t + l + 0.05); }; const spb = 60 / (m.bpm ?? 84); const tick = () => { if (c.state === 'suspended' || document.hidden) return; const t = c.currentTime + 0.05, hot = this.fight > 0; if (beat % 16 === 0) { const d = S[(R() * S.length) | 0]; note(root * d, t, spb * 17, 0.5, 'sawtooth', 220); note(root * 2 * d * 1.498, t, spb * 16, 0.22, 'triangle', 700); } if (!hot && beat % 4 === 0 && R() < 0.42) note(root * 4 * S[(R() * S.length) | 0] * (R() < 0.3 ? 2 : 1), t, spb * 5, 0.13, 'sine', 2400); if (hot) { if (beat % 2 === 0) e.play({ tone: 74, to: 38, noise: 0.25, cut: 200, time: 0.2, gain: 0.34 }); if (beat % 8 === 5) e.play({ tone: 180, to: 120, noise: 0.9, cut: 1700, time: 0.13, gain: 0.14 }); note(root * 2 * S[[0, 0, 2, 0, 3, 0, 1, 2][beat % 8] % S.length], t, spb * 0.8, 0.22, 'square', 500); } beat++; }; this.musicT = setInterval(tick, (spb * 1000) / 2); }
  // ---------- start to finish
  async start() {
    const w = this.world, st = this.stage, still = (this.still = new URLSearchParams(location.search).has('still')); if (w.sky) st.setSky(w.sky); if (w.fog) Object.assign(st.fog, w.fog); if (w.wind) K.G.uWind.value.set(...w.wind); const saved = this.load('look'); if (saved) this.look = saved; this.lock(true);
    await this.loading([['Shaping the ground', () => { this.land = K.ground(w.height, w.ground); st.scene.add(this.land.mesh); this.solids = new Solids(this.land.at); if (w.water !== undefined) st.scene.add((this.pool = K.water(st, { y: w.water, land: this.land, ...(w.waterLook ?? {}) }))); }], ['Growing what grows', () => w.grow?.(this, K)], ['Building the places', () => w.build?.(this, K)], ['Waking people up', () => { const s = w.start; this.hero = new Hero(this, { hp: 100, fine: true, ...(w.hero?.look ?? {}), ...(this.look ?? {}) }, V(s[0], undefined, s[2]), s[3] ?? 0); this.hero.hp = this.hero.max; for (const [id, f] of Object.entries(w.folk ?? {})) { const b = (this.folk[id] = new Being(this, f.look, V(f.at[0], undefined, f.at[1]), f.turn ?? 0)); if (f.in) { b.p.y = f.in(this).y; } b.name = f.name; b.want = f.turn ?? 0; b.sync(0.001); this.touchable({ id: 'talk-' + id, at: b.p, up: 1.3, label: `Talk to ${f.name}`, reach: 2.1, person: b, use: () => this.talk(id) }); } this.foeList = (w.foes ?? []).map((f, i) => { const b = new Foe(this, { ...w.kinds[f.kind], id: f.kind }, V(f.at[0], undefined, f.at[1]), f.turn ?? 0); b.index = i; b.group = f.group; return b; }); this.foes = this.foeList.filter((f) => !f.group || !w.foes[f.index].wait); this.foeList.forEach((f) => { if (!this.foes.includes(f)) f.rig.group.visible = false; }); }], ['Lighting it', () => { this.bar(); }]]);
    this.hands.mirror = this.opt.left; this.feel.shake = this.opt.shake; this.first(); this.lock(true); const t = w.titleShot; if (t) this.shot = { at: V(...t.at), look: V(...t.look), fov: t.fov ?? 36, near: 3, drift: this.reduced ? 0 : 1, hand: 0 };
    K.run({ stage: st, hands: this.hands, feel: this.feel, step: (dt) => this.step(dt), draw: (dt) => this.draw(dt), api: { game: this, K, TUNE, begin: (o) => this.begin(null, o), play: () => {} } });
    if (still) { this.shot = null; await this.begin(null, { quiet: true }); return; }
    await this.logoReady;
    const sv = await this.title();
    await this.begin(sv);
  }
  summon(group) { for (const f of this.foeList) if (f.group === group && !this.foes.includes(f) && !f.down) { f.rig.group.visible = true; f.state = 'hunt'; f.eyes = this.hero.p; this.foes.push(f); this.puffs.emit(f.p, { n: 16, speed: 1, size: 0.4, alpha: 0.4 }); } }
  async begin(sv, o = {}) { this.close(); this.shot = null; const h = this.hero; if (sv) {
      this.choices = Object.assign(Object.create(null), sv.choices);
      if (sv.look && JSON.stringify(sv.look) !== JSON.stringify(this.look)) this.applyLook(this.look = sv.look);
      h.p.set(sv.at[0], sv.at[1], sv.at[2]); h.yaw = h.cam.yaw = sv.at[3]; h.hp = sv.hp; this.bag = sv.bag; Object.assign(this.flags, sv.flags); this.stepNow = sv.step;
      if (Array.isArray(sv.doors)) {
        const states = new Map(sv.doors.map(state => [state.id, state]));
        for (const h of this.houses) h.door.restore(states.get(h.id));
      } else this.world.restoreLegacyDoors?.(this, sv);
      this.things.forEach((t) => { if (sv.done.includes(t.id)) { t.used = true; t.already?.(); } }); this.fallen = new Set(sv.dead); this.foes = this.foes.filter((f) => { if (!this.fallen.has(f.index)) return true; f.gone(); return false; }); if (sv.weapon) this.equip(sv.weapon); h.gait.feet.forEach((f) => (f.p = null)); } else { this.stepNow = 0; for (const [k, n] of Object.entries(this.world.hero?.bag ?? {})) this.give(k, n, true); } this.bar(); this.stage.cut();
    if (!sv && !o.quiet) {
      const shots = this.world.intro?.(this);
      // Even a kit world with no authored sequence gets an establishing shot.
      const target = h.p.clone().add(V(0, 1.2, 0)), rear = V(-Math.sin(h.yaw), 0.45, -Math.cos(h.yaw));
      await this.cut(shots?.length ? shots : [{
        from: target.clone().addScaledVector(rear, 7), to: target.clone().addScaledVector(rear, 3),
        look: target, say: this.now?.say || this.world.name, time: 3.5
      }], true);
    }
    if (!this.still) await this.reveal();
    this.hands.release();
    this.playing = true;
    this.ui.dataset.phase = 'play';
    this.lock(false);
    this.beginStep(!!sv || o.quiet);
  }
  async finish() { this.playing = false; if (this.world.ending) await this.cut(this.world.ending(this)); this.lock(true); this.store('save', null); const s = this.page(`<h1>${esc(this.world.endLine ?? 'The end')}</h1><p style="max-width:560px">${esc(this.world.credits ?? '')}</p><div class="list"><button>Back to the start</button></div>`); $('button', s).onclick = () => location.reload(); }
  step(dt) { if (this.paused) return; this.time += dt; const h = this.hero; this.fight -= dt; if (this.foes.some((f) => ['hunt', 'warn', 'strike', 'reel', 'notice'].includes(f.state))) this.fight = Math.max(this.fight, 1.5); if (h.want !== undefined && this.locked) h.face(h.want, 8, dt); h.step(dt); for (const b of Object.values(this.folk)) { if (b.want !== undefined) b.face(b.want, 5, dt); if (!this.locked) { const d = b.p.distanceTo(h.p); b.eyes = d < 4.5 ? h.p.clone().add(V(0, 1.55, 0)) : null; } b.floor = this.solids.move(b.p.clone()); b.p.y = b.floor; b.talking = (b.talking ?? 0) - dt; if (b.talking > 0) { b.rig.bones.head.rotation.x += Math.sin(this.time * 9) * 0.05; } b.sync(dt); } this.foes = this.foes.filter((f) => { const on = f.step(dt); if (!on) f.gone(); return on; }); for (const f of [...this.tick]) f(dt); this.puffs.update(dt); if (this.playing) this.world.step?.(this, dt);
    // help rises only when nothing moves on
    const q = this.now, at = this.spot(); if (this.playing && !this.locked && q) { this.stuck = this.fight > 0 ? 0 : (this.stuck ?? 0) + dt; const n = at ? h.p.distanceTo(at) : 0; if (at && n < (this.closest ?? 1e9) - 3) { this.closest = n; this.stuck = Math.min(this.stuck, 8); } if (this.lastQ !== q) { this.closest = 1e9; this.lastQ = q; } const S = TUNE.stall, k = at ? smooth(S[0], S[0] + 6, this.stuck) : 0; this.goalLight.intensity = k * (5 + 3 * Math.sin(this.time * 3)); this.shine.visible = k > 0.05; if (at) { const d = at.clone().sub(h.p).setY(0), l = d.length(), u = (this.time * 0.22) % 1, p = l < 6 ? at.clone() : h.p.clone().addScaledVector(d.normalize(), 2 + u * Math.min(l - 2, 9)).setY(0); if (l >= 6) p.y = this.solids.at(p.x, p.z) + 1.1 + Math.sin(this.time * 2) * 0.12; this.goalLight.position.copy(p); this.shine.position.copy(p); if (k > 0.1 && Math.random() < 0.12) this.puffs.emit(p, { n: 1, speed: 0.1, size: 0.05, life: 0.8, color: '#ffd9a0', glow: 5 }); } if (this.stuck > S[1] && !this.told) { this.told = 1; this.goalText(q); } if (this.stuck > S[2] && this.told === 1 && q.hint) { this.told = 2; this.say(q.hint); } if (this.stuck < 1) this.told = 0; }
    if ((this.qT = (this.qT ?? 0) + dt) > 0.25) { this.qT = 0; this.quest(); } }
  draw(dt) { const { stage: st, hero: h, hands: H } = this, c = st.camera; if (!this.locked && this.playing) { if (H.pressed('pause')) { this.paused ? (this.close(), (this.paused = false)) : this.pause(); } if (H.pressed('bag')) { this.paused ? (this.close(), (this.paused = false)) : this.sack(); } if (!this.paused) { if (H.pressed('heal')) this.heal(); if (H.pressed('swap')) { const W = Object.keys(this.bag).filter((k) => this.world.items[k]?.weapon); if (W.length) this.equip(W[(W.indexOf(this.weapon) + 1) % W.length]); } } }
    { const inn = this.houses.some((q) => q.has(h.p)); st.scene.environmentIntensity = ease(st.scene.environmentIntensity, inn ? 0.28 : 1, 3, dt); st.fog.dust = ease(st.fog.dust, (st.look?.dust ?? 0.007) * (this.view === 'top' ? 0.12 : inn ? 0.4 : 1), 3, dt); } st.focus.copy(h.p); if (this.free) { const f = V(0, 0, -1).applyEuler(new THREE.Euler(-h.cam.pitch, h.cam.yaw + Math.PI, 0, 'YXZ')), r = V(-f.z, 0, f.x).normalize(); this.freeAt.addScaledVector(f, H.move.y * dt * 9).addScaledVector(r, H.move.x * dt * 9); c.position.copy(this.freeAt); c.lookAt(this.freeAt.clone().add(f)); st.focus.copy(this.freeAt); } else if (this.shot) { const s = this.shot, t = performance.now() / 1000, q = this.still ? this.time : t, a = s.hand ?? (s.drift ? 0 : 0.25); c.position.copy(s.at).add(V(Math.sin(q * 0.9) * 0.012 * a + (s.drift ? Math.sin(q * 0.07) * 1.4 : 0), Math.sin(q * 1.3 + 1) * 0.01 * a, 0)); c.lookAt(s.look); if (Math.abs(c.fov - s.fov) > 0.001) { c.fov = c.aspect < 1 ? s.fov * 1.25 : s.fov; c.updateProjectionMatrix(); } st.keepSharp = s.near ?? 1; if (s.drift || s.wide) st.focus.copy(s.look); h.rig.face.visible = true; if (h.rig.hat) h.rig.hat.visible = true; } else h.shoot(c, Math.max(dt, 1e-3)); this.feel.jolt(c, this.time + performance.now() * 1e-5); if (this.lawn) this.lawn.push.set(h.p.x, h.p.y, h.p.z, 0.65);
    // the one thing in reach
    let best = null, s = 1e9; if (!this.locked && !this.paused && this.playing && !h.down) for (const t of this.things) { if (t.used && t.once) continue; if (t.off || !t.label) continue; const d = Math.hypot(t.at.x - h.p.x, t.at.z - h.p.z), y = Math.abs(t.at.y - h.p.y - 0.6); if (d > (t.reach ?? 1.8) || y > 1.8) continue; const a = Math.atan2(t.at.x - h.p.x, t.at.z - h.p.z) - h.yaw, q = d + (1 - Math.cos(a)) * 0.9; if (q < s) { s = q; best = t; } } const e = $('.near', this.ui); if (best && this.fight <= 0.5) { const p = best.at.clone(); p.y += best.up ?? 0.25; p.project(c); e.style.left = `${clamp((p.x * 0.5 + 0.5) * 100, 12, 88)}%`; e.style.top = `${clamp((-p.y * 0.5 + 0.5) * 100, 12, 82)}%`; const l = typeof best.label === 'function' ? best.label() : best.label; if (this.nearWas !== l + H.kind) { this.nearWas = l + H.kind; e.innerHTML = `${H.kind === 'keys' ? '<i>E</i>' : H.kind === 'pad' ? '<i>Y</i>' : ''}${esc(l)}`; } e.classList.add('on'); e.onclick = () => this.use(best); if (H.pressed('act', 0.15)) this.use(best); } else e.classList.remove('on');
    this.pain = ease(this.pain ?? 0, h.hp < h.max * 0.3 && !h.down ? 0.35 + 0.1 * Math.sin(this.time * 5) : 0, 2, dt); $('.pain', this.ui).style.opacity = this.pain; this.barT = (this.barT ?? 0) - dt; $('.bar', this.ui).classList.toggle('on', this.fight > 0 || this.barT > 0 || h.hp < h.max * 0.6); if (st.styleName === 'bodycam') $('.rec', this.ui).textContent = `${this.world.camId ?? 'UNIT 07'}\n${new Date(Date.UTC(2026, 0, 1, Math.floor(this.world.sky?.hour ?? 17), 12, this.time)).toISOString().slice(11, 19)}  REC`; this.wind?.(0.02 + K.windAt(h.p).length() * 0.035, 340 + h.v.length() * 40); }
  use(t) { if (t.once) t.used = true; this.hero.want = undefined; this.hero.yaw = Math.atan2(t.at.x - this.hero.p.x, t.at.z - this.hero.p.z); t.use(); this.emit('used', t.id); }
}
export { K, TUNE, house, prop, WEAPONS, V };
