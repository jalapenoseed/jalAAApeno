// Low Water: the sample game. Replace everything in here. The other files stay as they are unless the game needs something they lack.
import { K, V, prop } from './game.js'; import { house } from './play.js';
const { THREE, fbm, ridge, smooth, surface, block, grass, tree, scatter, boulder, rng, Cloth } = K;
const WATER = -0.6, bump = (x, z, a, b, r, h) => h * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)), flat = (h, x, z, a, b, r, y) => h + (y - h) * smooth(r * 1.7, r, Math.hypot(x - a, z - b));
const PLACES = { keeper: [-9, -6], boat: [17, 1], bell: [2, -30], camp: [13, -19] };

// Shared metalwork. Batch each finish into one draw per prop.
const brass = new THREE.MeshStandardMaterial({ color: '#ffbd42', metalness: 0.72, roughness: 0.29, emissive: '#482605' });
const iron = new THREE.MeshStandardMaterial({ color: '#343a42', metalness: 0.77, roughness: 0.49 });
function fitted(group, material, parts) {
  const geometry = K.mergeGeometries(parts.map(p => {
    const g = p.index ? p.toNonIndexed() : p;
    g.deleteAttribute('uv');
    return g;
  }));
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = m.receiveShadow = true;
  group.add(m);
  return m;
}

function brassKey() {
  const g = new THREE.Group();
  g.name = 'Boathouse key';
  const band = (y, r) => new THREE.CylinderGeometry(r, r, 0.012, 16).translate(0, y, 0);
  fitted(g, brass, [
    new THREE.TorusGeometry(0.052, 0.013, 10, 32),
    new THREE.CylinderGeometry(0.015, 0.013, 0.216, 16).translate(0, -0.16, 0),
    band(-0.07, 0.024), band(-0.086, 0.02), band(-0.174, 0.019),
    block(0.069, 0.022, 0.024, 0.004).translate(0.028, -0.198, 0),
    block(0.043, 0.023, 0.024, 0.004).translate(0.016, -0.221, 0),
    block(0.064, 0.021, 0.024, 0.004).translate(0.026, -0.248, 0)
  ]);
  return g;
}

function droppedKey() {
  const g = new THREE.Group(), key = brassKey();
  key.rotation.x = -Math.PI / 2;
  key.position.set(0, -0.055, -0.1);
  g.add(key);
  return g;
}

function fitBoathouseLock(G, house) {
  const lock = new THREE.Group();
  lock.name = 'Boathouse padlock';
  lock.position.set(0.525, 1.25, 2.59);
  house.group.add(lock);
  const shackle = new THREE.MeshStandardMaterial({ color: '#b6c3ca', metalness: 0.88, roughness: 0.23 });
  fitted(lock, shackle, [
    new THREE.TorusGeometry(0.061, 0.016, 12, 28, Math.PI).translate(0, 0.153, 0),
    ...[-1, 1].map(s => new THREE.CylinderGeometry(0.016, 0.016, 0.08, 12).translate(s * 0.061, 0.114, 0))
  ]);
  fitted(lock, brass, [
    block(0.223, 0.167, 0.078, 0.021, 4),
    block(0.202, 0.132, 0.012, 0.006).translate(0, 0, 0.039),
    new THREE.TorusGeometry(0.049, 0.003, 8, 32).translate(0, 0, 0.045)
  ]);
  // The hasp bridges the recessed door and the jamb. Set a dark keyway into the brass.
  fitted(lock, iron, [
    block(0.43, 0.078, 0.027, 0.009).translate(0, 0.147, -0.074),
    block(0.11, 0.098, 0.09, 0.009).translate(-0.145, 0.147, -0.128),
    block(0.045, 0.03, 0.126, 0.009).translate(0, 0.15, -0.016),
    ...[-1, 1].map(s => new THREE.SphereGeometry(0.014, 12, 8).translate(s * 0.17, 0.147, -0.062)),
    new THREE.CircleGeometry(0.02, 24).translate(0, 0.012, 0.046),
    new THREE.CylinderGeometry(0.008, 0.014, 0.037, 12).translate(0, -0.014, 0.042)
  ]);
  const carrier = new THREE.Group(), key = brassKey();
  fitted(carrier, iron, [block(0.032, 0.091, 0.045, 0.008).translate(0, 0, -0.017)]);
  key.position.y = -0.084;
  carrier.add(key);
  carrier.position.set(0.057, -0.025, 0.187);
  // Foes spawn after the buildings. Read the same live state after unlock, defeat and load.
  let boss;
  G.tick.push(() => {
    lock.visible = house.door.locked === 'key';
    if (!boss) {
      boss = G.foes.find(f => f.kind.boss);
      if (!boss) return;
      boss.rig.bones.spine.add(carrier);
    }
    carrier.visible = !boss.down && lock.visible && !G.has('key');
    const speed = boss.v.length();
    key.rotation.x = -0.05 - Math.min(0.65, speed * 0.23);
    key.rotation.z = 0.09 + Math.sin(G.time * 6) * (0.03 + Math.min(0.18, speed * 0.07));
  });
}

export default {
  id: 'low-water', name: 'Low Water', studio: 'Jalapeño Seed Productions', seed: 11, look: 'ps5', dust: '#a89a80',
  css: `
    @keyframes draw-waterline{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
    @keyframes pepper-swing{0%{transform:rotate(-17deg)}60%{transform:rotate(6deg)}100%{transform:rotate(0)}}
    @keyframes ripple-out{0%{transform:scale(.2);opacity:0}30%{opacity:.8}100%{transform:scale(1.2);opacity:0}}
    @media(prefers-reduced-motion:no-preference){
      .splash .pepper{transform-origin:156px 9px;animation:pepper-swing 1.3s ease-out both}
      .splash .ripple{transform-origin:149px 154px;animation:ripple-out 1.5s .55s ease-out both}
      .splash .ripple.second{animation-delay:.85s}
      .title .waterline{stroke-dasharray:1;animation:draw-waterline .75s .45s ease-out both}
    }
  `,
  logo: `<svg viewBox="0 0 640 210" style="width:min(560px,84vw);display:block;margin-bottom:18px" role="img" aria-label="Low Water"><g fill="#f4efe6" font-family="Georgia,serif" font-size="118" letter-spacing="-5"><text x="0" y="98">Low</text><text x="120" y="186">Water</text></g><path class="waterline" pathLength="1" d="M0 122q28-13 56 0t52-3" fill="none" stroke="#ffb15c" stroke-width="3"/><path d="M238 88v-46a21 21 0 0 1 42 0v46l9 9h-60z" fill="none" stroke="#ffb15c" stroke-width="3"/><circle cx="259" cy="106" r="5" fill="#ffb15c"/></svg>`,
  studioLogo: `<svg viewBox="0 0 300 200" style="width:min(300px,60vw)" role="img" aria-label="Jalapeño Seed Productions">
    <defs><linearGradient id="pod" x2=".85" y2=".45"><stop stop-color="#aac763"/><stop offset=".5" stop-color="#528d3b"/><stop offset="1" stop-color="#214e32"/></linearGradient></defs>
    <g fill="none" stroke="#d9bd78" stroke-width="1.5" opacity=".4">
      <ellipse class="ripple" cx="149" cy="154" rx="54" ry="8"/>
      <ellipse class="ripple second" cx="149" cy="154" rx="36" ry="5"/>
    </g>
    <g class="pepper">
    <path d="M150 26c44 6 58 44 42 82-10 24-26 38-44 46 6-22 2-34-8-52-14-24-20-64 10-76z" fill="url(#pod)"/><path d="M150 26c-4-9-2-16 6-20" stroke="#6b8a3a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M162 42c18 8 24 26 20 46" stroke="#a8d080" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g>
    <text x="150" y="186" text-anchor="middle" fill="#f4efe6" font-family="Georgia,serif" font-size="17">Jalapeño Seed Productions</text></svg>`,
  tips: ['The reservoir has dropped eleven metres since March.', 'Salvage crews work in pairs. Watch the one who has not moved yet.', 'Roll late, not early.', 'Nobody has rung the Sellen bell since the valley was flooded.'],
  sky: { hour: 17.6, haze: 2.4, cover: 0.5, turn: 0.75, ground: '#4a4436' }, fog: { density: 0.0032, height: 26, base: WATER }, wind: [0.9, 0, 0.4], water: WATER, music: { root: 49, scale: [0, 2, 3, 7, 10], bpm: 76 },
  height(x, z) { const r = Math.hypot(x, z + 10); let h = 1.1 + (fbm(x * 0.035 + 50, z * 0.035 + 50, 5) - 0.5) * 3.4 + ridge(x * 0.009 + 9, z * 0.009 + 5, 5) * 62 * smooth(46, 170, r); h -= bump(x, z, 30, -12, 17, 5.5) + bump(x, z, 24, 14, 13, 4); h = flat(h, x, z, ...PLACES.keeper, 5.5, 1.3); h = flat(h, x, z, ...PLACES.boat, 4.6, 0.35); h = flat(h, x, z, ...PLACES.camp, 6, 0.9); return flat(h, x, z, ...PLACES.bell, 6, 2.4); },
  ground: { size: 460, cells: 230, steep: 'rock', flat: 'soil' }, start: [0, 0, 11, Math.PI], titleShot: { at: [7, 3.4, 13], look: [-3, 2.2, -14], fov: 40 },
  grow(G) { const { land, stage } = G, R = rng(3), clear = (x, z) => Object.values(PLACES).some(([a, b]) => Math.hypot(x - a, z - b) < 6.5) || Math.hypot(x, z - 11) < 5, spots = (n, far, low, size) => { const o = []; for (let t = 0; o.length < n && t < n * 40; t++) { const x = (R() - 0.5) * far, z = (R() - 0.5) * far, y = land.at(x, z); if (y < low || clear(x, z) || land.normal(x, z).y < 0.84) continue; o.push({ x, z, y: y - 0.12, turn: R() * 6.3, size: size * (0.75 + R() * 0.55), tilt: (R() - 0.5) * 0.06 }); } return o; };
    G.lawn = grass(land, { count: stage.tier.grass, tall: 0.44, where: (x, z) => smooth(-0.1, 0.7, land.at(x, z)) * smooth(0.36, 0.55, fbm(x * 0.09 + 7, z * 0.09 + 3, 3)) * (Object.values(PLACES).some(([a, b]) => Math.hypot(x - a, z - b) < 4.4) ? 0 : 1) }); stage.scene.add(G.lawn);
    const bark = surface('bark'); for (const [t, n, far, tint, thru] of [[tree(2), 16, 120, '#7a7030', '#e8c860'], [tree(5, { kind: 'pine', tall: 11, leaf: 0.17 }), 60, 190, '#3a4a24', '#a8b850'], [tree(9, { kind: 'dead', tall: 6 }), 9, 60, null]]) { const s = spots(n, far, tint ? 0.4 : -0.5, 1); stage.scene.add(scatter(t.wood, bark, s)); if (t.leaves) stage.scene.add(scatter(t.leaves, surface('turf', { thin: true, thru, tint, sway: 0.22 }), s)); s.forEach((q) => G.solids ? 0 : (G.later ??= []).push(q)); }
    G.trunks = G.later ?? []; const st = spots(46, 130, -1.2, 1).map((q) => ({ ...q, size: 0.4 + R() ** 3 * 3, tilt: R() })); stage.scene.add(scatter(boulder(4, 3), surface('rock'), st)); for (const q of st) if (q.size > 0.9) G.solids.round(q.x, q.z, q.size * 0.42, q.y - 1, q.y + q.size * 0.45); },
  build(G) { const { stage, solids } = G, at = (x, z, y = 0) => V(x, solids.at(x, z) + y, z);
    // Face the door toward the church so the return path leads through the open doorway.
    const boatTurn = Math.atan2(PLACES.bell[0] - PLACES.boat[0], PLACES.bell[1] - PLACES.boat[1]);
    const k = (G.keeper = house(G, { id: 'keeper', x: PLACES.keeper[0], z: PLACES.keeper[1], turn: 0.7, wall: 'brick', tint: '#c8b8a8', door: 0.7 })), b = house(G, { id: 'boat', x: PLACES.boat[0], z: PLACES.boat[1], turn: boatTurn, w: 6, d: 5, wall: 'wood', tint: '#8a8a84', windows: false, locked: 'key', lockedLine: 'Padlocked. New padlock, old door.', lamp: '#9ac4ff', gable: 1.1 }); prop(G, 'table', k.to(-1.6, 0, -1), k.turn); prop(G, 'chair', k.to(-1.6, 0, 0), k.turn + 3.1); prop(G, 'bed', k.to(2.6, 0, -1.6), k.turn); prop(G, 'shelf', k.to(-0.4, 0, -2.62), k.turn); prop(G, 'stove', k.to(2.9, 0, 1.6), k.turn - 1.57, {}); G.item('letter', k.to(-1.5, 0.8, -1), { turn: 1, model: (() => { const g = new THREE.Group(), m = new THREE.Mesh(block(0.21, 0.004, 0.29, 0.001), surface('cloth', { tint: '#efe6d0' })); m.castShadow = true; g.add(m); return g; })() });
    G.boathouse = b;
    fitBoathouseLock(G, b);
    G.chest(k.to(0.6, 0, -2.3), 'keeper', k.turn, 'keeperChest'); G.boatChest = G.chest(b.to(0, 0, -1.6), 'boat', b.turn, 'boatChest'); prop(G, 'crate', b.to(-2, 0, 0.6), 0.4); prop(G, 'crate', b.to(-2.1, 0.7, 0.5), 0.9); G.item('hook', at(-1.4, 7.6, 0.12), { turn: 1.9 });
    for (const [x, z] of [[11, -15.5], [16, -17], [15.4, -21.6], [10.2, -22]]) { const c = prop(G, 'crate', at(x, z), x), s = solids.list.at(-1); G.touchable({ id: `crate${x}`, once: true, at: at(x, z, 0.4), breaks: () => { c.removeFromParent(); s.off = true; for (const [q, n] of G.loot('crate')) G.item(q, V(x, 0, z), { n, tid: `cr${x}${q}` }); }, already: () => { c.removeFromParent(); s.off = true; } }); }
    // the bell frame, and what is left of the church
    const f = V(PLACES.bell[0], solids.at(...PLACES.bell), PLACES.bell[1]), wood = surface('wood', { tint: '#6a5a48' }), stone = surface('rock', { world: true, tint: '#c8c0b0' }), add = (w, h, d, x, y, z, m, rx = 0) => { const q = new THREE.Mesh(block(w, h, d, 0.03), m); q.position.set(f.x + x, f.y + y, f.z + z); q.rotation.z = rx; q.castShadow = q.receiveShadow = true; stage.scene.add(q); return q; }; for (const s of [-1, 1]) { add(0.24, 3.4, 0.24, s * 1.15, 1.6, 0, wood, s * 0.09); solids.round(f.x + s * 1.2, f.z, 0.2); } add(2.9, 0.26, 0.26, 0, 3.3, 0, wood); for (const [w, h, d, x, z] of [[4.5, 1.7, 0.6, -5.4, -3], [0.6, 2.6, 5, 5.2, -2], [3.2, 0.9, 0.6, 2.5, -5], [0.6, 1.2, 3, -6, 1.5]]) { add(w, h, d, x, h / 2 - 0.1, z, stone); solids.box(f.x + x, f.y + h / 2, f.z + z, w, h, d); }
    const pts = [[0.02, 0.98], [0.13, 0.97], [0.21, 0.9], [0.24, 0.72], [0.27, 0.45], [0.33, 0.2], [0.45, 0], [0.42, -0.01], [0.3, 0.2], [0.23, 0.5], [0.19, 0.82], [0.02, 0.9]].map((p) => new THREE.Vector2(...p)), bg = new THREE.LatheGeometry(pts, 56); bg.deleteAttribute('uv'); G.bell = new THREE.Group(); G.bell.position.set(f.x, f.y + 3.15, f.z); const bm = new THREE.Mesh(bg, surface('metal', { tint: '#a8803e', side: THREE.DoubleSide, rough: [0.7, 0.3] })); bm.position.y = -1.05; bm.castShadow = bm.receiveShadow = true; G.bell.add(bm); G.clap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 12), surface('metal', { tint: '#6a6a6a' })); G.clap.position.y = -0.98; G.clap.visible = false; G.bell.add(G.clap); stage.scene.add(G.bell); let swing = 0; G.ring = () => { swing = 1; }; G.tick.push((dt) => { swing *= Math.exp(-0.25 * dt); G.bell.rotation.x = Math.sin(G.time * 3.1) * 0.5 * swing; }); G.touchable({ id: 'bell', at: V(f.x, f.y + 1.5, f.z), up: 0.7, reach: 1.9, label: () => (G.flags.rung ? '' : G.has('clapper') ? 'Hang the clapper and ring' : 'Look up'), use: () => { if (G.flags.rung) return; if (!G.has('clapper')) { G.say('No clapper. Somebody took its tongue out.', 'You'); return; } G.take('clapper'); G.clap.visible = true; G.flags.rung = true; } });
    // salvage camp: a fire and a tarp
    const c = at(...PLACES.camp), fire = new THREE.PointLight('#ff8a3a', 14, 13, 1.7); fire.position.copy(c).add(V(0, 0.7, 0)); stage.scene.add(fire); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.8, 9), surface('bark', { tint: '#4a4038' })); l.position.copy(c).add(V(Math.cos(i) * 0.12, 0.12, Math.sin(i) * 0.12)); l.rotation.set(1.15, i * 1.05, 0); l.castShadow = true; stage.scene.add(l); } G.tick.push((dt) => { fire.intensity = 13 + 4 * Math.sin(G.time * 11) * Math.sin(G.time * 7.3); if (Math.random() < dt * 26) G.puffs.emit(c.clone().add(V((Math.random() - 0.5) * 0.2, 0.2, (Math.random() - 0.5) * 0.2)), { n: 1, speed: 0.15, up: 2, dir: V(0, 4, 0), size: 0.3, grow: -0.5, life: 0.6, color: '#ff8a34', glow: 4, drag: 0.6 }); if (Math.random() < dt * 5) G.puffs.emit(c.clone().add(V(0, 1, 0)), { n: 1, speed: 0.2, dir: V(0, 3, 0), size: 0.45, grow: 3, life: 3, color: '#6a6660', alpha: 0.2, drag: 0.4 }); }); const P = [at(9.6, -21.4), at(9.6, -18.8)].map((q) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.3, 10), wood); m.position.copy(q).add(V(0, 1.1, 0)); m.castShadow = true; stage.scene.add(m); return q.clone().add(V(0, 2.2, 0)); }), tarp = new Cloth(2.6, 1.9, { nx: 14, ny: 10, pin: (i, j) => (j === 0 && i % 7 === 0 ? P[0].clone().lerp(P[1], i / 14).add(V(0, i === 7 ? -0.12 : 0, 0)) : null), material: surface('cloth', { tint: '#4a6a72', thin: true, thru: '#6a9aa8' }) }); stage.scene.add(tarp.mesh); G.tick.push((dt) => { if (G.hero?.p.distanceTo(P[0]) < 40) tarp.update(dt); });
    for (const q of G.trunks) solids.round(q.x, q.z, 0.26 * q.size, q.y - 1, q.y + 4); },
  hero: { name: 'Maren', look: { female: true, style: 'bun', hair: '#3a2418', skin: '#d9a889', eyes: '#4a6a5a', shirt: '#c8b89a', coat: '#3a4a3c', trousers: '#2f2d2c', boots: '#3a281c' }, bag: { plaster: 1 } },
  items: { hook: { name: 'Boathook', weapon: 'club', note: 'Slow, long, heavy', stats: { tint: '#8a8a86' } }, sabre: { name: 'Harbour sabre', weapon: 'blade', note: 'Quick' }, flare: { name: 'Flare pistol', weapon: 'pistol', note: 'Five in the drum', stats: { ammo: 5, power: 30 } }, plaster: { name: 'Field dressing', heal: 45, note: 'Press Q', look: 'cloth', tint: '#e8e0d0' }, key: { name: 'New brass key', model: droppedKey }, clapper: { name: 'Bell clapper', look: 'metal', size: [0.1, 0.1, 0.3], note: 'Eleven kilos of iron' }, coin: { name: 'Drowned coin', look: 'metal', tint: '#c89a48', size: [0.05, 0.01, 0.05], note: 'From under the reservoir' }, letter: { name: "Keeper's letter", note: 'Read', read: 'Maren,\n\nThey told us eleven days. It was six. I took the clapper down so she would not ring under the water and frighten the boats.\n\nIf the lake ever gives us back, hang it and ring once. Whoever is left will know to come home.\n\nThe salvage men have been asking about bronze. Do not sell them the bell.' } },
  loot: { keeper: { always: ['sabre', 'plaster'], some: [['coin', 0.5, 3]] }, boat: { always: ['clapper', 'flare'], some: [['coin', 0.8, 5]] }, crate: { some: [['plaster', 0.4], ['coin', 0.6, 2]] }, foe: { some: [['coin', 0.55, 2], ['plaster', 0.3]] }, boss: { always: ['key'], some: [['coin', 1, 6]] } },
  kinds: { hand: { look: { shirt: '#5a5f4a', trousers: '#3a3630', hat: '#2a2622', beard: '#3a2418', skin: '#b98566', wide: 1.08 }, hp: 54, weapon: 'club', warn: 0.55 }, cutter: { look: { shirt: '#7a3a2a', coat: '#2a2826', trousers: '#3a3f4a', style: 'short', hair: '#6a3a1c', skin: '#9a6a4a' }, hp: 48, weapon: 'blade', speed: 3.6, warn: 0.42 }, boss: { look: { coat: '#4a2a20', shirt: '#c8b89a', trousers: '#1f2226', beard: '#8a8784', hair: '#8a8784', style: 'bald', skin: '#c89a7a', wide: 1.26, tall: 1.94, brow: 1.4, jaw: 1.15, age: 0.8 }, hp: 150, weapon: 'axe', speed: 2.6, warn: 0.62, loot: 'boss', boss: true, sees: 11 } },
  foes: [{ kind: 'hand', at: [10.5, -17], turn: 2 }, { kind: 'cutter', at: [15.5, -19.5], turn: -1.5 }, { kind: 'boss', at: [13, -22], turn: 0.2 }, { kind: 'cutter', at: [-2, -26], group: 'late', wait: true }, { kind: 'hand', at: [6, -27], group: 'late', wait: true }],
  folk: { odd: { name: 'Odd', at: [2.2, 5.6], turn: 0.1, look: { beard: '#d8d4cc', hair: '#d8d4cc', style: 'short', skin: '#c89a7a', coat: '#2f4a52', shirt: '#8a8578', trousers: '#4a443c', hat: '#22303a', age: 1, wide: 1.04, voice: 0.85 } } },
  talk: { odd: { start: (G) => (G.flags.rung ? 'after' : G.has('clapper') ? 'have' : G.flags.met ? 'again' : 'a'), a: { say: ["You've got her walk. Your mother's.", '> You ran the ferry.', 'Forty years over the top of it. Every crossing I could see the roofs.'], do: (G) => (G.flags.met = true), pick: [{ text: 'Where is the bell?', to: 'bell' }, { text: 'Who are the men by the fire?', to: 'men' }] }, bell: { say: ['Still on her frame past the church wall. No tongue in her, though.', 'Your grandfather locked it in the boathouse. Somebody changed the lock.'], to: 'end' }, men: { say: ['Bronze men. Eleven a kilo.', "The big one has the boathouse key. He isn't going to hand it over."], to: 'end' }, end: { say: ["Take the boathook. It's only leaning there."] }, again: { say: ['House is open if you want out of the wind. The big one still has that key.'] }, have: { say: ["That's it. That's her tongue. Go on, then."] }, after: { say: ['Listen. Boats.'] } } },
  quest: [{ id: 'odd', say: 'Talk to the ferryman', at: [2.2, 5.6], when: (G) => G.flags.met }, { id: 'arm', say: 'Take the boathook', at: [-1.4, 7.6], when: (G) => G.weapon }, { id: 'key', say: 'Get the boathouse key', note: 'The salvage camp is past the ruined wall, by the water', at: [13, -20], item: 'key', hint: 'Smoke. They have a fire going.', when: (G) => G.has('key') || G.flags.boat }, { id: 'boat', say: 'Open the boathouse', at: (G) => G.boathouse.door.open ? G.boatChest.at : G.boathouse.door.at, when: (G) => G.has('clapper'), done: (G) => G.summon('late') }, { id: 'ring', say: 'Hang the clapper and ring the bell', at: [2, -30], when: (G) => G.flags.rung, done: (G) => G.finish() }],
  restoreLegacyDoors(G) {
    // Older saves could consume the only key and reload the player inside a locked room.
    if (G.flags.boat || G.has('clapper') || (G.now?.id === 'boat' && !G.has('key')))
      G.boathouse.door.restore({ locked: null, open: true });
  },
  rules: { opened: (G, id) => { if (id === 'boatChest') G.flags.boat = true; } },
  intro: () => [{ from: [26, 7, 22], to: [19, 4.5, 20], look: [2, 1, -20], time: 5, say: 'They drowned the valley in 1961. This summer it came back.', fov: 34 }, { from: [4.4, 4.0, -24.5], to: [3.4, 3.7, -25.6], look: [2, 4.4, -30], time: 3.6, say: 'All of it except the sound.', fov: 30 }, { from: [1.6, 2.6, 15.2], to: [0.6, 2.4, 13.6], look: (G) => G.hero.p.clone().add(V(0, 1.4, 0)), lookTo: (G) => G.hero.p.clone().add(V(0.3, 1.4, -3)), time: 3.4, fov: 40 }],
  ending: (G) => [{ from: [4.8, 4.4, -26], to: [3.6, 4.6, -26.8], look: [2, 4.6, -30], time: 5.5, fov: 34, do: () => { G.ring(); const toll = (n) => { for (const [m, g, l] of [[1, 0.5, 5], [2.0, 0.22, 3.4], [2.74, 0.2, 2.6], [5.4, 0.08, 1.4]]) G.ears.play({ tone: 164 * m, to: 163 * m, noise: 0, time: l, gain: g, attack: 0.004 }); if (n > 1) setTimeout(() => toll(n - 1), 2100); }; toll(5); } }, { from: [9, 5, 4], to: [12, 9, 14], look: [28, 0, -12], time: 6.5, say: 'Far out on the water, one light. Then nine.', fov: 38 }], endLine: 'They came home', credits: 'Low Water. A sample made with jalAAApeno.',
};
