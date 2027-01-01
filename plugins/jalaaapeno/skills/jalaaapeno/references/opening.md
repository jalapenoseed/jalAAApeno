# From logo to first move

Every new game follows **logo splash → game title / Start screen → applicable setup screens → opening cutscene → gameplay**. Transition between every pair, including consecutive choices. This applies across engines, genres, first playables, game-only deliveries and standalone prompts. It describes the game itself. A commercial or developer capture has its own edit.

## Direct the opening

1. **Reveal the mark.** Use a short animated logo grounded in the game's materials, light or motion. Give it a readable hold. Load the next view behind it. Carry an element through the transition, such as the last stroke of a crest becoming the horizon.
2. **Land on the game's title.** Show its own distinct composition and a clear Start action. Let the scene breathe while the player decides. Keep the first story event for later. Show Continue only for valid saves. Keep settings and accessibility available before play.
3. **Follow the player's route.** Put choices in dependency order for this game. For example, local play might go from mode to team, while an online route might require an account, server, character selection and a creator only for an empty slot. Use a guest path where supported. Omit irrelevant steps. With no setup, Start leads directly into the cutscene. Let Back revisit earlier screens, preserve valid choices and clear dependent ones that no longer apply. Resolve account errors or unavailable content here. Keep credentials out of saves, prompts and test logs.
4. **Introduce the game after confirmation.** Use the selected hero, kit, mode or location where relevant. Establish where the player is, what just changed and what they can do about it. Without a story, stage the premise in motion. For a race, follow the chosen vehicle onto the grid as the starter raises a flag. For a puzzle, show the last tile slipping out of place. A loading bar, logo animation, idle menu or instructions alone cannot serve as this scene.
5. **Hand over control once.** Match the last shot to the playable state. Reveal the objective, HUD and control cue when the player can act. Hold movement, damage, scoring and gameplay clocks until then. Release captured inputs so confirming a choice cannot dismiss the scene or fire the first shot. Start and Skip must work with the intended devices. A deliberate scene skip lands at the same playable state as watching to the end.

Keep transitions legible on the smallest display. Respect safe areas, large text, keyboard focus and the on-screen keyboard. Keep the active field and confirmation reachable. Offer reduced motion, captions for spoken information and a clear route on mute. Use short fades or matched cuts for reduced motion without removing stages. For screenless games translate the same beats into a recognizable sound or tactile mark, a distinct start cue, any choices, a staged introduction and a clear signal to act.

A cold launch always includes the splash and title. A genuine Continue can restore a saved checkpoint. It cannot substitute for testing New Game. Retry, respawn and level changes need no repeated logo. Test tools that enter play directly cannot count as opening evidence.

## Plan every distinct path

Fill `gameplay.opening` before the [production board](production-board.md). Give each path a unique lowercase ID. Record each distinct sequence of screens once. Alternate values on one screen can share a route. Each selection needs an `id`, the transition into it in `enter` and the decision in `choice`. Write `selections: []` for a game with no setup. Reserve `splash`, `title`, `cutscene` and `gameplay` for the fixed stages.

```json
{
  "splash": "Two tire tracks draw the studio mark in wet clay.",
  "toTitle": "Pull back along the tracks to the starting line.",
  "title": "The race title reflects in a puddle beside Start.",
  "routes": [
    {
      "id": "local",
      "selections": [
        {"id": "mode", "enter": "Start raises the event board.", "choice": "Pick a time trial or a heat."},
        {"id": "vehicle", "enter": "The event card flips to the garage.", "choice": "Select a legal vehicle for this event."}
      ],
      "toCutscene": "Follow the chosen tires over the garage threshold.",
      "cutscene": "The starter waves the chosen vehicle into its lane on the rain-soaked grid.",
      "toGameplay": "Settle into the driving view as the starter drops the flag.",
      "firstAction": "Feed in the throttle to limit wheelspin on the wet line."
    }
  ]
}
```

For a standalone handoff, include the filled paths, visual or sound cues, transitions, retained choices and tests inline. Assign the logo, title, screens, scene and handover to the board's actual assets and cues. In the [3D kit](kit.md) configure the world setup. In the [drawn kit](drawn.md) use the opening comic.

## Test the first playable and the package

Start each route from a clean launch through ordinary controls. Watch the entire scene once without skipping. In each [session](gameplay.md#3-keep-two-play-sessions) fill the matching `opening` entry from that run. Log the observed `sequence` using the exact IDs. Describe the `transitions`, the first live input and result in `control`, and how confirmed `choices` carried through when there were selections. Example for the route above, if observed:

```json
{
  "id": "local",
  "sequence": ["splash", "title", "mode", "vehicle", "cutscene", "gameplay"],
  "transitions": "The tracks led to Start. The event board flipped into the garage. The tires rolled onto the grid and the camera settled behind the car.",
  "choices": "The time trial started on an empty grid with the selected front-wheel drive car.",
  "control": "The timer waited for the flag. Holding Confirm did nothing. A fresh throttle press turned the front wheels."
}
```

Repeat with rapid taps, held input, Back and a changed choice. Test any skip, resume and failure paths separately. Reject missing or reordered steps, a cutscene that begins behind a menu, play under an overlay, a stale character, an inaccessible action or a lost first input. Review the actual transitions and repair failures. The checker compares recorded paths and evidence against the plan. It cannot inspect a game's imagery or verify a report by itself.
