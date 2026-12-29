// Three.js r170. A fixed, metre-scale patch at the world origin. See references/snow.md.
import * as THREE from 'three';
import { createSnowpack } from './snowpack.js';
import { createSnowAir } from './snow-air.js';

// Keep Three's physical material, environment, shadow filtering, fog and tone mapping.
// Additional reflected light uses the directional light AFTER its shadow lookup.
function snowMaterial(effects) {
  const material = new THREE.MeshStandardMaterial({ roughness: .88 });
  material.onBeforeCompile = shader => {
    shader.uniforms.snowEffects = { value: effects };
    shader.vertexShader = `
      attribute vec3 snowState;
      varying vec3 vSnow, vSnowPoint;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vSnow = snowState;
      vSnowPoint = position;
    `);
    const direct = THREE.ShaderChunk.lights_fragment_begin.replace(
      /(getDirectionalLightInfo\([\s\S]*?RE_Direct\([^;]+;)/, `$1
        snowLight(directLight, geometryNormal, geometryViewDir, reflectedLight);
      `);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `
      #include <common>
      varying vec3 vSnow, vSnowPoint;
      uniform vec3 snowEffects;
      vec3 snowHash(vec2 p) {
        vec3 q = fract(p.xyx * vec3(.1031,.11369,.13787));
        q += dot(q, q.yzx + 19.19);
        return fract((q.xxy+q.yzz)*q.zyx);
      }
      // Gradually average out crystals smaller than a pixel. All cells are anchored
      // to the ground. Only their half-vector alignment changes with the camera.
      vec3 grainCell(vec2 uv) {
        vec2 i = floor(uv), f = fract(uv);
        f = f*f*(3.0-2.0*f);
        return mix(mix(snowHash(i),snowHash(i+vec2(1,0)),f.x),
                   mix(snowHash(i+vec2(0,1)),snowHash(i+1.0),f.x),f.y) - .5;
      }
      float snowCover, loose, grainMask;
      vec3 crystal;
      float chip;
      void snowLight(const in IncidentLight lamp, vec3 n, vec3 eye, inout ReflectedLight light) {
        float nl = dot(n,lamp.direction);
        float back = pow(max(0.,dot(-lamp.direction,eye)), 3.);
        float rim = 1. - smoothstep(.03,.75,nl);
        // Approximate short-range scattering by wrapping light over a soft edge.
        float wrap = max(0.,(nl+.36)/1.36) - max(0.,nl);
        vec3 sun = lamp.color * snowCover;
        light.directDiffuse += sun * vec3(.55,.8,1.) * snowEffects.y *
          (.15*wrap + .058*back*rim*smoothstep(-.25,.12,nl)) * (.55+.45*loose);
        vec3 facet = normalize(n + mat3(viewMatrix) * vec3(crystal.x-.5, 0., crystal.y-.5)*1.9);
        vec3 h = normalize(lamp.direction + eye + vec3(0.,.00001,0.));
        float flash = pow(max(0.,dot(facet,h)), 240.);
        light.directSpecular += sun * snowEffects.z * chip * flash *
          smoothstep(.0,.18,nl) * (.35+.65*loose);
      }
    `)
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        snowCover = smoothstep(.001,.032,vSnow.x);
        loose = 1.-vSnow.y;
        vec2 point = vSnowPoint.xz;
        float footprint = max(length(dFdx(point)),length(dFdy(point)));
        grainMask = 1.-smoothstep(.002,.015,footprint);
        vec3 fine = grainCell(point*106.) * grainMask;
        vec3 crust = grainCell(point*19.) * (1.-smoothstep(.026,.075,footprint));
        vec2 uvCrystal = point * 64.;
        crystal = snowHash(floor(uvCrystal));
        vec2 offset = fract(uvCrystal)-(.2+.6*crystal.yz);
        float blur = min(.32,footprint*34.);
        chip = (1.-smoothstep(.07,.19+blur,length(offset))) * grainMask *
               smoothstep(.38,.8,crystal.z) * (.16/(.16+blur));
        float cavity = clamp(-vSnow.z*1.8,0.,.38);
        vec3 albedo = mix(vec3(.53,.66,.78),vec3(.84,.90,.97),loose);
        albedo *= 1.-cavity+snowEffects.x*(.14*fine.x+.05*crust.x);
        diffuseColor.rgb *= mix(vec3(.095,.085,.08),albedo,snowCover);
      `)
      .replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        roughnessFactor = mix(.82,mix(.41,.88,loose),snowCover);
      `)
      .replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        vec2 slope = fine.yz*.135 + crust.yz*.055;
        normal = normalize(normal + mat3(viewMatrix) * vec3(slope.x,0.,slope.y)
          * snowEffects.x * snowCover * (.4+.6*loose));
      `)
      .replace('#include <lights_fragment_begin>', direct);
  };
  return material;
}

// Project against the sky at far depth. The visible arc follows the sun as FOV
// changes, and mountains and other opaque geometry block it through depth testing.
function iceHalo(direction, intensity) {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, transparent: true,
    blending: THREE.AdditiveBlending,
    uniforms: { sunDir: { value: direction }, strength: { value: intensity } },
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix)*position, 1.);
        gl_Position = p.xyww;
      }`,
    fragmentShader: `
      varying vec3 ray;
      uniform vec3 sunDir;
      uniform float strength;
      void main() {
        vec3 r = normalize(ray), s = normalize(sunDir);
        float a = degrees(acos(clamp(dot(r,s),-1.,1.)));
        vec3 d = vec3(a) - vec3(21.9,22.32,22.7);
        vec3 band = smoothstep(vec3(-.52),vec3(.68),d) * exp(-max(d,vec3(0.))*.56);
        band = mix(vec3(band.g),band,.6);
        float mask = smoothstep(.0,.07,r.y)*smoothstep(.0,.08,s.y);
        gl_FragColor = vec4(band*.45,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.a = strength * mask * .28;
      }`
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1,32,16), material);
  halo.frustumCulled = false;
  halo.renderOrder = -1;
  halo.visible = intensity > 0;
  return halo;
}

export function createSnow({
  wind = [4,1], capacity = 2400, tint, skylight = 0, halo = 0,
  sunDirection = new THREE.Vector3(0,1,0), grains = 1, scattering = 1, glints = 1,
  ...options
} = {}) {
  const pack = createSnowpack({ ...options, wind });
  const { size, segments, heights, depths, packed } = pack;
  const object = new THREE.Group();
  const geo = new THREE.PlaneGeometry(size, size, segments, segments).rotateX(-Math.PI/2);
  const state = new THREE.BufferAttribute(new Float32Array(heights.length*3),3);
  geo.setAttribute('snowState',state);
  const position = geo.attributes.position;
  for (const attr of [position, geo.attributes.normal, state]) attr.setUsage(THREE.DynamicDrawUsage);
  // x, y and z control grain texture, scattering and glints respectively.
  const effects = new THREE.Vector3(grains,scattering,glints);
  const mesh = new THREE.Mesh(geo,snowMaterial(effects));
  mesh.castShadow = mesh.receiveShadow = true;
  const air = createSnowAir(pack,{ capacity, tint, seed:options.seed, exposure:options.exposure });
  const ring = iceHalo(sunDirection,halo);
  object.add(mesh, air.object, ring);
  if (skylight > 0) object.add(new THREE.HemisphereLight(0xbddaff,0x93afd1,skylight));

  let revision = -1;
  function sync() {
    air.flush();
    if (revision === pack.revision) return;
    const n = segments+1, scale = segments/size;
    for (let i=0; i<heights.length; i++) {
      const h = heights[i], x = i%n;
      const crest = i<n || i>=n*segments || !x || x===segments ? 0 :
        (h-.25*(heights[i-1]+heights[i+1]+heights[i-n]+heights[i+n]))*scale;
      position.setY(i,h);
      state.setXYZ(i, depths[i], packed[i], crest);
    }
    state.needsUpdate = position.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    revision = pack.revision;
  }
  sync();

  function stamp(x,z,{ vx=0, vz=0, ...contact }={}) {
    const disturbed = pack.stamp(x,z,contact);
    if (disturbed>0) air.burst(x,z,Math.min(1,disturbed/.008),vx,vz,true);
    return disturbed;
  }
  function step(dt,{ wind:flow=wind, snowfall=0 }={}) {
    const weather = { wind:flow, snowfall };
    pack.step(dt,weather);
    air.step(dt,weather);
    sync();
  }
  function setHalo(direction, amount) {
    ring.material.uniforms.sunDir.value = direction;
    ring.material.uniforms.strength.value = THREE.MathUtils.clamp(amount,0,1);
    ring.visible = amount>0 && direction.y>0;
  }
  function dispose() {
    object.removeFromParent();
    air.dispose();
    for (const part of [mesh,ring]) {
      part.geometry.dispose();
      part.material.dispose();
    }
    object.clear();
  }
  return { object, mesh, pack, effects, air, sample:pack.sample, stamp, step, sync, setHalo, dispose };
}
