# The giant Amalgamation: the numbers its new body asks for (proposed; nothing of it is in the game)

Measured from its solid (`npx tsx tools/amalgam_giant_measure.ts`), in tiles from its middle, forward the way it faces:

| | standing | the slam | devour | the fan |
|---|---|---|---|---|
| trunk, front to back | -2.24 to 1.39 | -2.34 to 1.80 | -2.44 to 1.61 | -2.34 to 1.45 |
| the mouth's edge, foremost | 1.80 | 2.20 | 2.11 | 1.87 |
| the mouth, side to side | 2.8 | 3.0 | 4.7 | 2.9 |
| its great front hands | 1.03 to 2.52 | 2.00 to 3.52 | 0.94 to 2.40 | 0.88 to 2.32 |
| the arms shot out, foremost | | | | 5.20 |

What would change in `godot/scripts/amalgam.gd` behind AMALGAM_GIANT (a table laid over the old one, as the Rat King's FIT):

| number | today | proposed | why |
|---|---|---|---|
| its body's radius | 1.1 | 1.6 | its trunk is 1.5 to each side; the hands may be stepped between |
| GAIT stopAt | 1.9 | 3.0 | the mouth ends at 1.8, its fingers at 2.5: nearer, it stands on the hero |
| FAN n, and the lines | 12, evenly from -60 to 60 degrees | 8, at -60 -43 -25 -8 9 26 43 60 | one line to each arm that is seen |
| FAN near | 1.0 | 1.6 | the arms come out from under it |
| FAN reach, r | 4.75 (0.45 more or less), 0.6 | the same | the painted fingers end between 4.3 and 5.2 |
| SLAM_RING ahead | 1.71 | 2.7 | where its palms land |
| RAIN clear | 1.8 | 2.6 | no skull falls into its own body |
| DEVOUR near, narrow | 1.0, 0.7 | 1.6, 0.9 | the cone begins at the jaw |
| DEVOUR reach, wide | 4.2, 2.0 | 4.8, 2.0 | as long a cone as today, begun 0.6 further out; the mouth is as wide as its end |
| DEVOUR maw, r | 1.15, 1.3 | 1.8, 1.3 | the middle of the bite |
| ACTS devour far | 4.2 | 4.8 | with its reach |
| BURST spot | -1.17, -1.38 | -1.9, -2.2 | outside the new body, the same way |

Not touched: every clock and warning, life, blows, the floor arms (they go by the hero), the skulls' fall, the beasts and mites.

To be measured in the fight before any of it is called fair:
- standing back at 3.0, its radius 1.6: whether each hero's short blows still reach it from outside its hands.
- the way out of the cone at the jaw: 0.2 of a tile further than today on each side, with the same warning.
- the fan's gaps: at 4.3 tiles two lines are 1.28 apart and each strikes 0.6 to either side, so between two arms there is as good as no gap, as today.
- HOW DEADLY, with the two hands, six heroes, two fights each.

PICTURES, reckoned (not baked): about 110 to a side, eight sides, some 90,000 dots each: about 80 MB at one byte a dot, 90 with the gaps of the sheets. The limit is 110.
