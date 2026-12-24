# The Mage's new moves as baked

Made by `tools/mage_moves_bake.sh`; this page by `tools/mage_moves_table.py`. Read by the game's own `baked_hero.gd` (with `named`, as on feat/swipe-hold-all): `BakedHero.new("res://assets/heroes", "mage_moves", "dungeon")`, or `"town"` (there only `roll`). Eight true sides, in `BakedHero.SIDES`' order. Her stand, run and town are where they are (`heroes_anew/mage*.json`): nothing of them is here, so these belong with `--mageanew=1`.

## Her lists

Pictures count from 0.

| list (`names`) | no. | pictures | a second | seconds | the blow: picture (s) | the next may begin at | kept | what |
|---|---|---|---|---|---|---|---|---|
| tap1 | 0 | 28 | 30 | 0.93 | 5 (0.167) | 14 | held | swept from low |
| tap2 | 1 | 28 | 30 | 0.93 | 5 (0.167) | 14 | held | thrust; begins as tap1 is at its "next" |
| tap3 | 2 | 28 | 30 | 0.93 | 5 (0.167) | 14 | held | over her head and down; begins as tap2 is at its "next" |
| hold | 3 | 30 | 30 | 1.00 | 8 (0.267) | 20 | pack hold | the orb leaves her hand at the blow; up to there it is in her pictures, from there on it is the game's, from the palm (below) |
| roll | 4 | 13 | 30 | 0.43 |  |  | held | over in 9 pictures, 3 tiles; 3 to come up; hat crooked at the end. In town out of her town stance and into it |
| big_in | 5 | 10 | 30 | 0.33 |  |  | pack big | the beam may leave the stone at picture 7 |
| big_on | 6 | 45 | 15 | 3.00 |  |  | pack big | the whole 3 seconds, played ONCE by how long it has poured; if it pours longer, pictures 30 to 44 round and round |
| big_walk | 7 | 24 | 30 | 0.80 |  |  | pack big | round; by how far she has gone, backwards when she backs away |
| big_end | 8 | 21 | 30 | 0.70 |  |  | pack big | she falls forward after it, catches herself, stands |
| struck_f | 9 | 13 | 30 | 0.43 |  |  | held | from in front |
| struck_b | 10 | 13 | 30 | 0.43 |  |  | held | from behind |
| fall | 11 | 31 | 15 | 2.07 |  |  | pack fall | her staff goes out by picture 6; the last picture stays |
| hat | 12 | 22 | 30 | 0.73 |  |  | pack hat | if she stands still after a roll: she sets it straight. Leave it out and it is straight at once |

In each tap the last pictures (after "the next may begin at") bring her back into her guard: shown while she stands, cut off by a step, a move or the next tap. After a pause it is tap1 again. Her feet and hips go as far forward as the pictures show; the rules carry her nowhere for it. Only the roll is carried by the game: the pictures stay on the spot.

## Her staff's stone, and her palm

In the file, for the taps, hold and the beam: `lists.<name>.tip[side][picture]` = [x, y, before] (game dots from the point under her feet, x right, y down; `before` 1: the stone is nearer to us than she is, so its flash goes over her), and for `hold` also `palm`, her left hand with the orb. In the picture of the blow:

| list | picture | front | back | toward | frontL | sideL | backL | away | side |
|---|---|---|---|---|---|---|---|---|---|
| tap1 | 5 | 26.1, 9.1 | 34.3, -21 | -5.8, 13.3 | -34.3, 5 | -42.7, -10.9 | -26.1, -25.2 | 5.8, -29.4 | 42.7, -5.1 |
| tap2 | 5 | 35.5, 3.6 | 41, -34.6 | -3.9, 10.1 | -41, 0.8 | -54, -18.9 | -35.5, -37.4 | 3.9, -43.9 | 54, -15 |
| tap3 | 5 | 28.2, 8.2 | 31.5, -21.7 | -2.3, 13.5 | -31.5, 6.5 | -42.3, -8.8 | -28.2, -23.4 | 2.3, -28.7 | 42.3, -6.4 |
| hold, palm | 8 | 27.3, -9.6 | 21.2, -33.9 | 4.3, -3.1 | -21.2, -6.6 | -34.3, -18.1 | -27.3, -30.8 | -4.3, -37.4 | 34.3, -22.4 |
| big_on | 0 | 15.5, -2 | 24, -21.7 | -6, 0 | -24, -6.2 | -27.9, -17 | -15.5, -26 | 6, -27.9 | 27.9, -11 |
| big_on | 44 | 8.4, -7.2 | 15.8, -19.3 | -5.2, -6.5 | -15.8, -10.9 | -17.2, -17.7 | -8.4, -23 | 5.2, -23.7 | 17.2, -12.5 |
| big_walk | 0 | 12.3, -4 | 20.4, -20.4 | -5.7, -2.6 | -20.4, -8.1 | -23.1, -17.1 | -12.3, -24.4 | 5.7, -25.8 | 23.1, -11.4 |

`paths` in `mage_moves.json`: the way of hand, stone and neck through each tap's blow, eight times a picture, in the form `tools/swing_paths.ts` (art/attacks-anew-2) writes; tap2 is a thrust. The torn streak of light behind the stone IS in the tap pictures, as it is in today's Wave: if the attack kit lays a sheet there, look whether it is then too much.

## Her other six staffs: two pictures, one over the other

`mage_moves.json` is she with her own staff, whole. For each other staff take `mage-bare_moves` (nothing in her hands) and lay `mage-<staff>_moves` over it: the same place, side, list and picture, at the same foot. That is all: what of the staff is behind her is not in it. Her braids and pool of light are told in the bare picture's `part`, the staff's own lights in the staff's; `charge` (where the stone burns, how hot) is only in `mage_moves`: take it from the same picture there. It is what the Cannoneer's kegs do. WHY: seven whole copies would be about 20 MB on disk.

## Size

One byte a dot once `tools/pack_pictures.py` has packed them, as every hero's (each file has one list of at most 255 colours for all its sheets).

| file | held, MB | a pack, MB (one to a side) | everything, MB | on disk: pictures + lists, MB |
|---|---|---|---|---|
| mage_moves | 4.70 | hold 0.16, big 0.61, fall 0.16, hat 0.08, town 0.08 | 11.84 | 1.95 + 0.73 |
| mage-bare_moves | 2.58 | hold 0.10, big 0.39, fall 0.11, hat 0.04, town 0.04 | 7.39 | 1.56 + 0.51 |
| mage-crook_moves | 2.44 | hold 0.09, big 0.35, fall 0.09, hat 0.06, town 0.05 | 6.13 | 0.50 + 0.26 |
| mage-ebb_moves | 2.64 | hold 0.10, big 0.36, fall 0.11, hat 0.06, town 0.05 | 6.72 | 0.53 + 0.26 |
| mage-icicle_moves | 2.36 | hold 0.09, big 0.33, fall 0.10, hat 0.06, town 0.05 | 5.96 | 0.42 + 0.15 |
| mage-resonance_moves | 2.51 | hold 0.09, big 0.37, fall 0.10, hat 0.06, town 0.05 | 6.44 | 0.52 + 0.26 |
| mage-rod_moves | 2.51 | hold 0.09, big 0.35, fall 0.10, hat 0.06, town 0.05 | 6.32 | 0.51 + 0.27 |
| mage-walkingstick_moves | 2.34 | hold 0.09, big 0.33, fall 0.09, hat 0.06, town 0.05 | 5.81 | 0.40 + 0.15 |

On disk in all 8.98 MB (9 allowed). Held in a dungeon at the very most, with the orb, the beam and the hat from all eight sides within six seconds: 10.15 MB with her own staff, 11.97 MB with the largest other one (mage-ebb) (12 allowed); an ordinary fight is what is held and two or three packs.

## What is left for the game's scripts (I touch none)

- The Beam: `"group": "mage_moves"` in `big/mage.gd`'s MOVE and no `"pics"` finds big_in, big_on, big_walk, big_end by name; add `"pics": {"big_on": {"fps": 15}}`. Two things more: big_on is to be played once and not round (see above), and with another staff the group is two files.
- `roll.gd` asks her OWN pictures for `roll`: these lie in this file, so it has to be asked here.
- tap1, tap2, tap3 in turn as the Warrior's three cuts are (`warrior_moves.gd` `strike`); hold, struck_f, struck_b, fall, hat in the places of today's.
