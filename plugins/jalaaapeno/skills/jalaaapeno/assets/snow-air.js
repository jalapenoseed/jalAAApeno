// Three.js r170. Visual tracers only: the snowpack owns deposition and erosion.
import * as THREE from 'three';

export function createSnowAir(pack, {
  seed = 1, capacity = 2400, exposure = () => 1, tint = 0xe4efff
} = {}) {
  if (!Number.isInteger(capacity) || capacity < 0) throw new RangeError('Invalid particle capacity');
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const unit = n => Math.max(0, Math.min(1, n));
  const half = pack.size / 2, coord = () => (random() - 0.5) * pack.size;
  const inside = (x, z) => Math.abs(x) <= half && Math.abs(z) <= half;
  const span = Math.max(0.5, pack.size / pack.segments);
  const ceiling = Math.min(12, Math.max(4, pack.size * 0.36));

  // Reserve room for a fresh contact even in a blizzard. Never grow the pool.
  const flakes = Math.floor(capacity * 0.64), drift = Math.floor(capacity * 0.18);
  const spray = capacity - flakes - drift;
  const pool = Array.from({ length: capacity }, () => ({ life: 0 }));
  let gustHead = 0, sprayHead = 0, gustCredit = 0, time = 0, disposed = false;
  const geometry = new THREE.BufferGeometry();
  const attribute = (name, size) => {
    const data = new THREE.BufferAttribute(new Float32Array(capacity * size), size);
    geometry.setAttribute(name, data.setUsage(THREE.DynamicDrawUsage));
    return data;
  };
  const position = attribute('position', 3), shape = attribute('shape', 4);
  geometry.setDrawRange(0, 0);
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      pixels: { value: 1 }, tint: { value: new THREE.Color(tint) },
      breeze: { value: new THREE.Vector3() }
    },
    vertexShader: `
      #include <common>
      #include <fog_pars_vertex>
      #include <logdepthbuf_pars_vertex>
      attribute vec4 shape;
      uniform vec3 breeze;
      uniform float pixels;
      varying vec3 vShape;
      varying vec2 vAxis;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * mvPosition;
        float px = shape.x * pixels * projectionMatrix[1][1] / max(gl_Position.w, .01);
        gl_PointSize = clamp(px, 1.5, 128.);
        float nearFade = smoothstep(.25, 1.25, -mvPosition.z);
        vShape = vec3(shape.y * nearFade * min(1., px / 1.5), shape.zw);
        vec2 dir = (mat3(modelViewMatrix) * breeze).xy;
        vAxis = length(dir) > .001 ? normalize(dir) : vec2(1.,0.);
        #include <fog_vertex>
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `
      #include <common>
      #include <fog_pars_fragment>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 tint;
      varying vec3 vShape;
      varying vec2 vAxis;
      void main() {
        #include <logdepthbuf_fragment>
        vec2 q = (gl_PointCoord - .5) * vec2(2., -2.);
        float d = dot(q,q);
        if (vShape.z > 0.) {
          float across = dot(q, vec2(-vAxis.y, vAxis.x));
          d += across * across * vShape.z;
          // Phase belongs to the particle, so its wisps travel with it.
          d *= 1. + .30 * sin(8. * q.x + vShape.y) * sin(10. * q.y - vShape.y);
        }
        float alpha = vShape.x * (1. - smoothstep(0., 1., d));
        if (alpha < .002) discard;
        gl_FragColor = vec4(tint, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  const object = new THREE.Points(geometry, material);
  object.frustumCulled = false;
  const viewport = new THREE.Vector4();
  object.onBeforeRender = renderer => {
    material.uniforms.pixels.value = renderer.getCurrentViewport(viewport).w * 0.5;
  };

  let dirty = false;
  function flush() {
    if (!dirty) return;
    dirty = false;
    let n = 0;
    for (const p of pool) {
      if (p.life <= 0 || p.alpha <= 0) continue;
      position.setXYZ(n, p.x, p.y, p.z);
      shape.setXYZW(n++, p.width, p.alpha, p.phase, p.stretch);
    }
    geometry.setDrawRange(0, n);
    if (n) position.needsUpdate = shape.needsUpdate = true;
  }

  // Use only the loose snow disturbed by this contact, scaled to 0..1.
  function burst(x, z, amount, vx = 0, vz = 0, batch = false) {
    if (disposed || !(amount > 0) || !inside(x, z) || !spray) return;
    const y = pack.sample(x, z).height;
    const speed = Math.hypot(vx, vz), strength = unit(amount);
    const n = Math.min(spray, Math.ceil(strength * (20 + Math.min(30, speed * 3))));
    const carry = 0.24 / Math.max(1, speed / 14);
    for (let i = 0; i < n; i++) {
      const p = pool[flakes + drift + sprayHead++ % spray];
      const angle = random() * Math.PI * 2, kick = (0.4 + random() * 2) * Math.sqrt(strength);
      p.phase = angle;
      p.x = x; p.y = y + 0.04; p.z = z;
      p.vx = Math.sin(angle) * kick + vx * carry;
      p.vz = Math.cos(angle) * kick + vz * carry;
      p.vy = 0.45 + random() * (1.35 + kick);
      p.life = p.duration = 0.28 + random() * 0.6;
      p.width = p.initial = i % 3 ? 0.025 + random() * 0.055 : 0.13 + random() * 0.22;
      p.stretch = i % 3 ? 0 : 0.35;
      p.alpha = p.opacity = (p.stretch ? 0.24 : 0.7) * Math.sqrt(strength);
    }
    dirty = true;
    if (!batch) flush();
  }

  function peel(wx, wz, speed) {
    const dx = wx / speed * span, dz = wz / speed * span;
    for (let tries = 0; tries < 8; tries++) {
      const x = coord(), z = coord(), s = pack.sample(x, z);
      if (random() >= exposure(x, z) * (1 - s.packed) * unit(s.depth / 0.05)) continue;
      const drop = s.height - pack.sample(x + dx, z + dz).height;
      const rise = s.height - pack.sample(x - dx, z - dz).height;
      if (drop < 0.001 || rise + drop < 0.002) continue;
      // A small group leaves the same lip, spreads and fades downwind.
      for (let i = 0; i < Math.min(4, drift); i++) {
        const p = pool[flakes + gustHead++ % drift], factor = 0.28 + random() * 0.28;
        p.x = x; p.y = s.height + 0.04; p.z = z;
        p.vx = wx * factor; p.vz = wz * factor;
        p.vy = 0.24 + 0.62 * random();
        p.life = p.duration = 0.48 + random() * 0.9;
        p.initial = 0.18 + 0.48 * random();
        p.stretch = 3 + random() * 6;
        p.phase = random() * Math.PI * 2;
        p.opacity = 0.08 + random() * 0.13;
      }
      break;
    }
  }

  function step(dt, { wind = [4, 1], snowfall = 0 } = {}) {
    if (disposed || !(dt > 0)) return;
    // Don't fast-forward airborne particles after a pause or during a weather time lapse.
    dt = Math.min(dt, 0.1);
    time += dt;
    const [wx, wz] = wind, speed = Math.hypot(wx, wz);
    material.uniforms.breeze.value.set(wx, 0, wz);
    const count = Math.round(flakes * Math.sqrt(unit(snowfall / 0.00005)));
    if (speed > 2 && drift) {
      gustCredit += dt * drift * unit((speed - 2) / 13) * (0.18 + 0.07 * Math.sin(2.7 * time));
      while (gustCredit >= 1) { peel(wx, wz, speed); gustCredit--; }
    }
    for (let i = 0; i < capacity; i++) {
      const p = pool[i];
      if (i < flakes) {
        if (p.life <= 0) {
          if (i >= count) continue;
          p.x = coord(); p.z = coord();
          if (exposure(p.x, p.z) <= 0) continue;
          p.y = pack.sample(p.x, p.z).height + random() * ceiling;
          p.width = 0.012 + 0.034 * random();
          p.phase = random() * Math.PI * 2;
          p.vy = 0.48 + random() * 0.98;
          p.stretch = p.alpha = 0;
          p.life = 1;
        }
        p.alpha = Math.min(0.7, p.alpha + dt * (i < count ? 2.5 : -2.5));
        const sway = time * p.vy * 2.4 + p.phase;
        p.x += dt * (wx * 0.66 + Math.sin(sway) * 0.26);
        p.z += dt * (wz * 0.66 + Math.cos(sway) * 0.26);
        p.y -= dt * p.vy;
      } else {
        if (p.life <= 0) continue;
        const blown = i < flakes + drift;
        p.life -= dt;
        const age = 1 - p.life / p.duration;
        const drag = dt * (blown ? 2.2 : 1.5);
        p.vx += (wx * (blown ? 0.78 : 0.18) - p.vx) * drag;
        p.vz += (wz * (blown ? 0.78 : 0.18) - p.vz) * drag;
        p.vy -= dt * (blown ? 1.1 : p.stretch ? 5.5 : 9.81);
        p.x += dt * p.vx; p.y += dt * p.vy; p.z += dt * p.vz;
        p.width = p.initial * (p.stretch ? 1 + 2.4 * age : 1);
        p.alpha = p.opacity * (1 - age) * (blown ? unit(age * 8) : 1);
      }
      if (p.alpha <= 0 || !inside(p.x, p.z) ||
          (i < flakes + drift && exposure(p.x, p.z) <= 0) ||
          p.y <= pack.sample(p.x, p.z).height) p.life = 0;
    }
    dirty = true;
    flush();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    object.removeFromParent();
    geometry.dispose();
    material.dispose();
  }
  return { object, step, burst, flush, dispose };
}
