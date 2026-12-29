# The look

For a specific symptom, [choose techniques](graphics.md) using the active renderer, art direction and target device. Use the [field guide](graphics-catalog.md) for definitions and tests. The browser kit supports a subset of the techniques in the catalog.

## Styles

| Name | What changes | Also do by hand |
|---|---|---|
| `snes` | 224 lines, 12 shades a channel, dither, no relief | fewer colours, big readable shapes, fixed camera. For real slices use the included `sprite-stack.js` renderer |
| `ps1` | 240 lines, 32 shades, dither, no relief, no occlusion | short fog, `cells` 60 to 90, few props |
| `ps2` | 448 lines, faint relief, soft glow | plain interiors, strong colour per place |
| `ps3` | 720 lines, full relief, muted colour, heavier vignette | wet ground, haze, one warm lamp |
| `ps5` | everything on | more variety, close detail where the player stops |
| `bodycam` | first person, bent lens, slow exposure, noise, walking sway, time stamp | plain daylight, ordinary places, no music, hard echoing sound |

Treat these as renderer presets. They establish neither console performance nor asset quality. [Check the playable scene against its art target](art-direction.md) before tuning the grade.

## The base, in order

1. **Scale.** Real sizes. Most "cheap" pictures are a size problem.
2. **Light.** Linear HDR, a sky worked out from scattering, sun and ambient from that same sky, metered exposure, AgX tone mapping. Built in: choose `hour`, `haze`, `cover`, `turn`.
3. **Surfaces.** Slope, roughness, shade between grains, large-scale variation, wear by cause.
4. **Contact.** Occlusion, shadows that are sharp at the foot and soft far away, dirt at the base of walls.
5. **Air.** Height fog in the sky's own colour, dust the sun shines through.

## Six rendering checks

Use the [Game Feel visual pass](game-feel.md#visual-pass) on the actual game. For the Three.js kit, let `stage = G.stage`. Compare one control at a time at the same internal resolution, exposure and camera position.

| Layer | Where to work in the kit |
|---|---|
| Instancing — 12 Models | In `world.grow`, reuse one placement list per model. Add `K.scatter(geometry, material, spots)` to the scene for each compatible part. A tree with separate bark and leaves counts once per placement. Retain its collider. Compare 12 distinct models with individual draws at the same transforms. |
| PBR Materials (Physically Based Rendering) | Use `K.surface` for procedural surfaces or [author and pack new maps](materials.md) and call `loadPBR` from `assets/pbr.js` on geometry with UV0. Use `stage.show('clay')` to inspect the form, then `stage.show('final')` to check reflections and roughness. |
| Sun Shadows | Use `stage.setSky` for the sun direction. Keep `stage.focus` near the action. Inspect `castShadow` and `receiveShadow`, then tune `stage.shadowSize` and `stage.sun.shadow.normalBias` while panning across contacts. |
| Dust Particles | Trigger `G.puffs.emit(point, options)` from dry contacts. Tune count, size, drift and fade. Check the wet branch of `Game.footstep` separately. For an isolated comparison, suppress just the dry burst so splashes and sparks remain. |
| Volumetric Light | The half-resolution air pass samples the sun shadow map. In the browser sample, `Game.draw` eases `stage.fog.dust` toward `stage.look.dust` with an indoor multiplier. Adjust the latter for sustained changes. Set it to zero and allow the transition to settle to isolate shafts while keeping particles. |
| Color Grade | After selecting a style, compare `stage.grade` against white tint, contrast 1 and saturation 1. Keep AgX active once. Compare the HUD and the darkest part of the route at the same exposure. |

To check the kit in isolation, run `node <skill>/scripts/visuals.mjs` from a project with Three.js r170, Playwright Core and Chrome. Set `CHROME` to the executable if needed. Append a new directory name to save seven comparison frames. The scene generates 12 distinct shapes with four placements each. It checks that instancing reduces draw calls while preserving the picture, then measures pixel changes with each of the other five layers isolated. Draw counts cover every pass, including shadow maps. Record the game's own counts and frame times separately.

## The twelve-step ladder

Add one at a time and take the same picture before and after.

| Step | In the kit |
|---|---|
| 1 Plain blocks | `stage.show('clay')` |
| 2 Reference-based materials | Compare multiple approved photos or scans. Author new maps using the materials guide, or write a project-specific `SURFACES` definition |
| 3 Metal flake paint | `surface('paint', { flake: true })` |
| 4 Cloth | `Cloth` |
| 5 Reflections | `water()` mirrors the scene, everything else reflects the sky |
| 6 Displacement | `height`, `boulder`, carved `body()` |
| 7 Light through leaves | `surface('turf', { thin: true, thru })`, skin has its own |
| 8 Soft shadows | built in |
| 9 Splashes | `G.puffs.emit(…)`, steps in water do it already |
| 10 Dust particles | `G.puffs.emit(…)` for motes and dry contacts |
| 11 Shafts of sun | `stage.fog.dust` for scattering through shadowed air |
| 12 Motion blur | built in, the player stays sharp |

Others: rim light on cloth is `sheen`, light patterns under water and wet shores come with `water`, rain uses `uWet` and a distant dusting uses `uSnow`. For winter ground, use [Snow and ice](snow.md) to test depth, contact, light and weather together.

## Budgets

| | High | Medium | Phone |
|---|---|---|---|
| Pixels drawn | 2.6 M | 1.5 M | 0.9 M |
| Shadow map | 2048 | 1536 | 1024 |
| Grass clumps | 42,000 | 24,000 | 11,000 |
| Dust steps | 14 | 10 | 6 |

`check.mjs` prints triangles and draw calls, all passes together. Aim for under 4 million and 600 on medium, half of that on a phone. If it is over: fewer people at once, `scatter` in place of single meshes, smaller `cells`, no `water`. The game lowers its own resolution when frames come late.

## When it still looks cheap

| You see | Cause | Do |
|---|---|---|
| Plastic | even roughness | `rough: [high, low]`, `dirt` |
| Toys | uniform bevels, weak anatomy, wrong scale | check proportions and working joints against references, vary edge widths and surface response |
| Floating | lost contact | match support height, pivot, collision, foot plants and shadows on the actual route |
| Wallpaper | one tile repeated | `over`, larger `size`, break it with props |
| Grey soup | haze too high, sun behind a cloud | `haze` under 3, move `turn` |
| Everybody a twin | same build | `tall`, `wide`, `age`, coat or hat |
| Dead | nothing moves | `Cloth`, `sway`, smoke, a fire, one animal |
