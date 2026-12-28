# From references to original materials

Run this pass for both full objects and modular kits. Build new maps per project. Keep the creator's private libraries, third-party reference pixels, source scans, account URLs and generated project textures out of the distributed skill. Ship only cleared game assets with the game.

## Gather evidence before generating

1. Name the object, scale, camera distance, era, manufacturing method, climate and history of use. Pick a repeatable unit such as the width of one oak plank. Decide what must change the silhouette, what needs relief and what can be a color change.
2. Gather several independent sources per question from permitted image search, museum or maker catalogs, open scans, approved project references or your own captures. Aim for 8–20 useful views per hero family, including comparable objects. Follow a clue into a second search. A copper hinge suggests searches for cast strap edges, verdigris under rivets and clean metal in worn contact arcs. Record dimensions, observations and uncertainties. If sources are unavailable, generate and label concept views as estimates, then validate against real observations when available.
3. Keep a private project ledger with source ID, origin, license, permitted use, viewpoint, scale cue, observation, confidence, generation settings and output ID. Record attributions in game credits where required. Keep research outside all build roots. Use observation notes to design fresh shapes and patterns. Feed pixels to generators or bake from sources only when permitted.

| Views to seek or generate | What to extract |
|---|---|
| Orthographic front, back, both sides, top, underside and an assembled three-quarter view | Common origin, proportions, mounting holes, seams and interfaces. Correct perspective before measuring. |
| Exploded views, edges, cross-sections, hardware and hidden faces | Which parts detach, overlap, flex or need collision. Draw missing views from the same measured blockout. |
| Straight-on diffuse details, oblique raking light from opposing directions, macro with scale | Grain spacing, pore depth, chip direction, roughness transitions. Separate dark pigment from holes. |
| Dry, wet, clean, worn, full sunlight and shadow | Which highlights move, which deposits stay, where rain runs and what hands actually touch. |
| Height, normal, bump, curvature, occlusion and roughness examples, if available | Expected feature size, orientation and relationships between channels. Never infer physical height from brightness alone. |
| Calibrated multiview capture, photogrammetry, depth or Gaussian splats when useful | Orbit for parallax and check silhouettes against measured anchors. Verify hidden faces with other evidence. Splats capture view-dependent appearance. Build clean geometry, UVs and collision separately. |

## Author one consistent set

- Make a neutral scale blockout and a contact sheet with fixed axes, framing and color. Lock major landmarks. Compare the side silhouettes against the front and the assembled result. Generate tighter sheets for each unresolved junction, material and wear detail.
- **Modular** — choose grid spacing, shared pivots, socket names, units and UV density. Define reusable tile fields, trim strips and local decals. Keep mating edges aligned through all variations. Assemble straight, corner, mirrored, transition and end pieces under grazing light. Check moving parts at both limits.
- **Whole** — keep a single local coordinate system. Unwrap with deliberate seams, padded islands and consistent texel density. Bake high-to-low normals with the target tangent basis on curved or complex shapes. Use the packer below for height-derived relief on uniformly scaled UVs. Preserve authored high-to-low normals separately when needed.
- Ask the available image tool to generate an original seamless, orthographic, evenly lit sRGB base color with no baked shadows, highlights, labels or perspective. Supply measurements, several observations and the approved layout. Use the same geometry, masks and seed for every data map. Prefer a material graph or sculpt for relief. Independently generated “matching” pictures drift. Without an image tool use a seeded periodic graph or extend `SURFACES` with measured frequencies and the same cause masks.
- For example, for a 2 m limestone floor generate a unique staggered joint pattern at 40 cm intervals. Lower joints by 6 mm, break the edges by 1–2 mm and add fine pits as bump. Reuse the joint mask for trapped dust. Polish only the traffic path with a separate roughness mask. Compare to the reference measurements and adjust. Keep reflected light and cast shadows in the renderer.

## Pack and connect

Use Python 3.9+ with NumPy and Pillow. Author matching dimensions. Begin with a 512 px test, then budget by on-screen coverage. Keep only these freshly authored inputs in a project work directory.

| Filename | Encoding and purpose |
|---|---|
| `albedo.png` | Required opaque RGB8 sRGB, no lighting |
| `height.png` | Required grayscale linear 8 or 16 bit, white high. Black to white spans `--relief-mm`. Use constant height for flat surfaces. |
| `bump.png` | Optional grayscale fine detail. Pass its full range in `--bump-mm`. It only affects normals. |
| `ao.png`, `roughness.png`, `metalness.png` | Optional grayscale linear 8 or 16 bit. White means unoccluded, rough, metallic respectively. Defaults are 1, 0.65 and 0. Override the latter two via `--roughness` and `--metalness`. |

Run from the game folder, substituting the actual skill path. Use a fresh destination. Width and height are metres across one UV square.

```sh
python3 <skill>/scripts/pbr.py work/stone public/stone --size 2 2 --relief-mm 8 --strict-seams
```

For a single UV layout replace `--strict-seams` with `--unique` and pad the islands before generating normals. Default tiles use wraparound gradients. Inspect any flagged edges in `material.json`, offset the source by half a tile, fix all affected masks together, then repack. The edge heuristic may flag intentional strong joints and cannot detect every repeated pattern.

```js
import { loadPBR } from './pbr.js';
const stone = await loadPBR('./public/stone/material.json', { spanMeters: [4, 2] });
floorMesh.material = stone; // UV0 spans 0–1 across a 4 m × 2 m floor
```

For imported glTF UVs pass `gltf: true`. Omit `spanMeters` on unique layouts or if the UVs already control repetition. Optionally pass the Three.js renderer as `renderer` for anisotropy. Reuse materials and call `stone.dispose()` once after all users release them. Serve the JSON and PNGs beside the build over HTTP. The JS bundler does not inline external textures. For a strict single-file handoff embed the assets explicitly or use the procedural material fallback and disclose it.

- **Three.js / Blender / glTF** — use BaseColor as sRGB. Feed NormalGL through a tangent normal input and ORM as non-color data. Split red for occlusion, green for roughness, blue for metalness. In Blender keep occlusion separate from base color for export. The Three.js helper uses bump relief via normals, with no automatic displacement.
- **Unreal** — import NormalDX with normal compression and no additional green flip. Disable sRGB for ORM and height. Wire the same three ORM channels.
- **Other engines** — follow the target shader's normal convention and repack channels when required. Convert roughness to smoothness only where expected. Height.png is normalized 16-bit relief. Scale by `reliefMeters` in engine units. If geometry already carries the large relief, remove that contribution from shading normals to avoid doubling it.

Check a 3×3 tile, sphere, bevel and assembled asset with moving light at noon and dusk, then in motion and at the lowest target resolution. Look for green-channel inversions, seams in mip levels, floating dirt, highlights frozen into color, moiré and obvious repetition. Compare before and after with the same framing and report assumptions, peak texture memory and any missing tests.
