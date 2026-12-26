# THE CLERIC'S WALK (branch art/cleric-run)

The owner, 26 December, playing the live game on his phone: “The cleric’s walk is bad”. Beside this file: `clerics_walk_now.jpg` (her run as it is: side, front left, front, back) and `gladiators_run.jpg` (one that is right).

## What is wrong (looked at picture by picture)
1. ONE FOOT. From the side a boot kicks out BEHIND her; none ever comes forward. The robe hangs to the ground like a bell and hides the leg that should carry her. She limps along like a bell on one leg.
2. NOTHING ABOVE THE BELT MOVES. The shield arm stands out stiff, the flail hand is fixed, the shoulders do not turn, the head does not ride.
3. THE FLAIL. The spiked ball hangs in front of her feet and lower than the ground she runs on; it hardly swings. She would trip over it.
4. SHE IS BENT like an old woman with a stick. She is a stern crusader, a warrior nun.
5. The robe has no weight, the veil no wind.

## What it is to be
A warrior nun striding into battle: calm, heavy, certain. Never jerky, no knees up to the belt.
- Chest up, head level, eyes ahead. The robe is split in front, as it always could have been: at each stride the forward leg comes THROUGH it, greave and boot, heel down, the weight rolls over it, the other leg pushes off. From every side both feet are seen in turn.
- The foot that stands does not slide: it goes back exactly as fast as the ground at her speed in the game.
- The robe opens and falls back in two or three large folds, half a beat late; the veil streams behind. Large calm planes as in all her pictures, no thin strokes.
- Shoulders turn against the hips. The shield arm is bent, the shield close before her side, riding with the step.
- The flail as one really carries it on the run: the haft low at her hip, the chain short, the ball swinging beside her knee, there and back once in two steps, always clear of the ground, never before her feet, never through robe or shield. Right from all eight sides.
- HER LOOK STAYS TO THE DOT: face, habit, shield, flail, colours, size (his yes, 24 December). No other move of hers is touched, unless her stand and her run no longer join: then the first pictures of the run.

## Where
src/art/heroes6 (the Cleric, in old files the Templar), baked into godot/assets/heroes/cleric_anew*. Look for EVERY place her steps are seen: the run in the levels, the walk in town, the picture on the hero page (six_art.gd `_lend_run`), and any move during which she walks. One new walk for all of them.

## Order of work
1. The side view alone, all its pictures, laid under each other with the ground line; then the other seven sides.
2. Look at it as a film at the phone's size and four times larger and slower, beside the old one, the Gladiator's and the Cannoneer's. tools: outlines.py, cut_scan.py after the bake.
3. ONE FILM for the owner, 12 to 15 s, 1266 x 584, bare, no words in it: first she runs through a level of the live game (all eight ways, stops, starts), then old and new side by side, large. Commit it with the report "CLERIC'S WALK: READY FOR THE OWNER" (first line in capitals, then eight lines or more: what was changed, what was looked at, what is weak).
Then end your turn. No other polish, no wide tests: her own unit tests and one run through a level.
