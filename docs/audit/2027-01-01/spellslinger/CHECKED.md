# THE SPELLSLINGER AGAIN: what was made and what was checked

THE FILM: spellslinger_film.mp4, 30.7 s, 1266 x 584, 30 a second, with sound, 10.4 MB. First each move alone: six shots three ways, the reload, Scattershot, shots on the run (backing away, then across),
struck, the roll, the Dance; then the crowd, the Dance in it, one big one, the last Dance. Made by
`WS_LAYING=floor9_n1 STAGE="--near=1 --floor=floor9 --spot=66,74" CRF=27 tools/gunslinger_paint_film.sh <out.mp4> --heroesfirst=1`. Stills beside it; poses_1 to 5, wands, also, bag and card made anew.

HE FLOWS, measured on the lists as the game plays them (`tools/first/gunslinger_flow.ts`): 0 of 30 moves wrong. Outside a blow no joint goes farther than a sixth of his height between two pictures, no two
pictures are alike. What counts as a blow: two pictures before a shot to two after it, the throw of being struck, the snap of the reload, the plain roll whole, the drop onto his back. In Scattershot and in most
of the Dance shots follow so close that nearly every picture counts as one. Ankles: 20 degrees up and 18 pointed at the most off the floor; the reload 22 or so.
ELBOWS (`gunslinger_elbows.ts`): 12 degrees at every shot, no arm the same straight line for more than two pictures. FORCE CARDS: 6 of 6.

WHAT WAS FOUND IN HIM
- He slid: a shot slows him for 0.18 s only, and his shots stood on planted feet. Now his legs run the way he goes, by how far he has gone, and his upper half shoots, loads and fans over them
  (`src/art/first/gunslinger_onrun.ts`; the game lays the two together).
- Between two shots he turned to where he ran and back again. He looks at his mark now for 0.27 s after a shot.
- After a roll: never a picture of the old figure (`--whole=1` in film_gunslinger.gd: 0, standing and running). But he uncurled from the roll by turning back a whole round in three pictures: mended.
- Being struck is shown, standing, by his own kit. On the run or in a shot it is not: the red flash alone says it.
- In town he hardly moved: he breathes and looks about now. The round a whirled wand draws has a body now.

GAME: rules 7 of 7 new and with his switch off; talents 23 of 23 new and old; words 6 of 6; hands 5 of 5; hits 3 of 3 new and old; check_first 10 of 10 (its line 5 failed because his reload fell into its second
round: he begins each round loaded now); say_what_happens 0 fail; names of the pictures 0 wrong. The choice of heroes: line 4 (the shop) fails, and fails the same with the old pictures. Finds were not run again.

MEMORY: 44.6 MB held, 23.0 before: 1.94 times, over the one and a half aimed at. It was 51.7. About 6.5 MB of it are the shots on the run.
