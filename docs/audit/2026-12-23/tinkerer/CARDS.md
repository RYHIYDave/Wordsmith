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
| FORTUNE | 1% more for every 100 gold: at 1,000, 45 made 49.5 | 49.7 |
| CLUSTER BOMBS | 3, 1.5 tiles, 35% of the bomb's | 3, 1.5 tiles, 35% |
| TAR | 3 seconds, slowed by 80% | 3.0 s from the last bomb's, 80% |
| ENERGY TURRETS | (no number) | bolts of [19.8, 19.8, 19.8, 19.8, 19.8] |
| TESLA FENCE | every 0.5 seconds for 20% | 10 in 5 s, of [19.9, 19.9, 19.9] |
| TESLA FENCE | up to 7 tiles apart | at 6.9 true, at 7.1 false |
| JACKPOT | 8 coins, 15% each, 5 gold | 8, [15.2], 5 gold |
| THE BIG ONE | 100% wider (4.6 tiles), 1.2 seconds, half on Elites, no Bosses | at 4.5 struck true, at 4.75 false; 1.2 s, an Elite 0.6, a Boss 0.0 |
| GUN ARM | 30% a zap, a beam for 150% | [30.0, 30.0], [150.2] |
| GUN ARM | every second, 2 more enemies | 1 s, 2 |
| SHRAPNEL | within 1.4 tiles, 60% of the shot's (45 of 75) | [45.0] at 1.35 tiles |
| GROWTH SERUM | 100% bigger, 100% more damage, 5 seconds | x2, x2, 5 s |
| OVERDRIVE | 100% faster for 5 seconds | x2, turrets 5 s, the Golem 5 s |
| SMOKE SCREEN | 3 seconds, at least 50% dodge chance | 3.0 s, 50% |
| LIGHTNING ROD | 4 tiles, 3 seconds | 4, 3 |
| PROSPECTOR | 4 piles | 4 |
| BODYGUARD | within 3 tiles, 50% | 5 of 10 near, 10 at 3.1 tiles |
| MARK II | 2 Golems | 2 |
| TARWRENCH | tar that goes with it, slowed by 50%, 2 seconds | 50% after it was moved 1.5 tiles, 1.9 s |
| TARWRENCH | 100% wider | x2 |

## What was mended

- THE WORD: the bomb (the old card said 55%, it did 18%), Tesla Fence (50%, did 22%), Jackpot (45%, did 17%), Shrapnel and Cluster Bombs (a share of the shot or the bomb, now said so).
- THE GAME, by a hair, so that the words are round: bomb 18%, blast 45%, landing 18%, bolt 20%, fence 20%, Golem 75%, big shot 200%, beam 150%, coil 30%, his landing 40%.

Not mended: Blast Jump, her swipe as it is today. By the same measure its card's 80% is 53% (worked out from its numbers, not measured in play).
