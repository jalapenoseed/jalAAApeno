// Sample page: a small round park. One of each thing, far apart, on a clear path. Copy it, then rewrite it.
import { V } from '../core.js'; import { G, join } from '../render.js'; import { posOf } from '../kit.js';
const tree = (c) => join(G.tube(0.22, 0.16, 1.5, '#6b4630', { at: [0, 0.7, 0] }), G.stone(1.15, c, { at: [0, 2.2, 0], rough: 0.45, seed: 3, thin: 0.4, sway: 0.1 }));
export default {
  id: 'park', name: 'THE PARK', study: 'one of each thing', par: 120, music: 'main',
  look: { mode: 1, soft: 0.04, sun: '#fff3dc', shade: '#8f8fc4', ink: '#2a2438', inkAmt: 0.8, fog: '#bfe0e6', sky: 'vec3 sky(vec3 d, vec3 up, float t){ return mix(vec3(.62,.80,.82), vec3(.30,.55,.70), smoothstep(-.3,.8,dot(d,up))); }' },
  build(L) {
    const path = (lat) => Math.sin(lat * 0.05) * 16;   // the way winds down one side of the ball
    L.planet({ r: 24, color: (x, y, z) => { const lat = Math.asin(y / Math.hypot(x, y, z)) * 57.3, lon = Math.atan2(x, z) * 57.3; return z > -8 && Math.abs(lon - path(lat)) * Math.cos(lat / 57.3) < 7.5 ? '#e8d3a2' : '#7fb069'; }, seg: 44 });
    const at = (lat, off = 0, turn = 180) => L.on(lat, path(lat) + off, 0, turn); L.start = at(68);
    for (const [lat, off, c] of [[60, 34, '#d98e4a'], [48, -26, '#c9713f'], [30, 26, '#e0a24e'], [12, -24, '#d98e4a'], [-6, 24, '#c9713f'], [-28, -24, '#e0a24e']]) L.add(tree(c), L.on(lat, path(lat) + off, 0, lat * 7), { solid: { type: 'drum', r: 0.4, h: 3, at: [0, 1.5, 0] } });
    L.wall('scissors', at(54), [5, 2.8]); L.wall('paper', at(42), [5, 2.8]); L.wall('rock', at(30), [5, 2.8]);
    const foe = L.foe('scissors', at(16), { warn: 0.9 }); L.flag(at(20, 9)); L.pad('paper', at(4)); L.ringRow(at(4), 12, [0, 0.7, 0.5]);
    const big = L.foe('rock', at(-16), { type: 'big', warn: 0.8 }); const out = L.hole(at(-38), { open: false }); big.onEnd = () => out.unlock();
    L.way({ at: at(56), r: 2.4 }, { at: at(48), r: 2.4 }, { at: at(36), r: 2.4 }, { at: at(24), r: 2.4 }, { at: () => foe.p, when: () => foe.dead || foe.gone }, { at: at(-6), r: 3 }, { at: () => big.p, when: () => out.open, hint: 'Three wins. It changes each time.' }, { at: posOf(at(-38)), r: 0.5 });
  },
  intro: (L) => [
    { shot: { from: V(22, 40, 56), look: V(0, 0, 0), up: V(0, 1, 0), fov: 53 }, text: 'Three gates block the path out of the park.' },
    { shot: L.stage.cam.clone(), text: 'Scissors guard the first gate. Roll through as rock!' },
  ],
};
