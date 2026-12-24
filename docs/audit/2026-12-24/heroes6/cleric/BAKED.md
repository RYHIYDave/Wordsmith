# THE CLERIC, BAKED

`godot/assets/heroes/cleric_anew.json` and its sheets hold her with the plain flail. `cleric_anew-star`, `cleric_anew-flanges` and
`cleric_anew-bones` are the same lists, pictures and seconds with another flail. `cleric_anew_fx` is what her iron and her ward leave in the
room. All of them are one byte a dot, two dots to a game pixel, thirty pictures a second. They are laid out as `godot/scripts/heroes/six_art.gd` (the
seats' branch) reads a new hero. Sides are in the usual order: front, back, toward, frontL, sideL, backL, away, side.

Sheets with no word in their name are held all the time. `-big-`, `-fall-`, `-habit-`, `-town-` and `-card-` are packs, one sheet a side, taken in when
shown and let go after. "The iron" is the middle of the flail's head, the thing that hits.

| list | what | pictures | seconds | the blow lands in picture (counted from 0) | seconds | goes round from picture |
|---|---|---|---|---|---|---|
| `stand` | stands and breathes | 60 | 2.000 |  |  | 0 |
| `stand2` | a habit: she looks into her coals | 55 | 1.833 |  |  |  |
| `stand3` | a habit: she runs the chain through her hand | 39 | 1.300 |  |  |  |
| `run` | runs | 16 | 0.533 |  |  | 0 |
| `tap1` | first swing | 23 | 0.767 | 8 | 0.267 |  |
| `tap2` | second, back across | 23 | 0.767 | 8 | 0.267 |  |
| `tap3` | third, down | 23 | 0.767 | 8 | 0.267 |  |
| `hold` | the ward goes up | 9 | 0.300 | 4 | 0.133 |  |
| `hold_on` | the ward held (its first 8 are the raising) | 28 | 0.933 |  |  | 8 |
| `hold_end` | the ward let go, as a blow | 17 | 0.567 | 4 | 0.133 |  |
| `roll` | the roll | 13 | 0.433 |  |  |  |
| `big_in` | Judgement begins | 24 | 0.800 |  |  |  |
| `big_1` | first circle | 12 | 0.400 |  |  | 0 |
| `big_2` | second (first 12: the change to it) | 24 | 0.800 |  |  | 12 |
| `big_3` | third (first 12: the change to it) | 24 | 0.800 |  |  | 12 |
| `big_go` | Judgement comes down | 18 | 0.600 | 9 | 0.3 |  |
| `big_end` | gets up from it | 19 | 0.633 |  |  |  |
| `struck_f` | struck from the front | 12 | 0.400 |  |  |  |
| `struck_b` | struck from behind | 12 | 0.400 |  |  |  |
| `fall` | falls | 81 | 2.700 |  |  |  |
| `town_stand` | stands in town | 60 | 2.000 |  |  | 0 |
| `town_walk` | walks in town | 24 | 0.800 |  |  | 0 |
| `card` | the card: stands, a look at the coals, stands | 175 | 5.833 |  |  | 0 |

Where the iron is in the picture the blow lands in (game pixels from her foot, x to the right, y down):

| list | 0 front | 1 back | 2 toward | 3 frontL | 4 sideL | 5 backL | 6 away | 7 side |
|---|---|---|---|---|---|---|---|---|
| `tap1` | 36.2, 5.4 | 38.8, -32.1 | -1.9, 12.5 | -38.8, 4.1 | -53.1, -14.9 | -36.2, -33.4 | 1.9, -40.5 | 53.1, -13.1 |
| `tap2` | 40.1, 11.9 | 34.8, -25.5 | 3.7, 21 | -34.8, 14.5 | -53, -3.6 | -40.1, -22.9 | -3.7, -32 | 53, -7.4 |
| `tap3` | 45.7, 5.4 | 45.7, -40.4 | 0, 14.8 | -45.7, 5.4 | -64.7, -17.5 | -45.7, -40.4 | 0, -49.8 | 64.7, -17.5 |
| `hold` | -13, -6.7 | 3.6, -2 | -11.7, -11.8 | -3.6, -15 | 6.7, -14.4 | 13, -10.3 | 11.7, -5.2 | -6.7, -2.6 |
| `hold_end` | -11.5, -7.9 | 4.1, -4.2 | -11, -12.6 | -4.1, -15.7 | 5.3, -15.5 | 11.5, -12 | 11, -7.3 | -5.3, -4.4 |
| `big_go` | 42.5, 17.7 | 42.5, -24.7 | 0, 26.5 | -42.5, 17.7 | -60, -3.5 | -42.5, -24.7 | 0, -33.5 | 60, -3.5 |

| file | pictures | sheets held | dots held | packs, all eight sides together (one side is an eighth) | files | json |
|---|---|---|---|---|---|---|
| `cleric_anew` | 3068 | 3 | 5.16 MB | big 7.97 MB, fall 1.90 MB, habit 1.96 MB, town 0.79 MB, card 0.12 MB | 1.77 MB | 0.39 MB |
| `cleric_anew-star` | 2558 | 3 | 4.74 MB | big 7.20 MB, fall 1.53 MB, habit 0.65 MB, town 0.50 MB, card 0.07 MB | 1.57 MB | 0.37 MB |
| `cleric_anew-flanges` | 2558 | 3 | 4.75 MB | big 7.20 MB, fall 1.53 MB, habit 0.66 MB, town 0.50 MB, card 0.07 MB | 1.55 MB | 0.37 MB |
| `cleric_anew-bones` | 2558 | 3 | 4.72 MB | big 7.15 MB, fall 1.51 MB, habit 0.66 MB, town 0.50 MB, card 0.07 MB | 1.59 MB | 0.37 MB |
| `cleric_anew_fx`, `_frost`, `_storm` | | 1 each | 2.38 MB, 1.33 MB, 0.52 MB | | 0.31 MB (all three, json and all) | |

All of it on disk: 8.29 MB.

## In the json, beside what every hero has

- `lists.<name>.tip[side][picture]`: the iron, `[x, y]` in game pixels from her foot, for every picture of every list. The chain is in her pictures.
- `lists.<name>.behind[side]`: one letter a picture, `1` where the iron is further from us than she is. What trails from the iron is drawn under her there.
- `hit` is the blow in seconds, `hit_picture` the same as a picture counted from 0, `loop` the second a held list goes round from, `stride` how many
  tiles one round of a run or walk covers (run 1.69, town_walk 1.02).
- `names`: each list's number in a key's `lens`, for whoever looks a list up so (`docs/audit/2026-12-24/swipe-hold/HOW.md` of the swipe and hold branch).
- The three spare flails show each picture twice in more places than the plain one (the ends of the taps, the beginning of Judgement, the habits, the
  fall, the walk in town). Every list is as long as the plain one's.
- `inks`: her colours as painted. `inks_of.<light|ember|frost|storm>[0..4]`: the same pictures with the coals low (0), as painted (3) or white (4), in
  each element. "The longer she fights, the brighter" is a change of list, no new picture. The coals' going out in `fall` and stirring in `stand2` are in
  the pictures.
- The edge of light of a friend is painted in, `#1f7f92`, one dot, since a list of colours has nothing half seen through.

- `fall`: she plants her feet and dies standing. She never lies down; the last picture (head down, coals out) is held.

## Judgement

`big_in` (0.8 s), then `big_1` for as long as the first step lasts, `big_2`, `big_3`. `big_2` and `big_3` each begin with twelve pictures in which the
circle widens, then go round from picture 12. All circles are twelve pictures round and begin with the iron in the same place, so a change at the END of a
round is never seen. `big_go` lands in picture 9. Let go in picture `i` of a circle (counted within its round), it joins without a jump so:

| let go in picture | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| more pictures of the circle, at twice the pace | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 3 | 2 | 1 |
| then `big_go` from picture | 0 | 1 | 2 | 2 | 3 | 4 | 4 | 5 | 0 | 0 | 0 | 0 |

If the game always begins `big_go` at 0, the iron jumps on by up to a third of a round; nothing else is wrong with it.

## What she throws and leaves: `cleric_anew_fx.json`

`lists.<name>.frames[side][picture]` is `[x, y, w, h, ax, ay]` on the one sheet; `(ax, ay)` lies on the point named below. `sides` is 1 (the same from
everywhere) or 8. `inks.<element>` is `#rrggbbaa`: these colours ARE partly see-through (30, 48, 64, 82, 100 in a hundred), so its list must be taken in
with its alpha, not as six_art.gd takes in hers (all or nothing).

| list | pictures | how |
|---|---|---|
| `smoke` | 4 | what trails from the iron, laid out straight: newest end at the right, 0.42 s of it, fire for the first 0.25 s, then rags of smoke; its torn edge UP. Lay it along the last 0.42 s of `tip` (a ribbon, its width as painted) with the torn edge on the side away from her: turned over when the iron goes the other way round. Take another of the four each swing. Drawn under her where `behind` is 1. |
| `ward` | 8 a side, 30/s | on her foot. 0 to 2 it rises (from picture 2 of `hold`); 2 whole; 3 to 7 with one to five blows caught in it. In front of her in the sides front, toward, frontL, sideL, side; behind her in back, backL, away. |
| `splinters` | 9 a side, 20/s | on her foot, from picture 4 of `hold_end`, once. |
| `crater_floor`, `crater` | 19 | on the floor under the iron in picture 9 of `big_go` (its `tip`, 3.5 game pixels lower), the first under everybody, the second among them. Each picture is shown at its second in `times`, not evenly. |
| `wall_in`, `wall`, `wall_out` | 2, 6 round, 3 a side | the wall of fire, on the middle of its foot. It stands up 0.1 s after the blow and in the films walks 4.85 tiles in 0.8 s, a third of a tile in front of the crater to begin with. The rules' own way and pace are to be used; the pictures do not care. |
| `ember` | 12, 15/s | three small fires of four pictures each (large, middle, going out) for the floor the wall has crossed. |

FROST AND STORM have walls of their own; nothing of the fire's is shown for them but `crater_floor`. Two more files of the same kind, each taken in only
for that element: `cleric_anew_fx_frost.json`, `cleric_anew_fx_storm.json` (inks: that element's only). Their `crater` and their
`smoke` take the place of the fire's: `smoke` is there a thin line of rime that breaks to splinters, or a white forked thread, laid just as the fire's strip is (none of it is
older than 0.25 s).

| list | pictures | how |
|---|---|---|
| frost: `row0`, `row1` | 8 a side | a row of slabs of ice right across her way, on the middle of its foot. Lay one, then the other, every 0.87 tiles as the blow passes under (six of them in the films, the first 0.9 tiles beyond the crater's middle). Each picture is shown at its second in `times` from then: 0 to 2 it breaks out of the floor, picture 2 stands, from 0.34 s it is splinters. They stay where they came up; what walks is the coming up. |
| storm: `leg` | 4 legs of 3 | a great leg of lightning, its foot on the point: white (0.05 s), thin (0.03 s), broken (0.02 s), then the next leg further on. Three walk side by side, a third of a step apart, 1.2 to 2 tiles from one another across her way, each a step of 0.6 tiles on every 0.1 s. |

The few coals flung off the iron at a blow are not baked: they are eight to twelve dots flying the way the iron flew (`coalsFlung` in
`src/art/heroes6/cleric_fx.ts`), and the game has particles of its own.

## The card, the bag, the chain's other irons

`card` (place `card`, side front only) is for the choice of heroes. Her figure in the bag is `stand`, side front. The bag shows the flail she holds by
taking the file of its name: star (a round head, brass studs), flanges (six blades edged with green copper), bones (bone ribs bound by an iron belt).
Only one of the four need ever be held.

## Made again with

`tools/heroes6_cleric_bake.sh <scratch dir> [weapon ...]`, `npx tsx tools/heroes6_cleric_fx_bake.ts`, `python3 tools/heroes6_cleric_baked.py` (these
tables). The bake wants no other thing; `pip install zopfli` makes the files about 8 in a hundred smaller and changes no dot.

Pictures: `baked_1.png` (the lists, taken in by the seats' own six_art.gd in Godot), `baked_2.png` (the other irons, the heats and the elements),
`baked_3.png` (what stands in the fx sheet, laid by the numbers given above).
