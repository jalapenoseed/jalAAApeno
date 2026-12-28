---
name: jalaaapeno
description: jalAAApeno, the one-shot game skill. Turns one idea into a complete, polished, playable game in one go, with story, lore, GDD, references, materials, models, rigs, animation, interiors, loot, weapons, quests, dialogue, sound, effects, menus, character creator, cutscenes and two 9:16 trailers. Use whenever the user says "jalAAApeno", "one shot", "make me a game", "build a game about...", "turn this idea into a game", asks for an AAA, hyperrealistic, PS5, bodycam, PS1, SNES, comic, cartoon, planet or 2.5D top-down style game, a game made by a swarm, or wants a low-poly prototype rebuilt properly.
---

# jalAAApeno

One idea in, a finished small game out. Two engines are ready, both played start to finish by a bot: `assets/` for realistic people and places, `drawn/` for games that look drawn (comic, print, ink, pencil, paint, little planets). Spend your effort on this game's idea, places, people and feel, not on rebuilding those.

A small game that is finished beats a big one that is not. Aim for 10 to 20 minutes of play, one connected place, one strong verb, a beginning and an end. Then offer to grow it.

## Three rules that win over everything else

Players of earlier games said the same three things, so these are not up for taste. Details and numbers: `references/screen.md`, read before stage 1.

1. **One still camera.** Top (2.5D, from above) or behind the shoulder. It never turns, zooms or slides by itself, and it stands well back. Walls in the way are cut away.
2. **Three buttons at most** on a phone, in one corner, plus a stick that shows only under the thumb.
3. **A quiet screen.** Him, the threat, the way. No counters or bars while playing. When it is finished, take a third of it away.

## 1. Start

**Take the idea and go.** Ask at most one round of questions, and only for what the message leaves open and would change the build:
- the idea, if there is none
- the look: `snes` `ps1` `ps2` `ps3` `ps5` `bodycam` (default `ps5`)
- the camera: from above (default on a phone) or behind the shoulder
- where it runs: browser and phone (default), Unreal, Godot, Unity, Roblox

**Pick the engine.** Realistic: `assets/`, everything below. Drawn: `drawn/`, read `references/drawn.md`, which replaces the file names and commands below while the stages stay the same.

**Check the tools.** Copy `assets/*` (or `drawn/*`) into a new project folder, then:

```
npm init -y && npm i three@0.170.0 playwright-core
node <skill>/scripts/doctor.mjs
```

Also look through this session's own tools and connectors for image generation (Nano Banana), 3D generation (Tripo), voices and sound (ElevenLabs), GitHub and Blender. Tell the user in one short table: what is here, what is missing, what each missing thing would add, and the install command or connector. Ask once whether to install. **Keep building either way.** Everything has a built-in way to be made, so nothing missing is a reason to stop. If they chose an engine that is not installed, say so, offer the browser version now, and read `references/engines.md`.

Offer version control in the same message: `git init` with a commit after each stage, and a **private** GitHub repository if they want one. Create or push only on a yes.

Paid generations: say what it will cost and wait for a yes. Never put keys in the project.

**Swarm.** If the user asks for a swarm, a team or agents, read `references/swarm.md` first. The lead builds the floor alone, then everyone gets their own files.

## 2. Build, in this order

Show the user something at each ★. Keep the whole thing playable from stage 4 on.

1. **Design.** Write `GDD.md` from the template in `references/design.md`: the pitch, the verb, the camera, the three buttons, the loop, story and lore, cast, places, items, quest steps, art direction, sound. Make choices a person would remember. If an idea is the first one anybody would have, take the third.
2. **References.** ★ With an image tool, make modular sheets as `references/design.md` describes: turnarounds, one garment to a cell, props, materials, a key frame. Without one, write the same sheet as `person()` slots, colours in hex and `SURFACES` names. The user's own images always win over yours.
3. **World.** Rewrite `world.js`: `height`, `ground`, `sky`, `water`, `PLACES`, `grow`, `build`. Real units: a person is 1.5 to 2 m, a door 2.05 m. Give every place a silhouette you can name from far away. At least two interiors people can walk into.
4. **People.** ★ Hero, folk and foes from modular slots. No two alike in build, clothes and way of standing. See `references/kit.md`.
5. **Play.** Quest steps, talk, loot tables, weapons, foes. Every step needs a `say`, an `at` or `item`, a `when`, and usually a `hint`.
6. **Feel.** The nine checks below, on the core verb first, then the tests in `references/screen.md`.
7. **Sound.** Footsteps by surface, swings, hits, doors, a bed of air, music that follows danger. All of it is made in code. Voices only if a tool and the user's yes are there.
8. **Screens.** Logo as inline SVG drawn for this game, studio card, loading tips that are lore and not instructions, title over the living world, settings, bag, pause, creator, ending.
9. **Cutscenes.** An opening under 15 seconds and an ending. Shots say what words would otherwise have to.
10. **Prove it.** Section 4.
11. **Films.** ★ Section 5.
12. **Hand over.** Section 6.

If the game is not a third-person adventure (a racer, a puzzle, a flyer), use `kit.js` for light, surfaces, bodies, hands, feel and sound, write a new game layer, and keep the `run`, `Stage` and `window.__game` parts so the checks still work. For true pixel art use a sprite-stacking skill if one is listed.

## 3. The look

Correct light, scale and materials come first. Effects cannot rescue a scene without them. `references/look.md` has the whole ladder, what each style changes and the budgets.

- Never leave a bare `BoxGeometry` or a flat colour on screen. `block()` has rounded edges and `surface()` has slope, roughness, shade and wear.
- Break repetition: `over`, `dirt`, tint, size and turn.
- One strong light direction, a readable silhouette, a bright thing where the player should go. Check a grey copy of a screenshot: player, threat and goal should still stand out.
- One wind moves everything: grass, leaves, cloth, smoke.
- Say "the ps5 look", not "PS5 quality". It is a style target.

## 4. Feel and proof

Core numbers live in `TUNE` in `play.js`. Coyote time, input buffering, dodge safety, hitstop, shake, warnings before attacks, two attackers at a time, streak-safe loot and rising hints are already there. If a game-feel skill is listed, run its pass too.

1. The first minute teaches without reading.
2. A press shows something on the next frame.
3. Hits land: freeze, sound, sparks, push and a changed pose together.
4. Every attack warns for 0.4 to 0.6 s with a pose and a sound.
5. The world shows information before a bar does.
6. Luck does not run in long droughts.
7. Light, smoke and paths lead. No floating arrows.
8. Cut every line that explains what the picture shows.
9. Help rises at 20, 45 and 90 seconds without progress, and not before.

Then prove it, and look at every picture yourself:

```
node <skill>/scripts/check.mjs index.html shots '[["start",0.3],["place",0.5,"js that moves the hero"]]' 1280x720
node <skill>/scripts/check.mjs index.html phone '[["start",0.3]]' 390x844 phone
node <skill>/scripts/playthrough.mjs index.html 500
```

- No errors in either size. The bot must print `FINISHED`. If it gets stuck, a player will too: fix the game, not the bot.
- Set the stick hard to one side for five seconds: nothing but his position may change on screen. Play it with only the stick and three buttons.
- Look at a face up close, a hit, both interiors, the worst corner, and the ending. List the three worst things, fix them, look again. Do this at least twice.
- These checks run without a graphics card. They prove it works, **not** how fast it runs. Never quote a frame rate from them. Ask the user to say how it feels on their machine.

## 5. The two 9:16 films

Edit `films.js` for this game. `making` shows how it is built: wire, clay, normals, a person blown up into labelled pieces, depth, light, every console look, then the title. `hype` is gameplay cut to the beat: place, danger, four hits, a change of view, one quiet shot, the name.

```
node <skill>/scripts/film.mjs index.html hype hype.mp4 1080x1920 30 --stills     # look first
node <skill>/scripts/film.mjs index.html hype hype.mp4 1080x1920 30              # then shoot
```

Always look at the stills first, because a film takes about a second a frame without a graphics card (add `--gpu` on a machine that has one). Everything in it is the game, with its own score. Text on screen: six words at most, never a claim the game cannot keep. Make a short progress film again after any big update.

## 6. Hand over

- The game: publish it as a private page if this session can, with `index.html`, `kit.js`, `play.js`, `game.js`, `world.js`. Otherwise `node <skill>/scripts/bundle.mjs index.html game.html` makes one file to send.
- Both films, and `GDD.md`.
- In the message: what it is in one sentence, controls in one line, which three numbers in `TUNE` are fun to change, F2 for creator tools, what is weak, and one good next step.
- Say what was not tested, such as real phones, controllers or speed.

## Keep it straight

- Original names, characters and logos. A style or an era is fine to borrow, somebody else's character is not.
- Write down the source and licence of anything not made here in `CREDITS.md`.
- Real people's faces only with their say-so.
- Ask before publishing publicly, pushing, spending or deleting.
- Say what is unfinished before the user finds it.

## Files

| File | What it is | Change it? |
|---|---|---|
| `assets/world.js` | the sample game, Low Water | rewrite all of it |
| `assets/films.js` | the two films | rewrite the shots |
| `assets/game.js` | story, loot, talk, screens, creator, saves | add to it |
| `assets/play.js` | movement, combat, rooms, weapons, foes | tune and add |
| `assets/kit.js` | light, surfaces, bodies, cloth, water, sound | rarely |
| `references/kit.md` | every field and function | read before stage 3 |
| `references/design.md` | GDD, story and image-sheet templates | read before stage 1 |
| `references/look.md` | the graphics ladder, styles, budgets | read before stage 3 |
| `drawn/` | the second engine, for drawn looks, with its own sample and tools | see `references/drawn.md` |
| `references/screen.md` | camera, thumbs, clutter: numbers and tests | read before stage 1 |
| `references/drawn.md` | the drawn engine | read if you use it |
| `references/swarm.md` | working with many agents | when asked to swarm |
| `references/engines.md` | Unreal, Godot, Unity, Roblox, models from outside | when needed |
