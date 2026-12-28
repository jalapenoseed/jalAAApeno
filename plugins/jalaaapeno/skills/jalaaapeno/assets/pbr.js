// Three.js r170. Load a locally hosted material.json produced by scripts/pbr.py.
// Geometry needs UV0. For a glTF mesh pass { gltf: true }.
import * as THREE from 'three';

export async function loadPBR(url, { spanMeters, gltf = false, renderer } = {}) {
  const base = new URL(url, document.baseURI);
  const response = await fetch(base);
  if (!response.ok) throw new Error(`PBR manifest ${base} returned ${response.status}`);
  const info = await response.json();
  const pair = v => Array.isArray(v) && v.length === 2 && v.every(x => Number.isFinite(x) && x > 0);
  if (info.format !== 'jalaaapeno-pbr-1' || !pair(info.sizeMeters) || typeof info.tile !== 'boolean')
    throw new Error('Invalid PBR manifest');
  const span = spanMeters ?? info.sizeMeters;
  if (!pair(span) || (!info.tile && spanMeters != null))
    throw new Error('Use a positive [width, height] for tiles only. Omit spanMeters for unique UVs.');
  const urls = ['baseColor', 'normalGL', 'orm'].map(name => {
    const filename = info.maps?.[name];
    if (typeof filename !== 'string' || !/^[\w-]+\.png$/.test(filename))
      throw new Error(`Missing or invalid PBR map ${name}`);
    return new URL(filename, base).href;
  });
  const loader = new THREE.TextureLoader();
  const textures = [];
  const anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1;
  try {
    // Load all concurrently, retaining successful textures for cleanup if any fail.
    const results = await Promise.allSettled(urls.map(src => loader.loadAsync(src)));
    for (const r of results) if (r.status === 'fulfilled') textures.push(r.value);
    const failure = results.find(r => r.status === 'rejected');
    if (failure) throw failure.reason;
    for (const [i, tex] of textures.entries()) {
      tex.colorSpace = i === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.flipY = !gltf;
      tex.anisotropy = anisotropy;
      if (info.tile) {
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(span[0] / info.sizeMeters[0], span[1] / info.sizeMeters[1]);
      }
      tex.needsUpdate = true;
    }
    const [map, normalMap, orm] = textures;
    const material = new THREE.MeshStandardMaterial({
      map, normalMap, aoMap: orm, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1
    });
    material.userData.pbr = info;
    const release = () => {
      for (const t of textures) t.dispose();
      material.removeEventListener('dispose', release);
    };
    material.addEventListener('dispose', release);
    return material;
  } catch (error) {
    for (const t of textures) t.dispose();
    throw error;
  }
}
