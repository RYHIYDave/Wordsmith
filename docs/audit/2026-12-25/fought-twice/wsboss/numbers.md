# The Warped Wordsmith fought twice: the numbers

All behind `--wsbossanew=1 --lastanew=1`. The table move by move from far is in `../../from-far/wsboss/numbers.md`; the reaches have not changed since.

## 1. Every hero of the twelve, trial heroes of floor 20

"Good" gets out of what he sees and reacts after a quarter of a second; "never dodges" stands and strikes. Those who shoot keep seven tiles off. Two fights each with each hand (the Necromancer one each, on the last number).

| hero | from | good: seconds | falls | never dodges: seconds | falls | the mean of all |
|---|---|---|---|---|---|---|
| Warrior | close | 140, 100 | 0, 0 | 108, 98 | 4, 3 | 112 s |
| Brawler | close | 111, 122 | 0, 0 | 86, 84 | 4, 1 | 101 s |
| Assassin | close | 115, 122 | 0, 0 | 92, 79 | 0, 0 | 102 s |
| Gladiator | close | 111, 107 | 0, 0 | 94, 107 | 2, 0 | 105 s |
| Cleric | close | 94, 124 | 0, 1 | 97, 84 | 1, 1 | 100 s |
| Ranger | far | 93, 92 | 0, 0 | 102, 94 | 4, 3 | 95 s |
| Mage | far | 109, 110 | 0, 0 | 94, 94 | 1, 2 | 102 s |
| Warlock | far | 98, 96 | 0, 0 | 107, 103 | 3, 3 | 101 s |
| Tinkerer | far | 106, 117 | 0, 0 | 88, 91 | 1, 2 | 100 s |
| Necromancer | far | 102 | 1 | 81 | 2 | 92 s |
| Cannoneer | far | 124, 135 | 0, 0 | 86, 78 | 1, 0 | 106 s |
| Spellslinger | far | 105, 107 | 0, 0 | 113, 109 | 1, 4 | 108 s |

Of the two rounds of twelve (the Necromancer in them on an earlier number): the good hand fell in 0 and in 1 of twelve, the one who never dodges in 11 and in 9.

The aim was 95 to 115 seconds. The mean of both hands lies in it for eleven heroes (95 to 112) and at 92 for the Necromancer. Single fights lie between 78 and 140: a good hand takes longer, because he runs, than one who only strikes.

THE NECROMANCER is not settled: with the good hand he took 47 s standing three tiles off, 89 s at four and a half, 102 to 260 s at seven. That is how near his dead come to stand, not the boss; to be measured again with his new body.

## 2. What was changed

| | before | now |
|---|---|---|
| his life by who comes (who_comes.gd HIS_OWN) | the common row | a row of his own: Ranger 0.69 to 1.43, Mage 1.13 to 1.28, Warrior 0.97 to 1.05, Gladiator 0.81 to 0.63 ... |
| his pauses between moves | as in the old fight | 0.6 of that; before one who keeps over 4.6 tiles off 0.25 |
| winded on his boar | 3.2 s | 2.5 s; from far 1.4 s |
| spent on foot | 3.0 s | 2.2 s; from far 1.1 s |
| the most one word takes of who stands in all of it | 58% | 85% |
| the most a single blow takes | 29% | 29% |

THE CHARGE AT 33%: it never took that. A cap of 29% on every blow was there already (anew.gd MOST); the check had reckoned a blow that was already cut down to it up again to the top of its roll. The check now reads the cap (`most_k`).

No blow is harder. The 85% is the one number that lets more through: it is the sum of many blows of one word (the hail, the burning stones, the hammer's three), and only who never moves out of it takes it all. At 58% the one who never dodges fell in 9, 5 and 3 of twelve.

## 3. The signs, against the rules' own sums (a point every fifth of a tile)

| move | of the places struck, the sign covers | places marked and not struck |
|---|---|---|
| charge | 98.5% | 293 |
| gore | 100.0% | 243 |
| stomp | 99.7% | 278 |
| power | 92.6% | 70 |
| frost | 99.6% | 386 |
| lightning | 99.6% | 195 |
| poison | 98.8% | 806 |
| eruption | 98.6% | 488 |
| hailstorm | 94.8% | 556 |
| thunder | 99.0% | 120 |
| avalanche | 100.0% | 0 |
| contagion | 97.9% | 6 |
| scald | 98.0% | 258 |
| scaldbeams | 98.3% | 364 |
| blight | 98.2% | 785 |
| fumes | 98.5% | 405 |
| wildfire | 98.9% | 867 |
| frostbite | 100.0% | 116 |

More is marked than is struck because a stone wakes whole: a stone the blow only touches is awake to its far edge. Flame has a still and no measured line.
