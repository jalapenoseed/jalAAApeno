# Camera, thumbs and a quiet screen

These three rules come from people playing games made with this skill. They are the default for every new game and win over taste, over realism and over "but it looks good in the screenshot". The player's own answer about camera or controls wins over them, and so does the existing camera of a game you were only asked to review.

## 1. The camera stays put

A camera that turns, zooms or slides by itself makes people feel lost and a little sick. It is the first thing they complain about. Pick **one** of these for the whole game, and write it in the GDD:

| Pick | When | Numbers to start from |
|---|---|---|
| **Top** (2.5D, looking down from a fixed side) | The default. Phones, brawls, puzzles, small planets, anything with one thumb | pitch 50 to 55 degrees, he is about 1/12 of the screen height, field of view 40 to 46, further back when the screen is tall |
| **Shoulder** (behind one shoulder) | Shooting, exploring, big views | 4.6 m back or more, whole body on screen, 0.5 m to the side, field of view 50 |

- It follows the player's **position** and nothing else. It never turns because he turned, sped up, fell or came near a wall.
- Only the player turns it, and only in shoulder view: drag, mouse, right stick. In top view a stray thumb must do nothing.
- Never push it forward because a wall is in the way. **Cut the wall away** instead: both kits do this by themselves, and a roof opens when he goes inside.
- Too close is worse than too far. If in doubt, go 25% further back.
- No angle zones, no camera hints per area, no bob, no lean, no speed zoom. A boss or an arena may have one locked shot of its own that shows him and the threat together.
- On a small planet, carry the heading along the ground as it curves. That is the only turning.
- Do not take the camera away in the middle of play to show something. Make the thing bigger, brighter or nearer. Cutscenes go before and after a place, not inside it.
- Vehicles, flight and races are the exception: behind, locked to the path, no roll of their own. Side-on, first-person and pixel games keep the camera their form needs, just as still.
- Trailers and cutscenes direct their own shots. This page is about play.

Test: put the stick hard left for five seconds. If the horizon or the floor turns, it is wrong.

## 2. Three things under the thumb

On a phone the hands are the clutter.

- **At most three buttons**, in one corner, in reach of one thumb without letting go. The one used most sits where the thumb rests.
- To get to three, merge: the verb that goes up is also the jump. The attack takes the nearest target. Doors and people work by walking up to them and tapping. Slow motion, aiming and running start by themselves when they are needed.
- The stick appears under the thumb when it lands, faint, and goes away after. No drawn stick waiting on screen.
- Buttons are 70 to 90 px, 80% solid, with a picture and no words. A small faint pause in the far corner. Nothing else.
- Mirror it all for left-handed players, one switch in settings.
- Keyboard and gamepad may have more keys for the same moves. Prove the game with **only** the stick and the three: `THUMBS=1 node tools/bot.mjs 1` in the drawn kit.

## 3. If they cannot say what to look at, take something away

Look at a phone-sized picture for one second. You should see, in this order: him, what can hurt him, where to go. If anything else speaks first, remove it.

- **No** score, counter, bar, map, goal text or combo number while playing. Put numbers on the pause and end screens. Health is shown on him or on the button.
- One voice at a time. A bubble closes when its speaker is off screen. A shouted word on screen only for the best moment and for losing.
- Half the particles you want, then half again. A hit needs one flash, one ring and one sound.
- Props go in groups with bare ground between them. The path is one flat, light colour and stays empty. Pickups: a third of what you first placed.
- Texture, hatching, grain and outlines belong to the background and are quiet. He and the foes get a clean thick edge in their own colour. In the drawn kit that is `sticker()`, and `QUIET` turns the drawing noise down.
- Grey test: make the picture grey. He, the threat and the goal still stand out.

## Before you hand it over

- Pictures at 390x844 and 844x390 from five places, buttons on. List everything on screen that is not him, a threat, the way or a button. Remove a third of it. Look again.
- Say in the message which camera you picked and that settings has the other one.
