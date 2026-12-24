# The Cannoneer as baked

Made by `tools/heroes6_cannoneer_bake.py`; this page by `tools/heroes6_cannoneer_table.py`. The files are laid out as `seats/LOADER.md` asks (`six_art.gd`): he himself needs no code. How to put a picture together, in twenty lines that work: `tools/heroes6_cannoneer_baked_look.py`; what it makes: `baked.png`.

## Five files, one set of sheets

| file | what |
|---|---|
| `cannoneer_anew.json` | he, his gun, NO KEG on his back. Places `dungeon`, `town`, `card` |
| `cannoneer_anew-keg1.json`, `-keg2`, `-keg3` | what the first, the second, the third keg on his back adds: the same places, sides, lists and numbers |
| `cannoneer_anew-things.json` | what he throws, puts down and leaves; one place `things`, one side, lists by `names` |

## THE KEGS ON HIS BACK (your question: where on the body)

Nothing to place. For a picture (side, list, number) of `cannoneer_anew`, take the same side, list and number from `-keg1`, then `-keg2`, then `-keg3`, as many as he has, IN THAT ORDER, each laid over him at the same foot. With two, the first two; with none, none. A picture where that keg is hidden is one clear dot. In `hold` the count drops at picture 5; the keg is in his hand to picture 12; from 13 the game draws `keg_lit`.

## His lists

Pictures count from 0.

| list | pictures | a second | seconds | loop | `hit`: picture (s) | `next`: picture (s) | sheets | what |
|---|---|---|---|---|---|---|---|---|
| stand | 20 | 10 | 2.00 | yes |  |  | held | in a fight, breathing |
| run | 16 | 30 | 0.53 | yes |  |  | held | feet grip at 4.6 tiles a second |
| tap1 | 23 | 30 | 0.77 |  | 7 (0.23) | 16 (0.53) | held | from the right |
| tap2 | 23 | 30 | 0.77 |  | 8 (0.27) | 16 (0.53) | held | right round, from the left; begins as tap1 ends at its "next" |
| tap3 | 23 | 30 | 0.77 |  | 8 (0.27) | 17 (0.57) | held | the leap; begins as tap2 ends at its "next" |
| hold | 26 | 30 | 0.87 |  | 10 (0.33) |  | held | the keg; from picture 5 on his back shows ONE KEG LESS; it is in his hand up to picture 12, from 13 on the game draws `keg_lit` |
| roll | 14 | 30 | 0.47 |  |  |  | held | over in 9 pictures, 3 tiles; 4 more to stand up |
| struck_f | 13 | 30 | 0.43 |  |  |  | held | from in front |
| struck_b | 13 | 30 | 0.43 |  |  |  | held | from behind |
| town_stand | 20 | 10 | 2.00 | yes |  |  | pack town | gun on his shoulder |
| town_walk | 16 | 30 | 0.53 | yes |  |  | pack town | feet grip at 4.6 tiles a second |
| big_in | 25 | 30 | 0.83 |  |  |  | pack big | butt stamped at picture 6, ball in, first ramming: step one at its end (0.8 s) |
| big_1 | 24 | 30 | 0.80 | yes |  |  | pack big | second ramming, then step two; also loops |
| big_2 | 24 | 30 | 0.80 | yes |  |  | pack big | third ramming, with a jump, then step three; also loops |
| big_3 | 16 | 30 | 0.53 | yes |  |  | pack big | full: he holds it down, until let go or 4 s |
| big_go | 19 | 30 | 0.63 |  | 3 (0.10) |  | pack big | the shot, and he is thrown; pictures 4 to 11 he flies, 12 to 16 he skids on his heels, one hand down: see THE THROW |
| big_end | 21 | 30 | 0.70 |  |  |  | pack big | up again from his landing |
| stand2 | 19 | 15 | 1.27 |  |  |  | pack habits | habit, now and then: it slips, he heaves it up |
| stand3 | 29 | 15 | 1.93 |  |  |  | pack habits | habit, now and then: gun on his shoulder, he wipes his brow |
| fall | 39 | 15 | 2.60 |  |  |  | pack fall | sits, pats the gun, tips over; the last picture stays |
| ready | 35 | 30 | 1.17 |  |  |  | pack card | picked on his card (front only) |
| card | 20 | 10 | 2.00 | yes |  |  | pack card | him on his card, as town_stand (front only) |
| doll | 20 | 10 | 2.00 | yes |  |  | pack card | him in the bag, as stand (front only) |

`next` (mine): when the next move may begin. `stride`: tiles a round of `run`, `town_walk`. `way` (mine), beside `tip`: `[wx, wy, before]` a picture: the way the gun points on the screen, and `before` 1 where the mouth is nearer to us than he is: then the flash lies OVER him, else under.
The last picture of a list played once is the first of what comes after it (`stand`; after `big_in`, `big_1`; after `big_go`, `big_end`).
Not made: `hold_on`, `hold_end` (the keg is one movement), `big_on` (`big_3` holds) and `big_walk` (he does not walk while he rams). `ready`, `doll` are more than your names: played when he is picked, and for the bag.

## THE THROW

The pictures stay on the spot; the game carries him. `big_go`: pictures 4 to 11, 0.27 of a tile each away from the shot (2.2 in all), then 12 to 16, 0.12 each (0.6): so it is in `moves.mp4`. That is the full third step; make both shorter for the first and second.

## The gun's mouth, in picture dots from the point under his feet (x right, y down), in the picture of the blow

(`tip` in the file is half of this: the game's own dots.)

| list | front | back | toward | frontL | sideL | backL | away | side |
|---|---|---|---|---|---|---|---|---|
| tap1 | 28.8, -16.2 | 59.8, -60.5 | -21.9, -14.8 | -59.8, -31.7 | -62.7, -57.1 | -28.8, -76 | 21.9, -77.5 | 62.7, -35.1 |
| tap2 | 31.8, -13.8 | 60.8, -60.1 | -20.5, -11.5 | -60.8, -28.3 | -65.4, -54.4 | -31.8, -74.6 | 20.5, -76.9 | 65.4, -33.9 |
| tap3 | 44.8, -20.5 | 66, -75.9 | -15, -14.3 | -66, -31.1 | -78.3, -61 | -44.8, -86.5 | 15, -92.7 | 78.3, -46 |
| big_go | 4.5, -18.5 | 32.3, -36.9 | -19.6, -21.7 | -32.3, -32.4 | -26, -44.5 | -4.5, -50.8 | 19.6, -47.7 | 26, -24.9 |
| where the keg stands (`hold`) | 53, 5 | 9, -27 | 31, 22 | -9, 27 | -44, 16 | -53, -5 | -31, -22 | 44, -16 |

## Colours

- One byte a dot, `inks` the list (149 colours, `#rrggbbaa`). THE LAST TWO DIGITS MATTER: the cyan edge on him, the dust and the shadows under things are half clear. `six_art.gd` `_inks` makes every dot that is not clear whole (`255 if k.a > 0.0`): write `k.a8` there, else the edge is a hard line and dust hides the floor.
- HIS GUNS: `looks`: `dockside` (plain, the same as `inks`), `drowned`, `redmaw`, `stormbell` (names are mine): each a whole list to lay in the place of `inks`. Same pictures, same shape.
- Eight true sides, none may be mirrored.

## What he throws and leaves (`cannoneer_anew-things.json`)

| list | pictures | a second | what |
|---|---|---|---|
| keg | 1 | 1 | standing, no fuse lit |
| keg_lit | 24 | 8 | 3 s of fuse |
| ball | 4 | 15 | of the tap |
| ball_big | 4 | 15 | of the big one |
| gun_icon | 1 | 1 | for the bag |
| gun_floor | 1 | 1 | lying on the floor |
| flash_<side> | 11 | 30 | at the mouth, laid at its place in the picture of the blow and left there as he goes back |
| flash_big_<side> | 11 | 30 | at the mouth, laid at its place in the picture of the blow and left there as he goes back |
| burst and burst_floor | 13 | by `times`, seconds from the blow; the last number is its end | where a tap lands, 1.6 tiles round |
| burst_keg and burst_keg_floor | 13 | by `times`, seconds from the blow; the last number is its end | a keg going up, 1.6 tiles round |
| burst_big_1 and burst_big_1_floor | 12 | by `times`, seconds from the blow; the last number is its end | 2 tiles round |
| burst_big_2 and burst_big_2_floor | 12 | by `times`, seconds from the blow; the last number is its end | 3 tiles round |
| burst_big_3 and burst_big_3_floor | 12 | by `times`, seconds from the blow; the last number is its end | 4 tiles round |

EVERY BLAST IS TWO LISTS played together at one point: `<name>_floor` (scorch, slabs, the low dust) UNDER everybody, `<name>` (fire, smoke, flying slabs) over them. So the people it throws are seen. The flash is drawn at the mouth of `hit`: `flash_<side>` for the taps, `flash_big_<side>` for the big one.

## Sizes

```
BAKED: 27707 pictures found again, 0 not as painted; 149 colours, four looks
held always (MB): fight 7.82, things 0.46. Packs, taken in when wanted: town 1.78, card 0.74, big 0.85 a side at most, habits 0.48, fall 0.29, burst 0.78, big_flash 1.17, burst_big 1 to 3 0.56 1.07 1.99
the most at once in a dungeon, the greatest blast going off as he taps on: 13.07; on disk 5.91 MB in 39 files
```
