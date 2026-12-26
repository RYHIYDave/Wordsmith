# The swamp eye, an arm slams: CHECKS

**The card** (`CARD.txt`, the whole output, unedited; `node tools/force_card.mjs force_left.json force_behind.json force_right.json`):
three slams out of one film of the game, one from each side he comes from. PASS, 20 of 20 each; the body alone PASS, 14 of 14; at the line 0.

| | from the left end | from behind | from the right end | the bar |
|---|---|---|---|---|
| the strike's path, of his height | 1.90 | 2.50 | 1.95 | 1.34 |
| its fastest step | 0.79 | 1.14 | 0.81 | 0.46 |
| the body with it | 2.20 | 2.41 | 2.17 | 0.24 |
| the strike, pictures | 4 | 4 | 4 | 4 |
| the blur behind it | 1.21 | 1.54 | 1.24 | 0.75 |
| the burst where it lands | 2.11 | 1.87 | 2.00 | 1.55 |

THE SECOND LOOK (the standard's section 7): done by the main chat, which did not draw it; its message of 25 December 2026, about 16:26: PASS, gone through "picture by picture beside the cards:
fully wound, the body goes with the blow, it lands on the picture it strikes, it stays stuck, nobody could miss what is coming". (Whoever drew it had run the card before.)

## 2.1 to 2.5, the plan

**2.1 The move.** Number 6's own (`he_fights.mp4`, "he eats the floor", the shape and frame the owner chose), an arm that comes up out of the
water, coils and slams across the stone; from his second act on it drags on after that. Its times, reach, harm and rules are number 6's and
unchanged: up 0.60 s, the hit at 0.88 s, lies 1.45 s, drawn back 0.60 s (`godot/scripts/act1/eye_feast.gd` ARM).

**2.2 The real action and the target.** A bullwhip as thick as a tree: a squid's arm that rears, folds its head over, and throws itself down, its
root first and its tip last. The target: the hero (62 of the picture's dots tall) where he stands; the point, his upright middle nearest the arm.
- READY: only his light in the water, and rings.
- WIND-UP: tip first up out of the water along its own bow, then drawn back into an S, its suckers to us, straining.
- TOP: the S at its deepest, 22 pictures in. STRIKE: its foot goes over first, the bend runs out along it, the tip whips last: 4 pictures.
- CONTACT: all of it on the stone, across the hero. BURIED: it lies there and winds. RECOVERY: drawn back into the water along the way it lay.

**2.3 Its class and its measure.** `BOSS`: the Foreman's roughing-out smash, third sweep.

**2.4 Exceptions.** None.

**2.5 What it replaces.** Nothing in the players' game: number 6 was only ever shown to the owner in a film. (`made`: `new`.)

## Where its numbers are taken

- H, his height: his shut head as it stands out of the water, 291 lengths, as the picture shows it (302.9 dots). The weapon: the place of the
  arm that comes down on the hero. The "chest": the middle of the arm. All of it from the game itself, picture by picture
  (`tools/eye6/arm_force.py` on the tells of a film in which the hero stands still: `--react=9`).
- The hold 0.1 s and the kick 11: `godot/scripts/act1/eye_feast_boss.gd` (`hold_for(0.1)`, `by2["armHit"]`). The hero thrown one tile, 20 game px:
  `eye_feast.gd` `_arm`; in the film he went 0.99 and 1.00 of a tile. He flashes as at every blow (`hero.gd` hurt).
- The blur: the longest way a place of the arm goes in the time it is drawn for (0.060 s, shorter as it nears the stone). The burst: the setts that leap, measured on the film by hand.

## Water, stone and the obelisks (his word of 25 December: "be careful of the water and the platform clipping with the body and tentacles")

`tools/eye6/meets.py` on every picture of the film he is shown: the numbers stand in the commit that carries the film.
An arm from an end comes up beside the obelisk there and falls past it; dragged across the stone it stops at one that stands in its way
(one that burns it may still fall across, and breaks it: number 6's rule).
