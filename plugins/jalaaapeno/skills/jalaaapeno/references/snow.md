# Snow and ice

Use **SNOW** for a focused request or as part of a winter build. Pick the effects the player can see, hear or touch. Preserve the intended genre, medium and controls. For a lookup, use the **Snow** collection in [the field guide](graphics.html) or run `node scripts/graphics.mjs snow --limit 12` from the skill folder. For a review, describe the visible failure and how to reproduce it.

## Start with one crossing

Choose a scale and a repeatable contact. Examples include a boot on a step, a tire on a road, a landing in powder and a ski edge crossing a shaded drift. Get references for a wide slope in side light, sheltered ground, close grains, a fresh track and a repeated one. Match the [material workflow](materials.md). Put the applicable states and comparisons on the [production board](production-board.md).

Keep a common source of surface height, loose depth and compaction. Sample it for contact, motion, the mesh, spray and sound. Trigger the crunch once when the foot takes weight. Crossfade from soft displacement to a sharper scrape when packed. Change drag or grip only where the design calls for it. A portrait game might need just a silhouette and lasting marks. An audio game can distinguish loose and packed footsteps without a renderer.

## Build the layers

The numbers link each decision to a definition, a test and a source in the [catalog](graphics-catalog.md).

| Layer | Direction | Evidence |
|---|---|---|
| Skylight (250) | Balance a cool sky contribution against the direct sun. Lock exposure while tuning. | A shaded groove stays readable and sunlit snow retains detail. |
| Snowdrifts (513) | Shape broad asymmetric banks along the prevailing wind. Place sheltered deposits behind obstacles and thinner cover on exposed crests. | Rotate the wind and check the lee side. Look across the silhouette. |
| Accumulation (514) | Add measured depth over time. Use a cover mask for roofs and retention on ledges. | An exposed marker sinks relative to the surface while a sheltered one stays clear. |
| Deformation (515) | Sweep contacts along their actual paths. Compact loose snow and push a fraction out into soft banks. | Two ski edges remain distinct through a turn. A second pass sinks less. |
| Subsurface scattering (054) | Compare a translucent lip in backlight with compacted snow. Use the target renderer's scattering model or approximate short light paths with a restrained wrap term. | Show the change in backlight. Preserve contact shadows. |
| Crystal grains (516) | Anchor fine variations to terrain coordinates. Filter them as the camera pulls away. | Close grains have a scale. The far slope stays quiet in motion. |
| Glints (517) | Align a few crystal facets with sun and viewer. Suppress them in shadow. | A still view stays still. A small sidestep reveals different flashes. |
| Powder (518) | Scale brief contact spray by displaced loose volume and velocity. Let clumps drop and fine mist drift. | Packed or bare ground produces less or no spray. |
| Snowfall (519) | Give flakes depth, fall speed, wind and a surface to land on. Separate visual particle counts from the accumulation rate. | Changing the particle budget leaves the deposited depth unchanged. |
| Spindrift (520) | Peel a low plume from exposed crests in gusts. Carry it downwind independently of falling flakes. | A gust over loose snow works under clear skies. A lull lets the plume settle. |
| Refill (521) | Spend incoming precipitation or transport existing loose snow into tracks. Keep depressions in calm, dry air. | Compare a dry replay with a storm. Watch the edges soften before the track disappears. |
| Ice halo (522) | For airborne ice crystals and a visible sun, use a faint ring about 22 degrees from the sun with a reddish inner edge. Mask it behind the horizon and terrain. | Look up, change field of view, then remove the crystal layer. The ring follows the light and disappears when disabled. |

## Browser integration

Serve `assets/` over HTTP and open [snow.html](../assets/snow.html). It uses Three.js r170 from a CDN. Drag to carve. **Still** holds a track, **Wind** moves loose snow without precipitation and **Refill** accelerates snowfall to 16 mm/s for 12 simulated seconds. **Look up** frames the halo in clear weather. **Reset** restores the seeded pass.

For a custom scene copy [snow.js](../assets/snow.js), [snowpack.js](../assets/snowpack.js) and [snow-air.js](../assets/snow-air.js) together. Import Three.js as `three`. Use a directional sun and a sky environment. The [browser kit](kit.md) already provides both. In a bare scene without environment lighting, try `skylight: 1.5` to add one hemisphere light. Keep the patch at the origin, Y up, in metres. Replace the matching section of terrain so there is only one contact surface.

```js
import { createSnow } from './snow.js';

const snow = createSnow({
  size: 12, segments: 160, depth: .35, seed: 42, wind: [5, 1],
  ground: (x, z) => .15 * Math.sin(x + z * .4),
  exposure: (x, z) => x < -4 && z < -3 ? 0 : 1
});
stage.scene.add(snow.object);

// One event per weighted contact. The return value is disturbed volume in m³.
function plant(x, z, vx, vz) {
  const loose = snow.stamp(x, z, { radius: .16, pressure: .7, vx, vz });
  return { ...snow.sample(x, z), loose };
}

function tick(dt, airborneIce) {
  snow.setHalo(stage.dir, airborneIce && !stage.night ? .5 : 0);
  snow.step(dt, { wind: [0, 0], snowfall: 0 });
  stage.render(dt);
}
```

- `sample(x,z)` returns `{height,depth,packed}` on the rendered triangles. Hold moving actors inside the square. Outside samples clamp to its edges and stamps outside do nothing. Exposure is a fixed 0–1 catch mask. Set it from the actual shelter and slope layout.
- Set `radius` in metres and `pressure` between 0 and 1. Use at least two cells per contact radius where possible. The minimum effective radius is 1.25 cells. Subdivide fast sweeps by distance, about half a radius per stamp, so the result survives changes in frame rate. Supply horizontal velocity in m/s. Use a separate path for each ski or tire.
- `step(dt,{wind,snowfall})` uses seconds, horizontal [X,Z] m/s and incoming metres of snow per second. The initial wind sculpts the starting banks and is the default weather. Set `wind:[0,0]` for calm. Try `snowfall:.00001` and increase it explicitly for time lapse. Weather runs at 10 Hz, contacts update the pack immediately and `step` uploads changed geometry. Call `sync()` after batched stamps if rendering before the next step.
- Set `effects.x`, `.y` or `.z` to zero to compare grains, approximate scattering or glints individually. Restore each to 1. The halo defaults off. Pass a world direction toward the sun and strength 0–1 to `setHalo`. Disable it under opaque cloud. Call `dispose()` when unloading.
- For logic alone import `createSnowpack` from `snowpack.js`. The renderer adds no collision engine. Bind your controller to the sampled height. The example uses a fixed grid, closed edges, an approximate scattering shader and visual particles. It omits melting, avalanches, streaming and automatic roof detection.

## Check the result

1. Fix the seed, camera, exposure and inputs. Trace a line across a sunny bank into shade. Stop, inspect the groove and cross it again. Compare height, loose volume and spray. Check the controller on the same coordinates after each cut.
2. Leave a fresh track in dry calm, then repeat with wind only and with new snowfall. Check shelter, downwind transport and refill separately. Test at two update rates. If the world persists, verify return and reload using the project's save system.
3. Compare direct light on and off, move the camera slowly and examine a close and distant view. Check the horizon, silhouettes, flare and arc at two fields of view. Keep the player and hazards visible throughout.
4. Profile sustained play with the busiest weather. Cap `capacity` for particles, shorten the patch or lower grid resolution before compromising input. For a distant slope use baked banks, ambient shade and sparse flakes. For a constrained 2D game use a depth mask or tile states and pooled sprites. In a native engine implement the same comparisons with its terrain, lighting and particle tools. Report which checks ran in the target build.
