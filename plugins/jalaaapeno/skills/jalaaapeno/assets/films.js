// Short 9:16 capture samples. Replace these plans for delivery. See references/launch-films.md.
// scripts/film.mjs shoots them inside the game. A shot: { time, text, note, start(G), frame(G, t, u), end(G), gameplay, verify(G), slow }
// Optional captions: [{start:0, end:1.2, text:"..."}] in shot seconds. See references/shorts.md.
// time in beats (hype: 120 a minute, so a beat is half a second). u runs 0..1. G.shot is the camera: { at, look, fov, near }
import { K, V, TUNE } from './game.js';
import { Being } from './play.js';
const { smooth, THREE } = K;
const orbit = (G, p, r, a, y, look = 1, fov = 34) => { G.shot = { at: V(p.x + Math.sin(a) * r, p.y + y, p.z + Math.cos(a) * r), look: V(p.x, p.y + look, p.z), fov, near: 0.01, hand: 0.2, wide: 0 }; };

// Staged teaching insert. Repeat a walk using the movement solver and the real lock.
function doorStudy(G) {
  const house = G.boathouse, door = house.door;
  const solid = G.solids.list.find(b => door.at.distanceTo(b) < 1e-5);
  const action = G.things.find(t => t.at === door.at);
  const lock = house.group.getObjectByName('Boathouse padlock');
  const hinge = house.group.children.find(o => o.isGroup && o.children.length === 2 &&
    o.children[1].geometry?.type === 'SphereGeometry');
  if (!solid || !action || !lock || !hinge || door.locked !== 'key' || G.has('key'))
    throw Error('Start with the original locked boathouse and no key');

  // Draw the solver's box in world units. Doorway and camera share its axes.
  const layer = new THREE.Group();
  layer.position.copy(door.at);
  layer.rotation.y = house.turn;
  G.stage.scene.add(layer);
  const box = new THREE.BoxGeometry(2 * solid.w, 2 * solid.h, 2 * solid.d);
  const wall = new THREE.Mesh(box, new THREE.MeshBasicMaterial({
    color: '#ff5243', transparent: true, opacity: .42, depthWrite: false
  }));
  wall.add(new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({color: '#ffb883'})));
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.28, 1.14, 8, 18),
    new THREE.MeshBasicMaterial({color: '#44e5fa', transparent:true, opacity:.24, depthWrite:false}));
  for (const y of [-.57,.57]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.28,.008,6,40), new THREE.MeshBasicMaterial({color:'#65fff2'}));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    body.add(ring);
  }
  const glow = new THREE.PointLight('#fff0c6', 5, 5);
  glow.position.set(-1, 2, 2);
  layer.add(body, wall, glow);
  layer.updateMatrixWorld(true);
  const point = (x,y,z) => layer.localToWorld(V(x,y,z));
  // A separate actor leaves the live player and input state untouched.
  const walker = new Being(G, G.hero.look, point(0,-1,1.34), house.turn + Math.PI);
  const animate = dt => walker.sync(dt);
  G.tick.push(animate);
  return {
    view(push, hide, reveal) {
      G.shot = { at:point(2.28 - .57 * push, 1.63, 4.85 - .95 * push),
        look:point(0,.38,.38), fov:34, near:.01, hand:0, wide:1 };
      hinge.visible = !hide;
      for (const mesh of lock.children) mesh.visible = !hide;
      wall.visible = reveal && !solid.off;
      body.visible = hide;
    },
    tryWalk(u) {
      // Advance in small fixed steps so even a low capture rate tests contact.
      const p = point(0, -1, 1.34), step = V(-solid.s, 0, -solid.c);
      const n = Math.round(106 * smooth(.03,.74,u));
      for (let i = 0; i < n; i++) {
        p.addScaledVector(step,.022);
        p.y = G.solids.move(p);
      }
      const travel = p.distanceTo(walker.p);
      if (travel > .6) walker.gait.feet.forEach(f => { f.p = null; });
      walker.v.copy(step).multiplyScalar(travel > 0 && travel < .6 ? TUNE.walk : 0);
      walker.p.copy(p);
      walker.floor = p.y;
      body.position.copy(layer.worldToLocal(p)).y += .85;
    },
    get blocked() { return Math.abs(body.position.z - solid.d - .28) < .001; },
    get crossed() { return body.position.z < -.8; },
    unlock() {
      if (door.open) return;
      G.give('key', 1, true);
      action.use();
      if (door.locked || !door.open || !solid.off || G.has('key'))
        throw Error('Unlock did not consume the key and disable collision');
    },
    dispose() {
      door.restore({locked:'key', open:false});
      lock.visible = true;
      G.tick.splice(G.tick.indexOf(animate),1);
      walker.gone();
      layer.removeFromParent();
      layer.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    }
  };
}
let study;
// Replay ordinary keyboard input. A held key sends one press until released.
function key(G, code, down) {
  if (G.hands.down.has(code) !== down)
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
}
export default {
  // Pause on a contradiction. Reveal the hidden state, change one condition
  // and repeat the approach from the same view. Times are seconds at 60 bpm.
  making: { bpm: 60, shots: [
    { time: 2, text: 'What stops the player?', note: 'Collision test',
      start(G) { study = doorStudy(G); },
      frame(G, t, u) { study.view(0,false,false); study.tryWalk(u); },
      verify() { return study.blocked; } },
    { time: 2, text: 'Hide the door.',
      frame(G, t, u) { study.view(smooth(0,.95,u),true,false); } },
    { time: 2, text: 'Still blocked.', note: 'Collision box',
      frame(G, t, u) { study.view(1,true,true); study.tryWalk(u); },
      verify() { return study.blocked; } },
    { time: 2, text: 'Use the key.',
      start() { study.tryWalk(0); },
      frame(G, t, u) {
        study.view(1-smooth(0,.95,u),false,false);
        if (u >= .3) study.unlock();
      } },
    { time: 2, text: 'Collision off. Same path.',
      frame(G, t, u) { study.view(0,false,false); study.tryWalk(u); },
      verify() { return study.crossed; },
      end() { study.dispose(); study = null; } }
  ] },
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
