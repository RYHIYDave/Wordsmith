# The Cannoneer as baked

Made by `tools/heroes6_cannoneer_bake.py`; this page by `tools/heroes6_cannoneer_table.py`. How to put a picture together, in thirty lines that work: `tools/heroes6_cannoneer_baked_look.py`.

## His lists

`godot/assets/heroes/cannoneer_anew.json`, `lists`. Pictures count from 0.

| list | pictures | a second | seconds | loop | the blow: picture (s) | next may begin: picture (s) | sheets | what |
|---|---|---|---|---|---|---|---|---|
| stand | 20 | 10 | 2.00 | yes |  |  | fight | in a fight, breathing |
| run | 16 | 30 | 0.53 | yes |  |  | fight | feet grip at 4.6 tiles a second |
| tap1 | 23 | 30 | 0.77 |  | 7 (0.23) | 16 (0.53) | fight | from the right |
| tap2 | 23 | 30 | 0.77 |  | 8 (0.27) | 16 (0.53) | fight | right round, from the left; begins as tap1 ends at its "next" |
| tap3 | 23 | 30 | 0.77 |  | 8 (0.27) | 17 (0.57) | fight | the leap; begins as tap2 ends at its "next" |
| hold | 26 | 30 | 0.87 |  | 10 (0.33) |  | fight | the keg; from picture 5 on his back shows ONE KEG LESS; it is in his hand up to picture 12, from 13 on the game draws `keg_lit` |
| roll | 14 | 30 | 0.47 |  |  |  | fight | over in 9 pictures, 3 tiles; 4 more to stand up |
| struck_f | 13 | 30 | 0.43 |  |  |  | fight | from in front |
| struck_b | 13 | 30 | 0.43 |  |  |  | fight | from behind |
| town_stand | 20 | 10 | 2.00 | yes |  |  | town | gun on his shoulder |
| town_walk | 16 | 30 | 0.53 | yes |  |  | town | feet grip at 4.6 tiles a second |
| big_in | 25 | 30 | 0.83 |  | 6 (0.20) |  | big, one a side | butt stamped at picture 6, ball in, first ramming: step one at its end (0.8 s) |
| big_1 | 12 | 15 | 0.80 | yes | 9 (0.60) |  | big, one a side | second ramming, then step two; also loops |
| big_2 | 12 | 15 | 0.80 | yes | 9 (0.60) |  | big, one a side | third ramming, with a jump, then step three; also loops |
| big_3 | 8 | 15 | 0.53 | yes |  |  | big, one a side | full: he holds it down, until let go or 4 s |
| big_go | 19 | 30 | 0.63 |  | 3 (0.10) |  | big, one a side | the shot, and he is thrown; the game carries him back 1, 2, 3 tiles in pictures 4 to 13 |
| big_end | 11 | 15 | 0.73 |  |  |  | big, one a side | up off his seat |
| stand_hitch | 19 | 15 | 1.27 |  |  |  | habits, one a side | habit, now and then: it slips, he heaves it up |
| stand_wipe | 29 | 15 | 1.93 |  |  |  | habits, one a side | habit, now and then: gun on his shoulder, he wipes his brow |
| fall | 39 | 15 | 2.60 |  |  |  | fall, one a side | sits, pats the gun, tips over; the last picture stays |
| ready | 35 | 30 | 1.17 |  |  |  | card | picked on his card (front only) |
| card | 20 | 10 | 2.00 | yes |  |  | card | him on his card, as town_stand (front only) |
| doll | 20 | 10 | 2.00 | yes |  |  | card | him in the bag, as stand (front only) |

The last picture of a list played once is the first of what comes after it (`stand`; after `big_in`, `big_1`), so a tap is over in 0.73 s and `big_in` in 0.80.
Not made: `hold_on`, `hold_end` (the keg is one movement) and `big_walk` (he does not walk while he rams).

## The gun's mouth, in picture dots from the point under his feet (x right, y down), in the picture of the blow

| list | front | back | toward | frontL | sideL | backL | away | side |
|---|---|---|---|---|---|---|---|---|
| tap1 | 28.8, -11.6 | 59.9, -55.9 | -21.9, -10.2 | -59.9, -27.1 | -62.7, -52.5 | -28.8, -71.4 | 21.9, -72.9 | 62.7, -30.5 |
| tap2 | 31.8, -10.2 | 60.8, -56.5 | -20.5, -7.8 | -60.8, -24.7 | -65.5, -50.8 | -31.8, -71 | 20.5, -73.3 | 65.5, -30.3 |
| tap3 | 44.8, -20.5 | 66, -75.9 | -15, -14.3 | -66, -31.1 | -78.3, -61 | -44.8, -86.5 | 15, -92.7 | 78.3, -46 |
| big_go | 4.5, -18.5 | 32.3, -36.9 | -19.6, -21.7 | -32.3, -32.4 | -26, -44.5 | -4.5, -50.8 | 19.6, -47.7 | 26, -24.9 |
| where the keg stands (`hold`) | 53, 5 | 9, -27 | 31, 22 | -9, 27 | -44, 16 | -53, -5 | -31, -22 | 44, -16 |

Every picture of every list carries its own mouth: `[x, y, wx, wy, before]`, `wx, wy` the way the gun points on the screen (1.15 long at most), `before` 1 where the mouth is nearer to us than he is: then lay the flash OVER him, else under.

## How to read the file

- A picture is `[body, [keg, keg, keg], mouth]`. Body and keg are `[sheet, x, y, w, h, ox, oy]`: cut `w` by `h` at `x, y` from that sheet of the list's pack and lay it at the point under his feet plus `ox, oy`. A 0 is nothing.
- THE KEGS ON HIS BACK are laid over the body in their order: with two left, the first two; with none, none. Never the third without the first two.
- Two picture dots are one of the game's, as with every hero (`density` 2). Eight true sides, none may be mirrored.
- ONE BYTE A DOT: the sheets are grey pictures, each dot the number of its colour in `colours` (`rrggbbaa`; number 0 is clear, the cyan edge is half clear). A shader as `heroes/demon_inks.gd` has reads them; there the clear comes from a second byte, here from the list.
- HIS GUNS: `looks`: `dockside` (plain), `drowned`, `redmaw`, `stormbell`. Each says which colour numbers change and to what. Same pictures, same shape.
- `packs`: which sheets. Where a list has `by_side`, its pack is `<pack>_<side>`: load the side that is seen.

## What he throws and leaves (`things`), same colours

| thing | pictures | a second | what |
|---|---|---|---|
| keg | 1 | 1 | standing, no fuse lit |
| keg_lit | 24 | 8 | 3 s of fuse |
| ball | 4 | 15 | of the tap |
| ball_big | 4 | 15 | of the big one |
| gun_icon | 1 | 1 | for the bag |
| gun_floor | 1 | 1 | lying on the floor |
| flash_<side> | 11 | 30 | at the mouth, laid at its place in the picture of the blow and left there as he goes back |
| flash_big_<side> | 11 | 30 | at the mouth, laid at its place in the picture of the blow and left there as he goes back |
| burst | 16 | 30 | where a tap lands, 1.6 tiles round |
| burst_keg | 16 | 30 | a keg going up, 1.6 tiles round |
| burst_big_1 | 9 | by `at`, seconds from the blow; the last number is its end | 2 tiles round |
| burst_big_2 | 9 | by `at`, seconds from the blow; the last number is its end | 3 tiles round |
| burst_big_3 | 9 | by `at`, seconds from the blow; the last number is its end | 4 tiles round |
