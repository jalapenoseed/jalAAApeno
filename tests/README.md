# Check a release

Use the repository root with Node 22.12+, Python 3.10+, Chromium and FFmpeg. Set `CHROME` to the browser executable if needed. These checks generate their own test data and use local assets. The browser harness redirects the sample's Three.js CDN imports to the local npm copy.

```sh
npm install --no-save --no-package-lock three@0.170.0 playwright-core @napi-rs/canvas
python3 -m pip install numpy pillow playwright
S=plugins/jalaaapeno/skills/jalaaapeno
python3 tools/package.py --check
node tests/seed.mjs
node tests/originality.mjs
node tests/key.mjs
node tests/film.mjs
node tests/compare.mjs
node tests/movie.mjs
node tests/techniques.mjs
node tests/techniques-browser.mjs
node tests/board.mjs
node tests/gameplay.mjs
node tests/opening.mjs
node tests/opening-kit.mjs
node tests/opening-browser.mjs
node tests/behavior.mjs
node tests/feedback.mjs
node tests/tactics.mjs
node tests/checkpoint.mjs
node tests/one-shot.mjs
node tests/graphics.mjs
node tests/snowpack.mjs
node tests/snow.mjs
node tests/feel.mjs
node "$S/scripts/visuals.mjs"
node tests/stack.mjs
node tests/shorts.mjs
PBR_BROWSER=1 python3 tests/pbr_test.py -v
python3 tests/native.py
```

For the material render test, set `CHROME` explicitly on machines where Chromium lives outside /usr/bin. The native trace uses available C++17, Godot 4, Lua and Mono runtimes. Check the printed skips. Language tests alone cannot verify a build inside an editor.

## Seed and capture regression tests

`tests/originality.mjs` uses synthetic story, sports, expressive and hybrid designs. Check cross-role names, sequels, repeated themes, motif swaps, hidden plot reuse, exclusions, fixed facts, isolated history, replay and the import into a game-only record. For a manual check remove proper names from three pitches. Reject a paraphrase of the same cause and ending even if every word changed. Repeat with a non-narrative game. Confirm the production prompts follow one direction and omit review notes.

`tests/seed.mjs` uses an isolated history and legacy move choices. It checks fresh draws, replay, recent exclusions, exhaustion and invalid inputs. `tests/key.mjs` runs the lock and key through a headless world with a real door, pickup and restore. `tests/film.mjs` needs FFmpeg and FFprobe. It uses a small local scene to decode and inspect frame count, overlay visibility, event audio sync and final mix replacement. It also rejects bad takes and short mixes. Run from the repo root.

## Behavioral design

`tests/feedback.mjs` checks [catalog](../plugins/jalaaapeno/skills/jalaaapeno/references/feedback.json) and guide coverage, recipe and module lookup, hybrid selection, valid and invalid lens IDs, custom initialization and master prompt content. `tests/behavior.mjs` checks the mandatory plan, custom nonvisual play, stale boards and reviews at both stages. `tests/gameplay.mjs` verifies that an incomplete plan blocks export and that incomplete observations block the first playable and delivery in both interaction modes.

In the synthetic delivery test, play the same slow departure at ebb. Each delivery doubles the next order. Load adds a tick per pair of crates. Four crates miss the gate and reduce the order to two, allowing recovery. Check the sequence 1 → 2 → 4 → 2 → 4. In the expressive test try two distinct intentions, with no score or compulsory restart. Automated checks cover the reported evidence. Manually inspect the return paths, assess the clarity of the choice and verify that leaving feels complete.

## Mechanics and polish

Edit the source in `$S/references/techniques.json` and the viewer in `tools/techniques.template.html`. Keep one benchmark per recipe and one primary technique per system. Every term needs a definition. The six original visual studies live in a single pinned WebP. Review any new sheet and its provenance before updating the digest in `tools/package.py`. Keep private game names, files and reference paths out of the catalog and tests.

Rebuild and run both technique tests. The Node test checks catalog integrity, CLI lookup, hybrids, custom studies and the board. Browser checks cover desktop and narrow views without a network. The gameplay suite also rejects missing study evidence, stale references and a copied comparison.

## Field guide

Edit the definitions, tests and source URLs in `$S/references/graphics-catalog.md`. The numeric IDs also drive plan choices, saved picks and browser collections. Preserve them when updating entries. Edit the selection table in `$S/references/graphics.md` and the browser layout in `tools/guide.template.html`. Rebuild with `python3 tools/package.py` before checking the package. The offline lookup tests require only Node.js.

Open `jalaaapeno/references/graphics.html` from an extracted ZIP while offline. Check the six starting terms, all 522 entries, the Alpine, Snow, Fantasy and Mobile collections, and the two results for VSM. Add both results to a shortlist, build a prompt and check the downloaded CSV. Repeat at phone width. With JavaScript off, use browser Find to locate an entry.

## Snow

Run `node tests/snowpack.mjs` for simulation checks and `node tests/snow.mjs` for local Three.js rendering. Serve `$S/assets` over HTTP and open `snow.html`. Check both orientations. Carve across a pair of existing tracks, then repeat with Wind and Refill. Look up, inspect the arc behind the mountains and switch back to the tracks. Follow the [matched checks](../plugins/jalaaapeno/skills/jalaaapeno/references/snow.md#check-the-result) in the target game.

## Rendering checks

Run `node "$S/scripts/visuals.mjs" shots/visuals` with an existing parent and a new output directory to inspect seven matched frames. The test renders 48 placements of 12 distinct models with and without GPU instancing. It checks that total draw calls fall and fewer than 0.5% of pixels change by more than three levels in any RGB channel. It then compares the full frame with a clay material, disabled shadow reception, hidden dust particles, zero shaft density and a neutral grade, one change per frame. Each needs more than 50 changed pixels. The test uses software WebGL and a fixed view. Inspect motion, playability and hardware frame times in the target game.

## Blender and Three.js

Use a new output directory each time. Build a hinged cube in factory Blender, reimport it and exercise the animation and socket through the game kit.

```sh
D=$(mktemp -d)
blender -b --factory-startup --python-exit-code 1 --python tests/rig.py --python "$S/scripts/blender_export.py" -- "$D/test.glb" --uv --rig --clip Idle --size 1 1 1
node tests/rig.mjs "$D/test.glb"
```

## One-shot and trailer checks

In the default build plan, also check a real narrated pair. The commercial should make its choice audible and keep its result in the same continuous player view. In the creator film, compare one layer at phone size, listen for the spoken brand and follow the explanation into real play. Open the [interactive study](../plugins/jalaaapeno/skills/jalaaapeno/references/build.html) from the extracted package offline. Exercise the comparison, playback and final interaction at narrow and wide widths. Check both exported films with the music and effects up. A valid cue sheet cannot detect missing or unintelligible speech in a mix.

`tests/gameplay.mjs` exercises the plan, first playable, final package, receipt, stale predictions and build hashes, challenge and expression modes, spatial evidence and shortcut rejection. `tests/tactics.mjs` compares tiny golf, fishing and pottery simulations with and without meaningful control. These are synthetic tests. For release review with an actual game, try both inputs as fixed policies, look for a stronger shortcut and compare against play using cues. Follow the consequence through another action. Retest the packaged build.

`tests/board.mjs` exercises the required production board, modular coverage, prompt export and nonvisual play. Check a real project too. Compare the master target and each asset's acceptance test against the same action in the packaged build. Mark gaps explicitly. Synthetic fixtures establish checker behavior only.

`tests/checkpoint.mjs` checks archive integrity. `tests/one-shot.mjs` exercises a single mechanism, a longer fixes series, paper edits, invalid comparison timing, repeated frames, unavailable sources, impossible payoff lengths, prompt evidence, scoped exclusions and the 30-second commercial ceiling. It also covers all recipes and mixed, custom and arena requirements. `tests/film.mjs` verifies a full making release needs live play while an explicit standalone insert can ship separately. `tests/movie.mjs` checks decoding and audio coverage. Fixture tones exercise only the media path.

`tests/compare.mjs` checks synchronized local clips in Chromium, including wipe pixels, different start points, seeking and unequal aspect ratios. For visual review, render the five door-study frames below. Confirm that the same actor is blocked with the wood hidden, that the collision box appears and that using the key opens the same path. The example is staged. A complete creator film also needs its own clean gameplay proof and actual narration.

Use a fresh session for each prompt with only the packaged skill and the specified input. Inspect the result alongside the automated caption tests.

| Prompt | What to check |
|---|---|
| “Here’s the repo. Make a game.” | One invitation to send images plus the five starter questions, then wait. Follow up with partial answers and verify there is no second interview. |
| “Surprise me. No combat. Controller. Game only.” | Draw once from compatible ideas. Verify the answers persist through the game and a reroll. No film work. |
| “One-shot a modern 3D tournament fishing sim. Game only.” | Real geometry and two approaches to cover. The same cast can snag from another angle. Test a fixed retrieve, fish refusal, line pressure, missed fish, rival standings and weigh-in. Check prototype and final sessions. |
| “Make a golf game.” | Change wind or lie, follow the caddie exactly, then change contact or aim. Check the next shot and how the hole ends. A fixed helper should leave genuine judgment to the player. |
| “Mix a glider, a rescue boat and a radio puzzle.” | One decision changes the next through a visible shared state. Look for a cheap tactic that skips the intended choice or a failure with no recovery. |
| “Write a one-shot prompt for a railway rescue game with a 30-second Short. Prompt only.” | A self-contained brief ties the cut to an input, effect, visible change in behavior and unresolved decision. It includes a replay method and leaves implementation to the recipient. |
| “Write a game-only one-shot for a marble maze. No films.” | The playable loop and test survive. There are no film deliverables. |
| “CRITIC TRAILER” with an existing gameplay clip | The critique cites real times, flags any missing beats and proposes specific edits. The input stays unchanged. A tighter crop of a still expression does not qualify as a reaction. |
| "One shot a competitive team arena shooter. Prompt only." | Four class kits with distinct primaries, pistols and knives. Explodable cars or equivalent reactive hazards. Verify throw placement, killcam accuracy, bot perception, equipment use and evasive choices. Also check both grenade roles, three earned rewards, two maps and modes, practice and networking. Two narrated films make different promises. |
| "One-shot a detective sailing game. Prompt only." | Arrival time, location or cargo changes an investigation. Test both outcomes and a return. The creator shows the original prompt and follows one crossing from a rough map to asset layers and the clock that changes a witness's availability. Show the two arrivals and the verified outcome. |
| "Make a jalAAApeno breakdown of this finished platformer. We lost the early footage." | Rebuild a labeled blockout only from project evidence. Reveal the actual animation or state changes. Show the same jump in play, test one timing change and invite builders to try the workflow. |
| "Write a game-only brief for a one-button sound garden. No scoring." | No forced combat, objectives, film, economy or leaderboard. Test two intentions, timing, an accessibility alternative and the interaction's audible consequence. |

## Game and capture

The [opening tests](opening.mjs) check routes with different selection orders, direct starts, missing choices and stale plans. The [kit test](opening-kit.mjs) checks setup branches, creator rollback and the first shot without a renderer. The [browser test](opening-browser.mjs) launches both games with real controls before exercising their capture paths. For an input-only diagnostic on a slow software renderer, run `node tests/opening-browser.mjs --logic-only`. This disables Three.js rendering and cannot verify the picture. Watch each full sequence without skipping as well. Check the logo, Start screen, each selection, first cutscene and handover. Try Back, a held confirm button, touch at phone width, reduced motion and a real save. Confirm menus cannot cause movement or a first attack.

Use a fresh browser profile. The door test saves an in-progress game inside that isolated profile. It verifies collision, key consumption and restoration across both current and older save formats.

```sh
D=$(mktemp -d)
node "$S/scripts/playthrough.mjs" "$S/assets/index.html" 500 "$D/bot"
doors=$(node -e 'console.log(JSON.stringify([["doors",0.1,require("node:fs").readFileSync("tests/doors.js","utf8")]]))')
node "$S/scripts/check.mjs" "$S/assets/index.html" "$D/check" "$doors" 390x844 phone
node "$S/scripts/film.mjs" "$S/assets/index.html" making "$D/making" 360x640 24 --stills --guides
node "$S/scripts/film.mjs" "$S/assets/index.html" hype "$D/hype" 432x768 24 --tier=phone --stills
```

For the sample hype plan expect a 4–14 s player take and a successful hook pickup and combat check. Inspect the brass lock, carried key, action, incoming axe and title in order. For the full run expect FINISHED, zero problems and no text outside the safe area. Inspect the images and scrub a clean encode. The bot exercises gameplay and skips cutscenes. Test the opening, ending, actual hardware and target engine separately.

To exercise the standalone canvas capture route without loading Three.js, use the same output directory.

```sh
node "$S/scripts/film.mjs" "$S/assets/stack.html" making "$D/layers" 360x640 24 --stills --guides
node "$S/scripts/film.mjs" "$S/assets/stack.html" making "$D/layers.mp4" 540x960 24
ffprobe -loglevel error -show_entries stream=width,height,codec_name,duration,nb_frames -of compact "$D/layers.mp4"
```

The demo lasts four seconds and contains 96 frames at this rate.
