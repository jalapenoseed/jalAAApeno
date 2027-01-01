# The drawn kit

`drawn/` is a second engine, for games that look **drawn**: flat print, clear line and hatching, black ink, coloured pencil, oil paint. It also has little round planets you can walk right round, cubes too, bullet time, comic strips made of photographs of the level, and one paint so everything merges and runs light. Use `assets/` for realistic people and places. Use `drawn/` for anything a person would call a cartoon, a comic, a toy or a picture book.

For a new project using this kit, copy `drawn/*` and run `npm i three@0.170.0 playwright-core`. Replace the title and `claude:search` metadata in `index.html`, the save ID and display text in `src/pages/index.js`, and the sample levels, dialogue and rules. Follow the [opening sequence](opening.md). Customize the splash mark and studio credit, title, camera choice or other setup and first page’s `intro` comic. Stage the situation in the comic and hold the clock until the handover. Test a fresh launch separately from page captures. Check the menus and ending against the selected design. Test with these commands.

```
node tools/shot.mjs 1 shots '[["start",0.5],["later",3,"hold({x:0,y:1})"]]' 390x844 phone     # 0 is the title
node tools/bot.mjs 1                 # a bot plays the page along L.way(). THUMBS=1: only stick and three buttons
tools/sheet.sh shots/all.png shots/a.png shots/b.png                                         # contact sheet
```

| File | What it is | Change it? |
|---|---|---|
| `src/pages/` | the levels, and `index.js` with the name | rewrite |
| `src/hero.js` `src/art.js` | who he is; foes, walls, pads, townsfolk | rewrite the shapes, keep the methods |
| `src/ui.js` `style.css` | three buttons, bubbles, comic, menus | restyle for this game |
| `src/audio-score.js` | the tunes | rewrite, or every game sounds the same |
| `src/audio.js` `src/audio-synth.js` | the band and the effects, all made in code | rarely |
| `src/core.js` | `TUNE`, the who-beats-whom rule, frames, solids | tune |
| `src/play.js` | moving, the three throws, losing, `Cam` | tune, or swap the verb |
| `src/kit.js` `src/render.js` `src/foes.js` `src/main.js` | the level kit, the picture, foe brains, the order of things | rarely |

**The verb it ships with** is changing between three bodies (rock, paper, scissors) where the change is the attack. For another verb keep `Player.step` (running, jumping, ground, wind, moving platforms) and replace `throw()`, `sweep()` and the three `act` blocks. The rule itself is `duel()` in `core.js`.

**Looks.** `look.mode`: 0 soft paint, 1 flat print, 2 clear line with hatching, 3 black ink, 4 coloured pencil. Colour in full sun comes out exactly as you wrote it. `look.sky` is a small piece of GLSL. `LOOK` in `render.js` lists the rest. Styles are eras and manners, never a copied picture or somebody's character.

**Places.** `L.planet({ r, pow })` (pow 2 is a ball, 6 a cube), `L.on(lat, lon, up, turn)`, `L.flat(x, y, z, turn)`, `L.by(place, right, up, ahead)`. `L.add(geometry, place, { solid })`, `L.block`, `L.mover`, `L.board` for lettering. Shapes come from `G.box ball tube cut spin pipe stone` and `join()`.

**Things that play.** `L.wall(shape)`, `L.foe(shape, place, { type: 'walk' | 'spit' | 'hover' | 'swap' | 'big' })`, `L.pad`, `L.plate`, `L.slot`, `L.wind`, `L.rail`, `L.mail`, `L.flag`, `L.folk`, `L.hole`. `L.target({ … })` makes anything hittable.

**The way.** `L.way({ at, r, form, do, when, hint, bot })` is the route. The bot follows it, and lost players are led along it. Every page must have one.

**Camera.** `def.cam = { heading, pitch, dist, tall, fov }`. A zone only counts with `fix: true`. See `screen.md`.

Budget for one view: 220,000 triangles, 150 draw calls, 3 lamps.

Not here yet: a film tool of its own. `references/shorts.md` explains the `window.__shorts` adapter for other scenes. Step the clock with `__game.advance()`. This route has not been tried on the drawn kit.
