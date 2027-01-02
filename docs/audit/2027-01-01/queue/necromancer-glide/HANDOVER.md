# The Necromancer on art/necromancer-redrawn: where it stands, for the session that goes on

Nothing is baked, nothing of the game's code is touched, no Godot import has been run; she sleeps in `IN`.

## Settled, with the owner's yes (told by the dispatcher)
- THE FIGURE AND THE HOLD (faces.jpg, b76daeb80): “Yes, that's her (Recommended)”. The blade's point faces the way she faces wherever she does not strike: `aimed` in `raven_bones.ts`; `tools/first/raven_points.ts` stays in every check.
- His words on the blows: no scythe held upside down, no head that flips. So: the head rolls at most 35 degrees about its shaft, on the way home too (`tools/first/raven_turn.ts`).

## Waiting: the dispatcher's look at bare_whole.mp4 and far_1 to far_4, then the owner's at the film, then the bake

## The tools (all `npx tsx tools/first/<name>`, none needs Godot)
- `raven_points.ts` (point and facing), `raven_turn.ts` (roll of the head), `raven_clip.ts <move>` (what goes through her), `raven_force.ts` and then `node tools/force_card.mjs --body docs/art/attacks/necromancer/<move>/force.json`, `raven_crown.ts`.
- `raven_mend.ts <group> <seconds>` looks for a pose that is clear (groups: one home1 home3 two home2 raise2 three in burst harvest rest; `SEED=`, `OUT=<file>` to try several at once); it writes `raven_mend.ts` in `src/art/first`.
- Pictures: `raven_eight.ts <out> <times> <move:picture> ...` (`ROWS=2 ARROW=1 BOX=x,y,w,h`), `raven_beside.ts` with `raven_beside_sheet.py`; film: `raven_bare_film.sh <out.mp4>` (two to three minutes).

## After the yes, still to do
- `tools/first/necromancer_lists.ts`: `room.feet` still asks for her feet (gone): two places beside the middle of her robe's hem instead; enter `go halt turn_l turn_r`; `run` and `stand` are 24 pictures in a second and a half, so `stride` of `run` is PACE x 1.5;
  lengths in `SLOW`: sweep one 59, two 58, three 54, `raise1` 36, `raise2` 42, `raise3` 36.
- `godot/scripts/first/necromancer.gd`: `FLOWS` to [[20, 38], [18, 32], [22, 29]] (measured: no joint goes more than 14 dots). A tap that comes later than that, while she is still on the way home (one 39 to 53, two 33 to 52, three 30 to 44),
  has no list of its own: it must wait for the home to end, or the home be cut by a short blend; out of the hold `in2`, `in3`, `tap1` begin from 54, 53 and 45 on.
- Play `go` as she sets off, `halt` as she stops, `turn_l` and `turn_r` an eighth at a time; the breath along her hem drawn under her (`breath` in `tools/first/raven_stage.ts`); steps silent: `hem_for` in `heroes/necromancer.gd` has not yet bog, boards, snow, ice.
- Then bake, force cards, `--only=firstcheck`, card, bag and town looked at, a new film under 13 MB.
