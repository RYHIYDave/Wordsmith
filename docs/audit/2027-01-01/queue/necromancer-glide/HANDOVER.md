# The Necromancer on art/necromancer-in-game: baked and in the game, asleep

She is not in `IN` (`godot/scripts/first/first.gd`): see her with `--heroesfirst=necromancer`. The owner has not seen the film (film_in_game.mp4) yet.

## Settled, with the owner's yes (told by the dispatcher)
- THE FIGURE AND THE HOLD (faces.jpg, b76daeb80): “Yes, that's her (Recommended)”. The blade's point faces the way she faces wherever she does not strike: `aimed` in `raven_bones.ts`; `tools/first/raven_points.ts` stays in every check.
- His words on the blows: no scythe held upside down, no head that flips. So: the head rolls at most 35 degrees about its shaft, on the way home too (`tools/first/raven_turn.ts`).

- HER WHOLE MOTION, glide and wings included (726516fda): yes, told by the dispatcher on 2 January 2027. Bake her as she is.

## The tools (all `npx tsx tools/first/<name>`, none needs Godot)
- `raven_points.ts` (point and facing), `raven_turn.ts` (roll of the head), `raven_clip.ts <move>` (what goes through her), `raven_wing.ts` (open wings from eight sides), `raven_late.ts` (taps on her way home; run it again when a sweep or its way home changes), `raven_force.ts` and then `node tools/force_card.mjs --body docs/art/attacks/necromancer/<move>/force.json`, `raven_crown.ts`.
- `raven_mend.ts <group> <seconds>` looks for a pose that is clear (groups: one home1 home3 two home2 raise2 three in burst harvest rest; `SEED=`, `OUT=<file>` to try several at once); it writes `raven_mend.ts` in `src/art/first`.
- Pictures: `raven_strip.ts <out> <times> <sides> <move:first-last/step>`, `raven_eight.ts <out> <times> <move:picture> ...` (`ROWS=2 ARROW=1 BOX=x,y,w,h`), `raven_beside.ts` with `raven_beside_sheet.py`; film: `raven_bare_film.sh <out.mp4>` (two to three minutes).

## In the game (2 January 2027)
- BAKED: 43 lists, 6075 pictures on 308 sheets, a move and a side on each, 1.13 MB the largest; taken in when first shown, let go 6 s after; nothing held always. Her most in the film 12.2 MB (28.6 before).
- THE TRAIL (`src/art/first/raven_stroke.ts`): one painted body, white at the blade and its outer edge, cyan, the inner edge torn. All eight sides: trail_1_sweeps.jpg, trail_2_third_harvest.jpg.
- THE GLIDE (`_floats` in `godot/scripts/first/necromancer.gd`): go, halt, turn_l, turn_r, an eighth at a time; one soft shade and none under feet; the breath along her hem, a quarter of a second.
- NO STEPS: `hem_for` in `heroes/necromancer.gd` plays `pair_wings`, 11 dB down, every 0.66 s, on every ground.
- BONEBURST: her dead fall to pieces in raw cyan light (`src/art/first/raven_light.ts`, lists burst1 and burst2; `goes_off`), in the colours of a word on the hold (seen with fire: `raven_film.sh <out> --hold=fire`); the old painted spikes are not shown for her.
- RAISING and HARVEST: the hand that draws them up, the scythe and the ravens out and back, as picked.

## Checked
- The points, the turn of the head and the force cards: pass. firstcheck: nothing wrong; harm at pictures 10, 39 and 68 as before. Rules 15 of 15, free roll 3 of 3, finger test 6 of 6 twice on a quiet machine.
- Talents 22 of 23: Open Graves is wrong in the check with her old pictures as well; why, not looked into.
- Strength, new against old: floor 6 crowds, three seeds, 6.9 felled a second against 6.6; floor 1's boss 25.8 against 23.4 harm a second; floor 5's boss 103.6 s both.
- PACKED, with the five who are in and her: 13 moves, town, the flight home, the cards, the bag, attacks, talents and record: 0 missing, 0 script errors, nothing shown without its colours. The slowest sheet of hers 1.8 ms (1.01 MB); she held 15.6 MB at the most there (one in a thick crowd).

## Weak, or not looked at
- On the small card she is about half as tall as the others: she is broader than she is high, and all of her is in it.
- The feathers' rush is chosen by its numbers, and nobody has listened to it. Her scythes she finds and the other words are not looked at.
- A tap very late after the second sweep: the blade dips back for one picture.
- The shaft's foot in sweep one, pictures 14 to 17, is as it was.

## THE TWO MENDS, DONE (2 January 2027, on art/necromancer-two-mends, main ac576246a merged in)
1. THE SWEEPS' LIGHT (`trail` in `src/art/first/raven_stroke.ts`): a crescent pointed at both ends, the steel its front: it begins in the blade's point, one thin white line along its back, swells behind the blade's root, widest a third of the way on, thin to
   the tail; three lighter strokes along the way, the inner edge torn in a handful of feather points. 28, 31, 37 and 34 dots broad (36, 40, 47, 44 before). It stays on the blade as it swings out after the blow. Shorter than the blade it is not drawn (the
   first picture of a sweep). In flight half a turn. Sheets: light_sheet.png (all eight sides, four times), light_flying.png, light_in_game.jpg (out of the film). The dispatcher has said yes to the shape.
   Measured: `npx tsx tools/first/raven_lights.ts [move ...]` (ahead of the point, in the hollow, outside the back).
2. THE SMALL CARD (`HER` in `godot/scripts/cards_anew.gd`): blade, crown and train whole, and on the large stage as well, where the point of the blade was cut off too. card_mended.jpg.
- Merging main: its releases are single commits, so git finds a far too old beginning (1371 conflicts). Reckoned from ceec2afaa or its parent, where this branch left the joining, there is none: `git merge-tree --write-tree --merge-base=261cd58e9 HEAD <main>`;
  then her own pictures back from HEAD (main leaves them out) and out of the Demon's folder, where git's guess at renamed folders lays them.

CHECKED after the mends: firstcheck 10 of 10, harm at pictures 10, 39 and 68. Packed with the eleven who are in and her: 13 moves, town, the flight home, the cards, the bag, attacks, talents and record: 0 missing, 0 script errors; the slowest sheet
1.5 ms; 14.3 MB held at the most; the light seen in the packed game. Not run again: rules, free roll, finger test, talents, strength (the motion and the blows have not changed). She is not in `IN`.

On a fresh machine: `npm install --no-package-lock`; `pip install zstandard` (without it packed.sh goes on and packs nothing); the import took some 40 minutes beside the bake; the whole bake 23 minutes (`.bake` is not in git, so the first bake paints all).
Never start packed.sh while raven_film.sh runs: its godot/override.cfg would be copied along. Look at the context after every step: the session before this one went to 390k.
