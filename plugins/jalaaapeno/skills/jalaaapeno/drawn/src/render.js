// The picture: one paint for everything, five art styles, ink lines found on screen, and a camera that can photograph itself for comics.
import { THREE, V, clamp, lerp, ease, noise3 } from './core.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { mergeGeometries };

export const TIERS = { high: { px: 2.3e6, shadow: 2048, msaa: 4, paint: 3, rays: 16 }, medium: { px: 1.4e6, shadow: 1536, msaa: 4, paint: 2, rays: 12 }, phone: { px: 0.95e6, shadow: 1024, msaa: 2, paint: 2, rays: 8 }, low: { px: 0.5e6, shadow: 1024, msaa: 0, paint: 0, rays: 0 } };

/** Every page's look starts from this. A level gives only what it changes. Colours are what you see: a colour in full sun comes out exactly as written. */
export const LOOK = {
  mode: 0,                 // how shade is drawn: 0 soft paint, 1 flat two-step, 2 line hatching (ruled, fine), 3 feathered black ink, 4 pencil on tracing paper
  sun: '#fff4e0', shade: '#6d6a9c', bounce: '#2a2430',   // light multiplies by sun; shade multiplies by shade, then bounce is added a little
  soft: 0.35,              // width of the light-to-shade edge. 0.02 is a hard cut
  wrap: 0.15,              // how far light creeps round
  warm: '#ff5a3c', warmth: 0.0,   // glow at the light-to-shade edge, like light under skin
  hatch: 5, hatchInk: '#2b2140', hatchAmt: 0.0,          // lines a metre, their colour, strength
  rim: '#ffffff', rimAmt: 0.25, rimPow: 3.0,
  brush: 0.0,              // colour that wanders like a loaded brush
  ink: '#1c1626', inkAmt: 1.0, inkWide: 1.3, wobble: 0.0, // outlines
  paint: 0.0,              // 1 turns the whole frame to oil paint
  fog: '#cfe0ea', fogNear: 40, fogFar: 260, fogMax: 0.8,
  bloom: 0.5, bloomFrom: 0.92, rays: 0.0, rayTint: '#ffe2a8',
  paper: 0.12, paperTint: '#fff8ea', grain: 0.04, tone: 0.0,  // tone: dots in the shade, like cheap print
  sat: 1.0, contrast: 1.0, lift: '#000000', vignette: 0.25,
  sunTilt: [0.55, 1.0, 0.35],   // where the sun hangs, in the player's own frame (right, up, forward) unless sunFixed
  sunFixed: false, shadowSoft: 1.5,
  sky: `vec3 sky(vec3 d, vec3 up, float t){ float h=dot(d,up); return mix(vec3(.80,.90,.95), vec3(.30,.55,.80), smoothstep(-.1,.7,h)); }`,
};

/** how much of the drawing noise survives. The person drawn on the page always beats the paper: turn these up for a poster, not for a game */
export const QUIET = { hatchAmt: 0.4, inkWide: 0.72, wobble: 0.5, paper: 0.45, grain: 0.4, tone: 0.35, brush: 0.7, vignette: 0.6 };

const COMMON = /* glsl */`
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float h31(vec3 p){ p=fract(p*.3183099+vec3(.1,.2,.3)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n2(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return .5*n3(p)+.25*n3(p*2.03+7.)+.125*n3(p*4.1+3.)+.0625*n3(p*8.2+1.); }
`;
const U = {   // shared by every painted thing
  uTime: { value: 0 }, uSunV: { value: V(0, 1, 0) }, uMode: { value: 0 }, uSunT: { value: new THREE.Color() }, uShadeT: { value: new THREE.Color() }, uBounce: { value: new THREE.Color() }, uSoft: { value: 0.3 }, uWrap: { value: 0.1 }, uWarm: { value: new THREE.Color() }, uWarmth: { value: 0 }, uHatch: { value: 5 }, uHatchInk: { value: new THREE.Color() }, uHatchAmt: { value: 0 }, uRim: { value: new THREE.Color() }, uRimAmt: { value: 0.2 }, uRimPow: { value: 3 }, uBrush: { value: 0 }, uWind: { value: V(1, 0, 0.4) }, uCutP: { value: V() }, uCutU: { value: V(0, 1, 0) }, uCutR: { value: 0 },
};
export const UNIFORMS = U;

const VERT_PARS = `attribute vec4 aFx; attribute float aId; varying vec3 vWp; varying vec3 vWn; varying vec4 vFx; varying float vId; uniform float uTime; uniform vec3 uWind; uniform float uGrow,uBack,uFat; uniform vec3 uFatC;`;
const FRAG_PARS = COMMON + /* glsl */`
varying vec3 vWp; varying vec3 vWn; varying vec4 vFx; varying float vId;
uniform float uTime, uMode, uSoft, uWrap, uWarmth, uHatch, uHatchAmt, uRimAmt, uRimPow, uBrush, uFlash, uDissolve, uFade, uIdAdd; uniform vec3 uSunT, uShadeT, uBounce, uWarm, uHatchInk, uRim, uSunV, uTint, uFlashC, uCutP, uCutU; uniform float uCutR;
float gLit=0., gNl=0.; vec3 gLamp=vec3(0.);
float lines(float x,float w){ float f=fwidth(x)+1e-4; float s=abs(fract(x)-.5)*2.; return smoothstep(w-f*2.,w+f*2.,s)*(1.-smoothstep(.35,.9,f)); }
vec2 hatchUV(vec3 n){ vec3 a=abs(n); return a.y>a.x&&a.y>a.z? vWp.xz : a.x>a.z? vWp.zy : vWp.xy; }
`;
const LIGHT = /* glsl */`
varying vec3 vViewPosition;
struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
void RE_Direct_Lambert(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 E, const in vec3 cN, const in LambertMaterial m, inout ReflectedLight r){
  float nl=dot(N,L.direction);
  #if NUM_DIR_LIGHTS > 0
  if(length(L.direction-directionalLights[0].direction)<1e-3){ gNl=nl; float s=dot(L.color,vec3(.3333)); gLit+=smoothstep(-uWrap-uSoft*.5, -uWrap+uSoft*.5+.02, nl-.08)*s; return; }
  #endif
  gLamp+=L.color*(uMode>.5&&uMode<3.5? step(.12,nl)*.8+.2*step(-.2,nl) : clamp(nl*.7+.3,0.,1.));
}
void RE_IndirectDiffuse_Lambert(const in vec3 i,const in vec3 P,const in vec3 N,const in vec3 E,const in vec3 cN,const in LambertMaterial m,inout ReflectedLight r){}
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert
`;
const FINISH = /* glsl */`
{
  if(uCutR>.1){ vec3 cd=uCutP-cameraPosition, ca=vWp-cameraPosition; float cl=length(cd); cd/=cl; float ct=dot(ca,cd), cr=length(ca-cd*ct)/max(ct/cl,.25); if(ct<cl-1.1&&dot(vWp-uCutP,uCutU)>.9){ if(cr<uCutR) discard; } }
  vec3 N=normalize(vWn), E=normalize(cameraPosition-vWp); vec3 alb=diffuseColor.rgb*uTint; float lit=clamp(gLit,0.,1.);
  if(uDissolve>0.){ float k=n3(vWp*5.)*.7+n3(vWp*17.)*.3; if(k<uDissolve) discard; alb=mix(uFlashC,alb,smoothstep(uDissolve,uDissolve+.08,k)); }
  if(uFade<1.){ if(fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25))+.125)>uFade) discard; }
  if(uBrush>0.){ vec3 q=vWp*vec3(1.6,3.1,1.6); float b=fbm(q)*1.1-.5+ (n3(vWp*vec3(9.,2.,9.))-.5)*.35; alb*=1.+b*uBrush; alb=mix(alb,alb*vec3(1.08,.98,.86),clamp(b*uBrush*2.,0.,1.)); lit=clamp(lit+(fbm(vWp*2.7)-.47)*uBrush*1.1*smoothstep(0.,.25,lit)*smoothstep(1.,.75,lit),0.,1.); }
  vec2 huv=hatchUV(N); float jag=0.;
  if(uMode>2.5&&uMode<3.5){ float c=(huv.x*.8+huv.y)*uHatch; jag=abs(fract(c)-.5)*2.; float raw=clamp(gNl*1.15+.1,0.,1.)*step(.35,gLit); lit=smoothstep(-.03,.03,raw-(.18+jag*.34)); }
  vec3 dark=alb*uShadeT+uBounce*(.35+.65*alb), light=alb*uSunT; vec3 c=mix(dark,light,lit);
  c+=alb*gLamp;
  if(uWarmth>0.) c+=uWarm*alb*uWarmth*exp(-pow((lit-.45)*3.4,2.))*smoothstep(0.,.1,gLit+.05);
  if(vFx.w>0.){ float th=pow(clamp(dot(-E,uSunV)*.5+.5,0.,1.),2.)*vFx.w; c+=alb*uSunT*th*(.35+.65*gLit)+alb*vFx.w*.12; }
  if(uHatchAmt>0.){ float d=1.-lit; float w;
    if(uMode>1.5&&uMode<2.5){ float a=lines((huv.x*.55+huv.y)*uHatch,.80); float b=lines((huv.x*-.7+huv.y*.8)*uHatch*1.1,.84)*step(gNl,-.25); w=max(a,b)*smoothstep(.45,.8,d); }
    else if(uMode>3.5){ float j=(n2(huv*3.)-.5)*.35; float a=lines((huv.x+huv.y*.35)*uHatch+j,.72); w=a*(.35+.65*d)*(.55+.45*n2(huv*vec2(14.,3.))); }
    else w=lines((huv.x*.6+huv.y)*uHatch,.8)*d;
    c=mix(c,uHatchInk,w*uHatchAmt); }
  if(vFx.y>0.){ vec3 H=normalize(uSunV+E); float s=pow(max(dot(N,H),0.),mix(12.,160.,vFx.y)); s=uMode>.5&&uMode<3.5? step(.45,s) : s; c+=uSunT*s*vFx.y*(.25+.75*lit)*.9; vec3 R=reflect(-E,N); float sk=smoothstep(.0,.9,R.y*.5+.5); c+=alb*sk*vFx.y*.18; float fl=step(.985,h31(floor(vWp*46.)))*pow(max(dot(N,H),0.),3.); c+=vec3(1.,.92,.75)*fl*vFx.y*1.4; }
  float rim=pow(1.-clamp(dot(N,E),0.,1.),uRimPow); if(uMode>.5&&uMode<3.5) rim=smoothstep(.45,.5,rim); c+=uRim*rim*uRimAmt*(.35+.65*smoothstep(-.4,.5,dot(N,uSunV)));
  c+=alb*vFx.x*1.6; c=mix(c,uFlashC,uFlash);
  outgoingLight=c;
}
`;
let shared = null;
function build(m) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, m.own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if(uGrow!=0.) transformed+=objectNormal*uGrow*(uBack>0.? clamp(length(cameraPosition-modelMatrix[3].xyz)*.17,.8,4.):1.);
        vec4 wp0=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wp0=instanceMatrix*wp0;
        #endif
        wp0=modelMatrix*wp0;
        if(aFx.z>0.){ float g=.5+.5*sin(dot(wp0.xyz,vec3(.17,.11,.13))-uTime*1.3); float f=sin(dot(wp0.xyz,vec3(1.7,1.1,2.1))+uTime*4.2)*.35; vec3 w=uWind*(g*g*.9+f*.4)*aFx.z; transformed+=(inverse(mat3(modelMatrix))*w); wp0.xyz+=w; }
        vWp=wp0.xyz; vFx=aFx; vId=aId;`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
        { vec3 on=objectNormal;
        #ifdef USE_INSTANCING
        on=mat3(instanceMatrix)*on;
        #endif
        vWn=mat3(modelMatrix)*on; }`);
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `if(uFat>0.) transformed+=(transformed-uFatC)*uFat*clamp(length(cameraPosition-modelMatrix[3].xyz)*.13,.8,3.);
        #include <project_vertex>
        if(uBack>0.){ vec4 q=projectionMatrix*(mvPosition-vec4(0.,0.,uBack,0.)); gl_Position.z=q.z/q.w*gl_Position.w; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_PARS)
      .replace('#include <lights_lambert_pars_fragment>', LIGHT)
      .replace('#include <opaque_fragment>', FINISH + `
        float code=fract(vId*7.31+uIdAdd)*.55+.4*(.5+.5*dot(normalize(vWn),vec3(.36,.48,.8)));
        gl_FragColor=vec4(max(outgoingLight,vec3(0.)),.05+.9*code);`)
      .replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '').replace('#include <fog_fragment>', '').replace('#include <dithering_fragment>', '').replace('#include <premultiplied_alpha_fragment>', '');
  };
  m.customProgramCacheKey = () => 'paint-' + (m.map ? 'map' : ''); return m;
}
/** The one paint. Call with nothing for the shared one (static things, gets merged). Call with {own:true} for something that must flash, dissolve or be tinted alone. */
export function paint(o = {}) {
  if (!o.own && !o.map && !o.side && shared) return shared;
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: o.side ?? THREE.FrontSide, map: o.map ?? null });
  m.own = { uTint: { value: new THREE.Color(o.tint ?? '#ffffff') }, uFlash: { value: 0 }, uFlashC: { value: new THREE.Color('#ffffff') }, uDissolve: { value: 0 }, uFade: { value: 1 }, uGrow: { value: 0 }, uBack: { value: 0 }, uFat: { value: 0 }, uFatC: { value: V() }, uIdAdd: { value: 0 } };
  build(m); if (!o.own && !o.map && !o.side) shared = m; return m;
}

/** a sticker edge round somebody, so they read on any page: a grown copy, inside out, pushed back a little. Call again to recolour, or after new parts appear. userData.thin (a middle point) marks sheets, which are scaled instead of grown */
export function sticker(root, color, wide = 0.035) {
  const list = []; root.traverse((o) => { if (o.userData.hull) o.material.own.uFlashC.value.set(color); else if (o.isMesh && !o.userData.edged && !o.userData.noEdge && o.geometry.attributes.aId) list.push(o); });
  for (const o of list) {
    const thin = o.userData.thin, m = paint({ own: true, side: thin ? THREE.DoubleSide : THREE.BackSide }); m.own = { ...m.own, uDissolve: o.material.own?.uDissolve ?? m.own.uDissolve, uGrow: { value: thin ? 0 : wide }, uFat: { value: thin ? 0.13 : 0 }, uFatC: { value: thin?.isVector3 ? thin : V() }, uBack: { value: 0.35 }, uFlash: { value: 1 }, uFlashC: { value: new THREE.Color(color) }, uIdAdd: { value: 0.37 } };
    let h; if (o.isSkinnedMesh) { h = new THREE.SkinnedMesh(o.geometry, m); h.bind(o.skeleton, o.bindMatrix); h.bindMode = o.bindMode; } else h = new THREE.Mesh(o.geometry, m);
    h.userData.hull = o.userData.edged = true; h.frustumCulled = false; h.castShadow = h.receiveShadow = false; o.add(h);
  }
}

// ------------------------------------------------------------------ shapes. All come out ready for paint()
let nextId = 1; const _c = new THREE.Color(), _v = V(), _n = V();
/** Colours a geometry and gets it ready. color: '#hex' or (x,y,z,nx,ny,nz) => '#hex'. glow 0-2 lights itself, gloss 0-1 shines and has flakes, sway 0-1 moves in wind (number or (x,y,z)=>n), thin 0-1 lets light through. */
export function tint(geo, color = '#ffffff', { glow = 0, gloss = 0, sway = 0, thin = 0, id } = {}) {
  const g = geo.index ? geo : geo.clone(), P = g.attributes.position, N = P.count, C = new Float32Array(N * 3), F = new Float32Array(N * 4), I = new Float32Array(N), code = (id ?? nextId++) * 0.137 % 1;
  if (!g.index) { const ix = new Uint32Array(N); for (let i = 0; i < N; i++) ix[i] = i; g.setIndex(new THREE.BufferAttribute(ix, 1)); }
  if (!g.attributes.normal) g.computeVertexNormals(); const M = g.attributes.normal, fn = typeof color === 'function'; if (!fn) _c.set(color);
  for (let i = 0; i < N; i++) { if (fn) _c.set(color(P.getX(i), P.getY(i), P.getZ(i), M.getX(i), M.getY(i), M.getZ(i))); C[i * 3] = _c.r; C[i * 3 + 1] = _c.g; C[i * 3 + 2] = _c.b; F[i * 4] = glow; F[i * 4 + 1] = gloss; F[i * 4 + 2] = typeof sway === 'function' ? sway(P.getX(i), P.getY(i), P.getZ(i)) : sway; F[i * 4 + 3] = thin; I[i] = code; }
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k) && !(k === 'uv' && g.userData.keepUV)) g.deleteAttribute(k);
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aFx', new THREE.BufferAttribute(F, 4)); g.setAttribute('aId', new THREE.BufferAttribute(I, 1)); g.morphAttributes = {}; return g;
}
const fix = (g, at, rot, scale) => { if (scale) typeof scale === 'number' ? g.scale(scale, scale, scale) : g.scale(...scale); if (rot) { const e = new THREE.Euler(...rot); g.applyQuaternion(new THREE.Quaternion().setFromEuler(e)); } if (at) g.translate(...at); return g; };
/** little builders. Every one takes (sizes…, color, {at:[x,y,z], rot:[x,y,z], scale, glow, gloss, sway, thin}) and returns a painted geometry to pass to join() or L.add() */
export const G = {
  box: (w, h, d, c, o = {}) => tint(fix(new RoundedBoxGeometry(w, h, d, o.seg ?? 1, Math.min(o.r ?? 0.04, w / 2.05, h / 2.05, d / 2.05)), o.at, o.rot, o.scale), c, o),
  ball: (r, c, o = {}) => tint(fix(new THREE.SphereGeometry(r, o.seg ?? 16, Math.ceil((o.seg ?? 16) * 0.7), 0, 6.2832, o.from ?? 0, o.to ?? Math.PI), o.at, o.rot, o.scale), c, o),
  tube: (r0, r1, h, c, o = {}) => tint(fix(new THREE.CylinderGeometry(r1, r0, h, o.seg ?? 14, o.rows ?? 1, !!o.open), o.at, o.rot, o.scale), c, o),   // r0 bottom, r1 top
  cone: (r, h, c, o = {}) => tint(fix(new THREE.ConeGeometry(r, h, o.seg ?? 14), o.at, o.rot, o.scale), c, o),
  ring: (R, r, c, o = {}) => tint(fix(new THREE.TorusGeometry(R, r, o.seg ?? 8, o.around ?? 24, o.arc ?? 6.2832), o.at, o.rot, o.scale), c, o),
  sheet: (w, h, c, o = {}) => tint(fix(new THREE.PlaneGeometry(w, h, o.nx ?? 1, o.ny ?? 1), o.at, o.rot, o.scale), c, o),
  disc: (r, c, o = {}) => tint(fix(new THREE.CircleGeometry(r, o.seg ?? 24), o.at, o.rot, o.scale), c, o),
  /** flat outline pts [[x,y],…] given thickness d along z. bevel rounds it */
  cut: (pts, d, c, o = {}) => { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))); (o.holes ?? []).forEach((h) => s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1]))))); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: !!o.bevel, bevelSize: o.bevel ?? 0, bevelThickness: o.bevel ?? 0, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -d / 2); return tint(fix(g, o.at, o.rot, o.scale), c, o); },
  /** spin a profile [[radius, y],…] round the up axis */
  spin: (pts, c, o = {}) => tint(fix(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), o.seg ?? 20), o.at, o.rot, o.scale), c, o),
  /** a pipe through points [[x,y,z],…]. taper(t) scales its radius */
  pipe: (pts, r, c, o = {}) => { const k = new THREE.CatmullRomCurve3(pts.map((p) => V(...(p.isVector3 ? p.toArray() : p))), !!o.closed), g = new THREE.TubeGeometry(k, o.rows ?? pts.length * 5, r, o.seg ?? 8, !!o.closed); if (o.taper) { const P = g.attributes.position, n = (o.seg ?? 8) + 1, rows = (o.rows ?? pts.length * 5) + 1; for (let i = 0; i < rows; i++) { const q = k.getPointAt(i / (rows - 1)), s = o.taper(i / (rows - 1)); for (let j = 0; j < n; j++) { const a = i * n + j; _v.fromBufferAttribute(P, a).sub(q).multiplyScalar(s).add(q); P.setXYZ(a, _v.x, _v.y, _v.z); } } } return tint(fix(g, o.at, o.rot, o.scale), c, o); },
  /** a stone: ball pushed about by noise. chunk>0 gives flat facets */
  stone: (r, c, o = {}) => { let g = new THREE.IcosahedronGeometry(r, o.detail ?? 3); const P = g.attributes.position, s = o.seed ?? 1; for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i); const l = _v.length(); _n.copy(_v).divideScalar(l); let k = 1 + (noise3(_n.x * 1.7 + s * 9, _n.y * 1.7 + s, _n.z * 1.7) - 0.5) * (o.rough ?? 0.5); if (o.chunk) k = Math.min(k, 1 - o.chunk * 0.5 + Math.round(noise3(_n.x * 2 + s, _n.y * 2, _n.z * 2 + s * 3) * 3) / 3 * o.chunk); _v.multiplyScalar(k); P.setXYZ(i, _v.x, _v.y, _v.z); } if (!o.facet) { g = weld(g); } else g.computeVertexNormals(); return tint(fix(g, o.at, o.rot, o.scale), c, o); },
  /** any THREE geometry */
  raw: (g, c, o = {}) => tint(fix(g, o.at, o.rot, o.scale), c, o),
};
/** makes a triangle soup smooth */
export function weld(g) { const P = g.attributes.position, m = new Map(), at = [], ix = []; for (let i = 0; i < P.count; i++) { const k = `${Math.round(P.getX(i) * 1e4)},${Math.round(P.getY(i) * 1e4)},${Math.round(P.getZ(i) * 1e4)}`; let j = m.get(k); if (j === undefined) { j = at.length / 3; m.set(k, j); at.push(P.getX(i), P.getY(i), P.getZ(i)); } ix.push(j); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); o.setIndex(ix); o.computeVertexNormals(); return o; }
/** many painted shapes into one. keeps their colours and their own outlines */
export const join = (...list) => { const g = list.flat(9).filter(Boolean); return g.length === 1 ? g[0] : mergeGeometries(g.map((q) => { if (!q.attributes.uv) return q; const c = q.clone(); c.deleteAttribute('uv'); return c; })); };
/** a picture on a flat board: draw(ctx, w, h). Signs, posters, pages, faces */
export function board(w, h, draw, { px = 256, glow = 0, both = false, cut = false } = {}) { const c = document.createElement('canvas'), k = px / Math.max(w, h); c.width = Math.round(w * k); c.height = Math.round(h * k); draw(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const g = new THREE.PlaneGeometry(w, h); g.userData.keepUV = true; tint(g, '#ffffff', { glow }); const m = paint({ own: true, map: t, side: both ? THREE.DoubleSide : THREE.FrontSide }); if (cut) m.alphaTest = 0.5; const q = new THREE.Mesh(g, m); q.userData.canvas = c; q.userData.redraw = (fn) => { fn(c.getContext('2d'), c.width, c.height); t.needsUpdate = true; }; return q; }

// ------------------------------------------------------------------ screen passes
const FS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const pass = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: 'varying vec2 vUv;\n' + frag, uniforms, depthTest: false, depthWrite: false });

export class Stage {
  constructor(tier = 'medium') {
    this.tier = tier; const T = this.T = TIERS[tier] ?? TIERS.medium;
    const r = this.gl = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); r.autoClear = false; r.info.autoReset = false; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor(0, 0); document.body.prepend(r.domElement); r.domElement.className = 'view';
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(58, 1, 0.12, 900); this.look = { ...LOOK }; this.count = 0; this.speed = 0; this.flash = 0; this.flashC = new THREE.Color('#fff'); this.wipe = 0; this.up = V(0, 1, 0); this.focus = V(); this.fwd = V(0, 0, 1); this.punch = 0; this.scale = 1;
    this.sun = new THREE.DirectionalLight('#ffffff', 1); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(T.shadow, T.shadow); Object.assign(s.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 150 }); s.bias = -0.0008; s.normalBias = 0.05; this.scene.add(this.sun, this.sun.target);
    this.skyU = { uUp: { value: V(0, 1, 0) }, uTime: U.uTime, uSunV: U.uSunV, uCount: { value: 0 } };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), this.skyMat(LOOK.sky)); this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.scene.add(this.sky);
    const q = this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; this.flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.flatScene = new THREE.Scene(); this.flatScene.add(q);
    const C = () => ({ value: new THREE.Color() }), F = (v = 0) => ({ value: v }), px = { value: new THREE.Vector2() };
    this.uB = { tA: F(null), tD: F(null), uFrom: F(0.9), uSunS: { value: new THREE.Vector3() }, uAsp: F(1) };
    this.mB = pass(`uniform sampler2D tA,tD; uniform float uFrom,uAsp; uniform vec3 uSunS; void main(){ vec3 c=vec3(0.); vec2 o=vec2(.002); c+=min(texture2D(tA,vUv+o).rgb,4.)+min(texture2D(tA,vUv-o).rgb,4.)+min(texture2D(tA,vUv+vec2(o.x,-o.y)).rgb,4.)+min(texture2D(tA,vUv-vec2(o.x,-o.y)).rgb,4.); c*=.25; float m=max(c.r,max(c.g,c.b)); float d=texture2D(tD,vUv).x; vec2 q=(vUv-uSunS.xy)*vec2(uAsp,1.); gl_FragColor=vec4(c*smoothstep(uFrom,uFrom+.5,m), step(.99999,d)*exp(-dot(q,q)*3.)*uSunS.z); }`, this.uB);
    this.uH = { tA: F(null), uDir: { value: new THREE.Vector2() }, uSunS: this.uB.uSunS, uRays: F(1) };
    this.mH = pass(`uniform sampler2D tA; uniform vec2 uDir; uniform vec3 uSunS; uniform float uRays; void main(){ vec4 c=texture2D(tA,vUv)*.227; float a=0.; c+=(texture2D(tA,vUv+uDir*1.38)+texture2D(tA,vUv-uDir*1.38))*.316+(texture2D(tA,vUv+uDir*3.23)+texture2D(tA,vUv-uDir*3.23))*.0703; a=c.a; if(uRays>0.){ vec2 s=(uSunS.xy-vUv)/uRays*.85, p=vUv; a=0.; float w=1.,t=0.; for(int i=0;i<16;i++){ if(float(i)>=uRays) break; a+=texture2D(tA,p).a*w; t+=w; w*=.93; p+=s; } a/=t; } gl_FragColor=vec4(c.rgb,a); }`, this.uH);
    this.uF = { tA: F(null), tD: F(null), tB: F(null), uPx: px, uTime: U.uTime, uNF: { value: new THREE.Vector2(0.12, 900) }, uInk: C(), uInkAmt: F(1), uInkW: F(1.3), uWob: F(0), uPaint: F(0), uPaintR: F(2), uFog: C(), uFogR: { value: new THREE.Vector3() }, uBloom: F(0.5), uRays: F(0), uRayT: C(), uPaper: F(0.1), uPaperT: C(), uGrain: F(0.04), uTone: F(0), uSat: F(1), uCon: F(1), uLift: C(), uVig: F(0.2), uCount: F(0), uSpeed: F(0), uFlash: F(0), uFlashC: C(), uPunch: F(0), uWipe: F(0), uFace: { value: new THREE.Vector2(0.5, 0.5) } };
    this.mF = pass(COMMON + /* glsl */`
uniform sampler2D tA,tD,tB; uniform vec2 uPx,uNF,uFace; uniform float uTime,uInkAmt,uInkW,uWob,uPaint,uPaintR,uBloom,uRays,uPaper,uGrain,uTone,uSat,uCon,uVig,uCount,uSpeed,uFlash,uPunch,uWipe; uniform vec3 uInk,uFog,uFogR,uRayT,uPaperT,uLift,uFlashC;
float iz(vec2 u){ float d=texture2D(tD,u).x; return d>=.999999?0.:(uNF.y-(uNF.y-uNF.x)*d)/(uNF.x*uNF.y); }
vec3 oil(vec2 u,vec2 px){ vec3 b=vec3(0.); float bs=1e9; for(int q=0;q<4;q++){ vec2 s=vec2(q==0||q==3?-1.:1., q<2?-1.:1.); vec3 m=vec3(0.),v=vec3(0.); float n=0.; for(int i=0;i<=3;i++) for(int j=0;j<=3;j++){ if(float(i)>uPaintR||float(j)>uPaintR) continue; vec3 c=min(texture2D(tA,u+vec2(float(i),float(j))*s*px).rgb,vec3(3.)); m+=c; v+=c*c; n+=1.; } m/=n; v=abs(v/n-m*m); float e=v.r+v.g+v.b; if(e<bs){bs=e;b=m;} } return b; }
float dots(vec2 p,float k,float a){ float s=sin(a),c=cos(a); vec2 q=mat2(c,-s,s,c)*p; vec2 g=fract(q)-.5; return smoothstep(-.12,.12,length(g)-sqrt(clamp(k,0.,1.)*.36)); }
void main(){
  vec2 px=1./uPx, u=vUv; float S=uPx.y/900.;
  vec2 fromMid=u-uFace; u=uFace+fromMid*(1.-uPunch*.06);
  vec2 w=u; if(uWob>0.) w+=(vec2(n2(u*vec2(uPx.x/uPx.y,1.)*46.),n2(u*vec2(uPx.x/uPx.y,1.)*46.+31.))-.5)*px*uWob*S*3.;
  vec3 c; vec4 a0=texture2D(tA,w);
  if(uPaint>0.) c=mix(a0.rgb,oil(w,px*S*1.35),uPaint); else c=a0.rgb;
  float blur=uSpeed*.05+uCount*.012; if(blur>.0005){ vec3 s=c; vec2 d=fromMid*blur*smoothstep(.12,.7,length(fromMid)); for(int i=1;i<=6;i++) s+=texture2D(tA,w-d*float(i)/6.).rgb; c=s/7.; }
  if(uCount>.01){ vec2 d=fromMid*uCount*.009; c.r=mix(c.r,texture2D(tA,w+d).r,.8); c.b=mix(c.b,texture2D(tA,w-d).b,.8); }
  float i0=iz(w), z=1./max(i0,1./uNF.y);
  float edge=0.; if(uInkAmt>0.){ float r=uInkW*S*mix(1.,.45,smoothstep(10.,90.,z)); r=max(r,.75); vec2 a=vec2(r,r)*px,b=vec2(r,-r)*px; float i1=iz(w+a),i2=iz(w-a),i3=iz(w+b),i4=iz(w-b); float k=max(abs(i1+i2-2.*i0),abs(i3+i4-2.*i0))/max(i0,max(max(i1,i2),max(i3,i4))+1e-6); float e1=smoothstep(.035,.10,k); float n1=abs(texture2D(tA,w+a).a-texture2D(tA,w-a).a),n4=abs(texture2D(tA,w+b).a-texture2D(tA,w-b).a); float e2=smoothstep(.07,.16,max(n1,n4))*(1.-smoothstep(50.,150.,z))*step(1e-5,i0+max(i1,i2)); edge=max(e1,e2*.85)*uInkAmt; edge*=1.-.75*smoothstep(uFogR.x*1.2,uFogR.y,z); }
  if(i0>0.) c=mix(c,uFog,uFogR.z*smoothstep(uFogR.x,uFogR.y,z));
  c=mix(c,uInk,clamp(edge,0.,1.));
  vec4 b=texture2D(tB,u); c+=b.rgb*uBloom+uRayT*b.a*uRays;
  float L=dot(c,vec3(.3,.59,.11));
  if(uTone>0.){ vec2 g=vUv*uPx/(5.2*S); float d=dots(g,1.-smoothstep(.02,.42,L),.42); c=mix(c,c*.62,(1.-d)*uTone*step(.012,L)); }
  c=mix(vec3(L),c,uSat); 
  if(uCount>.01){ L=dot(c,vec3(.3,.59,.11)); float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/(mx+.001); vec3 g=mix(vec3(L)*vec3(.80,.90,1.12),c*1.12,smoothstep(.55,.8,sa)); vec2 q=vUv*uPx/(7.*S); float d=dots(q,1.-smoothstep(.0,.6,L),.8); g*=mix(1.,.86+.14*d,smoothstep(.4,.8,length(fromMid*vec2(1.2,1.)))); c=mix(c,g,uCount); }
  c=max(c,0.); c=pow(c,vec3(1./2.2)); c=(c-.5)*uCon+.5; c+=uLift*(1.-c);
  float pap=n2(vUv*uPx/(2.3*S))*.5+n2(vUv*uPx/(5.*S)*vec2(1.,3.))*.5; c*=1.-uPaper*(pap*.8-.15); c=mix(c,c*uPaperT,min(1.,uPaper*3.));
  c+=(h21(vUv*uPx+fract(uTime)*91.)-.5)*uGrain; c*=1.-uVig*smoothstep(.35,1.05,length((vUv-.5)*vec2(1.15,1.)*1.5))*(1.+uCount*.9);
  if(uSpeed>.05){ float an=atan(fromMid.y,fromMid.x); float l=n2(vec2(an*26.,floor(uTime*24.)*7.)); c=mix(c,vec3(1.),smoothstep(.80,.95,l)*smoothstep(.34,.75,length(fromMid))*uSpeed*.55); }
  c=mix(c,uFlashC,uFlash);
  if(uWipe>0.){ float d=length((vUv-uFace)*vec2(uPx.x/uPx.y,1.)); float r=(1.-uWipe)*1.4; float hole=smoothstep(r-.004,r+.004,d); c=mix(c,vec3(.075,.06,.09),hole); c=mix(c,vec3(1.,.97,.9),smoothstep(.02,.016,abs(d-r-.02))*step(uWipe,.995)); }
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`, this.uF);
    this.particles = new Bits(this); this.lamps = []; this.resize(); addEventListener('resize', () => this.resize());
  }
  skyMat(glsl) { return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: this.skyU, vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*100.,1.); gl_Position=p.xyww; }`, fragmentShader: COMMON + `varying vec3 vD; uniform vec3 uUp,uSunV; uniform float uTime,uCount;\n${glsl}\nvoid main(){ gl_FragColor=vec4(max(sky(normalize(vD),uUp,uTime),vec3(0.)),0.); }` }); }
  setLook(l = {}) {
    const k = this.look = { ...LOOK, ...l }; for (const [n, m] of Object.entries(QUIET)) k[n] *= m; const c = (u, h) => u.value.set(h); this.sky.material.dispose(); this.sky.material = this.skyMat(k.sky);
    U.uMode.value = k.mode; c(U.uSunT, k.sun); c(U.uShadeT, k.shade); c(U.uBounce, k.bounce); U.uSoft.value = k.soft; U.uWrap.value = k.wrap; c(U.uWarm, k.warm); U.uWarmth.value = k.warmth; U.uHatch.value = k.hatch; c(U.uHatchInk, k.hatchInk); U.uHatchAmt.value = k.hatchAmt; c(U.uRim, k.rim); U.uRimAmt.value = k.rimAmt; U.uRimPow.value = k.rimPow; U.uBrush.value = k.brush;
    const f = this.uF; c(f.uInk, k.ink); f.uInkAmt.value = k.inkAmt; f.uInkW.value = k.inkWide; f.uWob.value = k.wobble; f.uPaint.value = this.T.paint ? k.paint : 0; f.uPaintR.value = this.T.paint; c(f.uFog, k.fog); f.uFogR.value.set(k.fogNear, k.fogFar, k.fogMax); f.uBloom.value = k.bloom; this.uB.uFrom.value = k.bloomFrom; f.uRays.value = k.rays; c(f.uRayT, k.rayTint); f.uPaper.value = k.paper; f.uPaperT.value.set(k.paperTint).convertLinearToSRGB(); f.uGrain.value = k.grain; f.uTone.value = k.tone; f.uSat.value = k.sat; f.uCon.value = k.contrast; f.uLift.value.set(k.lift).convertLinearToSRGB(); f.uVig.value = k.vignette; this.sun.shadow.radius = k.shadowSoft;
  }
  resize(w = innerWidth, h = innerHeight) {
    this.w = w; this.h = h; const k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(this.T.px / (w * h))) * this.scale; this.gl.setPixelRatio(1); const W = this.W = Math.max(2, Math.round(w * k)), H = this.H = Math.max(2, Math.round(h * k)); this.gl.setSize(W, H, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    for (const t of [this.A, this.B, this.C]) t?.dispose(); this.A?.depthTexture?.dispose(); const d = new THREE.DepthTexture(W, H); d.type = THREE.UnsignedIntType; this.A = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.T.msaa, depthTexture: d }); const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.B = new THREE.WebGLRenderTarget(W >> 2, H >> 2, o); this.C = new THREE.WebGLRenderTarget(W >> 2, H >> 2, o); this.uF.uPx.value.set(W, H); this.uB.uAsp.value = w / h;
  }
  /** three seconds of late frames and it draws fewer pixels; long good runs win them back */
  pace(ms) { this.ms = ease(this.ms ?? 16, ms, 1.2, ms / 1000); this.late = (this.late ?? 0) + (this.ms > 21 ? ms : this.ms < 14 ? -ms * 0.4 : 0); if (this.late > 2200 && this.scale > 0.55) { this.scale *= 0.87; this.late = 0; this.resize(); } else if (this.late < -9000 && this.scale < 1) { this.scale = Math.min(1, this.scale * 1.08); this.late = 0; this.resize(); } this.late = clamp(this.late, -9001, 2201); }
  /** a hole in whatever stands between the camera and p. r metres wide, 0 shuts it */
  cutaway(p, up, r) { U.uCutP.value.copy(p); U.uCutU.value.copy(up); U.uCutR.value = r; }
  draw(m) { this.quad.material = m; this.gl.render(this.flatScene, this.flat); }
  aim(cam = this.cam) {
    const k = this.look, t = k.sunTilt; if (k.sunFixed) U.uSunV.value.set(...t).normalize(); else { const r = V().crossVectors(this.fwd, this.up).normalize(); const s = V().addScaledVector(r, -t[0]).addScaledVector(this.up, t[1]).addScaledVector(this.fwd, t[2]).normalize(); U.uSunV.value.lerp(s, this.sunSet ? 0.04 : 1).normalize(); this.sunSet = true; }
    const s = this.sun, texel = 52 / this.T.shadow; s.target.position.copy(this.focus); const v = U.uSunV.value; s.position.copy(this.focus).addScaledVector(v, 70); if (Math.abs(v.y) > 0.95) s.up?.set(1, 0, 0); void texel;
    const q = V().copy(cam.position).addScaledVector(v, 500).project(cam); this.uB.uSunS.value.set(q.x * 0.5 + 0.5, q.y * 0.5 + 0.5, q.z < 1 && q.z > -1 ? 1 : 0); this.skyU.uUp.value.copy(this.up); this.skyU.uCount.value = this.count;
  }
  render(cam = this.cam) {
    const g = this.gl, f = this.uF, L = this.look; g.info.reset(); this.aim(cam); this.particles.face(cam); f.uCount.value = this.count; f.uSpeed.value = this.speed; f.uFlash.value = this.flash; f.uFlashC.value.copy(this.flashC).convertLinearToSRGB(); f.uPunch.value = this.punch; f.uWipe.value = this.wipe; f.uNF.value.set(cam.near, cam.far);
    g.setRenderTarget(this.A); g.clear(); g.render(this.scene, cam);
    const u = this.uB; u.tA.value = this.A.texture; u.tD.value = this.A.depthTexture; g.setRenderTarget(this.B); this.draw(this.mB); const h = this.uH; h.tA.value = this.B.texture; h.uDir.value.set(1.6 / this.B.width, 0); h.uRays.value = L.rays > 0 && this.uB.uSunS.value.z > 0 ? this.T.rays : 0; g.setRenderTarget(this.C); this.draw(this.mH); h.tA.value = this.C.texture; h.uDir.value.set(0, 1.6 / this.B.height); h.uRays.value = 0; g.setRenderTarget(this.B); this.draw(this.mH);
    f.tA.value = this.A.texture; f.tD.value = this.A.depthTexture; f.tB.value = this.B.texture; g.setRenderTarget(null); this.draw(this.mF);
  }
  /** photograph the scene into a 2D canvas. cam: a camera, or {from:Vector3, look:Vector3, fov, up} */
  snap(canvas, shot) {
    const c = shot.isCamera ? shot : new THREE.PerspectiveCamera(shot.fov ?? 45, 1, 0.12, 900); if (!shot.isCamera) { c.up.copy(shot.up ?? this.up); c.position.copy(shot.from); c.lookAt(shot.look); if (shot.roll) c.rotateZ(shot.roll); } c.aspect = this.w / this.h; const ar = canvas.width / canvas.height, big = this.w / this.h; const f0 = c.fov; if (ar > big) c.fov = 2 * Math.atan(Math.tan((f0 * Math.PI) / 360) * (ar / big)) * 180 / Math.PI; c.updateProjectionMatrix(); c.updateMatrixWorld();
    const cut = U.uCutR.value; U.uCutR.value = 0; const s = [this.speed, this.count, this.wipe, this.flash, this.punch]; this.speed = this.count = this.wipe = this.flash = this.punch = 0; const fo = this.focus.clone(); if (shot.look) this.focus.copy(shot.look); this.sunSet = false; this.render(c); [this.speed, this.count, this.wipe, this.flash, this.punch] = s; this.focus.copy(fo); this.sunSet = false; U.uCutR.value = cut;
    const W = this.W, H = this.H; let sw = W, sh = W / ar; if (sh > H) { sh = H; sw = H * ar; } canvas.getContext('2d').drawImage(this.gl.domElement, (W - sw) / 2, (H - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
  }
  clear() { for (const o of [...this.scene.children]) if (![this.sun, this.sun.target, this.sky, this.particles.mesh].includes(o)) { this.scene.remove(o); o.traverse?.((q) => { if (q.geometry && !q.userData.keep) q.geometry.dispose(); if (q.material && q.material !== shared && !q.userData.keep) { q.material.map?.dispose(); q.material.dispose(); } }); } this.particles.clear(); this.lamps = []; this.sunSet = false; }
}

// ------------------------------------------------------------------ bits: paper scraps, dust, sparks, stars, ink. One draw call
const KIND = { dot: 0, scrap: 1, star: 2, puff: 3, spark: 4, ink: 5, ring: 6, tri: 7 };
export class Bits {
  constructor(stage, n = 420) {
    this.n = n; this.i = 0; const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv);
    this.at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.co = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.ax = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); for (const a of [this.at, this.co, this.ax]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iAt', this.at); g.setAttribute('iCo', this.co); g.setAttribute('iAx', this.ax); g.instanceCount = n;
    this.p = Array.from({ length: n }, () => ({ life: 0, max: 1, p: V(), v: V(), g: V(), size: 0.1, grow: 0, drag: 0, spin: 0, a: 0, kind: 0, c: new THREE.Color() }));
    this.u = { uR: { value: V() }, uU: { value: V() } };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, vertexShader: `attribute vec4 iAt,iCo,iAx; uniform vec3 uR,uU; varying vec2 vU; varying vec4 vC; varying float vK; void main(){ vU=uv*2.-1.; vC=iCo; vK=floor(iAx.x+.5); float s=sin(iAx.y),c=cos(iAx.y); vec2 q=vec2(position.x*iAx.z,position.y); q=mat2(c,-s,s,c)*q; if(vK==1.) q.x*=cos(iAx.y*1.7); vec3 w=iAt.xyz+(uR*q.x+uU*q.y)*iAt.w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: COMMON + `varying vec2 vU; varying vec4 vC; varying float vK; void main(){ float K=floor(vK+.5); float r=length(vU),a=atan(vU.y,vU.x),k; if(K==0.) k=1.-r; else if(K==1.) k=1.; else if(K==2.) k=.45+.4*cos(a*5.)-r; else if(K==3.) k=.72+.16*sin(a*5.+vC.a*9.)-r-(1.-vC.a)*.5*n2(vU*3.+vC.a*4.); else if(K==4.) k=(1.-abs(vU.x))*(1.-abs(vU.y)*1.)-.12; else if(K==5.) k=.55+.35*n2(vec2(a*3.,2.))+.2*sin(a*9.)-r; else if(K==6.) k=.14*vC.a-abs(r-.82); else k=1.-abs(vU.x)*1.1-(vU.y*.5+.5); if(k<0.) discard; gl_FragColor=vec4(vC.rgb,.5+K*.05); }` });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.userData.keep = true; stage.scene.add(this.mesh);
  }
  clear() { this.p.forEach((q) => (q.life = 0)); this.write(); }
  /** emit('scrap', at, {n, speed, dir, spread 0-1, size, life, color or [colors], grav:Vector3, drag, grow, glow}) */
  emit(kind, at, { n = 8, speed = 4, dir = null, spread = 1, size = 0.16, life = 0.6, color = '#ffffff', grav = null, drag = 1.5, grow = 0, spin = 6, glow = 1, long = 1 } = {}) { n = Math.ceil(n * 0.55); for (let i = 0; i < n; i++) { const q = this.p[(this.i = (this.i + 1) % this.n)], c = Array.isArray(color) ? color[(Math.random() * color.length) | 0] : color; q.kind = KIND[kind] ?? 0; q.p.copy(at); q.v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.4 + Math.random() * 0.9) * (dir ? spread : 1)); if (dir) q.v.addScaledVector(dir, speed * (0.6 + Math.random() * 0.6)); grav ? q.g.copy(grav) : q.g.set(0, 0, 0); q.size = size * (0.6 + Math.random() * 0.8); q.max = q.life = life * (0.6 + Math.random() * 0.7); q.drag = drag; q.grow = grow; q.spin = (Math.random() - 0.5) * 2 * spin; q.a = Math.random() * 6.28; q.long = long; q.c.set(c).multiplyScalar(glow); } }
  step(dt) { for (const q of this.p) if (q.life > 0) { q.life -= dt; q.v.addScaledVector(q.g, dt).multiplyScalar(Math.exp(-q.drag * dt)); q.p.addScaledVector(q.v, dt); q.a += q.spin * dt; q.size += q.grow * dt; } this.write(); }
  write() { this.p.forEach((q, i) => { const k = q.life > 0 ? q.life / q.max : 0, s = k > 0 ? q.size * (q.kind === 3 || q.kind === 6 ? 1 : Math.min(1, k * 2.5)) : 0; this.at.setXYZW(i, q.p.x, q.p.y, q.p.z, s * 2); this.co.setXYZW(i, q.c.r, q.c.g, q.c.b, k); this.ax.setXYZW(i, q.kind, q.a, q.long ?? 1, 0); }); this.at.needsUpdate = this.co.needsUpdate = this.ax.needsUpdate = true; }
  face(cam) { cam.updateMatrixWorld(); this.u.uR.value.setFromMatrixColumn(cam.matrixWorld, 0); this.u.uU.value.setFromMatrixColumn(cam.matrixWorld, 1); }
}
/** a flat strip that follows a point: dash trails, projectile tails. push(p, side) each step */
export class Trail {
  constructor(stage, { n = 22, wide = 0.3, color = '#fff', glow = 1.2 } = {}) { this.n = n; this.wide = wide; this.pts = []; const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage)); const ix = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix); this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(color).multiplyScalar(glow) } }, vertexShader: 'void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor=vec4(c,.5); }' })); this.mesh.frustumCulled = false; stage.scene.add(this.mesh); }
  color(c, glow = 1.2) { this.mesh.material.uniforms.c.value.set(c).multiplyScalar(glow); }
  /** side: which way the strip is wide. on=false lets it run out */
  push(p, side, on = true) { if (on) this.pts.unshift([p.clone(), side.clone()]); else this.pts.pop(); if (this.pts.length > this.n) this.pts.pop(); const A = this.g.attributes.position, m = this.pts.length; this.mesh.visible = m > 1; for (let i = 0; i < this.n; i++) { const q = this.pts[Math.min(i, m - 1)] ?? [p, side], w = this.wide * (i < m ? 1 - i / m : 0); A.setXYZ(i * 2, q[0].x + q[1].x * w, q[0].y + q[1].y * w, q[0].z + q[1].z * w); A.setXYZ(i * 2 + 1, q[0].x - q[1].x * w, q[0].y - q[1].y * w, q[0].z - q[1].z * w); } A.needsUpdate = true; }
}
