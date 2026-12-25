# The Queen of Glass: the page beside the game (first list of the brief), measured

The page: `docs/audit/2026-12-23/gqueen-fight/fight_drawn.png`, `fight_drawn_2.png`. "Before": c2b706119. Lightness 0 to 255.

| what | the page | the game before | the game now |
|---|---|---|---|
| her body: middle, a tenth over | 45, 251 | 37, 255 | 45, 251 |
| lilac on her | 18 % | none | 18 % |
| her outline 35 or more from the floor (floor 72 and 84) | | 67 and 71 % | 83 and 89 % |
| her height | 2.55 heroes | 2.55 | 2.55 |
| her comb | tortoiseshell | mirror splinters | tortoiseshell |
| her train | black, two dark blues, blue grey, pale, white | blue and violet, no black | the page's seven tones |
| the windows' light on the floor (a light square) | #b4b4ac | blue-white | #b6b3ab |
| a whole glass: middle, a tenth over | 79, 144 | 24, 60 | 73, 136 |
| a broken glass | black wedges in blue | black, thin grey teeth | black, blue splinters along the frame |
| glasses that stand out in the hall, 1.5 to 4 tiles from its wall | none | 6 | none (flat to the walls) |
| points of glass on each frame | none | 5 | none |
| her pieces | white, as high as he | nearly black, a quarter higher | white, as high as he |
| the ring, across | about 6 tiles | 6.6, no bars | 9, a bar of life over each (the owner's word) |
| the sun, glass to glass (its longest side) | about 350 dots | a tangle round him | about 470 dots, across the hall |
| the beam, across | 17 dots | 15, ragged | 19 |
| what the comb leaves | five furrows of violet poison | cracks, blue slabs tipped up | five furrows of violet poison |
| what lay on the floor and came from no move | nothing | up to 18 flecks of light, a soft black shade under her | nothing |

Whole screens, eight moments: middle, brightest tenth over, darker than 40

| moment | the page's panel | before | now |
|---|---|---|---|
| She, in the window's light | 90, 162, 7 % | 83, 145, 7 % | 74, 131, 3 % |
| The comb goes up | 95, 136, 6 % | 81, 148, 7 % | 74, 133, 4 % |
| Down: five furrows of poison | 94, 136, 8 % | 83, 147, 7 % | 74, 132, 4 % |
| Her line on the board | 74, 157, 3 % | 84, 150, 7 % | 74, 135, 3 % |
| Her pieces | 74, 157, 4 % | 82, 148, 7 % | 74, 131, 4 % |
| The ring of mirrors | 78, 157, 5 % | 80, 143, 9 % | 74, 137, 5 % |
| She throws the sun | 72, 167, 18 % | 82, 151, 8 % | 61, 142, 17 % |
| Her end, and her glass's | 66, 117, 15 % | 82, 139, 8 % | 64, 123, 12 % |

The page's first three and its last are close-ups with much window light in them; the game's are whole screens.

## The signs against the strikes

`tools/gqueen_signs_cover.py`: the dots of the floor a sign changes, laid over the dots where the blow lands. A sign grows, so it is measured twice.

| move | what strikes (tiles) | its sign | covers at half its warning | just before the blow | from its first dot to the blow |
|---|---|---|---|---|---|
| comb | 2.6 far, 40 degrees to either side | single shards out of the floor before her | 73 % | 92 % | 0.70 s |
| lash | the train's length and 0.35, 95 degrees to either side of her back | the same, behind her | 80 % | 92 % | 0.55 to 0.8 s |
| her line | the frozen squares, 0.03 over their edge | rime from square to square | 55 % | 95 % | 0.57 s, and her flight; her arm is up from 0 |
| a piece | its square, 0.12 over its edge | its shade, the square breaks up | 84 % | 84 % | 0.62 s |
| out of her glass | 0.62 to either side of her way | shards from her glass to him | 79 % | 79 % | 0.55 s, and her flight |
| the sun | 0.4 to either side of each way | gold dust | 52 % | 88 % | 1.25 s |

The piece's, the ring's and the sun's: part of what is struck lies behind a glass, or under him, where no sign can be seen. The strikes were cut down to what one sees: her line was 0.9 to either side, the sun 0.5, a piece 1.0 round.

## Up close and from far

Her life, her blows and all her moves as in the game; no film. `tools/gqueen_deadly.sh`, `tools/gqueen_ranged.sh`.

| | up close (Warrior, Brawler), a middling hand | up close, a hand that never dodges | from far (Ranger, Mage), a middling hand that wants six to eight tiles |
|---|---|---|---|
| fights, falls | 6, none | 6, none | 6, none |
| length | 48 to 86 s, middle 65 | 44 to 61 s, middle 55 | 47 to 88 s, middle 82 |
| worst blow | 15 % (a piece) | 17 % (her line) | 9 % (her line); 15 % in the six before |

How often a move struck, of how often she began it (the comb with its furrows from far; up close the comb alone):

| move | close, middling | close, never dodges | from far | from far it makes him move or answer | she comes two tiles nearer | nothing |
|---|---|---|---|---|---|---|
| comb | 22 of 50 | 24 of 38 | 7 of 52 | 52 | 43 | 0 |
| lash | 22 of 58 | 34 of 47 | 3 of 27 | 27 | 0 | 0 |
| her line | 0 of 19 (2 of 22 the time before) | 7 of 14 | 4 of 24 | 24 | 17 | 0 |
| her pieces | 6 of 14 | 5 of 12 | 2 of 16 | 16 | 0 | 0 |
| the sun (of its three ways) | 10 of 14 | 22 of 11 | 2 of 15 | 9 | 0 | 6 |
| the ring | 0 of 8 | 1 of 6 | 5 of 12 | 10 | 5 | 1 |

From far she never walks after him for longer than 3.9 s; neither is ever out of the picture; 8 of 402 shots were stopped by something.
He stood 5.2 tiles off on the whole, not six to eight: she comes to him.

`he_fights_close.mp4`, `he_fights_far.mp4`: whole fights. `signs.jpg`: each sign at half its warning, and the same moment without her and him. `page_and_game.jpg`: page | game.
`sheet.png`: page | before | now. `m1` to `m8`: each at the phone's own dots. `whole_*.png`, `sign_*.png`: whole screens of the phone. `small_and_grey.png`: four times smaller, before | now in pairs.
