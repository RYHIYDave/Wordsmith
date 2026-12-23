# The giant Amalgamation: the numbers of its new body (in the game behind AMALGAM_GIANT, off)

Measured from its solid (`npx tsx tools/amalgam_giant_measure.ts`), in tiles from its middle, forward the way it faces:

| | standing | the slam | devour | the fan |
|---|---|---|---|---|
| trunk, front to back | -2.24 to 1.39 | -2.34 to 1.80 | -2.44 to 1.61 | -2.34 to 1.45 |
| the mouth's edge, foremost | 1.80 | 2.20 | 2.11 | 1.87 |
| the mouth, side to side | 2.8 | 3.0 | 4.7 | 2.9 |
| its great front hands | 1.03 to 2.52 | 2.00 to 3.52 | 0.94 to 2.40 | 0.88 to 2.32 |
| the arms shot out, foremost | | | | 5.20 |

What changes in `godot/scripts/amalgam.gd` behind AMALGAM_GIANT (a table laid over the old one, as the Rat King's FIT):

| number | today | the giant | why |
|---|---|---|---|
| its body's radius | 1.1 | 1.6 | its trunk is 1.5 to each side; the hands may be stepped between |
| GAIT stopAt | 1.9 | 3.0 | the mouth ends at 1.8, its fingers at 2.5: nearer, it stands on the hero |
| FAN n, and the lines | 12, evenly from -60 to 60 degrees | 8, at -60 -43 -25 -8 9 26 43 60 | one line to each arm that is seen |
| FAN near | 1.0 | 1.6 | the arms come out from under it |
| FAN reach, r | 4.75 (0.45 more or less), 0.6 | the same | the painted fingers end between 4.3 and 5.2 |
| SLAM_RING ahead | 1.71 | 2.6 | where its palms land |
| RAIN clear | 1.8 | 2.6 | no skull falls into its own body |
| DEVOUR near, narrow | 1.0, 0.7 | 1.6, 0.9 | the cone begins at the jaw |
| DEVOUR reach, wide | 4.2, 2.0 | 4.8, 2.0 | as long a cone as today, begun 0.6 further out; the mouth is as wide as its end |
| DEVOUR maw, r | 1.15, 1.3 | 1.8, 1.3 | the middle of the bite |
| ACTS devour far | 4.2 | 4.8 | with its reach |
| GAIT cycle, setOff, halt | 0.8, 0.7, 0.5 | 1.6, none, none | its crawl is one round of four hands; the pace, 0.8 tiles a second, is today's |
| GAIT straight | (2.5, in the code) | 12 | so near, in its sight, it goes straight at him: by the flow field its eight sides flicked to and fro |
| blows, in shares of its own: fan, rain, floor arms, devour | 1.0, 0.45, 0.75, 1.8 | 0.5, 0.35, 0.45, 1.0 | with today's its average blow took 26 to 29% of a hero; now 17%, the fan 14% |
| the most one blow may take | none | 29% of the hero whole | as the giant Rat King |
| BURST spot | -1.17, -1.38 | -1.9, -2.2 | outside the new body, the same way |

Not touched: every clock and warning, its life, how often, the floor arms' places (they go by the hero), the skulls' marks and moments, the beasts and mites.

Measured (`tools/amalgam_deadly.sh`: the two hands, six heroes, two fights each; `deadly/result.txt`, and with today's blows `deadly/before.txt`):
- middling: fell in 0 of 12 (at most 1), struck by none of its marked moves. Never dodges: fell in 0 of 12 (at most 3); 24 blows, on average 17%, the biggest 28%.
- least warning: fan 1.29 s, floor arms 1.23 s, devour 1.18 s.
- the average is over the 12% aimed at, because devour is most of the blows (18%). Nobody falls: it may be too kind rather than too hard.
- the bites of its mites and beasts are not in these numbers.

The fan's gaps: at 4.3 tiles two lines are 1.28 apart and each strikes 0.6 to either side: between two arms there is as good as no gap, as today.

PICTURES, baked: 1,456, 106.0 MB in its fight at one byte a dot (limit 110; today's sheets 515), 12.8 MB on disk (its entrance with it, 11.0 MB more in memory only while that plays).

Measured again with everything in (the new hall's branch merged, the camera, the entrance; `deadly/after_the_merge.txt`):
- middling: fell in 0 of 12; 2 blows, both devour, on average 28%, the biggest 29%. Never dodges: fell in 0 of 12; 21 blows, on average 18%, the biggest 29%.
- least warning: devour 1.18 s, rain 1.22 s, floor arms 1.23 s, fan 1.29 s.
- its moves (`moves_check.txt`): 13 ok, 1 bad. The floor arms' raised hands come to 39 dots from the top of the screen, one inside the 40 its name and life take, for three pictures.
