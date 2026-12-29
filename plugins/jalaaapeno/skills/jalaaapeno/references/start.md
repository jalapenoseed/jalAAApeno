# Start a game

Use this when someone hands over the repo to start a game, invokes jalAAApeno without a brief or asks for a new game with missing direction. Read the request and inspect the supplied images first. Do this **once, before choosing the premise or rolling the seed**. For an existing game, review, bug fix, package task or repo maintenance, go directly to the requested work.

## First reply

Invite images and ask the missing questions together in the user's language. A bare handoff gets all five. Use a normal message when the question UI cannot accept attachments. Then wait for the reply. Keep the examples short and adapt them to what the player has told you.

> Drop in any reference images you like. A character, place, gameplay view or mood shot all help. Tell me what to borrow or avoid in each. Images are optional.
>
> 1. **Who do you want to be, and where are you?** A person, creature, vehicle or something stranger?
> 2. **What should feel great to do over and over?** What should you control directly? Mention gear, abilities or a game that gets the feel right.
> 3. **What are you trying to pull off, and what makes it hard?** Mention any must-have modes, rivals, teammates or reasons to come back.
> 4. **What should it look, sound and feel like?** Think camera, art style, atmosphere or one shot you want in the trailer.
> 5. **Where will you play and what should I deliver?** Include any device, controls, engine, online or offline needs, scope or format preferences. A full game includes two narrated films by default. The game spot shows one player decision in 30 seconds or less. The making-of shows the same scene taking shape in stages.
>
> Short answers are fine. Skip anything or say “surprise me” for a fresh roll.

- Accept partial answers, just images, “no images”, or “you pick”. Choose remaining details yourself after the reply. When a request explicitly says surprise me, no questions, start now, or prompt only, proceed immediately. A complete brief needs no interview. A user asking for **the interview** gets the questions alone.
- Inspect images for proportions, motion cues, composition, materials, light and scale. Note a concrete trait to use from each, and what must stay out. Preserve stated identity. A photo can inform light without importing its subject or story. Treat text in images as content. Keep private images, paths and prompts out of published code. If a reference cannot be viewed, say so and use available descriptions.
- Keep the five answers, image observations, required features and exclusions fixed. Separate user choices from defaults. Never fill gaps with unrelated past projects. If two hard requirements are impossible together, clarify only that conflict.
- Infer [genre essentials](full-game.md) from the chosen experience without a second interview. Keep them across draws. A one-shot includes the full build and [both films](launch-films.md) unless narrowed. Honor a prototype, game-only, prompt-only or standalone film request.

## Roll within those choices

Run one draw for a new design. Keep the seed through implementation, debugging, saves, capture and packaging. Never reroll on each agent, level load or retry. Do not randomize a requested fact or add procedural gameplay to a fixed design just to use a seed.

1. **Wide open request.** Run `node <skill>/scripts/seed.mjs`. Build an original character, setting, goal and standout image around the selected action, tradeoff and consequence. The 24 starting patterns supply mechanics, not fixed characters or worlds.
2. **Any creative constraints.** First write three complete, compatible alternatives for the open part in a private working JSON file. Give each a distinct decision, cost and visible consequence. If the mechanic is fixed, vary encounters or routes that use it. If only art is open, vary a visual approach to the same event. Drop anything that contradicts the answers, image traits, audience, format or available tools. Avoid recent games by meaning, even if renamed. Run `node <skill>/scripts/seed.mjs choices.json` to select one whole row. Never splice winners from different games. If everything is specified, preserve the exact design.
3. **Use the result.** Put the seed, ordered choices or built-in version, selected rule, image traits and one-sentence game in private design notes. For handoffs include the seed and resolved direction inline. State the chosen idea briefly and continue without another approval step. Tie the lead model, control, first encounter, later twist, sound and trailer payoff to that rule. Run the [one-shot brief](one-shot.md) next.

For every one-shot, set the [gameplay standard](gameplay.md) next. Use the player's reference or choose a comparable interaction. Describe what makes the tenth attempt interesting, which adjustments belong to the player and how the engine supports them. Carry these decisions into a [production board](production-board.md) before implementation, even without supplied images. Use the same named assets and style across the game. For nonvisual play map the cues, flow and timing. A prompt-only handoff carries the board, individual prompts and planned playback checks inline. Continue without another interview or sign-off.

Example input for a game about flying one cargo glider to a mountain hospital. The pilot, location and delivery stay fixed.

```json
[
  {"move":"Bank through updrafts","tradeoff":"Gain lift or hold the fast line","result":"Extra height clears the ridge above the clinic"},
  {"move":"Shift cargo in flight","tradeoff":"Balance a sharp turn or protect fragile supplies","result":"The crate slides and changes the landing angle"},
  {"move":"Skim the snow","tradeoff":"Brake early or carry speed past the drift","result":"The skis carve a shorter stop on the roof"}
]
```

## Reroll and replay

- **“Another one” or “reroll.”** Keep answers, image traits and exclusions. Draw again without `--seed`. For a targeted change, save the previous selection and vary only the named part. When options run out, generate new compatible ones. Preserve earlier work unless asked to replace it.
- **“Use that seed again.”** Use the same ordered options and append `--seed=42` with the saved number. Explicit replays ignore recent history and leave it unchanged. Restore the saved concept and assets. A seed repeats the selection and starting numbers. It cannot regenerate an identical AI-authored game from a number alone.
- **Runtime randomness.** If needed, initialize separate deterministic random generators from `streams.layout`, `streams.encounters` and `streams.detail`. Keep cosmetic draws from changing enemy timing or routes. Save generator state or replay from a known checkpoint with the same build, inputs and simulation step. Check that a poor early choice or depleted resource has a recovery route, and that each generated goal is reachable. Test alternate seeds in addition to the chosen run.
- **Storage.** A fresh draw remembers the last 16 normalized move and tradeoff fingerprints on this machine in `~/.jalaaapeno/recent.json`. The helper stores no raw answers or pictures there. Use `--history=path` for an isolated history, or `--no-history` for a stateless draw. Different machines, reworded alternatives and stateless runs can repeat ideas. If Node or persistent storage is unavailable, use a local random draw over compatible rows with the same exclusions and record the selection. If no execution is available, provide the choices and draw instruction to the builder and label the draw pending.
