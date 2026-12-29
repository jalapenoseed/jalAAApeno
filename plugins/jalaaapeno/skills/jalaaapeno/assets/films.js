// Short 9:16 capture samples. Replace these plans for delivery. See references/launch-films.md.
// scripts/film.mjs shoots them inside the game. A shot: { time, text, note, start(G), frame(G, t, u), end(G), gameplay, verify(G), slow }
// Optional captions: [{start:0, end:1.2, text:"..."}] in shot seconds. See references/shorts.md.
// time in beats (hype: 120 a minute, so a beat is half a second). u runs 0..1. G.shot is the camera: { at, look, fov, near }
import { K, V, TUNE } from './game.js'; import { dissect } from './kit.js'; const { smooth } = K;
const orbit = (G, p, r, a, y, look = 1, fov = 34) => { G.shot = { at: V(p.x + Math.sin(a) * r, p.y + y, p.z + Math.cos(a) * r), look: V(p.x, p.y + look, p.z), fov, near: 0.01, hand: 0.2, wide: 0 }; };
const stand = (G, x, z, yaw, w) => { const h = G.hero; G.lock(true); h.p.set(x, G.solids.at(x, z), z); h.yaw = h.cam.yaw = yaw; h.want = yaw; h.v.set(0, 0, 0); h.gait.feet.forEach((f) => (f.p = null)); if (w) { G.weapon = w; h.arms.equip(G.gun(w)); } h.sync(0.001); G.stage.cut(); };
const calm = (G) => { G.calmed ??= G.foes; G.foes.forEach((f) => (f.rig.group.visible = false)); G.foes = []; G.fight = 0; }, wake = (G, n = 3) => { G.foes = (G.calmed ?? G.foes).slice(0, n); G.foes.forEach((f) => { f.rig.group.visible = true; f.p.copy(f.home); f.hp = f.max; f.state = 'idle'; f.down = 0; }); };
const look = (what, text, note, i) => ({ time: 3, text, note, start: (G) => { calm(G); stand(G, 0.4, 3.2, 0.5, 'hook'); G.stage.show(what); if (what === 'wire') G.stage.scene.traverse((q) => { if (q.isInstancedMesh) { q.userData.w = q.visible; q.visible = false; } }); }, frame: (G, t, u) => orbit(G, G.hero.p, 3.5 - u * 0.4, 0.5 + 0.35 * i + u * 0.35, 1.5, 0.98), end: (G) => { G.stage.show('final'); G.stage.scene.traverse((q) => { if (q.userData.w !== undefined) { q.visible = q.userData.w; delete q.userData.w; } }); } });
let X;
// Replay ordinary keyboard input. A held key sends one press until released.
function key(G, code, down) {
  if (G.hands.down.has(code) !== down)
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
}
export default {
  // Technical inserts only. For a 60-90s creator story, introduce the actual prompt,
  // cut between each working stage and play, then invite viewers to try jalAAApeno.
  making: { bpm: 96, shots: [look('wire', 'Mesh', 'Built around a skeleton', 0), look('clay', 'Form', 'Shape before surface', 1), look('normals', 'Surface', 'Light follows the normals', 2),
    { time: 8, text: 'Every piece comes off', start: (G) => { calm(G); stand(G, 0.4, 3.2, 0.5, 'hook'); for (const b of Object.values(G.folk)) b.rig.group.visible = false; G.lawn.visible = false; X = dissect(G.hero.rig, 'boathook'); G.stage.scene.add(X.group); G.hero.rig.group.visible = false; }, frame: (G, t, u) => { X.open(smooth(0.06, 0.36, u) * (1 - smooth(0.82, 0.97, u))); orbit(G, G.hero.p, 5.3, 0.75 - u * 0.5, 1.7, 1.42, 37); G.labels = u > 0.32 && u < 0.8 ? X.pieces.filter((p) => p.name !== 'shirt').map((p) => [p.name, p.at]) : []; }, end: (G) => { G.labels = []; X.group.removeFromParent(); G.hero.rig.group.visible = true; G.lawn.visible = true; for (const b of Object.values(G.folk)) b.rig.group.visible = true; } },
    look('depth', 'Depth', 'Fog, focus and motion blur', 3), look('light', 'Shade', 'Occlusion and sun shafts', 4),
    ...['snes', 'ps1', 'ps2', 'ps3', 'ps5', 'bodycam'].map((n, i) => ({ time: 2, text: { snes: '16-bit', ps1: 'PS1', ps2: 'PS2', ps3: 'PS3', ps5: 'PS5', bodycam: 'Bodycam' }[n], note: 'One game, any look', start: (G) => { G.stage.style(n); stand(G, 0.6, 9, Math.PI, 'hook'); }, frame: (G, t) => { const a = (i * 2 + t) * 0.035; G.shot = { at: G.hero.p.clone().add(V(0.9 - a, 1.7, 3.1 - a * 2)), look: G.hero.p.clone().add(V(0.15, 1.15, -4)), fov: 46, near: 4 }; }, end: (G) => G.stage.style('ps5') })),
    { time: 5, title: true, start: (G) => { wake(G); G.lock(true); G.stage.cut(); }, frame: (G, t, u) => { G.shot = { at: V(7 - u, 3.6, 13 - u * 2), look: V(0, 3.4, -14), fov: 40, near: 3 }; } }] },
  // Low Water, an 18s example. Start fresh. 4-14s stay in the player's view.
  // Aim for 20-30s on a new commercial, including the last title and sound.
  hype: { bpm: 120, shots: [
    { time: 4, text: 'The boathouse is locked.',
      frame(G, t, u) {
        const b = G.boathouse;
        G.shot = { at: b.to(0.88 - 0.32 * u, 1.26, 3.83 - 0.45 * u), look: b.to(0.525, 1.32, 2.59), fov: 39, near: 0.9 };
      } },
    { time: 4, captions: [{ start: 0, end: 1.2, text: 'He’s got the key.' }],
      frame(G, t, u) {
        const boss = G.foes.find(f => f.kind.boss);
        // Match the lock to the key on his belt, then reveal who's carrying it.
        const reveal = smooth(0.42, 0.96, u);
        const focus = boss.rig.group.getObjectByName('Boathouse key').getWorldPosition(V());
        focus.y -= 0.09;
        focus.lerp(boss.p.clone().add(V(0, 1.28, 0)), reveal);
        orbit(G, focus, 0.78 + 2.62 * reveal, 0.32 + 0.8 * reveal, -0.09, 0, 39);
      } },
    { time: 20, gameplay: true,
      captions: [{ start: 1.1, end: 3.2, text: 'You’ve got a boathook.' }],
      start(G) {
        G.shot = null;
        G.lock(false);
        if (G.weapon || G.has('hook')) throw new Error('Start unarmed at the shore');
      },
      frame(G, t) {
        const p = G.hero.p, nearest = G.foes.filter(f => !f.down)
          .sort((a, b) => p.distanceTo(a.p) - p.distanceTo(b.p))[0];
        const d = p.distanceTo(nearest.p);
        // Mouse deltas steer a jog to the hook, then a sprint to the camp.
        const yaw = Math.PI + 0.49 * smooth(0, 0.35, t) - 0.95 * smooth(1.45, 2.2, t)
          + 0.97 * smooth(6.9, 7.7, t) - 0.74 * smooth(7.98, 8.72, t);
        const pitch = 0.12 + 0.27 * smooth(0, 0.45, t) - 0.22 * smooth(1.45, 2.2, t);
        const sense = TUNE.cam.sense * G.opt.sense;
        G.hands.turn.x = (G.hero.cam.yaw - yaw) / sense;
        G.hands.turn.y = (pitch - G.hero.cam.pitch) / (G.opt.flip ? -sense : sense);
        const walk = t < 0.68 || (t > 2.15 && d > 2.3);
        key(G, 'KeyW', walk);
        key(G, 'ShiftLeft', walk && t > 2.15);
        key(G, 'KeyE', t >= 1 && !G.has('hook'));
        key(G, 'KeyF', !nearest.kind.boss && d < 2.75 && G.hero.arms.open);
      },
      end(G) {
        for (const code of ['KeyW', 'ShiftLeft', 'KeyE', 'KeyF']) key(G, code, false);
      },
      verify(G) {
        return G.weapon === 'hook' && G.foes.some(f => f.down) && !G.hero.down;
      } },
    // Cut back to the man with the key just as he raises his axe.
    { time: 3, slow: 0.55,
      frame(G, t, u) {
        const boss = G.foes.find(f => f.kind.boss);
        orbit(G, boss.p, 4.4 - 0.25 * u, -0.94 + 0.2 * u, 0.85, 1.25, 41);
      } },
    { time: 5, title: true,
      // Hold the fight so its off-screen result cannot leak into the title audio.
      start(G) { G.paused = true; },
      end(G) { G.paused = false; G.shot = null; },
      frame(G, t, u) {
        G.shot = { at: V(26 - u * 2, 4.5, 20), look: V(4, 2, -20), fov: 36, near: 0.1 };
      } }
  ] },
};
