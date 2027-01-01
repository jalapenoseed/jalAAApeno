# Start a game

Use this when someone hands over the repo to start a game, invokes jalAAApeno without a brief or asks for a new game. Read the request and inspect the supplied images first. Do this **once, before choosing the premise or rolling the seed**. For an existing game, review, bug fix, package task or repo maintenance, go directly to the requested work.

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

1. **Separate fixed decisions from open ones.** Keep the stated intent and genre essentials. If the entire design is specified, skip the draw and record it as supplied. For an existing project only reroll the parts the user asks to replace.
2. **Run the [originality check](originality.md).** Even for “surprise me”, use `node <skill>/scripts/seed.mjs --explore` to start three independent directions for the open parts. Compare names, themes, motifs and the underlying story or pattern of play with each other and with known work. Remove proper nouns and test whether each premise still differs. Keep past games out of the creative brief. Use `avoid` for known exclusions, especially on a new machine.
3. **Draw one complete design.** Write the private choices file in the [documented format](originality.md#make-a-private-choices-file). Run `node <skill>/scripts/seed.mjs --game ideas.json > draw.json`. If blocked, replace the overlapping ideas within the brief. Preserve the input, selected row, seed, image traits and one-sentence game privately. Carry the choice through the controls, world, sound, art and films. State the chosen direction briefly and continue without another approval step.
4. **Start the [one-shot brief](one-shot.md).** For a build, pass `--draw=draw.json` at initialization and fill `originality.review`. For a prompt, include the selected direction and name-free comparison inline. Never splice different options together.

For every one-shot, plan the [opening sequence](opening.md) from logo to first action and set the [gameplay standard](gameplay.md). Use the player's reference or choose a comparable interaction. Describe what makes the tenth attempt interesting, which adjustments belong to the player and how the engine supports them. Trace the [reinforcing and balancing loops](behavior.md) that change the next decision. Carry these decisions into a [production board](production-board.md) before implementation, even without supplied images. Use the same named assets and style across the game. For nonvisual play map the cues, flow and timing. A prompt-only handoff carries the board, individual prompts and planned playback checks inline. Continue without another interview or sign-off.

## Reroll and replay

- **“Another one” or “reroll.”** Keep answers, image traits and exclusions. Draw again without `--seed`. For a targeted change, save the previous selection and vary only the named part. When options run out, generate new compatible ones. Preserve earlier work unless asked to replace it.
- **“Use that seed again.”** Use the same ordered options and append `--seed=42` with the saved number. Explicit replays ignore recent history and leave it unchanged. Restore the saved concept and assets. A seed repeats the selection and starting numbers. It cannot regenerate an identical AI-authored game from a number alone.
- **Runtime randomness.** If needed, initialize separate deterministic random generators from `streams.layout`, `streams.encounters` and `streams.detail`. Keep cosmetic draws from changing enemy timing or routes. Save generator state or replay from a known checkpoint with the same build, inputs and simulation step. Check that a poor early choice or depleted resource has a recovery route, and that each generated goal is reachable. Test alternate seeds in addition to the chosen run.
- **Storage.** A full draw keeps fingerprints for the last 64 selected games in `~/.jalaaapeno/games.json`. See [privacy, history and fallback](originality.md#what-the-helper-can-see). The original 24 patterns and three-field arrays remain available for mechanic studies and old replays. They use the separate 16-move `recent.json` history and do not complete the originality check.
