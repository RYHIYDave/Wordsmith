# The Assassin, baked: what the seat builds from

`godot/assets/heroes/assassin_anew.json`, its sheets (one byte a dot, `inks` the colours, the edge half seen through) and `assassin_anew-things.png`. Read by `heroes/six_art.gd` as it stands. Seen: `moves_<side>.png` (all eight) and `baked_things.png`, drawn from these files alone.

| list | pictures | a second | seconds | blow lands (s, picture) | goes round from | what strikes |
|---|---|---|---|---|---|---|
| stand | 24 | 12 | 2.00 |  | 0 |  |
| stand2 | 24 | 12 | 2.00 |  |  |  |
| stand3 | 24 | 12 | 2.00 |  |  |  |
| run | 16 | 30 | 0.53 |  | 0 |  |
| town_stand | 20 | 12 | 1.67 |  | 0 |  |
| town_walk | 18 | 30 | 0.60 |  | 0 |  |
| tap1 | 15 | 30 | 0.50 | 0.133 (4) |  | the right dagger |
| tap2 | 15 | 30 | 0.50 | 0.133 (4) |  | the left |
| tap3 | 18 | 30 | 0.60 | 0.200 (6) |  | both (`tip`, `tip2`) |
| hold | 7 | 30 | 0.23 | 0.200 (6) |  |  |
| hold_end | 22 | 30 | 0.73 | 0.133 (4) |  | the right |
| roll | 13 | 30 | 0.43 |  |  |  |
| big_in | 24 | 30 | 0.80 |  |  |  |
| big_1 | 12 | 30 | 0.40 |  | 0 |  |
| big_2 | 24 | 30 | 0.80 |  |  |  |
| big_3 | 24 | 30 | 0.80 |  | 0.4 |  |
| big_go | 16 | 30 | 0.53 | 0.133 (4) |  |  |
| big_end | 24 | 30 | 0.80 | 0.233 (7) |  |  |
| struck_f | 10 | 30 | 0.33 |  |  |  |
| struck_b | 10 | 30 | 0.33 |  |  |  |
| fall | 27 | 15 | 1.80 |  |  |  |
| big_go_1 | 16 | 30 | 0.53 | 0.133 (4) |  |  |
| big_go_2 | 16 | 30 | 0.53 | 0.133 (4) |  |  |
| card | 12 | 15 | 0.80 |  | 0 |  |

Pictures count from 0. `names` beside `keys`: `stand` 0, `stand2` 1, `stand3` 2, `run` 3, `town_stand` 4, `town_walk` 5, `tap1` 6, `tap2` 7, `tap3` 8, `hold` 9, `hold_end` 10, `roll` 11, `big_in` 12, `big_1` 13, `big_2` 14, `big_3` 15, `big_go` 16, `big_end` 17, `struck_f` 18, `struck_b` 19, `fall` 20, `big_go_1` 21, `big_go_2` 22, `card` 23. No `hold_on`, `big_on`, `big_walk`. `run` takes him 2.453 tiles a round, `town_walk` 2.76 (`stride`).

## How they follow each other

- THE LAST ONE: `hold`, whose last picture is empty (he is gone: that is its `hit`), then `hold_end`, he already behind them, about one tile, facing their back; its stab lands at 0.133. From there the eight slashes on the middle of the struck: `things.paid_behind` drawn behind BOTH of them, `things.paid_before` before both, 8 pictures at 30 a second.
- JUGGLING: `big_in` 0 to 0.8 s, `big_1` round to 1.6, `big_2` once to 2.4, `big_3` once and then round from 0.4. The knives in the air are IN these pictures: the stand-in's ring over his head (`assassin_look.gd` air_things) must not be drawn with them.
- LET GO: `big_go` is the one with NINE. With three or six let go it is `big_go_1` or `big_go_2` (the loader does not know these two names yet; `big_go` with nine then stands in). The knives leave the pictures after picture 4 (0.133), fanned, about 1.1 tiles before him: from there they are the game's, `things.dagger`; stuck in somebody `things.stuck`.
- `big_end`: he snaps his fingers at 0.233 (7): that is when they should tear loose. The belt is full again from picture 14 (0.467). He stays low in the last picture of `big_go` until then.
- HIS BELT is in the pictures: nine; as he juggles 6, 3, 0; empty while they are out. After a let-go of three or six `big_end` still begins with an empty belt.
- `stand2` (the dagger tossed up twice) and `stand3` (a look over each shoulder) now and then. `card`: he juggles three.

## By side and by picture, GAME pixels from his foot (two dots each)

- `tip`, `root`: the point and the beginning of the blade that strikes; `tip2`, `root2`: of the other. An empty hand: the hand.
- `path` (tap1, tap2, tap3, hold_end): `{from, step, at}`: from that second on, every 1/240 s, by side: `[root x, y, tip x, y]` (tap3: then the left one's four). The short torn strokes a stab leaves ARE PAINTED INTO HIS PICTURES already, along this path: draw no second trail. (So it is not called `sweep`.)

## What changes its colour: places in the list, no pictures

- `worn.inks[0 to 8]`: his count (`kit.worn()`: `floor(k * 8)`): the smile on the mask, and the slit in the cloak behind.
- `looks`: `plain`, `black_glass`, `bone`, `copper`: his daggers, held and juggled, and the pommels in his belt. The same way as the Gladiator's: `relit(key, looks[n].inks merged with worn.inks[step])`.

## `things` (the sheet in its own colours): each place is [x, y, w, h, middle x, middle y]

- `dagger.at.<look>[0 to 31]`: picture i flies i/32 of a round over the floor, from its x toward its y; lifted about 18 game pixels. `stuck.at.<look>[0 to 31]`: the same way, half of the blade in them, the grip toward him.
- `marks.at[0 to 7]`: one to eight cuts, on their breast (about 15 game pixels up). `paid_behind.at`, `paid_before.at`: above.
- `weapons.<look>`: the pair for the bag and the ground. `figure`: he, for the bag.

## Whoever is struck (a proposal: so it is in the two films)

Hit by a knife: 0.42 of a tile back along its way within five pictures, bent away from him most in the second and third. At the snap: 0.55 of a tile toward him within four, belly first, as the knife tears out. A stab: 0.2 of a tile.

To make it again: `npx tsx tools/heroes6_assassin_bake.ts paint <0 to 7> <dir>` (four at once), then `... join <dir>`; to see it: `python3 tools/heroes6_assassin_baked.py <dir>`.
