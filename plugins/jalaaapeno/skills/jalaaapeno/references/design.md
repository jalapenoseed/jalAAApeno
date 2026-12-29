# Design templates

## GDD.md

Keep only sections that serve this game. For a one-shot, decide what carries forward between actions before writing story or naming features.

```
# <Name>
One sentence a stranger would repeat.
Fixed answers, image traits and exclusions · defaults chosen by the builder
Design seed, selected rule and version · private record of ordered options and runtime streams
Verb: what the hands do most.        Look:        Length:
The loop: show the cue, input, tradeoff, changed state and next decision.
Influences: what to take from each and what to leave out.
First encounter: same setup, different tactics, visible outcomes, retry.
Art target: normal camera and closest view, asset choices, difficult pose, defects to fix.

## Story
What happened here before. What the player wants. What it costs. The last picture.
## Lore
Use only what explains a choice, place or relationship. Let the environment show it.
## Cast
Name · what they want · what they will not say · how they stand · their clothes, slot by slot
## Places
Name · its shape from far away · what is in it · its light · its sound
## Things
Tools and objects · how each changes the main decision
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

Choose a familiar action with a distinctive consequence a player can predict. Test it without explanatory lore.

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

- **Blockout.** Use `person()`, `PROPS` and `SURFACES` for scale and timing. Follow [art direction](art-direction.md) to source or author finished assets and check them in play.
- **Authorized 3D generator.** With rights and approval for the upload and any cost, send the body and garments **separately** when modular. Body in A-pose, quads if offered, 15,000 to 40,000 triangles, 2K textures. Then Blender: real scale, feet at zero, +Z forward in GLB, clean up holes, hide the skin under clothes, weights copied from body to garment, export GLB. Rig with Mixamo names, or the tool's own rig.
- **Clips.** Cover actual locomotion, the signature action and its interrupted and successful recoveries. Include reactions and hand or facial work for the closest shot.
- **In the game:**

```js
const m = await K.glb('hero.glb', { tall: 1.78 });
const r = K.wear(G.hero, m, { names: { hit: 'slash' }, on: [{ group: (await K.glb('pack.glb', { tall: 0.5 })).group, bone: /spine2/i, at: [0, 0, -0.15] }] });
console.log(r.missing); // clips it could not find
```

The grown body still does the thinking under it, so fights, talk and saves do not change. The creator only changes grown bodies.

## Voices and recorded sound

Write lines first, as `talk.json`. With a voice tool: one voice to a person, chosen once and written down, a yes for the cost, then MP3 files beside the game. Record the name, voice and licence in `CREDITS.md`. Without one, `murmur` speaks for them.
