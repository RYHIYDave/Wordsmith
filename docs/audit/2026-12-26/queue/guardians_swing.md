# THE GUARDIAN'S SWING (branch fix/guardian-swing)

The owner, 26 December, playing the live game on his phone: “The guardian swing is way too big a glitching out”. (The Guardian: the red troll who guards a lair or a chest, kind `brute`, figure `guardian` / `guardian4`; he is in level 1 too.)

## First SEE it, before anything is changed
Play his swing in the live game exactly as a player meets him (no switches; everything_on.gd is on for everybody), at the phone's size (1266 x 584), from at least four sides, in the open and against a wall, at level 1 and at a high level, as a plain Guardian and as one with a word that makes him bigger (Vast). Film it and lay every picture of one swing side by side. Say in one line what the glitch IS.
Where to look first: this update is the first in which many things are on together: the trolls painted anew (small_trolls.gd), the red troll's redrawn blows and their answer (act1/brute2.gd FORCE), the smear that follows the weapon (`swipetrue`, fx.gd), the crowd's blows (`crowdblows`), the glow behind figures. Likely two swipes are drawn at once (the old picture's and the new one's), or a smear made for the old, larger figure, or one laid at a scale of its own.

## What it is to be
- ONE swipe, and it follows the weapon: from where the club starts to where it stops, no further than the club reaches, as wide as the club. What is painted is what is struck: 90 of 100 of the ground it hurts, and nothing beyond it.
- It plays clean from the first picture to the last: no flicker, no jump in size, no square edge, no piece cut off, nothing over his own face or over the hero longer than two pictures.
- It keeps its weight: he is a big troll, the blow is heavy, the hero is knocked back as today. Smaller means RIGHT, not weak. His look and his body are the owner's pick: not a dot of him is touched. How hard and how often he strikes stays.

## Then
1. The same look at EVERY other small kind's blow (all the kinds in godot/scripts, held ones left out): one sheet a kind, four pictures of its blow; only this fault is looked for: a swipe drawn twice, far larger than the weapon, or flickering. Whatever shows it is mended the same way. Give the list in the report.
2. ONE FILM for the owner, 10 to 15 s, 1266 x 584, bare: the Guardian's swing in level 1 as it was, then as it is now, each three times. Report "THE GUARDIAN'S SWING: READY FOR THE OWNER" (a commit message; first line in capitals, then eight lines or more: what the glitch was, what was mended, which other kinds had it, what is weak). Then end your turn. No other polish; the tests of these blows only.
