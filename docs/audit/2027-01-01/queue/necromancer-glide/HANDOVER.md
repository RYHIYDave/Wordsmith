# The Necromancer on art/necromancer-glide: where it stands, for the session that goes on

Written 2 January 2027, as the first session ends (its context is about full). Order: `docs/audit/2027-01-01/queue/necromancer_glide.md` on `claude/happy-shannon-jfjx0w`,
and the dispatcher's later messages, told here. Nothing is baked, nothing of the game's code is touched, she sleeps in `IN`.

## What has his yes, and what has not
- THE HOLD has it (hold.jpg at 337768d54): “Yeah that’s it”. Do not change it: `REST` in `src/art/first/raven_bones.ts` (ha hr hz sa se sr fold rs), `RUN` in `raven_moves.ts`.
- THE DRAWING HAS NOT: “badly drawn can you do it better?” THIS COMES FIRST. No blows, no bake before it.
- The dispatcher has passed the glide, the hem and the three sweeps of the bare film b9bb8ef01. Since then hands and elbows were moved (below): they want looking at again.

## Next: the figure, beside the drawing he picked
The pick: `docs/audit/2026-12-26/heroes-first/queen/raven_arms.jpg` at debafa2aaaff6762d88ebd9e5b7787287658f556, left and middle figure; its source is `src/art/heroes6/queen_raven.ts` (laid by hand for four pictures).
First ONE picture, two sides (front left and right), at the game's own size and four times enlarged, the pick beside them at one size. Would a stranger call the pick the better drawing? Then it is not done. Push,
write the dispatcher. Then the other six sides, then gliding, then the blows. Line, size in the game and colours stay. What he asked, and where it is made (`src/art/first/raven.ts` unless said):
1. SHAPE: narrow shoulders, short layered mantle, a waist, the indigo gown narrow and open to sight in front, the cloak behind it sweeping out. `mantle`, `trunk`; the robe's widths `ROBE` and the cloak's lines `DEG`, `BELL`
   in `raven_hang.ts`. “Closed to the floor” meant only: no feet, no knees.
2. ARM: from the shoulder; pale upper arm, slim forearm, dark bracer with little feathers, a long hand; elbow soft and a little back, forearm rising slightly to the shaft. `arm` in `raven_hand.ts`; the elbow's turn is `ere`.
3. HAND: four slender fingers closed round the shaft, thumb over them, the shaft seen to go through. `fist`, `gripOn` in `raven_hand.ts`.
4. BLADE: a slim crescent swelling from the root to a needle's point, bright clean inner edge, darker back with a few large notches, three tones, no speckle, a real neck. `scythe`, `scytheStuffs`; its line `LAIN`, `OPEN` in
   `raven_bones.ts` (the force cards read its point: keep the point where it is).
5. SHAFT: a little curve, two tones, a pommel at the foot, a wrap where she holds it. `scythe`.
6. FEATHERS: large and clear, in overlapping rows, one light edge each, no single teal streaks. `feather`, `vaned`; `ROWS`, `tilesOn` in `raven_hang.ts`; the streaks are the `near` feathers.
7. FACE AND CROWN: nose, mouth, the eye's light; the bones rise from the back of the skull in one fan, none across her cheek. `head`, `CREST`, `LEANS`, `crestAt`; `tools/first/raven_crown.ts` counts them.
Seen by this session, the two side by side: the pick's head and crown are smaller against her body (here the head is made larger by `K = 1.12`); its feathers are fewer and broader, each with one edge; its gown is a long
narrow shape with two or three folds; its arm is bare from the shoulder. Here the mantle hides the shoulder and the upper arm.

## What was made, and the tools
- `raven_bones.ts`: the robe's own numbers (`tx ty tw wide wv wp`) in place of her feet; an elbow keeps clear of her body by itself (`clearOf`).
- `raven_hang.ts`: the robe in rings that follow late; the cloak's right edge behind the scythe arm, its left edge behind the left arm when that is out; shaft and arms press the cloak instead of going through it.
- `raven_moves.ts`: new lists `go` `halt` `turn_l` `turn_r`; the whole built by `movesWith(mend)`. `raven_mend.ts` holds what the search found (hands, shaft, elbows by the name of a pose or key).
- `tools/first/`: `raven_look.ts` (any pose), `raven_hold_page.ts` (the owner's picture), `raven_eight.ts` (pictures from eight sides), `raven_free.ts` (free ground between scythe and head, and `--find`), `raven_clip.ts`
  (what goes through her), `raven_mend.ts <group> <seconds>` (looks for a pose that is clear), `raven_turn.ts` (turning of the head), `raven_force.ts` (cards, joints), `raven_glide_film.sh` (bare film).

## The blows, measured at this commit (not seen as a film since they were mended)
- Force cards, the body alone: 16 of 16 for the three sweeps and the Harvest's throw.
- The head about its own shaft, each move from start to end: 35 degrees or less everywhere, also home after each sweep (31, 18, 20). Sweep two now goes home by a slow low swing back before her; its list is 58 pictures.
- Nothing goes through her standing, setting off, gliding, turning, stopping, Raising, Boneburst, the charge, the throw, the fall.
- STILL THROUGH HER, in dots: left arm in the trunk 1.4 (sweep one 19); blade in the head 1.1 (sweep one, home, 41) and in the crown 1.3 (sweep three, home, 31) and 1.1 (Raising after sweep one); shaft in the robe 5.8
  (sweep one going backward, 3), 3.1 (the catch, 6), 1.2 (the Harvest's wind-up, 4); others under 1. Through the cloak: the blade among her open wing feathers after sweep three (17 to 23), the left arm in the roll, struck
  from behind, the Harvest's wind-up, the end of the flight home.
- Too far in one picture (the limit is 14): the left hand in late taps two and three 20.5 and 26.2, in Boneburst 15.7; an elbow struck from behind 14.1.
- Out of sweep one into sweep two a joint jumps 18 at picture 17, 7 at 20, 2 at 21; out of three into one 16 at 18, 6 at 22. Either the earliest picture (`FLOWS` in `godot/scripts/first/necromancer.gd`) goes to 20 and 22,
  or the end poses are brought nearer. `FLOWS` of sweep three must end at 30: from there she rises into the hold.
- `raven_eight.ts` showed pale bits of her left arm among the open feathers in sweep three (14) before the last mending; look again.

## After the figure and the blows, still to do
- Bare film of the moves not yet seen (Raising, Boneburst, Harvest, struck, fall, roll, flight home, sweeping as she goes) and the sheet of the furthest pictures from eight sides, four times enlarged. The dispatcher looks before the bake.
- `tools/first/necromancer_lists.ts`: `room.feet` still asks for her feet (gone): two places beside the middle of her robe's hem instead; enter `go halt turn_l turn_r`; `run` and `stand` are 24 pictures in a second and a half now, so
  `stride` of `run` is PACE x 1.5; `SLOW` for the new lengths (sweep two 58, sweep three 50, `raise2` 42).
- `godot/scripts/first/necromancer.gd`: play `go` as she sets off, `halt` as she stops, `turn_l` and `turn_r` an eighth at a time as her side changes; the breath along her hem drawn under her (`breath` in
  `tools/first/raven_stage.ts` is the pattern); steps silent everywhere: `hem_for` in `heroes/necromancer.gd` already gives the drag of cloth on stone, earth, gravel and carpet, not yet on bog, boards, snow, ice.
- Then bake, force cards, `--only=firstcheck`, card, bag and town looked at, a new film under 13 MB.
