# The Demon's new moves, as baked

Made by `tools/demon_moves_bake.py`; this page by `tools/demon_moves_table.py`. Read back by the game's own `baked_hero.gd`: `READ BACK 14392 pictures, 0 wrong`.

## The files

| file | what | MB on disk | MB if all of it were held |
|---|---|---|---|
| `demon_moves.json` | taps, hold, dodge, struck, fall. Places `dungeon`, `demon`; `town` has the dodge | 5.46 | 72.98 |
| `demon_moves_big.json` | HELLGATE: the `group` of his big move, let go of after it | 2.05 | 29.49 |
| `demon_moves_walk.json` | the three taps made walking. IT COMES IN. Today's `demon-anew-walkL-*`, `walkR-*` (7.5 MB) stay beside it ONLY UNTIL IT GOES LIVE; THEN THEY GO | 7.26 | 98.82 |
| `demon_moves_warlock.json` | the Warlock's roll and his Hellgate, in colours | 1.04 | 28.00 |
| `demon_moves_things.json` | the floor gone soft, the gate, in colours; one side | 0.09 | 4.57 |
| `demon_moves_warlock-<book>.json`, six: ledgerofdebts, restlesstome, burningverse, hornbook, pennydreadful, bloodstainedprimer | the same lists with each of his other books at his hip, by the names of today's `warlock-<book>` | 6.31 together | 28.00 each |
| `demon_moves_swings.json` | the way of his talons, for the attack kit | 0.07 | |

Every list from every side is a sheet of its own (a pack), taken in when it is first seen and let go of after six seconds, as his others are. `names` beside `keys` gives each list its number.

**His colours:** his sheets hold the numbers of `demon-anew.json`'s own list (`inks`). Show them with `demon_inks.gd` as his other pictures: his ring lights them and all six kinds of talon are on them. The Warlock's and the things are plain colours: no shader.

## His lists

Pictures count from 0. "Painted" is how many of them are pictures of their own; the others show the one before again, and the file says so by itself.

| list | number | pictures | painted | a second | seconds | the blow lands on | the next may begin at | what |
|---|---|---|---|---|---|---|---|---|
| `tap1` | 60 | 32 | 16 | 30 | 1.07 | 14 (0.47 s) | 22 (0.73 s) | Tap, the first: his left, down across |
| `tap2` | 61 | 32 | 16 | 30 | 1.07 | 14 (0.47 s) | 22 (0.73 s) | Tap, the second: his right, up out of the twist |
| `tap3` | 62 | 32 | 16 | 30 | 1.07 | 14 (0.47 s) | 24 (0.80 s) | Tap, the third: both, down and across each other |
| `hold` | 63 | 48 | 21 | 30 | 1.60 | 24 (0.80 s) |  | Hold: Damning |
| `roll` | 64 | 13 | 13 | 30 | 0.43 |  |  | Swipe: the roll |
| `struck_f` | 65 | 13 | 7 | 30 | 0.43 |  |  | Struck from in front |
| `struck_b` | 66 | 13 | 7 | 30 | 0.43 |  |  | Struck from behind |
| `fall` | 67 | 52 | 24 | 20 | 2.60 |  |  | His fall: the floor takes him back |
| `big_in` | 70 | 24 | 9 | 30 | 0.80 |  |  | Hellgate: he begins; to the knee |
| `big_1` | 71 | 24 | 8 | 30 | 0.80 |  |  | Hellgate, the first step: to the knee, and down to the chest |
| `big_2` | 72 | 24 | 8 | 30 | 0.80 |  |  | Hellgate, the second step: to the chest, and down to the eyes |
| `big_3` | 73 | 16 | 4 | 30 | 0.53 round |  |  | Hellgate, the third step: only his eyes |
| `big_go` | 74 | 16 | 13 | 30 | 0.53 | 8 (0.27 s) |  | Hellgate: gone, and there he rises |
| `big_end` | 75 | 28 | 10 | 30 | 0.93 |  |  | Hellgate: he climbs out of it |
| `big_drop_1` | 76 | 3 | 3 | 30 | 0.10 |  |  | Hellgate, let go at the knee: he drops |
| `big_drop_2` | 77 | 3 | 3 | 30 | 0.10 |  |  | Hellgate, let go at the chest: he drops |
| `tap1_walk0` | 80 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 22 (0.73 s) | Tap, the first: his left, down across, ahead |
| `tap1_walk1` | 81 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 22 (0.73 s) | Tap, the first: his left, down across, to his left |
| `tap1_walk2` | 82 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 22 (0.73 s) | Tap, the first: his left, down across, backing away |
| `tap1_walk3` | 83 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 22 (0.73 s) | Tap, the first: his left, down across, to his right |
| `tap2_walk0` | 84 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 22 (0.73 s) | Tap, the second: his right, up out of the twist, ahead |
| `tap2_walk1` | 85 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 22 (0.73 s) | Tap, the second: his right, up out of the twist, to his left |
| `tap2_walk2` | 86 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 22 (0.73 s) | Tap, the second: his right, up out of the twist, backing away |
| `tap2_walk3` | 87 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 22 (0.73 s) | Tap, the second: his right, up out of the twist, to his right |
| `tap3_walk0` | 88 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 24 (0.80 s) | Tap, the third: both, down and across each other, ahead |
| `tap3_walk1` | 89 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 24 (0.80 s) | Tap, the third: both, down and across each other, to his left |
| `tap3_walk2` | 90 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 24 (0.80 s) | Tap, the third: both, down and across each other, backing away |
| `tap3_walk3` | 91 | 32 | 12 | 30 | 1.07 | 14 (0.47 s) | 24 (0.80 s) | Tap, the third: both, down and across each other, to his right |

- `tap2` begins as `tap1` stands at its "next", `tap3` as `tap2` does; played out, each ends in his stance.
- `tapN_walk0` to `3`: he goes ahead, to his left, back, to his right as he strikes: the order of today's 15 to 18 and 125 to 128.
- The dodge: 9 pictures of way (0.30 s, 3 tiles; the pictures stay on the spot), 4 to come up.
- His fall is 20 pictures a second. On its last three he is gone.

## HELLGATE: three things to know

1. **HE IS PAINTED IN THE FLOOR. `sunk()` MUST NOT BE LAID ON TOP OF IT: IN `big/demon.gd` IT MUST GIVE 0, OR HE SINKS TWICE.** What is under the floor is cut away already, and he is let down in the picture. The same for his `fall`.
2. **The steps fit the clock.** `big_in` is 0.8 s and ends at the knee (step one). `big_1` is 0.8 s and goes from the knee to the chest (step two), `big_2` from the chest to the eyes (step three). `big_3` is round and round. LET GO EARLY: `big_drop_1` (from the knee) or `big_drop_2` (from the chest), three pictures, 0.1 s, IN PLACE OF pictures 0 to 2 of `big_go`; then `big_go` from picture 3. Nothing gets longer. While he is on his way down in the second half of `big_1` take `big_drop_2`; in the second half of `big_2`, `big_go` as it is.
3. **`big_go` is one stretch over its seconds.** Pictures 0 to 3 he goes, 4 to 7 there is nobody, on 8 the gate goes off (half way, as `burst` 0.5 says) and he must stand there. 9: horns. 11: both arms on the rim. 15: to the waist, arms flung up. `big_end` climbs out: `"end_walks": true` is worth a thought.

## The gate (`demon_moves_things.json`, one side, their middle on the floor, under everybody)

| list | pictures | what |
|---|---|---|
| `soft_in` | 8 | the floor going soft under him, from nothing; from picture 11 of `big_in` |
| `soft` | 6, round, about 8 a second | under him while he is in it; also under his fall |
| `gate_1`, `gate_2`, `gate_3` | 6, round | the gate held, 0.75, 1.25, 1.75 tiles round |
| `open_1`, `open_2`, `open_3` | 6, round | the gate open, its broken edge seen; the same three sizes, a little over |

The flames, the flying floor and the light over it are not here: `blast()` and `pile("hell")` have them. For THE MAW: `gate_3`.

## Where his talons are as the blow lands

The middle of the four talon points, in picture dots from the point under his foot (x right, y down; half of it in game pixels). Two pairs: his left claw, then his right.

| list | front | back | toward | frontL | sideL | backL | away | side |
|---|---|---|---|---|---|---|---|---|
| `tap1` | 98, 67 | 155, -60 | -40, 78 | -155, 38 | -179, -31 | -98, -88 | 40, -100 | 179, 9 |
| `tap2` | 140, -30 | 108, -154 | 22, 3 | -108, -14 | -175, -73 | -140, -138 | -22, -172 | 175, -95 |
| `tap3` | 126, 52; 121, 42 | 125, -74; 103, -70 | 1, 78; 13, 69 | -125, 52; -103, 51 | -178, -10; -158, -4 | -126, -73; -121, -61 | -1, -99; -13, -89 | 178, -11; 158, -16 |
| `hold` | 60, -211; -119, -206 | -11, -236; -32, -130 | 50, -189; -62, -243 | 11, -176; 32, -249 | -35, -181; 107, -221 | -60, -201; 119, -174 | -50, -223; 62, -136 | 35, -231; -107, -159 |

`demon_moves_swings.json` has the whole way of three talons a claw, eight times a picture, in the form `swing_path.gd` reads; its clips are by NAME, not by number (add `names`), and carry `claw`, L or R.

## The Warlock

| list | number | pictures | seconds |
|---|---|---|---|
| `roll` | 60 | 13 | 0.43 |
| `big_in` | 61 | 24 | 0.80 |
| `big_1` | 62 | 16 | 0.53 round |
| `big_2` | 63 | 16 | 0.53 round |
| `big_3` | 64 | 16 | 0.53 round |
| `big_go` | 65 | 5 | 0.17 |
| `big_end` | 66 | 20 | 0.67 |
| `big_walk` | 67 | 24 | 0.80 round |

`big_walk`: `"stride": 0.8`. Every book of his has a file of its own with the same lists and numbers. `big_1` to `big_3` are true rounds; the steps change with a jump of a picture.

## Memory

The largest sheet of each list, in MB held: tap1 1.53, tap2 1.59, tap3 1.42, hold 1.95, roll 0.84, struck_f 0.73, struck_b 0.69, fall 1.57, big_in 1.02, big_1 0.68, big_2 0.50, big_3 0.11, big_go 0.86, big_end 0.98, big_drop_1 0.17, big_drop_2 0.14; a walking tap 1.20.
All of Hellgate from one side: 4.46 MB. The three taps, the hold and the dodge from one side: 7.33 MB. He turned within six seconds through three sides, striking: 21.99 MB, TODAY's slashes, Damning and step the same way: 8.11 MB from one side, 24.33 through three; and today's walking slashes 13.10 MB from one side, where three walking taps one way are about 3.6. So once the old lists are no longer asked for, he holds less than he does now. Worked out from the sheets, not measured in the running game.
