# jalAAApeno

One idea in, a finished small game out. A skill for Claude, by Jalapeño Seed Productions.

![Gameplay from the sample game, Low Water](previews/trailer.gif)

[Watch the trailer with sound](previews/trailer.mp4)

Most one-shot games look cheap because the AI has to invent a renderer, a character and a combat system in the same breath. jalAAApeno brings those along, so the effort goes into the story, the place and the feel.

## What you get from one sentence

- **Design:** GDD, story, lore, and image prompts for modular characters, clothing and props
- **People:** smooth skinned characters grown in code, with faces, planted feet, swappable clothes and a character creator
- **World:** terrain, weather, water, trees, cloth in the wind, and houses you can walk into
- **Play:** quests, dialogue, loot, melee and guns, enemies that warn before they strike, saves
- **Feel:** coyote time, input buffering, hitstop, and hints that appear only when you are stuck
- **Screens:** logo, splash, loading, title, settings, bag, cutscenes and an ending
- **Films:** a 9:16 hype trailer and a 9:16 making-of, both shot inside the game

![Dialogue, an interior, a fight and the bodycam look](previews/game.jpg)

## New in 0.2

![Five looks of the drawn kit, from the game BRAD: Best of Three](previews/drawn.jpg)

- **One still camera.** From above or behind the shoulder. It stands well back and never turns by itself, and walls in the way are cut away.
- **Three buttons** on a phone, one corner, left or right hand.
- **A quiet screen.** No counters or bars while you play.
- **The drawn kit:** a second engine for comic, print, ink, pencil and paint looks, with small round planets, bullet time and comic strips.
- **Swarm:** how to split one game between many agents without a mess.

## Looks

Realistic kit: `snes` `ps1` `ps2` `ps3` `ps5` `bodycam`. Switch any time in the settings. They are style filters over the same models, not a claim about any console.

![Wireframe, clay, normals, blown-up character, depth, shade and each look](previews/making-of.jpg)

## Install

**Claude Code**

```bash
claude plugin marketplace add jalapenoseed/jalAAApeno
claude plugin install jalaaapeno@jalapenoseed-jalaaapeno
```

**Claude app**

Download [`jalaaapeno.zip`](jalaaapeno.zip) and upload it where you manage your skills.

## Use

- "One shot me a game about a lighthouse keeper who steals ships."
- "jalAAApeno this prototype. Bodycam look."
- "Make me a PS1 style horror game in a car wash."
- "One shot a comic-book game on tiny planets, from above. Swarm it."

It checks which tools you have, says what is missing and how to get it, and builds either way.

## Play the sample

```bash
cd plugins/jalaaapeno/skills/jalaaapeno/assets
npx serve
```

The drawn sample is next door, in `drawn`. Open the address it prints. WASD to move, F to hit, Space to jump, C to dodge, E to use, F2 for creator tools. On a phone, drag one side to walk and the other to look, and tap to hit.

## Check a game

Run these in your game's folder, after `npm i three@0.170.0 playwright-core`:

| Script | What it does |
|---|---|
| `doctor.mjs` | Lists the tools you have and how to get the rest |
| `check.mjs` | Takes screenshots and reports errors |
| `playthrough.mjs` | A bot plays the quest from start to finish |
| `film.mjs` | Shoots the 9:16 films. Needs ffmpeg |
| `bundle.mjs` | Packs the game's code into one HTML file |

## Not there yet

- Speed has not been measured on a real graphics card or phone.
- Faces and bodies are good for pure code. Better ones need outside models, and rigged GLB import has had only a basic test.
- `snes` is a filter, not true pixel art.
- Only the browser version is ready-made. Unreal, Godot, Unity and Roblox have a guide.

Third-party notices are in [CREDITS.md](CREDITS.md).
