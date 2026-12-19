# The Guardian (the red troll, redrawn), his slam: ATTACK STOPPED

ATTACK STOPPED: the Guardian, slam: at step 1 (the plan, before redrawing): with its list of 35 frames and its hit on frame 25 (both the game's, unchanged without the main chat's word: ATTACK_STANDARD.md section 3), a BOSS's buried club (at least 5 frames, buriedFrames) and its recovery (at least 6 frames, recoveryFrames) need 25 + 5 + 6 = 36 frames after frame 0, a list of at least 37; it has 35 (frames 0 to 34): 2 frames short. Rows its list makes impossible: buriedFrames (bar 5) and recoveryFrames (bar 6), together. Asked: either the list made 2 frames longer (37, the hit still on 25), or the exception agreed (2.4). Nothing more is drawn until then.

## The numbers

- The list: `attack` (the game's slam), 35 frames at 30 a second (`godot/assets/monsters/guardian4_lists.json`); the game lands the
  hit on frame 25 (`godot/scripts/check_guardian2.gd`: "his slam landed on its blow's frame", 24 to 26; the last run: 25).
- The bars (`node tools/force_card.mjs --bars`, BOSS): buriedFrames 5 (endsOn "buried": the club stays where it landed while the
  body sinks onto it); ALL recoveryFrames 6 (after the follow-through, back to READY).
- CONTACT = 25; the last buried frame (followEnd) at the soonest 25 + 5 = 30; END at the soonest 30 + 6 = 36. The list ends at 34.
- So one of the two rows fails whatever is drawn: buried 5 leaves a recovery of 4 frames; a recovery of 6 leaves 3 buried frames.

## What was not done

The slam's motion was not redrawn under the standard (the heave over several frames, the hold only at TOP, fully wound): its card
cannot pass until the list's length or the exception is settled, and the standard says nothing is drawn before that (2.4). The slam
is as it was at 533e3eca.
