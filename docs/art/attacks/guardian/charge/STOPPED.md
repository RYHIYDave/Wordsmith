# The Guardian (the red troll, redrawn), his charge: ATTACK STOPPED (again, 19 Dec 2026)

ATTACK STOPPED: the Guardian, charge: the card's strike rows are set by the game's run, not by the drawing, and no drawing can make
them pass: his fastest step 0.197 of his height a frame (the bar 0.46, with the notch 0.53), his strike 7 to 25 frames (the bar 4
at most), and after the hit he runs on at 0.95 of the strike's pace (the bar 0.5 at most). Making the move bigger cannot change
any of the three: they are the game's own numbers (godot/scripts/monster_moves.gd RUSH: 11 tiles a second, from 2.5 to 9 tiles
off, on 1.3 tiles past the hero before the stop).

## The numbers (`tools/guardian_charge_numbers.ts`: the card's own arithmetic, H 49, his painted side 0, game px)

The charge as the game plays it: the gather (`chargeWind`, 28 frames), the run (`charge`, looped) to a hero D tiles off and on 1.3
tiles past him, then the stop (`chargeStop`), carried over the floor as the game carries him. The weapon point is the front of his
chest (his body is the weapon); the chest its middle.

| | the hero 2.5 tiles off (the nearest) | 4 tiles | 9 tiles (the furthest) | the BOSS bar |
|---|---|---|---|---|
| the strike, frames | 7 | 11 | 25 | 4 at most |
| THE STRIKE'S FASTEST STEP | 0.197 | 0.197 | 0.197 | 0.46 (0.53 with the notch) |
| THE STRIKE'S PATH | 1.058 | 1.617 | 3.640 | 1.34 (1.54) |
| THE BODY GOES WITH THE BLOW | 1.291 | 1.860 | 3.700 | 0.24 (0.276) |
| the wind-up's path | 0.286 | 0.286 | 0.286 | 0.5 |
| the wind-up, times the strike | 3.71 | 2.36 | 1.04 | 3 |
| after the hit, of the strike's fastest | 0.95 | 0.95 | 0.95 | 0.5 at most |
| going through, how far it carries on | 0.68 | 0.69 | 0.68 | 0.44 |

- **The fastest step** is the run's own speed: 11 tiles a second is 7.3 game px a frame, 0.15 of his height; his body's bob and
  lean in the run add the rest (0.197). The bar asks 0.46 to 0.53: more than twice the speed the game runs him at.
- **The strike's frames** are the run's: from the gather to the hero, however far off he stands, never fewer than 7 at 11 tiles a
  second. A boss's strike may take 4.
- **After the hit** he runs on at full speed for 1.3 tiles before the stop (the game's `past`), so the fastest step after the hit is
  the run's own.
- What a drawing can still change: the wind-up's path (0.286, the bar 0.5: a deeper gather would pass it) and the smear, the burst
  and the game's answer (not measured here). The rest passes already (the body 1.29 at the least).

So, as ATTACK_STANDARD.md section 10 says of a charge, these rows are its nature, for the main chat's ruling (2.4): either they
are declared exceptions for a charge (strikeFrames, strikePeak, windupToStrike, afterCalm, and with them landsAtSpeed and
hitOnContact as the run decides them), or the game's run is changed (its speed, its reach, its run past the hero): a change of
the game's play, not of the drawing.

## What is done in this commit

His legs and feet (the main chat's point 1): no toe under the floor and no leg longer than a leg in the gather, the run and the
stop. `tests/guardian_legs.test.ts` has no todo left: 20 of 20.
- The gather and the run: each foot on its toes raised and brought forward as `onToes` raises it (`toesUp`, as his walk): its
  toes where they would stand flat. The run's stride and speed as they were.
- The stop: a foot flung further out than his leg reaches (34 long, where a leg is 24.5, on frames 1 to 6) is set at the full
  stretch of his leg, straight, on the floor (`legsReach`): as far out as a leg can fling it. His hips and the stop's carry as they
  were.

Not made, as the charge stopped: its card, its film for the owner, and the whole Guardian's film.
