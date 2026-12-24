# The Tinkerer's new moves, baked: what is where

All in `godot/assets/heroes/`, read by `baked_hero.gd` as it is. Keys: `dungeon` (every list), `town` (`roll` alone; the others are 0 long there).

| file | what it is |
|---|---|
| `tinkerer_moves.json`, `-0`, `-1`.png and so on | HER WITHOUT HER WRENCH: every list, eight true sides. `names`: name to list number; `fps`, `hit`, `next` (seconds); `points` |
| `tinkerer_moves-<wrench>.json` and sheets | THE WRENCH ALONE, the same lists, sides and picture numbers. `<wrench>`: plain, secondwhistle, stickywrench, foremanswrench, borrowedspanner, rustywrench, goldplatedwrench |
| `...-big-<side>.png`, `...-fall-<side>.png` | packs, one a side: taken in when first wanted, let go of after 6 s |
| `tinkerer_moves_things.png`, `.json` | what flies; `at`: [x, y, w, h, and the point it is told from] |

**She is TWO pictures**: `tinkerer_moves`, and over it, at the same anchor, the same side, list and picture of `tinkerer_moves-<her wrench>`. Together they are dot for dot the picture painted
with that wrench (the wrench never has to rub out a dot of hers). Whatever tints or lights her figure must do both. So seven wrenches cost 2.4 MB in place of seven whole copies of her.

Sides, in the keys' order: 0 front, 1 back, 2 toward, 3 frontL, 4 sideL, 5 backL, 6 away, 7 side.

| no. | list | pictures | a second | seconds | the blow in picture | at second | next may begin at picture | her throwing fist there (`big_go`: the rack's mouth), side 7, game dots from her foot | kept |
|---|---|---|---|---|---|---|---|---|---|
| 0 | `tap1` | 23 | 30 | 0.77 | 7 | 0.233 | 15 | 22.5, -26.5 | held |
| 1 | `tap2` | 23 | 30 | 0.77 | 7 | 0.233 | 15 | 28, -21 | held |
| 2 | `tap3` | 24 | 30 | 0.80 | 7 | 0.233 | 16 | 21.5, -18.5 | held |
| 3 | `hold` | 26 | 30 | 0.87 | 8 | 0.267 | 16 | 25.5, -21 | held |
| 4 | `roll` | 13 | 30 | 0.43 |  |  |  |  | held |
| 5 | `struck_f` | 13 | 30 | 0.43 |  |  |  |  | held |
| 6 | `struck_b` | 13 | 30 | 0.43 |  |  |  |  | held |
| 7 | `fall` | 30 | 15 | 2.00 |  |  |  |  | pack |
| 8 | `big_in` | 12 | 30 | 0.40 |  |  |  |  | pack |
| 9 | `big_1` | 12 | 15 | 0.80, round |  |  |  |  | pack |
| 10 | `big_to2` | 9 | 30 | 0.30 |  |  |  |  | pack |
| 11 | `big_2` | 10 | 15 | 0.67, round |  |  |  |  | pack |
| 12 | `big_to3` | 9 | 30 | 0.30 |  |  |  |  | pack |
| 13 | `big_3` | 12 | 30 | 0.40, round |  |  |  |  | pack |
| 14 | `big_walk` | 20 | 30 | 0.67, round |  |  |  |  | pack |
| 15 | `big_walk_2` | 20 | 30 | 0.67, round |  |  |  |  | pack |
| 16 | `big_walk_3` | 20 | 30 | 0.67, round |  |  |  |  | pack |
| 17 | `big_go` | 10 | 30 | 0.33 | 2 | 0.067 |  | 6, -23 | pack |
| 18 | `big_end` | 19 | 30 | 0.63 |  |  |  |  | pack |

- The rules' own wind-ups are 0.22 s (toss) and 0.28 s (whistle): `hit` is given, so the game's own stretching meets them. Pictures after `next` are her way back to her stance: play them only if no toss follows.
- `tap2` begins where `tap1` stands at its `next`, `tap3` where `tap2` does; after a pause it is `tap1` again. Every list else begins and ends in the first picture of her stand (`struck_*`, `hold`, `roll`, `big_end`).
- `big_1`, `big_2` are for 15 a second (`"pics": {"big_1": {"fps": 15}, "big_2": {"fps": 15}}`); `fall` too. Every other list 30.
- `big_go`'s 10 pictures are over 0.3 s: the first rockets leave in picture 2, the last by 6. `points.mouth`, `points.butt`: the rack's mouth and its back end in every picture of every big list, [side][picture].
- NOT ASKED FOR BY THE RULES YET (swipe-hold/HOW.md): `big_to2`, `big_to3`, the next bank coming out, once as a mark is made; without them the rack grows in one picture. `big_walk_2`, `big_walk_3`:
  her walk with two and with three marks; the rules know `big_walk` only, and with it the rack would shrink to one bank as she walks. `big_walk*`: one round is 0.75 tiles (`"stride": 0.75`).
- Her steps in SALVO are her MARKS (big/tinkerer.gd), and four marks are three steps: the rack is full at the third.
- THINGS: `vial_0..7` (turned by eighths), `rocket_<angle>`, `rocketb_<angle>` (a third larger), every 15 degrees, 0 to the right, 90 up; `break_over_0..15`, `break_under_0..15`: a vial breaking, over
  the figures and on the floor under them; `mouth_<side>_0..6`: the fire at the rack's mouth. The burst of a rocket is the attack kit's own (`blast(..., "fire")`).
- The tools that fly in the roll are in her pictures.
