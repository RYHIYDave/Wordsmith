# The numbers on her cards, measured in the running game

100% damage is what Strike's own 100% does in the game: 150 from a weapon of 100 (`words.gd`: Strike is made 1.5 times). Criticals, gear and
attributes taken out. `--only=tinkcards --tinkturrets=1`.

| Card | It says | The game does |
|---|---|---|
| TURRET | 18% where it lands | [18.1] |
| TURRET | bombs for 18% | [18.1, 18.1, 18.1, 18.1] |
| TURRET | blows up for 45% | 45.0 |
| TURRET | within 2.3 tiles | at 2.25 struck true, at 2.4 false |
| TURRET | 6 tiles, enemies within 7, up to 3, 1 second | 6, 7, 3, 1 |
| GOLEM | 40% where he lands | [39.8] |
| GOLEM | shoots for 75% | [74.9, 74.9, 74.9, 74.9, 74.9] |
| GOLEM | a big shot for 200% | [200.0, 200.0] |
| GOLEM | every 6 seconds | 6.3 apart |
| CLUSTER BOMBS | 3, 1.5 tiles, 35% of the bomb's | 3, 1.5 tiles, 35% |
| TAR | 3 seconds, slowed by 80% | 3.0 s from the last bomb's, 80% |
| TESLA FENCE | every 0.5 seconds for 20% | 10 in 5 s, of [19.9, 19.9, 19.9] |
| TESLA FENCE | up to 7 tiles apart | at 6.9 true, at 7.1 false |
| THE BIG ONE | 100% wider (4.6 tiles), 1.2 seconds, half on Elites, no Bosses | at 4.5 struck true, at 4.75 false; 1.2 s, an Elite 0.6, a Boss 0.0 |
| GUN ARM | 30% a zap, a beam for 150% | [30.0, 30.0], [150.2] |
| GUN ARM | every second, 2 more enemies | 1 s, 2 |
| SHRAPNEL | within 1.4 tiles, 60% of the shot's (45 of 75) | [45.0] at 1.35 tiles |
| GROWTH SERUM | 100% bigger, 100% more damage, 5 seconds | x2, x2, 5 s |
| OVERDRIVE | 100% faster for 5 seconds | x2, turrets 5 s, the Golem 5 s |
| LIGHTNING ROD | 4 tiles, 3 seconds | 4, 3 |
| BODYGUARD | within 3 tiles, 50% | 5 of 10 near, 10 at 3.1 tiles |
| MARK II | 2 Golems | 2 |
| ENERGY TURRETS | Energy Bolts for 17% | bolts of [16.8, 16.8, 16.8, 16.8, 16.8] |
| TOTEM | up to 3 high, 1 tile farther and 20% harder for each on top (18, 21.6, 25.2) | bombs of [18.1, 21.6, 25.1], [0.0, 1.0, 2.0] tiles farther |
| ASSEMBLY LINE | 5 at once, each 10% less (18 made 16.2) | 5, bombs of [16.4, 16.4, 16.4] |
| CROSSFIRE | 10% more for each of 2 or more, up to 30% | bombs of [18.1, 21.6, 23.4] from one, two and three turrets |
| SADDLE GUNS, ON THE MARCH | up to 2; more than 4 tiles | 2; 4 |
| FLAMES | 8% 4 times a second, up to 3 tiles, Burn | 7.8, 4.3 times a second; at 2.9 true, at 3.2 false; burning true |
| TARWRENCH | tar that goes with it, slowed by 50%, 2 seconds | 50% after it was moved 1.5 tiles, 1.9 s |
| TARWRENCH | 100% wider | x2 |

## One flavour against another

Damage a second, all enemies together, her tap held and her hold as often as it is ready, in the gear of a test hero of about that level, no words,
one talent alone (`--only=tinkflav --lv= --of= --seed=`). Each is one run of 18 s; the same run with other luck moves by 5 to 10%, now and then more.

| Level | Talent | 1 enemy | 8 | 30 |
|---|---|---|---|---|
| 10 | Totem | 67 | 504 | 1055 |
| 10 | Assembly Line | 79 | 428 | 879 |
| 10 | Crossfire | 76 | 420 | 928 |
| 10 | Saddle Guns | 71 | 470 | 1043 |
| 10 | On the March | 70 | 416 | 878 |
| 10 | strongest over weakest | 1.18 | 1.21 | 1.20 |
| 20 | Totem | 114 | 738 | 1586 |
| 20 | Assembly Line | 107 | 775 | 1596 |
| 20 | Crossfire | 140 | 825 | 1545 |
| 20 | Saddle Guns | 109 | 763 | 1206 |
| 20 | On the March | 119 | 814 | 1601 |
| 20 | strongest over weakest | 1.31 | 1.12 | 1.33 |
| 50 | Totem | 163 | 1171 | 2487 |
| 50 | Assembly Line | 185 | 965 | 2143 |
| 50 | Crossfire | 177 | 1004 | 2185 |
| 50 | Saddle Guns | 161 | 1110 | 2564 |
| 50 | On the March | 154 | 1005 | 2153 |
| 50 | strongest over weakest | 1.20 | 1.21 | 1.20 |
Bolts, Flames and Bombs against each other: strongest over weakest 1.23, 1.24, 1.19 at level 10; 1.19, 1.15, 1.17 at 20; 1.15, 1.14, 1.11 at 50.

## What was mended

- THE WORD: the bomb (the old card said 55%, it did 18%), Tesla Fence (50%, did 22%), Jackpot (45%, did 17%), Shrapnel and Cluster Bombs (a share of the shot or the bomb, now said so).
- THE GAME, by a hair, so that the words are round: bomb 18%, blast 45%, landing 18%, bolt 20%, fence 20%, Golem 75%, big shot 200%, beam 150%, coil 30%, his landing 40%.

Not mended: Blast Jump, her swipe as it is today. By the same measure its card's 80% is 53% (worked out from its numbers, not measured in play).
