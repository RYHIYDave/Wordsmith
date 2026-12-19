# The Guardian (the red troll, redrawn), his charge: ATTACK STOPPED

ATTACK STOPPED: the Guardian, charge: at step 1 (the plan, before redrawing), as ATTACK_STANDARD.md section 10 asks of a charge: the rows its nature makes impossible are declared before drawing, for the main chat's ruling (2.4). Under the card of 6551f6414: strikeFrames (at most 4 for a boss), windupToStrike (at least 3), noStutter, fastestInStrike, landsAtSpeed, hitOnContact, contactReach, and after the hit paintedHold and followPath (through) or buried. Nothing more is drawn until the ruling.

## Why each row cannot be met

The charge is three lists in the game: `chargeWind` (28 frames: the gather, his wind-up), `charge` (a run of 6 frames, looped for as
long as he runs) and `chargeStop` (31 frames: the skid, his recovery). It strikes with his whole body, not his club, whenever the
run reaches the hero.

- **strikeFrames (at most 4)** and **windupToStrike (at least 3)**: the strike is the run, as many frames as it takes him to cross
  the floor to the hero (it loops); it has no fixed length, so there is no two-frame strike and no ratio to it.
- **fastestInStrike**, **noStutter** and **landsAtSpeed**: the run is steady: its frames are all as fast as each other, and the weapon point (his body) moves no
  faster in one of them.
- **hitOnContact**: the game lands the hit on whichever frame of the looped run touches the hero, not on one frame of a list.
- **contactReach**: the weapon is his body (the 4.4 point would be his front shoulder), not a club's head swung onto a point.
- **paintedHold**, **followPath** or **buried**: the body neither carries on past the hero nor stays on him; it stops (the skid,
  `chargeStop`).

## What carries the force instead

The rows that remain (windupPath, the gather; afterCalm and afterFrames, the skid; holdShort; the body's travel, bodyRange) and the game's answer
(held 0.1 s, kicked 5, the hero thrown a tile, 20 game px: `act1/brute2.gd` FORCE "charge"; the check's log), the lean of his run
(0.33 of his height) and the dust. `replaces` applies: today's charge, carded the same way once the ruling is in.

The charge is as it was at 533e3eca.
