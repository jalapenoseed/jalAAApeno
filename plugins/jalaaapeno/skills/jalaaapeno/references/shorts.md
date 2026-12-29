# Portrait trailers

Use [trailer direction](trailer.md) to choose shots and review the story. Start [one-shot builds](one-shot.md) with the action, effect, reaction and unresolved question. Use the checks here for portrait capture and text placement.

Keep the lower **35%** clear of every added word, including subtitles, feature labels, calls to action and end cards. Leave the top **15%**, left **8%** and right **20%** free too. These are conservative project margins for phone overlays. Check the actual upload preview when available. Platform controls, caption settings and crops vary.

Frame the main action just below the main caption, away from right-side controls. Put copy in the upper band with the text starting near 17% and ending by 34%. Fit titles near 45% of frame height. Keep moving labels between the copy and the lower margin. Only label what is visible. Pick fewer pieces if labels bunch up. Move the camera or retime words if a face, weapon or goal is covered. Never solve that by dropping copy toward the username.

## Shoot

The included `assets/films.js` demonstrates staging, custom cameras and timing. Some shots reposition actors or change combat values. For the uninterrupted gameplay take, record normal play or replay normal inputs with the original rules, camera and timing. Keep the demo staging separate.

**Sound matters.** The bundled `film.mjs` mutes the browser and adds a generated score. Treat its audio as a timing reference. Record game audio separately or rebuild it from the game's own cues on the same timeline. Replace the temporary track with the final mix in the editor. Check the hit, reaction, quiet beat and title against the encoded picture.

Keep one idea per shot, at most six words at once and usually two short lines. Leave room for the viewer to see the hit before explaining it. Use real gameplay to show the reason for every claim. For a making-of, reveal the technique actually used, such as stacking slices, swapping parts or checking lighting. Start with an interesting motion and end on a clean title.

In `assets/films.js`, time is in beats. Within a shot, optional captions use seconds on the final film clock, including slow motion. They replace the shot text while active. Omit the default text for silent gaps. Legacy `low` settings are ignored. Pass plain text, with a newline if desired. Use a compact SVG with a tight viewBox for the final logo.

```js
{ time: 8, text: 'Cross the ridge',
  captions: [{start: .3, end: 1.8, text: 'Watch the left edge'},
             {start: 2, end: 3.8, text: 'Now jump'}],
  frame(G,t,u) { /* drive the in-game camera */ } } // 4 seconds at 120 BPM
```

Run previews from the game directory. Use different output names for reviews and release.

```sh
node <skill>/scripts/film.mjs index.html making guides 540x960 30 --stills --guides
node <skill>/scripts/film.mjs index.html hype preview 540x960 30 --stills
node <skill>/scripts/film.mjs index.html hype trailer.mp4 1080x1920 30
```

The review guide marks exclusion areas in red. Green marks the usable region. The capture script checks the text bounds each frame. Split overflowing copy. Use `--only=1,4` with stills for selected zero-based shots. A still shows one moment per shot. Scrub the final encoded output at each caption change, on the fastest motion and on the title. Review once at phone size with controls visible. Guide masks cannot be burned into export through `--guides`.

For native-engine capture, sprite stacks or a separate editor, apply the same percentages **after** the final crop and scale. In 1080×1920, keep text within x 87–864 and y 288–1248. Use the same checks for any baked subtitles or separate caption render. Player-controlled closed captions can move independently. Inspect the final cut for duplicated text and stray debug or HUD prompts. Keep a clean master when available.

## Standalone canvas games

For an independent browser game, see `assets/stack.html`. When the URL includes `?still`, stop the normal animation loop, hide game-specific overlays and expose `window.__shorts = {world:{name}, plans:{making,hype}, render(dt){…}}`. Set `window.__ready = true` after loading and drawing the first frame. Each plan has a positive `bpm` and a `shots` array. Hooks receive the adapter object. Update the input or pose in `frame(adapter,t,u)`, then advance and draw once in `render(dt)`. Use seconds for the time step. Optional labels use `{name,x,y,z}` in normalized device coordinates, with positive y up. This route uses the same overlay, cue validation, guide preview and encoder without Three.js.

```sh
node <skill>/scripts/film.mjs stack.html making stack-review 360x640 24 --stills --guides
node <skill>/scripts/film.mjs stack.html making stack.mp4 1080x1920 30
```
