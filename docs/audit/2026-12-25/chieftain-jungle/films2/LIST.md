# THE CHIEFTAIN IN HIS JUNGLE: both films, his life whole

| | close/fight.mp4 | far/fight.mp4 |
|---|---|---|
| who | the Warrior | the Ranger |
| film, fight | 79.0 s, 65.9 s | 87.2 s, 76.8 s |
| size, sound | 11.3 MB, -17.1 LUFS, peak -1.4 dB | 11.4 MB, -17.0 LUFS, peak -2.1 dB |
| his worst blow | 25% of life and barrier | 29% |
| the hero | never falls, no flask | never falls, no flask |
| five tiles off and more | 6 s | 60 s |
| longest walk without a move | 1.2 s | 3.2 s |

Beside each: sounds.json, fight_music.m4a. signs.jpg: every move at half its warning.
His life is the game's (`who_comes.gd`), not cut. The player is a script (seeds 31 and 51), his blows carry the word of power, and the Chieftain goes for a tree whenever he is rested
for it (`--trees=1`). Up close the last blow waits 2.5 s until he has followed the hero up the hall, so that he falls under the stone face.

## 1. How long he lasts

A row of his own in `who_comes.gd` (`chieftain_hall`), asked only with `--chiefjungle=1`. Measured with the middling hand (`check_chief_anew.gd --hand=mid`), every hero at his own distance,
nothing forced; two or three fights each with the numbers as they stand, 25 in all, every one won:

| hero | seconds | mean |
|---|---|---|
| Warrior | 65, 58 | 62 |
| Brawler | 58, 63 | 60 |
| Gladiator | 71, 72 | 71 |
| Assassin | 70, 62, 70 | 67 |
| Necromancer | 61, 59 | 60 |
| Cleric | 60, 70 | 65 |
| Ranger | 70, 70 | 70 |
| Mage | 69, 73 | 71 |
| Warlock | 62, 83 | 73 |
| Tinkerer | 70, 71 | 71 |
| Cannoneer | 57, 65 | 61 |
| Gunslinger | 70, 59 | 65 |

Every mean lies between 60 and 75 s; single fights run from 57 to 83. The worst blow in any of them: 29%. The Gladiator fell once in four fights (in an earlier round, his row then 0.72, now 0.7).

SPENT: after a tree thrown, and after a roll, a rush or his fury that found nobody, he stands 1.8 s and heaves for breath, turned to the hero, face, arms and belly bare; a blow counts whole.
A pose of his own (`winded`, 26 pictures, four sides). WALKING: after 2.3 s he takes the great move that has waited longest and has room. Longest seen in all the fights: 3.3 s.

## What each move does (struck; how far apart before and after it, tiles)

| move | up close | from far |
|---|---|---|
| swipe | strikes 8 of 9 | never begun |
| uprooting | strikes 1 of 3 | strikes 2 of 3 |
| somersault slam | strikes 2 of 2 | 0 of 4: makes him move |
| hill | strikes 1 of 2 | 0 of 3: makes him move, brings him nearer, 5.9 to 4.8 |
| rush | 0 of 1: makes him move | strikes 1 of 1 |
| meal | strikes nothing: he is open | the same |
| fury | strikes 1 of 1 | 0 of 1: makes him move |

## 2 to 4

- NO BLACK STROKE: the hero's blow tears the turf: a hand's breadth of earth, bent blades, a few clods; it closes in about two seconds. `fx.gd` and `fx_wild.gd` ask the floor for it
  (`torn`), and only this hall answers; the Headsman's yard and every other floor are as before.
- THE HAUNCH hangs on the spit from the first, brown, turning, its fat dripping and flaring in the fire. He tears it off there and the spit is empty. Over his shoulder goes a gnawed bone, that
  bounces once and lies in the grass with its shade.
- THE FURROWS: two at the most; the oldest closes in 3 s, its clods sink, the grass gets up out of it.
- Besides: the rift of his slam was drawn cell by cell and looked like a bar of chocolate; it is one torn rift now, the clods beside it ragged turf.

## What his signs cover, just before the blow

Rush 95%, hill 99%, fury 99%, slam 81%: as before the slam's plates lie over the whole place, but carry the floor's own grass, and only dots that change are counted.

## Sounds

Up close his own are 0.79 a second, from far 0.65. The ten he lacks are in `../films/LIST.md`; three more since: the fat that hisses in his fire, his heaving breath as he stands spent (1.8 s,
three breaths), and the gnawed bone in the grass (it has the haunch's sound now). Nobody has listened to the films: measured only.
