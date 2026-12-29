# jalAAApeno

A game production skill for Claude by Jalapeño Seed Productions. Start with a playable adventure, build rotating pixel art, or bring an existing game in for a focused polish pass.

[![BRAD and Low Water, two games made with jalAAApeno](previews/jalaaapeno-trailer.gif)](previews/jalaaapeno-trailer.mp4)

**[Watch the 32-second trailer with sound](previews/jalaaapeno-trailer.mp4).** It shows two games: **BRAD: Best of Three**, which started as an idea about rock paper scissors, and **Low Water**, which started with no game idea at all. Low Water is included here to play.

## Version 0.5.0

- **One-shot games and handoffs.** The [one-shot brief](plugins/jalaaapeno/skills/jalaaapeno/references/one-shot.md) ties trailer moments to playable events before animation and effects work begins. Use it to build a game or write a self-contained prompt for another builder.
- **Cinematic gameplay trailers.** [Direct the cut](plugins/jalaaapeno/skills/jalaaapeno/references/trailer.md) around one uninterrupted gameplay payoff, a signature effect, a change in expression or behavior and a new question left open at the title. Review the encoded result at phone size with sound and muted.
- **Game Graphics Field Guide.** Search [512 terms in 22 topics](plugins/jalaaapeno/skills/jalaaapeno/references/graphics-catalog.md). Each entry includes a practical test and a reference. Use [GRAPHICS](plugins/jalaaapeno/skills/jalaaapeno/references/graphics.md) for recommendations that fit the art direction, hardware and frame budget.
- **Six rendering checks.** Run [VISUALS](plugins/jalaaapeno/skills/jalaaapeno/references/look.md#six-rendering-checks) on a playable route for 12-model instancing, PBR materials, sun shadows, dust particles, volumetric light and color grading. The bundled [browser test](plugins/jalaaapeno/skills/jalaaapeno/scripts/visuals.mjs) generates 12 unique shapes, places four copies of each and compares the same scene with each layer switched individually.
- **Game feel is included.** Play the core action, score nine checks, address the weakest three and replay. The [complete pass](plugins/jalaaapeno/skills/jalaaapeno/references/game-feel.md) includes 12 genres, TypeScript helpers, accessibility, realism and the blind photo comparison. No second skill install is required.
- **Original materials.** Work from orthographic views, fine detail, relief, wear and multi-view evidence. Use Gaussian splats as a spatial reference where available. Have the AI author new maps for the game. The [packer and loader](plugins/jalaaapeno/skills/jalaaapeno/references/materials.md) handle normal conventions, height, bump, occlusion, roughness and metalness. No personal texture library is included.
- **True sprite stacks.** [Build a rotating sprite](plugins/jalaaapeno/skills/jalaaapeno/references/sprite-stacking.md) from stacked slices or aligned views. The separate 3D looks are `snes`, `ps1`, `ps2`, `ps3`, `ps5` and `bodycam`.
- **Production tools.** Follow the optional [Asset Forge workflow](plugins/jalaaapeno/skills/jalaaapeno/references/production.md), export and reimport GLBs in Blender, then use the Unreal Editor importer or [native movement helpers](plugins/jalaaapeno/skills/jalaaapeno/references/engines.md) for Unreal, Unity, Godot and Roblox.
- **Controls and camera.** The sample has radial touch steering, cancellation and sustained-load resolution scaling. The [motion guide](plugins/jalaaapeno/skills/jalaaapeno/references/motion.md) covers launch momentum, framing opponents on phones, spatial sound, layered particles and replay checks.
- **Portrait trailers.** Gameplay and making-of captures support [timed captions and review guides](plugins/jalaaapeno/skills/jalaaapeno/references/shorts.md). Keep the lower 35% clear of added text. The renderer also reserves room around the top and the right-side buttons.

## Install

For Claude Code, add the marketplace and install the plugin.

```sh
claude plugin marketplace add jalapenoseed/jalAAApeno
claude plugin install jalaaapeno@jalapenoseed-jalaaapeno
```

For the Claude app, download [jalaaapeno.zip](jalaaapeno.zip) and upload it where you manage skills. The archive uses the same [SKILL.md](plugins/jalaaapeno/skills/jalaaapeno/SKILL.md), scripts and references as the plugin.

## Find a technique

Open `jalaaapeno/references/graphics.html` in a browser after extracting the ZIP. Search by term, abbreviation or symptom. Use **+** to collect a shortlist, then build an editable prompt or export a CSV. The guide works offline. Follow the source links when you want to read more.

From a checkout, the Node.js lookup runs without installing dependencies.

```sh
S=plugins/jalaaapeno/skills/jalaaapeno
node "$S/scripts/graphics.mjs" VSM
node "$S/scripts/graphics.mjs" --topic Materials roughness
node "$S/scripts/graphics.mjs" --plan particles --style realistic --device mobile --fps 60 --p95 21
```

The last example uses a 21 ms 95th-percentile frame time and a 60 FPS target. With only 16.67 ms available per frame, the guide starts with profiling and a lower-cost trial. Supply measurements from your own game or omit the timing flags. The selector offers starting points for 18 common problems. It leaves hardware detection and profiling to the project.

## Try it

- “GRAPHICS. My pixel game's camera jitters on phones. Pick two techniques, a fallback and a test I can repeat.”
- “GRAPHICS. What are the two meanings of VSM and which one is my renderer using?”
- “One shot me a game about a lighthouse keeper who steals ships.”
- “Write a one-shot prompt for a storm rescue game with a 30-second gameplay trailer. Prompt only.”
- “TRAILER. Show the rescue from the player camera, the wave hitting the deck and the captain’s reaction. Leave the second flare unanswered.”
- “CRITIC TRAILER. Which shots repeat, where does the emotion land and what would you reshoot?”
- “MEGACOOK the ski jump. Keep my speed off the lip and show the same landing before and after.”
- “Run VISUALS from the hangar to the runway. Show the six comparisons, count models and instances separately, and report draw calls and frame times.”
- “Build a little courier van from pixel slices. Let me swap the roof rack and rotate it.”
- “HYPERREALISM on the wet harbor wall. Make a modular corner and an end piece. Show what changes when it dries.”
- “Make a 9:16 gameplay short and a making-of. Keep the subtitles above the username.”

See the [game commands](plugins/jalaaapeno/skills/jalaaapeno/references/commands.md) for PREP, SWARM, BOSS, LOOP, CRITIC and the individual art, gameplay and performance checks.

## Play Low Water

The included browser game features a flooded valley, two interiors, modular characters, combat, loot, dialogue, a quest and saves.

```sh
cd plugins/jalaaapeno/skills/jalaaapeno/assets
npx serve
```

Open the printed address. For the rotating coupe demonstration, open `/stack.html` on the same server. [Watch the four-second demo](previews/sprite-stack.mp4) or drag the car and use **Separate layers** to inspect the slices.

Use WASD to move, F to attack, Space to jump, C to dodge, E to interact and F2 for creator tools. On touchscreens, drag to walk or look and tap to strike. The web sample imports Three.js from a CDN. For local testing, install Three.js r170 and Playwright Core as described in [the test guide](tests/README.md).

![Dialogue, interior, combat and bodycam](previews/game.jpg)

![Low Water shots with the new caption placement](previews/shorts.jpg)

[Original sample trailer with sound](previews/trailer.mp4) · [Original making-of frames](previews/making-of.jpg). These archived previews predate the updated Shorts layout.

## Scope and validation

The browser adventure is ready to run. The native targets include starter code and integration instructions. They still require their engines, projects, scene setup and platform tests. Asset Forge and Blender are optional external tools. Material packing uses Python with NumPy and Pillow. The AI or an artist creates the input maps. The packer converts and checks them. A generated volume needs inspection for hidden cavities and alignment. The Blender fixture exercises a small rig. Test each production character and clip in the target game. Real GPU and phone performance are unmeasured.

To rebuild the offline viewer and upload, run `python3 tools/package.py` from the repository root. Use `python3 tools/package.py --check` to verify the viewer and ZIP against their sources. The packaging allowlist excludes generated media, research inputs, tests and repository previews.

## License

[MIT](LICENSE). Use it, change it and ship games with it. Keep the notice with copies of the skill. See the [credits and notices](CREDITS.md).
