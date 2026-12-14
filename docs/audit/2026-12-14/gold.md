# Gold against what it buys, floor by floor (14 Dec 2026)

For his choice among his four ideas of 14 Dec 2026 (“The gambling with the stranger should be much more expensive.  And maybe add a gold cost to melding.  Or slow down the gold scaling and have the wordsmiths costs not scale so hard.  Or leave the words at a tiered price.  Damage words are $x, shaping words are $y”). The first two are built behind switches that are off (branch `fix/gold-sinks`, `godot/scripts/gold_sinks.gd`, pictures in `gold/`); this table is for the other two. Release 14-dec at 0829a7f69.

| Floor | Ordinary | Elite | Champion | Boss | Gold a full floor's monsters drop | A word at the wordsmith after it (300 x floors cleared) | A throw at the stranger today (mean of the 17 kinds) | A throw at ten times | A meld's gold at 100 a floor cleared |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 96 | 1 | 2 | 1 | 219 | 300 | 46 | 459 | 100 |
| 2 | 238 | 5 | 4 | 1 | 1,004 | 600 | 69 | 690 | 200 |
| 3 | 243 | 8 | 1 | 1 | 1,455 | 900 | 92 | 923 | 300 |
| 4 | 268 | 7 | 5 | 1 | 2,350 | 1,200 | 115 | 1,149 | 400 |
| 5 | 267 | 16 | 1 | 1 | 3,071 | 1,500 | 137 | 1,375 | 500 |
| 6 | 232 | 11 | 1 | 1 | 3,036 | 1,800 | 161 | 1,608 | 600 |
| 7 | 263 | 12 | 5 | 1 | 4,484 | 2,100 | 184 | 1,839 | 700 |
| 8 | 174 | 10 | 17 | 1 | 5,874 | 2,400 | 207 | 2,072 | 800 |
| 9 | 330 | 13 | 4 | 1 | 6,523 | 2,700 | 230 | 2,298 | 900 |
| 10 | 215 | 6 | 6 | 1 | 5,226 | 3,000 | 252 | 2,524 | 1,000 |
| 11 | 138 | 4 | 6 | 1 | 4,320 | 3,300 | 276 | 2,756 | 1,100 |
| 12 | 239 | 2 | 6 | 1 | 6,092 | 3,600 | 299 | 2,988 | 1,200 |
| 13 | 392 | 5 | 5 | 2 | 9,763 | 3,900 | 322 | 3,221 | 1,300 |
| 14 | 281 | 5 | 7 | 1 | 8,699 | 4,200 | 345 | 3,446 | 1,400 |
| 15 | 252 | 7 | 5 | 1 | 8,482 | 4,500 | 367 | 3,672 | 1,500 |
| 16 | 459 | 5 | 7 | 1 | 13,858 | 4,800 | 391 | 3,905 | 1,600 |
| 17 | 319 | 6 | 7 | 1 | 11,656 | 5,100 | 414 | 4,136 | 1,700 |
| 18 | 157 | 3 | 7 | 1 | 7,684 | 5,400 | 437 | 4,369 | 1,800 |
| 19 | 194 | 6 | 4 | 1 | 8,621 | 5,700 | 460 | 4,595 | 1,900 |
| 20 | 119 | 2 | 7 | 1 | 7,252 | 6,000 | 482 | 4,821 | 2,000 |

Over the 20 floors a full clear's monsters drop about 119,670 gold.

**How it was worked.** The gold is the expected drop of a full clear of each floor's laid monsters, counted from the live floor files (`assets/floor1v4`, `floor2v3`, `floor3v4`, `floor4v4`, `floor5v4`, `floor6v3`, `floor7v3`, `floor8v3`, `floor9`, `floor10v3`, `floor11` to `floor20`, `floor19v2`), each kind of monster at its mean in `loot.gd` `on_kill`, times the floor's level `p`: an ordinary monster drops gold one time in four, 3 to 8 x p (mean 5.5 x p, x 0.25); an elite 8 to 16 x p (12 x p); a champion 15 to 25 x p (20 x p); a boss 25 to 45 x p (35 x p), and on floor 13's double boss the first to fall 12 to 22 x p (17 x p). Not counted: gold find (gear and the Rim's door make each drop bigger as it is picked up), chests, barrels and urns, the packs a visit's roll grows (`grow_packs`), the Tinkerer's Alchemy, endless levels, quest rewards and what the vendors pay for gear sold. So it is the floor of what a full clear brings, not its top. The word's price is `loot.gd word_price` (`items.json` tune `wordPrice` 300 x max(1, floors cleared)), taken after that floor is cleared; a throw is `items.json` `gamble.price` for that floor, the mean of its 17 kinds, and ten times it; a meld's gold is `gold_sinks.json` `meld.goldPerFloor` 100 x floors cleared.
