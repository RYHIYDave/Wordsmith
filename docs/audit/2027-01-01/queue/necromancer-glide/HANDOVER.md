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
- On the small card of the hero choice the blade of her scythe is outside the frame (cards_and_bag.jpg); large on the stage it is whole, close to the edge.
- The feathers' rush is chosen by its numbers, and nobody has listened to it. Her scythes she finds and the other words are not looked at.
- A tap very late after the second sweep: the blade dips back for one picture.
- The blade is hard to see in the white head of its own trail. The shaft's foot in sweep one, pictures 14 to 17, is as it was.

## NOW: TWO MENDS, THEN TO JOIN (the dispatcher's order of 2 January 2027, 18:11 UTC; neither is begun, main is not merged in)
1. THE SWEEPS' LIGHT: its round head with the blade inside it looks like a smiling whale (trail_1_sweeps.jpg). Only its shape is mended, not the motion. A crescent POINTED AT BOTH ENDS: its front runs out into the blade's own point; nothing of it ahead of
   that point, nor more than 2 dots outside the blade's outer edge; the hollow inside the blade's curve stays empty. Widest about a third of the way behind the blade, thinning to the tail. The blade on top, all its steel readable, at most a one-dot white
   edge on its outer side. The same for sweep three and the Harvest's throw and way home. All eight sides, four times enlarged, and asked of each: what animal or thing is this? None.
   Where: `trail` in `src/art/first/raven_stroke.ts`. `W` is how broad it is (now broadest at the blade, closed by a round end), `at` lays a quarter of it outside the way of the point, `core` is the white. `strokeOf` cuts out only what of her stands nearer
   than the light: the blade does not always. `flying` in `raven_air.ts` uses the same `trail` for the scythe in the air.
   Look: `OVER=1 npx tsx tools/first/raven_strip.ts ...`, `ROWS=2 OVER=1 BOX=10,25,310,245 npx tsx tools/first/raven_eight.ts <out.png> 4 tap1:10 tap2:10` (then tap3:11 big_go:8). No Godot needed.
   Bake again: `npx tsx tools/first/bake.ts necromancer tap1 tap2 tap3 tap1_walk0 tap1_walk2 tap2_walk0 tap2_walk2 tap3_walk0 tap3_walk2 big_go flying`.
2. THE SMALL CARD of the hero choice cuts her blade off: blade and crown whole, a size smaller is fine. `godot/scripts/cards_anew.gd`: main has changed it (ac576246a, the Demon handled there), so merge main first.
3. Main merged in, a new film the same way, firstcheck, one packed try of her sweeps, and TO JOIN with the sha to the dispatcher. She is not woken; the joiner does that.

On a fresh machine: `npm install --no-package-lock`; `pip install zstandard` (without it packed.sh goes on and packs nothing); the import took some 40 minutes beside the bake; the whole bake 23 minutes (`.bake` is not in git, so the first bake paints all).
Never start packed.sh while raven_film.sh runs: its godot/override.cfg would be copied along. Look at the context after every step: the session before this one went to 390k.
