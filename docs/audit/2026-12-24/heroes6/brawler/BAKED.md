# The Brawler as baked

Made by `tools/brawler_moves_bake.py` (its painter: `tools/brawler_moves_bake.ts`). NOTHING OF IT IS JOINED: no script of the game reads these files yet. How to put a picture together, in twenty lines that work: `tools/brawler_moves_baked_look.py`; what it makes from the files alone: `baked.png`.

## Seven files

| file (`godot/assets/heroes/`) | what |
|---|---|
| `brawler_moves.json` | he, whole, his great fist in its own studded leather strap. Places `dungeon` and `town`, both with every list (the roll too) |
| `brawler_moves-lastround`, `-fourthglobe`, `-winningstreak`, `-tapedknuckles`, `-butcherswraps`, `-brassknuckles` | a unique's wraps: ONLY THE DOTS THEY CHANGE (`"over": "brawler_moves"`) |

**A unique is laid over him**: same side, same list, same number, same foot, drawn straight after him with no blending of its own. This is not how today's seven sets work (each a whole figure): the join has to draw two pictures. A picture where the wraps are hidden is one clear dot; so are all the `_half` lists (after-images).

## His lists

Laid out as `baked_hero.gd` reads them. Today's lists keep today's numbers (0, 2, 14, 20, 46, 57, 58 to 70, and the halves 71 to 83); the new ones stand after them. `names` beside `keys`: name to number. `lists` (plain file): `n`, `fps`, `hit` in seconds, `loop`, `stride` in tiles a round, and `tip` and `root`, [side][picture] = [x, y] in game dots from his foot: the limb that strikes and where its sheet has its root. Pictures count from 0, 30 a second. The last two columns are game dots from his foot, right and down.

| list | number | pictures | seconds | | the blow in picture (s) | fist or foot there, seen from the side | from in front |
|---|---|---|---|---|---|---|---|
| stand | 0 | 60 | 2.00 | round |  | | |
| run | 2 | 16 | 0.53 | round |  | | |
| jab | 58 and 14 | 28 | 0.93 |  | 12 (0.40) | 29, -19.3 | 21.3, -8.9 |
| cross | 59 | 28 | 0.93 |  | 14 (0.47) | 31, -16.1 | 21.6, -5.3 |
| hook | 60 | 32 | 1.07 |  | 15 (0.50) | 19.8, -24.2 | 15.1, -17 |
| roundkick | 61 and 20 | 36 | 1.20 |  | 16 (0.53) | 12.1, -0.7 | 6, 3 |
| dodge | 62 | 40 | 1.33 |  |  | | |
| push | 63 | 44 | 1.47 |  | 17 (0.57) | 12.5, -21.1 | 10, -16.5 |
| elbow | 64 | 50 | 1.67 |  | 20 (0.67) | 4.2, -21.5 | 0.7, -20.5 |
| uppercut | 65 | 46 | 1.53 |  | 15 (0.50) | 17.7, -30.7 | 13.3, -24.3 |
| knee | 66 | 58 | 1.93 |  | 21 (0.70) | 9.7, -20 | 4.8, -17 |
| spinkick | 67 | 50 | 1.67 |  | 16 (0.53) | 14.7, -0.8 | 10.2, 4.3 |
| spinkickClose | 68 | 52 | 1.73 |  | 16 (0.53) | 14, -22.5 | 10.5, -17.4 |
| hammerfist | 69 | 48 | 1.60 |  | 23 (0.77) | 12.7, -2.5 | 7, 1.5 |
| flyknee | 70 | 46 | 1.53 |  | 17 (0.57) | 9.8, -23.4 | 5.1, -20.3 |
| roll | 139 | 13 | 0.43 |  |  | | |
| big_in | 140 | 14 | 0.47 |  |  | | |
| big_on | 141 | 18 | 0.60 | round |  | | |
| big_walk | 142 | 36 | 1.20 | round |  | | |
| big_end | 143 | 48 | 1.60 |  | 11 (0.37) | 16.9, -37.4 | 12.3, -31.3 |
| kicks_on | 144 | 18 | 0.60 | round |  | | |
| struck_f | 145 and 46 | 16 | 0.53 |  |  | | |
| struck_b | 146 | 16 | 0.53 |  |  | | |
| fall | 147 and 57 | 91 | 3.03 |  |  | | |

- **Same as today**: the length, the picture of the blow and the carry of every blow. **Not the same**: `fall` has 91 pictures where today's 57 has 96, and none of its length was matched, as the game never plays it today; 145 also stands at 46 (today's struck).
- `jab` to `hook`, and `uppercut`, begin where the one before ended; a blow nobody follows ends in a loaded pose, one step from his stance.
- `roll`: 9 pictures of way (3 tiles), 4 to come up. The pictures stay on the spot, the game carries him.
- `big_on` standing, `big_walk` pushing (1.2 tiles a round), `big_end` when the thumb lets go: the blow in picture 11, he leaves the floor there; it wants 0.8 of a tile of carry, pictures 9 to 32. There is no `big_1`, `2`, `3`: it is a channel.
- `kicks_on`: A Hundred Kicks, the turn; not a name the big move asks for yet. Walked, 0.6 of a tile a round.
- `elbow`, `knee`, `hammerfist`, `flyknee`, `spinkickClose` and `dodge`: TODAY'S MOTION in the new look.
- **Not here**: his action lines (today's lists 84 to 122). They are drawn round the old motions; his new blows want their sheets swept from `tip` and `root`. The cyan of the hundred fists and kicks is in his own pictures.

## Colours

One byte a dot, `inks` the list, `#rrggbbaa` (185 for him). The last two digits matter: his cyan edge is half clear. Each file has a list of its own. Eight true sides, in `baked_hero.gd`'s order; none may be mirrored: the great arm is his RIGHT.

## Sizes

```
PACKED: 53928 pictures; 0 cut by their canvas; 20 dots of his own wraps that a unique leaves bare (0.00 a picture)
plain: 185 colours, 7.97 MB on disk; in memory MB: held 3.53, punch 0.64 a side (4.7 all eight), kick 0.58 a side (4.3 all eight), air 1.20 a side (9.2 all eight), big 0.76 a side (5.0 all eight), fall 0.42 a side (3.1 all eight)
lastround: 135 colours, 1.98 MB on disk; in memory MB: held 0.94, punch 0.23 a side (1.7 all eight), kick 0.20 a side (1.5 all eight), air 0.28 a side (1.8 all eight), big 0.29 a side (2.1 all eight), fall 0.19 a side (1.3 all eight)
fourthglobe: 181 colours, 1.92 MB on disk; in memory MB: held 1.10, punch 0.23 a side (1.7 all eight), kick 0.23 a side (1.6 all eight), air 0.32 a side (2.0 all eight), big 0.30 a side (2.1 all eight), fall 0.20 a side (1.4 all eight)
winningstreak: 144 colours, 1.95 MB on disk; in memory MB: held 0.95, punch 0.24 a side (1.7 all eight), kick 0.21 a side (1.5 all eight), air 0.28 a side (2.0 all eight), big 0.29 a side (2.1 all eight), fall 0.19 a side (1.3 all eight)
tapedknuckles: 129 colours, 1.84 MB on disk; in memory MB: held 0.82, punch 0.22 a side (1.5 all eight), kick 0.19 a side (1.4 all eight), air 0.26 a side (1.6 all eight), big 0.28 a side (1.9 all eight), fall 0.18 a side (1.2 all eight)
butcherswraps: 129 colours, 1.77 MB on disk; in memory MB: held 0.81, punch 0.22 a side (1.5 all eight), kick 0.19 a side (1.4 all eight), air 0.26 a side (1.6 all eight), big 0.28 a side (1.9 all eight), fall 0.18 a side (1.2 all eight)
brassknuckles: 126 colours, 1.79 MB on disk; in memory MB: held 0.82, punch 0.22 a side (1.5 all eight), kick 0.19 a side (1.4 all eight), air 0.26 a side (1.6 all eight), big 0.28 a side (1.9 all eight), fall 0.18 a side (1.2 all eight)
IN A DUNGEON: held, and one side of punches, kicks and the big move: 5.5 MB, with a unique on his fists 7.4; every side of everything at once (cannot be): 29.8 and 39.6. ON DISK 19.22 MB
```

Read back: `BRAWLER MOVES READ BACK by baked_hero.gd: 107856 pictures asked for, 0 wrong; 287 sheets, formats { 0: 287 }` (`tools/brawler_moves_readback.gd`; dungeon and town, all seven files, each picture's dots and its place against what was painted).

**The allowance was 9 MB more on disk; this is 19.2.** As Godot imports the sheets they are 10.3 MB, and the lists about 5. Of the 19.2, his own file is 8.0 and the six uniques 11.2. It takes the place of today's `heroes/brawler*` (46.6 MB) and of `brawler_anew`: if those leave with the join, the game gets smaller. Until then it is over.
