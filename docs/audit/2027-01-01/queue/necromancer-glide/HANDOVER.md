# The Necromancer on art/necromancer-redrawn: where it stands, for the session that goes on

Nothing is baked, nothing of the game's code is touched, no Godot import has been run; she sleeps in `IN`.

## Settled, with the owner's yes (told by the dispatcher)
- THE FIGURE AND THE HOLD (faces.jpg, b76daeb80): “Yes, that's her (Recommended)”. The blade's point faces the way she faces wherever she does not strike: `aimed` in `raven_bones.ts`; `tools/first/raven_points.ts` stays in every check.
- His words on the blows: no scythe held upside down, no head that flips. So: the head rolls at most 35 degrees about its shaft, on the way home too (`tools/first/raven_turn.ts`).

- HER WHOLE MOTION, glide and wings included (726516fda): yes, told by the dispatcher on 2 January 2027. Bake her as she is.

## The tools (all `npx tsx tools/first/<name>`, none needs Godot)
- `raven_points.ts` (point and facing), `raven_turn.ts` (roll of the head), `raven_clip.ts <move>` (what goes through her), `raven_wing.ts` (open wings from eight sides), `raven_late.ts` (taps on her way home; run it again when a sweep or its way home changes), `raven_force.ts` and then `node tools/force_card.mjs --body docs/art/attacks/necromancer/<move>/force.json`, `raven_crown.ts`.
- `raven_mend.ts <group> <seconds>` looks for a pose that is clear (groups: one home1 home3 two home2 raise2 three in burst harvest rest; `SEED=`, `OUT=<file>` to try several at once); it writes `raven_mend.ts` in `src/art/first`.
- Pictures: `raven_strip.ts <out> <times> <sides> <move:first-last/step>`, `raven_eight.ts <out> <times> <move:picture> ...` (`ROWS=2 ARROW=1 BOX=x,y,w,h`), `raven_beside.ts` with `raven_beside_sheet.py`; film: `raven_bare_film.sh <out.mp4>` (two to three minutes).

## Done, not baked and not yet seen in the game
- `tools/first/necromancer_lists.ts`: `room.feet` are two places in the middle of her hem; `go halt turn_l turn_r` are in; `stride` from the length of her glide's round.
- `godot/scripts/first/necromancer.gd`: `FLOWS`; a tap that comes later than they allow goes back through pictures she has into the next wind-up (`_late`, the table necromancer_late.gd): no list of its own, nothing more to bake.
  No joint goes more than 17.2 dots a picture there (over 14 in the middle of the ways home), the blade's point up to 113 in one: look at it at the game's pace.
- The thrown scythe (`flying` in `raven_air.ts`): twelve pictures looked at, the blade right, nothing to change.

## NOW: THE FINISHING (the dispatcher's order of 2 January 2027; none of it is begun, nothing is baked)
1. Bake (`npx tsx tools/first/bake.ts necromancer`): each move and side on a small sheet of its own, loaded when first shown, let go after 6 s. Today `keep: 3000`, `hot` and `cold` stand in `HERO` of `tools/first/necromancer_lists.ts`.
2. Trails big and bright in cyan, painted, out of the blade's own way, one clean body, no straws, no rainbow; raw cyan light where no word is on a blow (`src/art/first/raven_stroke.ts`, `over` and `path` in the lists; they were made for the old motion and not looked at since).
3. Boneburst, Raising, Harvest with the ravens as picked in `docs/audit/2026-12-30/queue/hero_attacks.md` (on claude/happy-shannon-jfjx0w). Reaping stays as it is today. Harm in the picture in which the blade strikes: `hit` is 10, 10 and 11 in the sweeps, 6 in Boneburst, 8 as the Harvest is let go.
4. The glide in town, on floors, in the bag, on the hero choice and in the flight home: play `go` as she sets off, `halt` as she stops, `turn_l` and `turn_r` an eighth at a time (in the lists, nothing plays them yet). Her shadow under her, a breath off the ground (`breath` in `tools/first/raven_stage.ts`).
5. No footsteps' sound: a soft rush of feathers from what the game has; `hem_for` in `heroes/necromancer.gd` has not yet bog, boards, snow, ice.
6. Strength measured as today's, one enemy and a crowd. Force cards, `--only=firstcheck`, one packed try, a film of at most 25 s in the game, the eight-sides sheets of anything new. Her run is 24 pictures held for eight sides (was 16): look at what she holds in memory.
7. She stays asleep: not in `IN` (`godot/scripts/first/first.gd`).
- THE SHAFT'S FOOT in sweep one, pictures 14 to 17: left to whoever goes on, only if it takes no new round. Already tried without gain: pushing the quills off the shaft, closing the wing sooner. Else it stays.
- `necromancer.gd` loads in Godot 4.7.2 (parsed only, never run in the game). A fresh machine needs the import again.
