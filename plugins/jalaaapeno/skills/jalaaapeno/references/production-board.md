# Production board for every game

Every [one-shot](one-shot.md), including game-only work, needs a board before asset production. Choose the player action and point of view first. Include the [mechanics study](techniques.md) in the master moment or a matching cue. Show the feature that reveals the changed variable in the chosen medium. Cover the decisions the actual game offers.

Include the [opening sequence](opening.md) in the master prompt. Sketch the logo reveal, distinct title screen, transitions for each setup path, the opening cutscene and the first frame under player control. Include the relevant art, motion, interface and sound cues in the inventory. Show where a confirmed selection appears in the cutscene or in play. The board and master text export read these targets from `gameplay.opening`.

Show the [feedback loops](behavior.md) around one real choice. On the master board make the tradeoff, immediate cue and result perceptible. Keep plans for testing motivation out of asset prompts. The exported board carries the full behavior plan separately.

**Prompt-only handoff.** Include the filled master board, asset list, individual prompts, omissions and acceptance tests inline, even without this repository or tools. The next builder must be able to start from that text alone. Leave future observations open. Stop there unless the user also asks for rendered assets.

**Build.** Complete the [originality check](originality.md) and keep the exact selected title. The exported prompts include the same names, theme, motif and story or play sequence. Keep comparison notes private. Record the [gameplay standard](gameplay.md), named requirements and predicted outcomes. The exported board includes these targets. Fill `board` in the project's `proof.json`, export it at planning time, then build, compare, repair and retest. Keep the board and evidence beside the project, outside the shipped game.

For a winter setting, include the applicable [snow studies](snow.md) in the existing environment and contact prompts. Compare one route before contact, after a second pass and during changing weather. Keep camera, ground scale and exposure consistent.

## Choose the target

Read the brief, existing work and authorized references. Preserve the user's priorities, resolve conflicting cues and identify open choices. Set the camera, scale unit, palette, lighting, surface treatment and recognition size. For nonvisual work, specify the listening or reading context, timing, contrast and minimum usable output.

Write one master prompt. For visual games, compose an actual production board using an authorized image tool or the project’s own art workflow. Use supplied art when it already matches. Give the agent the master and the closest approved sheet as references for each dependent job. Instruct it to preserve the subject’s details without copying an unrelated panel layout. Give the most space to the signature moment, including subject, tool or obstacle, landmark and consequence. Add the closest relevant detail and a smallest-screen check. Adapt all three to the medium.

| Game | What the master should show | What to separate and test |
|---|---|---|
| Text adventure | A choice alters a later passage | Prompt, focus, response and history at narrow width and large type |
| Audio-only exploration | A turn brings a hidden exit into audible focus | Cue source, direction, competing sound and recovery at the intended listening level |
| Cards or puzzles | The move that changes which options are legal | Face, back, selection, invalid move and resolved state without leaking hidden information |
| 2D action | A strike lands against the busiest background | Pose, pivot, contact frame, interrupt, terrain seam and effect clearance at native scale |
| Vehicles | Braking shifts the load while a turn comes into view | Contact patch, suspension, route marker and dashboard from each driving camera |
| 3D exploration | A hand fits a tool into a moving latch | Grip, socket, reach, surface response, collision and occlusion in motion |
| VR | The player reaches, grabs and releases at arm's length | Stereo depth, handedness, seated reach, tracking loss and comfortable cue distance |
| Hybrid or custom | A decision crosses a boundary between modes | Add a named area for the transition and verify what changes and what persists |

## Assign the work

Derive scope from the selected interactions and countable promises. A game with five different bosses and five regions needs a design for each boss and region, attacks and reactions, landmarks, reusable parts and the cues that connect them. A single type puzzle may need just one grid and a state sequence. Cross-check the inventory against the design before assigning work. Account for the main action, a mistake and its recovery, including the objects the player reasonably expects to affect.

Start with the master, then resolve the lead subjects and spaces before dependent studies. Use [individual sheet templates](design.md#image-sheets-for-nano-banana-or-any-other-image-tool) for each distinct job. Give a modular piece its own prompt with unit scale, variants, attachment surfaces and one assembled example. Carry those decisions into the engine. Check geometry, rig or state logic, materials, collision and timing where applicable. A picture of a joint cannot establish that it moves correctly.

Inventory new, supplied and reused work. Group cosmetic variants only when they share construction and tests. For each job specify scene, purpose, scale, states, source, dependencies, one observable test and who handles art, behavior and integration.

Write a distinct standalone prompt per job, including inspection of existing assets. Include the relevant master traits, practical views, what changes and what must match.

- **subjects** — Preserve silhouettes and proportions through usable angles, expressions and action poses.
- **spaces** — Show layout, threats, landmarks, routes and joins. Separate background scenery from playable surfaces.
- **parts** — Show grips, pivots, attachment points and variants in use, including broken or deployed states.
- **motion** — Trace preparation, commitment, contact, recovery and any interrupt the player can cause.
- **materials** — Establish surface scale, light response and wear. Derive related maps from a common source and [check the channels](materials.md) on the asset.
- **interface** — Check input, focus, selection and failure at each intended size. Provide alternatives for cues the player may miss.
- **effects** — Show the trigger, peak and clearance. Keep the next decision readable through the busiest event.

Cover each of these seven areas in at least one asset's `areas` or give a specific reason under `omissions` keyed by that area. Never do both. An asset may cover several areas. Include at least one asset or perceptible cue. Add custom areas such as `spatial-audio` where needed. Use unique lowercase kebab-case asset IDs up to 120 characters, the same format for custom areas and only real asset IDs in `dependsOn`. Keep dependencies acyclic.

## Example board

Use this object as `board` in an initialized proof. During planning leave `observed` and the review fields empty until you have evidence.

```json
{
  "title": "Lockstep",
  "medium": "Single-screen touch puzzle seen from above",
  "style": "Flat navy and ivory ink with orange reserved for focus",
  "scale": "One cell is 48 CSS pixels on a 320-pixel-wide phone",
  "master": {
    "moment": "Tap the elbow tile to complete the canal between two docks.",
    "detail": "Inspect the elbow edge meeting the adjoining straight channel.",
    "small": "At 320 pixels both docks and the last open gap remain distinct.",
    "prompt": "Draw an overhead flat-ink canal puzzle. Center a five-cell navy grid with two ivory docks. Give the orange focus ring to the elbow that closes the route. Add a close view of the join and a 320-pixel phone layout with 48-pixel cells."
  },
  "omissions": {
    "materials": "The renderer uses solid vector fills with no surface or lighting simulation.",
    "effects": "The joined channel itself communicates success, with no separate effect."
  },
  "assets": [
    {
      "id": "canal-bed", "name": "Dock grid", "areas": ["spaces", "parts"],
      "role": "Fix the two route endpoints on the puzzle screen.",
      "states": "Open crossing and connected crossing",
      "source": "Original vector paths", "owner": "Puzzle developer handles art, rules and integration",
      "dependsOn": [],
      "prompt": "Draw a five-cell square navy puzzle grid from above. Use 48-pixel cells and ivory dock mouths at the midpoint of opposing edges. Show disconnected and continuous waterways at the same scale.",
      "test": "Trace both endpoints at phone width before and after completing the crossing.",
      "status": "planned", "observed": ""
    },
    {
      "id": "turn-tile", "name": "Elbow control", "areas": ["subjects", "motion", "interface"],
      "role": "Rotate the canal elbow by one quarter turn per tap.",
      "states": "Focused, rotating, aligned and locked",
      "source": "Original animated vector path", "owner": "Puzzle developer handles art, input and integration",
      "dependsOn": ["canal-bed"],
      "prompt": "Show a 48-pixel navy square from above with an ivory elbow joining two adjacent edge midpoints. Draw focus, a 45-degree intermediate pose and the final 90-degree position side by side. Keep the orange focus ring clear of the channel.",
      "test": "Tap twice during rotation. Verify one quarter turn and a continuous locked path.",
      "status": "planned", "observed": ""
    }
  ],
  "review": {"kind": "", "target": "", "limitation": "", "take": "", "comparison": "", "correction": "", "retest": ""}
}
```

## Export, compare and close

1. At planning time run `node <skill>/scripts/one-shot.mjs board proof.json` to export `proof.board.md`. Optionally append `--prompts=NEW_DIRECTORY` for individual text files in a fresh directory. Edit the JSON as the source of truth.
2. Make or reuse the master and relevant studies before modeling or implementing their assets. Record the actual reference in `review.target` by local project name, view or cue. Set `review.kind` to `original`, `supplied` or `nonvisual` for a cue or timing study. When rendering is unavailable, set `fallback`, explain why in `review.limitation`, identify the best available substitute and continue with the plan. Label an unrendered prompt honestly. Keep references private and stay within authorized costs.
3. Build the riskiest interaction first. Capture the real approach, contact and recovery from the play camera or equivalent output. [Compare at matching scale](art-direction.md), including the closest detail and smallest presentation. Inspect blocked routes, drifting scale, floating grips and cues hidden by other events. Repair the cause, replay the same inputs and repeat after integration.
4. Track each row as `planned`, `referenced`, `built`, `integrated` or `verified`. Only `verified` passes delivery. Record what each test actually showed in `observed`. In `review` identify the reproducible take, comparison to target, correction or reason to keep the result, and retest outcome. Keep any gaps visible. A prompt records intent, a concept establishes a target and a playtest demonstrates behavior.
5. Keep the first playable receipt and complete the [final session](gameplay.md#3-keep-two-play-sessions). Export again after target updates. Run `node <skill>/scripts/one-shot.mjs check proof.json`. The check requires the exact current `proof.board.md` export. Inspect actual play even when the record passes.
