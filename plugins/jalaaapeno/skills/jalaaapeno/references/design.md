# Design templates

## GDD.md

```
# <Name>
One sentence a stranger would repeat.
Verb: what the hands do most.        Look:        Length:
The loop: what a minute is, what ten minutes are.

## Story
What happened here before. What the player wants. What it costs. The last picture.
## Lore
Ten true things about this place. Show seven, say two, hide one.
## Cast
Name · what they want · what they will not say · how they stand · their clothes, slot by slot
## Places
Name · its shape from far away · what is in it · its light · its sound
## Things
Weapons (how each one feels different) · healing · keys · letters · the useless thing people will keep
## Steps
1. id · what to do · where · how it is taught without words · what changes in the world
## Pictures
Three colours and one that is only for what matters. Hour. Weather. Three surfaces.
## Sound
Air · ground · the one sound people will remember · when there is no music
## Trailer moments (when delivering a film)
Opening image · player decision and full payoff · later complication · question to leave open
For each moment, record the trigger · change on screen · camera · sound · replay setup
Signature effect and aftermath · expression or behavior before and after the trigger
First playable check · final build and take · time in the reviewed export
## Not in this version
```

Before you write it: list the five ideas anybody would have, and use none of them for the hook, the name or the ending.

For [one-shot games and handoffs](one-shot.md), fill these choices before assigning work. Give the reaction an animation slot. Verify the transition in motion from the intended camera. Keep the gameplay payoff visible and reserve a separate outcome for the [trailer](trailer.md).

## Image sheets, for Nano Banana or any other image tool

Start from the multi-view evidence and scale ledger in the materials guide. Make original art from the observations. One sheet for one job. Modular means every piece can be cut out and used alone, so ask for clear space round each one. Keep one style line and paste it into every prompt.

**Style line:** `<look>, <three colours>, neutral grey background, even soft light, no text, no logos, nothing cropped`

1. **Turnaround:** "Character sheet of <who>, in plain fitted underlayer, relaxed A-pose, arms 30 degrees out, fingers apart, front, left side, back and three-quarter view at the same height, orthographic. <style line>"
2. **Wardrobe:** "The same character's clothes laid out as separate pieces, one to a cell: hat, coat, shirt, trousers, boots, gloves, belt, pack. Each shown empty as if worn, front and back. <style line>"
3. **Face:** "The same face: neutral, talking, pain, joy, eyes closed. Front view. <style line>"
4. **Props:** "Nine separate objects from <place>, one to a cell, three-quarter view, same scale. <style line>"
5. **Material:** "Flat photograph straight down on <material>, 1 metre across, even overcast light, no shadows, no objects." Use this as a study. Author matching albedo, height, bump and surface masks, then check the assembled tile in motion.
6. **Key frame:** "Film still: <the one picture this game is for>, <hour>, <lens>."

Check hands, seams, straps that go nowhere, and that front and back agree. Use the finished turnaround as the reference picture for sheets 2 and 3, so it stays the same person.

**From sheet to game**

- **No 3D tool:** read the sheet into `person()` slots and hex colours, props into `PROPS`, materials into `SURFACES`.
- **Tripo or similar:** send body and garments **separately**. Body in A-pose, quads if offered, 15,000 to 40,000 triangles, 2K textures. Then Blender: real scale, feet at zero, +Z forward in GLB, clean up holes, hide the skin under clothes, weights copied from body to garment, export GLB. Rig with Mixamo names, or the tool's own rig.
- **Clips:** idle, walk, run, attack, hit, death at least, in place, 30 a second.
- **In the game:**

```js
const m = await K.glb('hero.glb', { tall: 1.78 });
const r = K.wear(G.hero, m, { names: { hit: 'slash' }, on: [{ group: (await K.glb('pack.glb', { tall: 0.5 })).group, bone: /spine2/i, at: [0, 0, -0.15] }] });
console.log(r.missing); // clips it could not find
```

The grown body still does the thinking under it, so fights, talk and saves do not change. The creator only changes grown bodies.

## Voices and recorded sound

Write lines first, as `talk.json`. With a voice tool: one voice to a person, chosen once and written down, a yes for the cost, then MP3 files beside the game. Record the name, voice and licence in `CREDITS.md`. Without one, `murmur` speaks for them.
