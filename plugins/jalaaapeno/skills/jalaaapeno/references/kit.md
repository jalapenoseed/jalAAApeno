# The parts, and how to use them

Contents: world.js fields · places · people and clothes · fights · quests and talk · screens · light · checking in a console

Units are metres, seconds and radians. Y is up. People face +Z when `turn` is 0. `V(x, y, z)` makes a point.

## world.js

| Field | What goes in it |
|---|---|
| `id` `name` `studio` | `id` names the save. Change it for every game |
| `logo` `studioLogo` | inline SVG. Draw one for this game |
| `look` `view` | a style name; `'top'` (from above, fixed), `'third'` (behind the shoulder) or `'first'`. Players can switch in settings |
| `heading` | which way the top view looks, in radians. Leave it out to use the start's turn |
| `sky` | `{ hour 0-24, haze 1-8, cover 0-1, turn, ground }`. Under the horizon it becomes moonlight |
| `fog` `wind` `water` | `{ density, height, base }`, `[x, 0, z]`, height of the surface or leave it out |
| `music` | `{ root Hz, scale [semitones], bpm }` or `false` |
| `height(x, z)` | the ground in metres. Flatten it where buildings stand |
| `ground` | `{ size, cells, steep, flat }`, two names from `SURFACES`. `cells` 200 to 260 |
| `start` `titleShot` | `[x, y, z, turn]`, `{ at, look, fov }` |
| `grow(G, K)` | plants and stones. `G.solids` exists here |
| `build(G, K)` | houses, props, chests, items, moving things |
| `hero` | `{ name, look, bag: { id: n } }` |
| `items` | `id: { name, note, weapon, stats, heal, read, look, tint, size, model }` |
| `loot` | `table: { always: [id or [id, n]], some: [[id, chance, n]] }` |
| `kinds` `foes` | what a foe is; `{ kind, at: [x, z], turn, group, wait }`. `G.summon(group)` brings the waiting ones |
| `folk` `talk` `quest` `rules` | see below |
| `intro(G)` `ending(G)` | lists of shots. Author the opening for the confirmed choices |
| `setup` | ordered new-game screens, defaulting to the creator unless disabled |
| `creator` | `false` to skip the character creator |

`G` is the game: `G.stage`, `G.land.at(x, z)`, `G.solids`, `G.hero`, `G.foes`, `G.folk`, `G.flags`, `G.time`, `G.tick.push((dt) => …)`.

## Opening screens

Follow the [opening sequence](opening.md). Cold launch displays the studio mark during loading and transitions into the title view. Begin opens the screens in `world.setup`. Use `[]` for a direct transition from title to cutscene. Without an explicit list, `creator: false` omits the default creator. Use `'creator'` in an explicit list where the custom character belongs. For a creator that appears only on an empty slot, use `{ type: 'creator', when: g => g.choices.slot === 'new' }` after the slot selection.

```js
setup: [
  { id: 'mode', title: 'Choose a route', options: [
    { id: 'solo', label: 'Solo' }, { id: 'crew', label: 'Crew' }
  ] },
  { id: 'role', title: 'Choose a position', when: g => g.choices.mode === 'crew',
    options: [{ id: 'pilot', label: 'Pilot' }, { id: 'scout', label: 'Scout' }] },
  'creator'
]
```

Give steps and options unique string IDs within their lists. Each `when` can read earlier answers. Read `G.choices.mode`, `G.choices.role` and the confirmed appearance in `intro(G)` and the gameplay rules. Keep selection IDs safe to persist with a save. Add real account handling through the game's own service if required. Never put credentials in the list. Continue restores the saved run. Test the normal page separately from `?still` and capture routes.

## Seeded runs

Keep the [design draw](start.md) in project notes. For a new game with variable encounters, set `world.seed` to the selected `streams.encounters` value. The kit initializes `G.R` from that number. Use separate `K.rng(streams.layout)` and `K.rng(streams.detail)` generators for level placement and decoration. Initialize each once per run. Keep nontraversable decoration out of the collision layout. Restore simulation state or replay from the same starting checkpoint and inputs. The sample's literal seeds keep its example route stable.

## Places

- `house(G, { id, x, z, turn, w, d, h, wall, tint, roof, floor, inside, door 0-1, windows, lamp, locked: 'itemId', lockedLine })` returns `{ to(x, y, z), door, turn, light }`. `to` turns a point in the room into a point in the world. The front with the door faces +Z before `turn`. Use a persistent unique ID per building to restore its door, lock and collision after a save. Set objectives to the actual door, then the interior object when the route opens.
- `prop(G, 'table' | 'chair' | 'shelf' | 'bed' | 'crate' | 'stove', at, turn, { tint })`. Add kinds to `PROPS`: rows of `[w, h, d, x, y, z, material]`.
- Use `items[id].model()` to construct a fresh group for every drop. Match details on the carried item, dropped object and destination. See the boathouse key in `world.js`.
- `G.chest(at, table, turn, id)`, `G.item(id, at)`, `G.touchable({ id, at, label, reach, once, use, already, breaks })`. `already` puts a used thing right after loading a save.
- `surface(name, { tint, scale, world, over, dirt, dirtAt, thru, thin, flake, sway, vertexColors })`. `world: true` for whatever never moves. Names: rock soil turf sand snow bark wood brick concrete cloth leather hair skin metal rust paint. Add your own to `SURFACES`: one `height(u, v)` that tiles is a whole material.
- `block(w, h, d, r)`, `boulder(seed)`, `tree(seed, { kind: 'broad' | 'pine' | 'dead', tall, leaf })`, `scatter(geometry, material, spots)`, `grass(land, …)`, `water(stage, …)`, `new Cloth(w, h, { pin })`.
- Everything solid needs `G.solids.box(…)` or `.round(…)`.

## People and clothes

`person(look)` grows one smooth skinned body with a face, eyes that move and lids that blink. Slots:

- **Body:** `female`, `tall` 1.5-2.0, `wide` 0.86-1.28, `skin`
- **Head:** `hair`, `style` short long bun bald, `beard`, `eyes`, `age`, `jaw`, `nose`, `brow`, `lips`
- **Clothes:** `shirt`, `coat`, `trousers`, `boots`, `belt`, `gloves`, `hat`. A colour puts it on, `null` takes it off
- **Voice:** `voice` 0.7 deep to 1.7 high

More garments are more parts. In `person()`, push `[joint, from, to, r0, r1, colour, squash]` a little outside what lies under it: shoulder plates on `chest`, a pack on the back, knee pads on `shin`. Name its colour in `rig.slots` and it also comes off in the blow-up. For any other creature call `body({ joints, parts, blend, cell, kinds })` directly: a horse, a dog, a robot. Drive its legs with `reach(rig, 'leg', 'shin', 'foot', point, pole)`. The colour `'cut'` carves.

Weapon in a hand, sword on a back, lamp on a belt: add the model to `rig.bones.handR`, `.chest`, `.hips`.

## Fights

`WEAPONS`: `{ kind: 'blade' | 'club' | 'axe' | 'gun' | 'fist', reach, wind, bite, rest, power, weight 0-1, ammo, reload, long }`. `weight` drives freeze, shake and sound together. An item with `weapon: 'blade'` and `stats` makes a named one. A foe: `{ look, hp, weapon, speed, sees, warn, loot, boss }`. `warn` under 0.35 feels unfair. `world.crowd` is how many may attack at once.

## Quests and talk

```js
quest: [{ id, say: 'What to do, as a person would say it', note, at: [x, z] | (G) => point, item: 'key', hint: 'What a friend would mutter',
          when: (G) => G.has('key'), start: (G) => {}, done: (G) => {} }]   // the last one calls G.finish()
talk: { odd: { start: (G) => G.flags.met ? 'again' : 'a',
  a: { say: ['A line.', '> The player answers.'], pick: [{ text, to: 'b', if: (G) => true, do: (G) => {} }], do: (G) => {}, to: 'b' } } }
rules: { got, opened, door, beat, boss, talked, used, hurt }   // (G, what) => {}
```

Give a step both `at` and `item` when a foe drops the thing, or players will lose it.

Good talk: short lines, one thing left unsaid, nobody explains the plot to somebody who knows it.

## Shots

`{ from, to, look, lookTo, fov, fovTo, time, say, who, do, ease: 'line' }`. Points are `[x, y, z]` or `(G) => V`. Start late, end early.

## Light and time

`stage.setSky({...})` any time: it also relights everything. `stage.style('ps1')`. `stage.show('wire' | 'clay' | 'normals' | 'depth' | 'light' | 'final')`. `K.G.uSnow.value` 0-1 lays snow on everything that faces up, `K.G.uWet.value` 0-1 is rain on every surface. Keep moving lamps to four.

For tracks and changing depth, use [the snow patch](snow.md#browser-integration) from `assets/snow.js` in place of that section of ground. Use `uSnow` only as a cosmetic dusting on suitable scenery. It has no memory, cover test or collision response.

## In a console

`__game.game` is `G`. `F2` opens creator tools: passes, hour, clouds, free camera and every number in `TUNE`, with a button that copies them.
