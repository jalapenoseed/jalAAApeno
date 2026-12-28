# The look

## Styles

| Name | What changes | Also do by hand |
|---|---|---|
| `snes` | 224 lines, 12 shades a channel, dither, no relief | fewer colours, big readable shapes, fixed camera. For real slices use the included `sprite-stack.js` renderer |
| `ps1` | 240 lines, 32 shades, dither, no relief, no occlusion | short fog, `cells` 60 to 90, few props |
| `ps2` | 448 lines, faint relief, soft glow | plain interiors, strong colour per place |
| `ps3` | 720 lines, full relief, muted colour, heavier vignette | wet ground, haze, one warm lamp |
| `ps5` | everything on | more variety, close detail where the player stops |
| `bodycam` | first person, bent lens, slow exposure, noise, walking sway, time stamp | plain daylight, ordinary places, no music, hard echoing sound |

These are looks. They are not a claim about any console.

## The base, in order

1. **Scale.** Real sizes. Most "cheap" pictures are a size problem.
2. **Light.** Linear HDR, a sky worked out from scattering, sun and ambient from that same sky, metered exposure, AgX tone mapping. Built in: choose `hour`, `haze`, `cover`, `turn`.
3. **Surfaces.** Slope, roughness, shade between grains, large-scale variation, wear by cause.
4. **Contact.** Occlusion, shadows that are sharp at the foot and soft far away, dirt at the base of walls.
5. **Air.** Height fog in the sky's own colour, dust the sun shines through.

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
| 10 Dust in the air | `stage.fog.dust` |
| 11 Shafts of sun | the same pass, seen when something blocks the sun |
| 12 Motion blur | built in, the player stays sharp |

Others: rim light on cloth is `sheen`, light patterns under water and wet shores come with `water`, snow and rain are `uSnow` and `uWet`.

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
| Toys | wrong size, one tint | real metres, three tints |
| Floating | no contact | sink it 5 cm, `dirt`, grass or stones round the base |
| Wallpaper | one tile repeated | `over`, larger `size`, break it with props |
| Grey soup | haze too high, sun behind a cloud | `haze` under 3, move `turn` |
| Everybody a twin | same build | `tall`, `wide`, `age`, coat or hat |
| Dead | nothing moves | `Cloth`, `sway`, smoke, a fire, one animal |
