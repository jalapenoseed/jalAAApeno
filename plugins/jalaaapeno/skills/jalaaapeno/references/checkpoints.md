# Save the build as it happens

Pick one action that tells the story of the game. Record it as soon as it works with simple shapes. Repeat the same input, camera and timing as the work progresses. Save a few seconds on either side of each change for the edit. **Archive the take before the next build replaces it.**

| Stage | What a builder can see or hear |
| --- | --- |
| Brief | A short shareable quote from the actual prompt and the jalAAApeno plan it produced. Keep the original private. Point to one decision the prompt changed. |
| Blockout | A working route, board or interaction with temporary shapes. Show how the scale or timing affects the input. |
| Assets and motion | Follow an object through the steps used. Show bones driving a mesh, a sprite sequence playing, or a puzzle piece responding to a constraint. |
| Feel | Compare the same contact with and without the relevant sound, anticipation, lighting or feedback. |
| Integration | Keep the controls visible long enough to follow a decision and its consequence in play. |
| QA and final | Match the test to a change the audience can check. Return to the same action in the delivered build. |

Save a matching gameplay shot for each candidate change, with the same camera, seed, input and timing. Note the sync frame in both takes. For the [build film](build-film.md), capture a bare scene and at least three successive passes. Retain the changes from each prior pass and use one camera and replay ID. For [focused comparisons](explainer.md), choose the views that answer the visual question. The archive can contain many unused stages.

Adapt the stages to the medium. Use an engine recorder, screen capture, audio export or other project tool to make each file. Include a test log or plan when it explains the choice. Keep notes and logs as extra files. For the five archive entries, use an image, video or audio file that FFprobe can decode. The delivery checker samples the first 32 packets. Trim an excerpt or save a representative frame if a container takes longer to start.

## Archive a take

Use Node 22.12+ from the game project. Set `S` to the jalAAApeno skill directory. Choose a private folder outside the game bundle. These examples assume the source captures already exist.

```sh
node "$S/scripts/checkpoint.mjs" add evidence blockout jump.mp4 --source=live --technique="Lower the arch" --result="The runner clips the arch at full speed"
node "$S/scripts/checkpoint.mjs" add evidence motion arc.mp4 --source=debug --technique="Draw the foot trajectory" --result="The last stride starts the jump too late"
node "$S/scripts/checkpoint.mjs" add evidence final jump.mp4 --source=live --technique="Move takeoff one stride earlier" --result="The runner clears the arch at full speed"
node "$S/scripts/checkpoint.mjs" check evidence
```

For a full pair, archive distinct media under `blockout`, `assets`, `motion`, `gameplay` and `verification`. Save a continuous normal-speed live recording under `gameplay` long enough for the final replay. Put numbered filenames into `films.explainer.takes` by stage. Use the [build record](build-film.md) or [comparison record](explainer.md#plan-and-check-the-edit) to identify source files and offsets for each view. Extra takes can share a stage. Only label reconstructions that actually appear.

Choose the source honestly and carry it into the [film notes](launch-films.md).

- **live** records an actual build, work session or artifact saved at that stage.
- **debug** exposes real project data through a diagnostic view. Label the overlay or isolated layer on screen.
- **reconstruction** recreates a missing stage later. Label it **Reconstruction** on screen. Explain what evidence supports it. Never present it as historical footage.

The helper copies each closed file unchanged, using names such as `001-blockout.mp4`. Repeating a stage creates another numbered take. Keep the files and `manifest.json` together. Its `checkpoints` array records each relative filename, stage, source, technique, result, byte count and SHA-256 digest. `check` verifies those records and file contents. Watch and listen to confirm the claims yourself.

The manifest omits the original path. Inspect notes, file contents and embedded metadata for private material before sharing. If two writers collide, retry once the first finishes. After an interrupted write, preserve the folder and inspect any unmatched files and `.checkpoint.lock` before removing a confirmed stale lock. Use a fresh folder if unsure.
