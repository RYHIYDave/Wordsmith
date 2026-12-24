# The Warrior's roll, big moves and new blows, as baked

Sixteen weapons: `godot/assets/heroes/<group>_moves.json` with its sheets; `<group>` is the name his pictures have today (`warrior`, `warrior-barndoor`, `warrior-axe`, `warrior-gyre`, ...). `baked.png` is him read back from the files.

## Reading them

- **`godot/assets/heroes/warrior_moves_look.gd`** in place of `baked_hero.gd`: `Look.new("res://assets/heroes", "warrior-gyre_moves", "dungeon", "warrior")`. His plain sword, axe and hammer are whole files; a unique weapon's file holds only the dots that are other than with the plain one, and they are laid on as a sheet is taken in. It extends `baked_hero.gd`; where `heroes/six_art.gd` is in the game it can extend that instead (same arguments).
- **One byte a dot**: `inks` in the plain file is the list of colours (`#rrggbbaa`, 0 nothing), the same list for every weapon of that kind. Tell the sheets of it as `six_art.gd _inks` does (keep the last two digits: the cyan edge is half clear). A unique's file names its plain one in `of`.
- `names` (list name to number) as `swipe-hold/HOW.md` asks; `lists` the same with `n`, `fps`, `hit`, `loop`.
- Places `dungeon` and `town`. In town there is only `roll`, his weapon on his back.
- Eight true sides, none mirrored. Always held: taps, roll, struck. In packs, one a side: `hold`, `big`, `fall`.

## The lists

| weapon | list | its number | pictures | seconds at 30 | the blow in picture | at second | next may begin at | the weapon's point then (forward, to his left, up; picture dots) | kept |
|---|---|---|---|---|---|---|---|---|---|
| sword | roll | 6 | 13 | 0.43 |  |  |  |  | held |
| sword | big_in | 7 | 11 | 0.37 |  |  |  |  | big |
| sword | big_1 | 8 | 20 | 0.67, round |  |  |  |  | big |
| sword | big_2 | 9 | 20 | 0.67, round |  |  |  |  | big |
| sword | big_3 | 10 | 16 | 0.53, round |  |  |  |  | big |
| sword | big_go | 14 | 9 | 0.30 |  |  |  |  | big |
| sword | big_end | 15 | 27 | 0.90 |  |  |  |  | big |
| sword | big_slam | 16 | 37 | 1.23 | 15 | 0.500 |  | 66.9, -0.6, 4.3 | big |
| axe | tap1 | 0 | 43 | 1.43 | 10 | 0.333 | 28 | 67.1, 6, 1.7 | held |
| axe | tap2 | 1 | 43 | 1.43 | 10 | 0.333 | 28 | 75.7, 8.2, 12.2 | held |
| axe | tap3 | 2 | 33 | 1.10 | 10 | 0.333 | 28 | 79.7, -22.5, 38 | held |
| axe | hold | 3 | 21 | 0.70 | 11 | 0.367 |  | 77.7, 8.5, 41.4 | hold |
| axe | hold_on | 4 | 30 | 1.00, round |  |  |  |  | hold |
| axe | hold_end | 5 | 19 | 0.63 | 0 | 0.000 |  | 44.2, 32.5, 37.4 | hold |
| axe | roll | 6 | 13 | 0.43 |  |  |  |  | held |
| axe | big_in | 7 | 11 | 0.37 |  |  |  |  | big |
| axe | big_1 | 8 | 20 | 0.67, round |  |  |  |  | big |
| axe | big_2 | 9 | 20 | 0.67, round |  |  |  |  | big |
| axe | big_3 | 10 | 16 | 0.53, round |  |  |  |  | big |
| axe | big_go | 14 | 13 | 0.43 | 12 | 0.400 |  | 65.3, -2.1, -7 | big |
| axe | big_end | 15 | 31 | 1.03 |  |  |  |  | big |
| axe | struck_f | 17 | 13 | 0.43 |  |  |  |  | held |
| axe | struck_b | 18 | 13 | 0.43 |  |  |  |  | held |
| axe | fall | 19 | 75 | 2.50 |  |  |  |  | fall |
| hammer | tap1 | 0 | 43 | 1.43 | 13 | 0.433 | 28 | 69.1, -3.5, 37.4 | held |
| hammer | tap2 | 1 | 43 | 1.43 | 13 | 0.433 | 28 | 67.8, -8.6, 35.8 | held |
| hammer | tap3 | 2 | 39 | 1.30 | 13 | 0.433 | 28 | 67.9, 0.2, 6.9 | held |
| hammer | hold | 3 | 50 | 1.67 | 19 | 0.633 |  | 67.5, -2.7, 5.4 | hold |
| hammer | roll | 6 | 13 | 0.43 |  |  |  |  | held |
| hammer | big_in | 7 | 11 | 0.37 |  |  |  |  | big |
| hammer | big_on | 11 | 16 | 0.53, round |  |  |  |  | big |
| hammer | big_on_l | 12 | 16 | 0.53, round |  |  |  |  | big |
| hammer | big_on_r | 13 | 16 | 0.53, round |  |  |  |  | big |
| hammer | big_end | 15 | 29 | 0.97 |  |  |  |  | big |
| hammer | struck_f | 17 | 13 | 0.43 |  |  |  |  | held |
| hammer | struck_b | 18 | 13 | 0.43 |  |  |  |  | held |
| hammer | fall | 19 | 75 | 2.50 |  |  |  |  | fall |

A long list shows some pictures twice or three times where he hardly moves; the numbers count what is shown.

## For who builds him in

- **Three taps in turn, each begun where the last ended**, held to picture 28 or 29 till his pace lets the next begin; after a pause the first again, as `warrior_moves.gd strike` does it. THE RULES' STEP of a tap (0.33 tile at once) is given back in the first four pictures of each: the camera wants `step_left` as with the sword's cuts.
- **`hold`**: axe: the throw; the axe is out of his hand from picture 12, and `hold_on` and `hold_end` take the places of today's lists 20, 41 and 43 (throw, waiting, catch). Hammer: Earthquake.
- **`big_go` of the axe holds his leap in itself** (49 game dots at the top): do not lift him besides. His shadow stays on the floor.
- **`big_slam`** (sword): in place of `big_end` when SKEWER has someone on the blade; he is slammed down at picture 15 (0.5 s), while the rules do it as he stops.
- **`big_on_l`, `big_on_r`** (hammer): as `big_on`, leaning, for a turn to his left and to his right; the same picture number goes on.
- `fall`: 75 pictures; at 40 a second it is over in 1.9 s, as the sword's.
- The scarf's wind while he couches the sword is the game's to blow (`tails.gd`): 0.35, 0.65 and 1 by the step in the pictures' own skirt.
- **No sweep is painted behind the blade.** `warrior_moves_paths.json` has the weapon's way eight times a picture, by weapon and list name, in the form of `tools/swing_paths.ts` (art/attacks-anew-2), for `swipe_true.gd`. The uniques' ends are the plain weapon's.

## Still old

These keep the old poses, in today's `warrior-axe-anew` lists: TWIN AXES' throw, waiting and catch (120, 121, 122), running empty-handed (116), the catch on the run (117) and Twin Axes' catch on the run (118), and the axe appearing in his hands for a tap while the thrown one is out (119).

## Sizes

8.84 MB on disk for all sixteen (the limit was 9). Held in a dungeon, one weapon: sword 0.43 MB, axe 5.18, hammer 5.09 always; besides, for each side he is seen from, the big move 0.51, 0.53, 0.38 and the hold or fall up to 0.31, let go of after six seconds.
