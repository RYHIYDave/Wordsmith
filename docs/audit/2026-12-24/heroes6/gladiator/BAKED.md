# The Gladiator, baked: what the seat builds from

`godot/assets/heroes/gladiator_anew.json`, its sheets, `gladiator_anew-inks.png` (256 by 1, its edge half seen through) and `gladiator_anew-things.png`. Read by `heroes/six_art.gd` as it stands.

| list | pictures | a second | seconds | blow lands (s, picture) | goes round | what strikes |
|---|---|---|---|---|---|---|
| stand | 20 | 10 | 2.00 |  | yes |  |
| stand2 | 28 | 15 | 1.87 |  |  |  |
| stand3 | 19 | 15 | 1.27 |  |  |  |
| run | 16 | 30 | 0.53 |  | yes |  |
| town_stand | 20 | 10 | 2.00 |  | yes |  |
| town_walk | 20 | 30 | 0.67 |  | yes |  |
| tap1 | 15 | 30 | 0.50 | 0.167 (5) |  | the sword |
| tap2 | 16 | 30 | 0.53 | 0.167 (5) |  | the shield |
| tap3 | 22 | 30 | 0.73 | 0.267 (8) |  | the sword |
| tap1_home | 8 | 30 | 0.27 |  |  |  |
| tap2_home | 8 | 30 | 0.27 |  |  |  |
| hold | 28 | 30 | 0.93 | 0.233 (7) |  | the sword |
| hold_on | 8 | 15 | 0.53 |  | yes |  |
| hold_end | 10 | 30 | 0.33 |  |  |  |
| roll | 13 | 30 | 0.43 |  |  |  |
| big_in | 8 | 30 | 0.27 |  |  | the shield |
| big_1 | 16 | 30 | 0.53 |  | yes | the shield |
| big_2 | 16 | 30 | 0.53 |  | yes | the shield |
| big_3 | 8 | 30 | 0.27 |  | yes | the shield |
| big_go | 20 | 30 | 0.67 | 0.233 (7) |  | the shield |
| big_end | 14 | 30 | 0.47 | 0.133 (4) |  | the shield |
| struck_f | 9 | 30 | 0.30 |  |  |  |
| struck_b | 9 | 30 | 0.30 |  |  |  |
| fall | 37 | 15 | 2.47 |  |  |  |
| run_bare | 16 | 30 | 0.53 |  | yes |  |
| stand_bare | 8 | 10 | 0.80 |  | yes |  |
| card | 68 | 12 | 5.67 |  | yes |  |

Pictures count from 0. The last picture of a list is one before the first of what follows it: tap1 to tap2 to tap3 to stand, hold to hold_on to hold_end to stand, big_in to big_1, big_go to stand_bare, big_end to stand.
THE HOLD lands twice: the shield throws them up at 0.233 (7), the blade goes through them at 0.567 (17). `big_go` lets the shield go at 0.233 (7); from picture 8 it is no longer in his hand. `big_end` catches it at 0.133 (4).
`run` takes him 2.453 tiles a round, `town_walk` 3.067 (`stride`). `big_1` to `big_3`: a round in 0.533, 0.533 and 0.267 s; let him end the round he is in before the next begins.

`names` beside `keys`: every list by its name and its number in the key's `lens` (`roll` 14, `big_in` 15, `big_1` 16, `big_2` 17, `big_3` 18, `big_go` 19, `big_end` 20). `big_on` and `big_walk` are not drawn: he turns where he stands.

## In every list, by side and by picture, GAME pixels from his foot (two dots each)

- `tip`: the point of what strikes (of `tap2` and of `big_in` to `big_go` the edge of the shield, else of the sword); in town his hand. `root`: its other end. `crest`: the top of the crest.
- `sweep` (tap1, tap2, tap3, hold, big_go): `{from, step, at}`: from that second on, every 1/240 s, by side: `[root x, root y, tip x, tip y]`. The sheet the blade itself sweeps lies between these lines. No sweep is painted into the pictures.

## What changes its colour: places in the list, no pictures

- `worn.inks[0 to 8]`: number `floor(kit.worn().k * 8)`: put these colours at these places. At 8 also the tongues of `things.flame`, their foot on `crest`.
- `looks`: `plain` (steel, red shield); `ivory` (a blade of ivory, blue shield); `night` (black iron, dark shield, its rays in his own light); `verdigris` (green bronze, green shield). The same way. The four have one shape and four sets of colours.

## Beside what the loader knows today

- `tap1_home`, `tap2_home`: home from the first and the second blow when no other follows; without them he jumps to his stance.
- `run_bare`, `stand_bare`: while `kit.discs` is not empty. The taps, the hold and the roll show the shield even while it flies.
- `stand2` (the sword thrown up to the crowd) and `stand3` (the flat of the blade on the rim) now and then; `card` is `stand` twice and `stand2`.
- `things`: `disc` (12 pictures of one turn), `flame` (6), `weapons` (the four, 48 by 48), `figure` (for the bag).

To make it again: `tools/heroes6_gladiator_bake.sh`, then `python3 tools/heroes6_gladiator_baked.py <out.png>` and this table: `python3 tools/heroes6_gladiator_table.py`.
