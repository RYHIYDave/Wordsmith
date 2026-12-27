# The queen, A and B: which picture is which

Cut-outs, one dot of the figure to one dot of the picture, on clear ground: `front`, `side`, `behind`, and `swing` (her great swing at its peak).

- `A_*.png`: **the dragon's queen.** The dragon's skull is helm and crown in one, its lower jaw her collar, its wing her cloak, one of its claws the blade of her scythe.
- `B_*.png`: **the raven queen.** A cloak and a train of black feathers, a raven's skull of steel over her brow, long thin bones behind her head; her scythe held low at her right side, its shaft past her hip and back, its blade a raven's wing in steel close over the floor before her.
- `two.jpg`, `two_swings.jpg`: both side by side, from in front and in the great swing. `A_all.jpg`, `B_all.jpg`: each from her four sides.
- `beside.jpg`: both between the Demon, the Stoker and the Warrior, one scale. `floors.png`: the same on a dark, a pale and a red floor.
- In the pages (`two.jpg`, `B_all.jpg`, `beside.jpg`, `floors.png`) the raven queen still has her older hold, the scythe upright; the cut-outs `B_front`, `B_side` and `B_behind` are the newer ones.
- `second_c/`: a third one drawn on the way (a queen who is carried), by herself.

Painted by `src/art/heroes6/queen_dragon.ts` and `queen_raven.ts` over `queen_solid.ts` and `queen_kit.ts`; what is laid dot by dot is drawn by `tools/queen_draw/`. Made again with
`npx tsx tools/queen_look.ts <dragon|raven> <folder> front,side,rear,swing` and `python3 tools/queen_page.py <folder> <out> --beside=<demon.png>,<stoker.png>,<warrior.png>`. Nothing of the game uses them yet.
