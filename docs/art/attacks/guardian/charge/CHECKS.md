# The Guardian (the red troll, redrawn), his charge: CHECKS (for the owner's ruling)

The main chat's ruling of 19 Dec 2026 (ATTACK_STANDARD.md 2.4 and 10) excepts four rows: strikeFrames, strikePeak, windupToStrike
and afterCalm (a charge is a run at the game's own speed over the game's own distance); they print at the top of `CARD.txt`. The
card is taken with the hero 4 tiles off. Points: `tools/guardian_charge_points.ts` (today's charge carded the same way first:
`live_force.json`). What `replaces` asks in body heights, a taller figure carried over the same floor cannot meet: that one is the
owner's to rule on, from `for_owner.mp4`. Why it stopped before: `STOPPED.md`.

| | the redrawn | today's | |
|---|---|---|---|
| the card | FAIL (21 of 23), only on `replaces`; every other row PASS (21 of 21), 4 excepted | | |
| THE BODY GOES WITH THE BLOW, in his heights | 1.72 | 2.01 | `replaces` FAIL |
| the same, in game px | 84.19 | 86.56 | the redrawn is 49 tall, today's 43 |
| the gather's path, in his heights (the ruling's bar 0.575) | 0.77 | 0.44 | PASS |
| the same, in game px | 37.55 | 18.94 | |
| a stop part-way in the gather, frames (told, not judged; in `replaces`) | 4 | 3 | `replaces` FAIL: the coil eases in over its last frames |
| the strike's path | 1.70 | 1.68 | |
| going through, carried on | 1.34 | 0.55 | (0.81 before the stop's entry was eased) |
| the smear (the run's dust and speed lines) / the burst (the stop's spray), of his height | 1.67 / 1.62 | 0 / 0 | |
| the game's answer | held 0.1 s, kicked 5, thrown 20 game px | kicked 5 | |
| the nearest case, the hero 2.5 tiles off (beside it, not failed) | the strike's path 1.13, the body 1.19, the strike 6 frames | | |

The gather (his own, `GD_CHARGE_WIND` in art/brute2_moves.ts; the brutes' left as they are), the second, deeper one of STOPPED.md:
down, rocked back onto his back foot as his right forefoot scrapes twice, then the coil (lean 62, his head 44 up, his hips
[-16, 0, -14] to [-17, 0, -14.5]) held, and out of it into the run.

- `tests/brute2.test.ts`, the charge's own tests ("guard charge"): 20 of 21. The one that fails: the gather's hide, "tongue 0
  hangs 9.5 then 5.0" on its frame 24 (one try to mend it, holding the coil still: 9.6 then 5.1; left, as the main chat said).
- `tests/guardian_legs.test.ts`: 20 of 20 (no todo; no toe under the floor, no leg longer than 24.5).
- tsc: clean in src. The bake: his charge re-baked. The game's check (`--only=guardian2`): 15 of 15, FORCE charge held 0.1 s,
  kicked 5, knocked 20, went 20.
- My look, the gather's frames 4, 8, 10, 14, 17, 20, 23, 27 from the four sides at 8x: nothing through anything; his right fist
  round the haft on his shoulder, his free fist on its wrist; his feet on the floor. From behind the club's head over his back is the
  club on his far shoulder. The hide's hem from behind-right shortens between 20 and 23 (the tongue the test finds).
- `for_owner.mp4`: “Today's charge”, “New charge: the drawn motion only”, “New charge: as the game shows it”, in rows, one scale (the
  slam film's), his painted side 0, the hero 4 tiles off marked on the floor; the gather, the run and the stop as the game plays
  them; three times at the game's speed, then once at a third of it.
- `../whole_for_owner.mp4`: every list the game needs of him, as the game shows it (his baked pictures), from the four sides in a
  2 x 2 grid, a caption naming the move, at the game's speed, each move twice (the run, a loop of 0.2 s, three rounds each time).

## The stop's entry (the second look's doubt, mended 19 Dec 2026)

From the run's last frame to the stop's frame 0 he went from the run's low forward lean to upright and leaning back in one frame. Now
the stop starts as the run leaves him (lean 64, his head low, the club on his shoulder), his feet shoot forward under him first
(frame 2), his chest and head come up and back after them (frame 4), and the skid's pose arrives on frame 6 (it was 3.6); the
stop's carry, its length and its keys from 0.42 s on as they were (`guardStop`, art/brute2_moves.ts).

The game leaves the run's loop when its round of six comes to frame 3, 4, 5 or 0 (godot/scripts/monster.gd, RUSH `end_on`): the
entry is measured from each. The run's own biggest single step (his chest, segsOf chest([0, 0, 40]); his head, the middle of his
eyes; side 0, game px, carried as the game carries him): chest 8.61, head 8.66, so the bar 12.92 and 12.99.

| | before | now |
|---|---|---|
| his chest's step into the stop's frame 0, from run frame 3 / 4 / 5 / 0 | 6.84 / 5.54 / 5.56 / 6.86 | 1.3 / 2.1 / 2.2 / 1.2 |
| his chest's biggest step, the join and the stop's first 10 frames | 6.86 | 3.47 |
| his head's biggest step, the same | 13.37 (stop 0 to 1: over the bar) | 8.26 |

`stop_entry.png`: the run's last frame and the stop's frames 0 to 6, from the four sides, each side on one ground line, 3 times the
sheet's pixels; three to a row, three rows a side (at 3 times, eight frames do not go into two rows within 1500 px).

## The owner's ruling, and the last mends before shipping (19 Dec 2026)

- The owner, asked with the numbers (84 against 87 game px on screen; 1.72 against 2.01 of his height): “Yes, the charge is
  right (Recommended)”. `replaces` let go for this charge on its two rows (bodyRange, holdShort): in force.json (`ownerRuling`)
  and at the top of CARD.txt, its two lines marked LET GO BY THE OWNER'S WORD (the card's arithmetic unchanged).
- The gather's hide (its tongue went 9.5 to 5.0 on frame 24, where his crouch brought its end to the floor) mended in the cloth: in
  the gather only (`kiltOnFloor`, set by its `fix`), a tongue that meets the floor goes on lying along it, out from him or round to
  either side where that lies clear, rather than ending there. His poses unchanged; of every list's frames only the gather's 23 to
  27 change (their hide). The charge's own tests 21 of 21.
- The game's check stands the hero on the charge's lane, and once he runs, just inside his reach: three runs, 15 of 15 each.
