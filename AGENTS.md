# jalAAApeno

For a new game or a bare handoff of this repository to a game-building agent, open [Start a game](plugins/jalaaapeno/skills/jalaaapeno/references/start.md) first. Invite optional reference images and ask the five starter questions together, using any answers already supplied. Wait for the reply unless the brief is complete or the user wants you to proceed immediately. Keep their answers fixed. Draw one compatible game with the seed helper, then follow [jalAAApeno](plugins/jalaaapeno/skills/jalaaapeno/SKILL.md).

For every one-shot, including game-only work and prompt-only handoffs, make the [production board](plugins/jalaaapeno/skills/jalaaapeno/references/production-board.md) after the brief and before implementation. Include the master target, asset inventory, standalone prompts and applicable tests. Adapt the board to the medium, including nonvisual play. For builds, export it with `one-shot.mjs board` and compare real play against it.

For a full one-shot, use [modular game planning](plugins/jalaaapeno/skills/jalaaapeno/references/modules.md) before building. Complete the whole selected experience and [two narrated films](plugins/jalaaapeno/skills/jalaaapeno/references/launch-films.md) by default. Verify them with the [delivery checks](plugins/jalaaapeno/skills/jalaaapeno/references/one-shot.md#verify-a-build). Honor explicit scope and prompt-only requests.

For work on the repository itself, existing projects, reviews or focused requests, skip the interview and address the task directly. When changing the packaged skill, keep the plugin and ZIP aligned with `python3 tools/package.py` and `python3 tools/package.py --check`. See [release tests](tests/README.md).
