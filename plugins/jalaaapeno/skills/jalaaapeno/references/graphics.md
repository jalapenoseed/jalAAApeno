# Choosing graphics techniques

Use this with [the catalog](graphics-catalog.md) for new builds, targeted fixes and reviews. Look up only the relevant entries. The catalog includes symptoms, measurements, art tools and engine-specific techniques. A listing alone says nothing about support in the current project.

## Start with the shot

1. Name the problem at gameplay scale and the one thing that needs to stay readable. Record a reproducible shot or route. On a new build, choose the simplest approach and get a playable baseline first. For reviews, make recommendations only.
2. Check the medium, palette, engine and version, active renderer, platform, quality tier and actual device. Inspect existing settings, materials, assets and profiling tools. On the browser kit, use [the renderer guide](look.md). For native projects, check [the engine guide](engines.md) and the active render path. Verify prerequisites such as scene depth, motion vectors or compute support in the actual build.
3. Choose one to three candidates for the bottleneck or visible defect. Prefer adjusting existing work. Keep the requested style, responsiveness, readability and accessibility. Include a cheaper option. Skip unsupported candidates and explain why. For a named method, look it up even if it cannot run on this target.
4. Measure the busy section on the target. Allow `1000 / target FPS` milliseconds per rendered frame. Compare median and 95th percentile (p95) frame times, sustained slowdowns, memory and draw calls. Identify CPU, GPU or streaming pressure before changing quality. At or over budget, start with a cheaper replacement or a reduction. If the budget or timing is unknown, record the gap and start with a small reversible test.
5. Change one variable. Replay the same inputs, seed, camera, resolution and light. Lock exposure unless testing adaptation. Inspect stills and motion, then test the final adaptive settings. On phones, repeat after warm-up. Keep a change only when the intended problem improves within the project's constraints. Report any unmeasured hardware or unverified effect.

## Look up a term

Open `references/graphics.html` in a browser for offline search, scene examples and a shortlist. The plus button adds to a draft prompt or CSV. External reading is optional. A browser may restrict persistence for local files.

Search the Markdown catalog directly, or run these from any directory with Node.js and the installed skill path. No package install is needed for this lookup.

```sh
node <skill>/scripts/graphics.mjs --topics
node <skill>/scripts/graphics.mjs VSM
node <skill>/scripts/graphics.mjs 088 --json
node <skill>/scripts/graphics.mjs --topic Shadows bias --limit 4
node <skill>/scripts/graphics.mjs snow --limit 12
node <skill>/scripts/graphics.mjs --plan snow --style realistic
node <skill>/scripts/graphics.mjs --plan particles --style realistic --device mobile --fps 60 --p95 21
```

The last line is an example with a measured p95 in milliseconds. Supply real values or omit them. The helper ranks starting points from the table below. It cannot detect hardware, run a benchmark or confirm renderer support. Use the tagged IDs to read definitions, practical checks and source links. Follow the user's scope and the game's evidence over these suggestions.

## Starting points by problem

Pick the closest goal and use its first column of IDs for a low-complexity check. Add a style-specific option only if it fits. The final ID is a trial for realistic rendering on a desktop with measured time available. A dash means the baseline already covers that case. For a different platform, verify a candidate on that device before promoting it. Use text search for any topic beyond these examples.

| Goal | Baseline | Pixel | Stylized | Realistic | Extra trial | Field check |
|---|---|---|---|---|---|---|
| crowds | 503 | 427 | 001 | 016 | 017 | Pan across the busiest plaza and count visible actors, calls and slow frames. |
| materials | 039 | 431 | 237 | 041 | 043 | Rotate the same object into shade and check that its material stays recognizable. |
| textures | 209 | 181 | 185 | 179 | 184 | Approach a marked road at a grazing angle and look for shimmer. |
| shadows | 249 | 429 | 069 | 065 | 074 | Watch the shadow at a boot and at the end of a pole during a pan. |
| particles | 088 | 427 | 094 | 096 | 097 | Compare trail spacing at walking and sprint speed and inspect overlap. |
| atmosphere | 118 | 438 | 151 | 125 | 124 | Keep the foreground hazard visible against three receding ridges. |
| color | 158 | 150 | 151 | 148 | 140 | Move through a dark entrance into daylight and check shadow and sky detail. |
| lighting | 263 | 439 | 057 | 284 | 287 | Move the actor past a doorway and watch the transition in indirect light. |
| reflections | 032 | 429 | 242 | 300 | 304 | Pan past a wet edge and check what happens when an object leaves the screen. |
| terrain | 011 | 436 | 061 | 330 | 331 | Walk a material seam and replay it at the fastest travel speed. |
| foliage | 009 | 434 | 341 | 339 | 342 | Compare stems, leaves and silhouettes through the same gust. |
| water | 349 | 427 | 242 | 347 | 343 | Follow the direction of the current around a pier and into open water. |
| snow | 250 | 436 | 513 | 515 | 517 | Cross a drift twice in sun and shade. Check track depth, contact and spray, then watch fresh snow soften the groove. |
| camera | 369 | 432 | 371 | 368 | - | Reverse direction abruptly and keep the next threat visible. |
| animation | 394 | 430 | 378 | 385 | 390 | Compare planted feet during speed changes and on a slope. |
| contact | 395 | 412 | 409 | 411 | - | Repeat the fastest crossing of the thinnest obstacle at two render rates. |
| sound | 418 | - | 424 | 420 | 422 | Listen while entering a room and check whether a cue still points toward its source. |
| edges | 469 | 432 | 472 | 189 | 474 | Pan slowly across lettering, fence wire and specular highlights. |
| performance | 492 | 494 | 506 | 502 | - | Find the worst sustained frame interval and identify which resource is limiting it. |

For a **pixel** game, preserve native pixel scale, deliberate edges and the palette. Where a 3D concept such as sunlight or Fresnel is useful, express it through painted tones or authored frames. For **stylized** games, prioritize silhouettes, intentional color bands and movement timing. For **realistic** games, match scale, material response and light before lens effects. **Existing** keeps the initial check neutral until the medium is known.

On mobile or constrained hardware, prefer tight bounds, fewer overlapping transparent layers, reused materials and baked details where they fit. On desktop, confirm the actual graphics API, memory and optional feature support. Keep a reversible quality setting for expensive trials. Apply the same reasoning to other devices, including handhelds and consoles.

## Worked choices

- **Snow looks like white plastic.** Use the **Snow** collection or [snow guide](snow.md). Lock exposure and separate skylight (250) from sunlight. Look for relief on a drift (513), light scattering through the lip (054) and a groove that persists in still air (515, 521). Check the grain and glints (516, 517) in motion. Compare powder from an impact (518), falling flakes (519) and wind lifting loose snow (520) separately. Test accumulation under cover (514). Reserve the ice halo (522) for a sky with airborne crystals.
- **Snow trail with gaps.** At 60 FPS a frame has about 16.67 ms. A 21 ms p95 misses that target. Inspect overdraw (506) and try distance-based spawning (088) with a fixed particle cap. Check for gaps during acceleration. Consider a vector field (097) only if the rotor needs directional motion and the measured budget permits it.
- **Pixel character jitters.** Check the camera dead zone (369), then pixel snapping (432) at the reference resolution (433). Pan past a one-pixel railing. Keep the collision path unchanged.
- **Dungeon exit disappears in haze.** Reduce local fog density (126) around the doorway. Check separation in grayscale (151) and listen for a cue through the opening (422) only if audio is in scope.
