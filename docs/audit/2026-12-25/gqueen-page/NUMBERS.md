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
| a broken glass | black wedges in blue | black, thin grey teeth | its board: slate-blue planks (#2c344f, the darkest #1a1e36), 52 to 78 % of the glass; the rest long wedges in the frame, shards on the floor. Five breaks, the great glass its own |
| glasses that stand out in the hall, 1.5 to 4 tiles from its wall | none | 6 | none (flat to the walls) |
| points of glass on each frame | none | 5 | none |
| her pieces | five in a row, white, 60 dots | three, nearly black, a quarter higher | five in a row, white, 60 dots |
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
| Her pieces | 74, 157, 4 % | 82, 148, 7 % | 74, 133, 4 % |
| The ring of mirrors | 78, 157, 5 % | 80, 143, 9 % | 74, 137, 5 % |
| She throws the sun | 72, 167, 18 % | 82, 151, 8 % | 61, 143, 17 % |
| Her end, and her glass's | 66, 117, 15 % | 82, 139, 8 % | 57, 121, 28 % |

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
| the sun | 0.4 to either side of each way | gold dust | 53 % | 87 % | 1.25 s |

The piece's, the ring's and the sun's: part of what is struck lies behind a glass, or under him, where no sign can be seen. The strikes were cut down to what one sees: her line was 0.9 to either side, the sun 0.5, a piece 1.0 round.

## Up close and from far

Her life, her blows and all her moves as in the game; no film. `tools/gqueen_deadly.sh`, `tools/gqueen_ranged.sh`.

| | up close (Warrior, Brawler), a middling hand | up close, a hand that never dodges | from far (Ranger, Mage), a middling hand that wants six to eight tiles |
|---|---|---|---|
| fights, falls | 6, none | 6, none | 6, none |
| length | 49 to 89 s, middle 57 | 44 to 54 s, middle 50 | 47 to 85 s, middle 71 |
| worst blow | 10 % (her line) | 16 % (her line) | 16 % (her line) |

How often a move struck, of how often she began it (up close the comb alone; its furrows are a small harm of their own):

| move | close, middling | close, never dodges | from far | from far it makes him move or answer | she comes two tiles nearer | nothing |
|---|---|---|---|---|---|---|
| comb | 23 of 45 | 25 of 34 | 4 of 52 | 52 | 40 | 0 |
| lash | 14 of 54 | 31 of 41 | 3 of 30 | 30 | 0 | 0 |
| her line | 1 of 20 | 7 of 16 | 7 of 23 | 23 | 18 | 0 |
| her pieces | 4 of 13 | 11 of 12 | 4 of 15 | 15 | 0 | 0 |
| the sun | 6 of 12 | 16 blows in 10 (three ways each) | 3 of 14 | 10 | 0 | 4 |
| the ring | 1 of 8 | 4 of 6 | 6 of 10 | 10 | 4 | 0 |

From far she walks after him for 2.7 s at the longest; neither is ever out of the picture; 5 of 375 shots were stopped by something.
He stood 5.1 tiles off on the whole, not six to eight: she comes to him.

FIVE PIECES AGAINST THREE: a piece does three fifths of what it did, so all five together as much as the three. Struck by them, each time she sends them: a hand that never dodges loses 5.5 % of his life (with three 5.0), a middling one 2.2 % (4.7).

The two films (a plain weapon, so she has 33 and 54 of 100 of her life in them): up close 71.5 s, 55.9 s of it the fight, his worst blow 16 %; from far 76.0 s, 60.4 s of it the fight, never struck.
Her sounds 1.7 and 1.5 a second (her cries and her new sounds counted in; before, the log did not hear them), his 2.4 up close, 6.6 from far (every arrow: drawn, loosed, struck).

`he_fights_close.mp4`, `he_fights_far.mp4`: whole fights. `sounds_*.json`, `fight_music_*.m4a`: the same for each. `broken_glasses.jpg`: every broken glass. `signs.jpg`: each sign at half its warning, and the same moment without her and him. `page_and_game.jpg`: page | game.
`sheet.png`: page | before | now. `m1` to `m8`: each at the phone's own dots. `whole_*.png`, `sign_*.png`: whole screens of the phone. `small_and_grey.png`: four times smaller, before | now in pairs.
