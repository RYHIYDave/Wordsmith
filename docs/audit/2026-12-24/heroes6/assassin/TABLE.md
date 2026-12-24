# The Assassin: what the seats build from

Files: `godot/assets/heroes/assassin_anew.json`, `assassin_anew-0..3.png` (one byte a dot), `assassin_anew-colours.png`, `assassin_anew.gdshader`. Baked by `tools/heroes6_assassin_bake.ts`.

- A picture: `frames[lists[<name>].frames[<side>][<picture>]]` = [sheet, x, y, w, h, ax, ay]; ax, ay: the floor point under him, in the picture. Density 2 (a dot is half a game px), nearest filtering.
- Sides, in the order of the file: 0 front, 1 toward, 2 frontL, 3 sideL, 4 backL, 5 away, 6 back, 7 side. He faces: 0 down right, 1 down, 2 down left, 3 left, 4 up left, 5 up, 6 up right, 7 right.
- Colours: the shader's `row` = daggers * 9 + marks. Daggers: 0 plain, 1 black glass, 2 bone, 3 copper. Marks 0 to 8: the smile on his mask and the slit in his cloak behind.
- Card: `big_1`, side 1. Bag: `stand`, side 0; his daggers `pair` (row 0, 9, 18, 27).
- Points: `lists[<name>].points[<side>][<picture>]` = [right point x, y, left point x, y], dots from the floor point under him (y down). Where his hand is empty it is the hand. `roots`, the same way: where each blade begins. The two together are the sheet a blade sweeps.

| list | pictures | a second | seconds | loop from | the blow: picture | seconds |
|---|---|---|---|---|---|---|
| stand | 24 | 12 | 2 | 0 |  |  |
| stand_tilt | 24 | 12 | 2 |  |  |  |
| stand_look | 24 | 12 | 2 |  |  |  |
| stand_toss | 24 | 12 | 2 |  |  |  |
| run | 16 | 30 | 0.533 | 0 |  |  |
| town_stand | 20 | 12 | 1.667 | 0 |  |  |
| town_walk | 18 | 30 | 0.6 | 0 |  |  |
| tap1 | 15 | 30 | 0.5 |  | 4 | 0.133 |
| tap2 | 15 | 30 | 0.5 |  | 4 | 0.133 |
| tap3 | 18 | 30 | 0.6 |  | 6 | 0.2 |
| hold | 7 | 30 | 0.233 |  |  |  |
| hold_end | 22 | 30 | 0.733 |  | 4 | 0.133 |
| roll | 13 | 30 | 0.433 |  |  |  |
| big_in | 24 | 30 | 0.8 |  |  |  |
| big_1 | 12 | 30 | 0.4 | 0 |  |  |
| big_2 | 24 | 30 | 0.8 |  |  |  |
| big_3 | 24 | 30 | 0.8 | 12 |  |  |
| big_go_1 | 16 | 30 | 0.533 |  | 4 | 0.133 |
| big_go_2 | 16 | 30 | 0.533 |  | 4 | 0.133 |
| big_go_3 | 16 | 30 | 0.533 |  | 4 | 0.133 |
| big_end | 24 | 30 | 0.8 |  | 7 | 0.233 |
| struck_f | 10 | 30 | 0.333 |  |  |  |
| struck_b | 10 | 30 | 0.333 |  |  |  |
| fall | 27 | 15 | 1.8 |  |  |  |
| dagger | 32 (one side) |  |  |  |  |  |
| dagger_stuck | 32 (one side) |  |  |  |  |  |
| marks | 8 (one side) |  |  |  |  |  |
| paid_behind | 8 (one side) | 30 |  |  |  |  |
| paid_before | 8 (one side) | 30 |  |  |  |  |
| pair | 1 (one side) |  |  |  |  |  |

## Where the blade's point is as the blow lands (x, y in dots from the floor point under him)

| | front | toward | frontL | sideL | backL | away | back | side |
|---|---|---|---|---|---|---|---|---|
| tap1, right | 54, 13 | 2, 25 | -51, 15 | -74, -11 | -54, -38 | -2, -49 | 51, -39 | 74, -13 |
| tap2, left | 54, -17 | 14, -3 | -34, -7 | -62, -27 | -54, -51 | -14, -65 | 34, -61 | 62, -41 |
| tap3, right | 57, 6 | 9, 20 | -44, 12 | -71, -12 | -57, -38 | -9, -52 | 44, -44 | 71, -20 |
| tap3, left | 45, 10 | -10, 17 | -59, 3 | -73, -24 | -45, -49 | 10, -56 | 59, -42 | 73, -14 |
| hold_end, right | 39, -11 | 1, -3 | -38, -11 | -55, -30 | -39, -49 | -1, -58 | 38, -50 | 55, -31 |

## How they follow each other

- `hold` (his last picture is empty: put him behind them now), then `hold_end`: he stands about one tile behind (0.98 in the films), facing their back; the left hand lies on their shoulder until picture 11; from picture 4 the eight slashes over them, `paid_behind` drawn behind BOTH of them, `paid_before` before both, the foe arched back between (his middle about 14 dots away from the Assassin, his head 13 toward him).
- `big_in` 0 to 0.8 s; `big_1` twice round to 1.6 s; `big_2` once to 2.4 s; `big_3` once, then round from picture 12 until he lets go. Let go in step one, two or three: `big_go_1`, `_2`, `_3` (3, 6, 9 daggers).
- Before 0.8 s there is no ring of three: a let-go then needs a rule of yours (I would cancel it: `stand`).
- His belt is in the pictures: nine, then 6, 3, 0 as he juggles 3, 6, 9; empty while they are out; nine again from picture 14 of `big_end`. (After a let-go of three or six, `big_end` still begins with an empty belt: the six or three left in it are gone for 0.45 s.) His own two are in the breast of his cloak from picture 3 of `big_in` to picture 17 of `big_end`.
- Whoever is hit by one: 0.42 of a tile back along its way within five pictures, bent away from him most in the second and third. At the snap: 0.55 of a tile toward him within four, belly first, as the knife tears out. (So it is in the films; the numbers are a proposal.)
- `big_go`: the daggers are in his pictures up to picture 4, already fanned 38 degrees to each side, about 1.1 tiles out. From picture 5 they are yours: `dagger` picture i flies i/32 of a round from the floor's x toward its y; lift about 36 dots; in somebody: `dagger_stuck`, the same number, the grip toward him.
- `big_end`: the snap is picture 7: all let go and fly home; the belt is full from picture 14 (0.45 s), so they must be back by then.
- `marks` picture n - 1 for n marks, on the breast (its floor point is its own middle: lift about 30 dots). `paid_behind`, `paid_before`: 8 pictures, 30 a second, the middle of the body too.
- `roll`: the pictures do not carry him; the game does, 3 tiles in the first 9 pictures.
- `stand_tilt`, `stand_look`, `stand_toss`: now and then, from and back into picture 0 of `stand`.
- `run` and `town_walk` are drawn for 4.6 tiles a second.
