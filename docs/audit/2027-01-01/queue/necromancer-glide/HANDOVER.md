# The Necromancer on art/necromancer-redrawn: where it stands, for the session that goes on

Nothing is baked, nothing of the game's code is touched, no Godot import has been run; she sleeps in `IN`.

## Settled, with the owner's yes (told by the dispatcher)
- THE FIGURE AND THE HOLD (faces.jpg, b76daeb80): “Yes, that's her (Recommended)”. The blade's point faces the way she faces wherever she does not strike: `aimed` in `raven_bones.ts`; `tools/first/raven_points.ts` stays in every check.
- His words on the blows: no scythe held upside down, no head that flips. So: the head rolls at most 35 degrees about its shaft, on the way home too (`tools/first/raven_turn.ts`).

## Waiting: the dispatcher's look at bare_close.mp4 and mend_1 to mend_4, then the owner's at the film, then the bake

## The tools (all `npx tsx tools/first/<name>`, none needs Godot)
- `raven_points.ts` (point and facing), `raven_turn.ts` (roll of the head), `raven_clip.ts <move>` (what goes through her), `raven_wing.ts` (open wings from eight sides), `raven_late.ts` (taps on her way home; run it again when a sweep or its way home changes), `raven_force.ts` and then `node tools/force_card.mjs --body docs/art/attacks/necromancer/<move>/force.json`, `raven_crown.ts`.
- `raven_mend.ts <group> <seconds>` looks for a pose that is clear (groups: one home1 home3 two home2 raise2 three in burst harvest rest; `SEED=`, `OUT=<file>` to try several at once); it writes `raven_mend.ts` in `src/art/first`.
- Pictures: `raven_strip.ts <out> <times> <sides> <move:first-last/step>`, `raven_eight.ts <out> <times> <move:picture> ...` (`ROWS=2 ARROW=1 BOX=x,y,w,h`), `raven_beside.ts` with `raven_beside_sheet.py`; film: `raven_bare_film.sh <out.mp4>` (two to three minutes).

## Done, not baked and not yet seen in the game
- `tools/first/necromancer_lists.ts`: `room.feet` are two places in the middle of her hem; `go halt turn_l turn_r` are in; `stride` from the length of her glide's round.
- `godot/scripts/first/necromancer.gd`: `FLOWS`; a tap that comes later than they allow goes back through pictures she has into the next wind-up (`_late`, the table necromancer_late.gd): no list of its own, nothing more to bake.
  No joint goes more than 17.2 dots a picture there (over 14 in the middle of the ways home), the blade's point up to 113 in one: look at it at the game's pace.
- The thrown scythe (`flying` in `raven_air.ts`): twelve pictures looked at, the blade right, nothing to change.

## After the yes, still to do
- `godot/scripts/first/necromancer.gd`: play `go` as she sets off, `halt` as she stops, `turn_l` and `turn_r` an eighth at a time; the breath along her hem drawn under her (`breath` in `tools/first/raven_stage.ts`); steps silent: `hem_for` in `heroes/necromancer.gd` has not yet bog, boards, snow, ice.
- Then bake, force cards, `--only=firstcheck`, card, bag and town looked at, a new film under 13 MB. Her run is now 24 pictures held for eight sides (was 16): look at what she holds in memory.
