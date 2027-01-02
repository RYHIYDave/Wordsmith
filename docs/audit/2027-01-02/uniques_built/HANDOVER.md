# Handover: the uniques of three heroes (2 January 2027, 19:10 UTC)
The session that built them stopped here: its context was at some 764,000 tokens, far past the 300,000 it was given; it had not measured it in time. README.md beside this says what is where.

## Done and pushed (feat/uniques-three, from main b88f3f4e1)
All 22 pieces: rules, looks, card texts, pictures, the check, three films. Switch `newuniques`, off. Rule check: Assassin 41 lines, Spellslinger 28, Cleric 21, 0 wrong; finds (drops, pictures, a save) 0 wrong;
say_what_happens and noit 0 fail. The heroes' own checks with the switch off: 0 wrong, but the Cleric's `--part=rules` lines 8, 9, 10, which are wrong on main too, with the same numbers.

## To do: the dispatcher's notes, NONE of them done yet
A. IN THE GAME
1. The Assassin's marks: no crossed strokes at any count, from any side; short parallel cuts all slanting one way, one to five side by side, the fifth beside the others, at most a third of the foe's height, on the
   chest. They are THE LIVE GAME'S OWN marks, not the uniques': painted by src/art/heroes6/assassin_fx.ts (marks; paintTally), baked by tools/heroes6_assassin_bake.ts (`things.marks`, `things.tally`) into
   assassin_anew-things.png, drawn by heroes/assassin_look.gd `_painted`. He can carry 8 (10 with the talent Ten): one to five strokes alone do not say that; ask how 6 to 10 are to look, or go on with more strokes.
2. Nine Sheaths in the game (heroes/assassin_own_look.gd `floor_`, `_blade`): the fan BEHIND his body, its middle at his shoulder blades, points out and a little down, his body over the roots, no hard black outline;
   an empty place a dim thin sheath, a loaded knife catches light; they follow him a beat late. Now: a fan over his shoulders, loaded knives only.
B. PICTURES (src/art/items_new_uniques.ts, then tools/new_uniques_icons.ts and .py, then the sheet with COLS=8 and NAMES)
3. Nine Sheaths: a leather knife roll standing upright, tied with one cord, nine handles out at the top in two rows, one half drawn with a cyan edge (this is the later word; an earlier one asked for a hanging belt).
4. Inkfoot: a boot from the side first: toe, heel, sole, straight shaft; ink runs from the sole in three or four drips, a small torn footprint, no round puddle.
5. Forced March: short straight thick spikes set unevenly round a plain iron drum; no spokes, no hooks, no star.
   AN EARLIER NOTE asked also for Bandolier (a strap in one open loop, slender shots, one loop empty), Duster (no gap up the middle, wide collar, hem blown aside) and Wide Brim (the hat of his own figure: drooping brim,
   worn crown, a cyan stone in the band). The later note says 19 of 22 stay, so these three may stand: ask. NOT redrawn.
C. FILMS: the Assassin's cut again only where the marks and the fan are seen. The Spellslinger's Bank Shot at a wall less at the edge, hero and foe well lit, the shot seen to go to the wall and back twice
   (first/film_newuniques.gd `_f_ssbank`). Bandolier, Duster, Wide Brim two or three seconds each where something can be seen (`--worn=`; their scenes are not written).
D. STRENGTH. Held Breath a little more at one enemy (0.98 at level 30, 0.87 at 50). NOT MEASURED since their last change: Single Chamber 200%, Carousel 40%; Reckoning 800% and Brittle Light 500%
   at level 30 (level 50 below is with them). The crowd of Empty Cloak, Nine Sheaths and Shears at level 30 was measured before their last change, at level 50 after it.
   Another session draws each unique weapon in the hero's hand after these pictures (art/skins-one): say so when a weapon's picture changes.

## The Cleric, level 50 (one enemy / crowd of ten, a good rare = 1)
Reckoning 0.95 / 0.84. Comet Chain 1.13 / 1.16. Many Heads 1.19 / 1.27. Forced March 0.92 / 1.32. Brittle Light 0.85 / 0.85. Iron Verdict 1.04 / 0.85.
Under 0.95: Reckoning and Iron Verdict in a crowd, Brittle Light in both, Forced March at one. Over 1.3: Forced March in a crowd. Not mended.
Numbers that are not the owner's picked ones: Reckoning 800% (was 200%), and the ward's burst keeps its share; Many Heads 8% a ball (was 30%); Brittle Light 500% (was all of it, 100%). Comet Chain's text now says that Flail
waits till the ball is back. Forced March and Iron Verdict are as picked.
Weak to the eye: no flail has a head of its own in her hand (all four show today's rare one); Reckoning's great ball lies over the painted one; Comet Chain over the ward shows the flail twice; on a long march her feet slide.

## What costs time
- The whole import takes well over an hour. Setting the bosses' and the other heroes' pictures aside made it seven minutes; but then NEVER `git add -A`: stage by name, and put them all back before the end.
- While a film is made godot/override.cfg exists: never commit it.
- Strength games are noisy in a crowd (a fifth): ask for several seeds.
