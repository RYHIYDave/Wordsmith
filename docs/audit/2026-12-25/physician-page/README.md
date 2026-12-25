# THE PHYSICIAN (floor 14): BACK TO THE PAGE, STILLS

His page: `docs/audit/2026-12-23/physician-fight/fight_drawn.png` (71106c3e9). `NN_<moment>.jpg`: the page, the game before (c2b706119), the game now, each at the phone's own size.
`sheet.jpg` all of them; `grey.jpg` small and grey; `signs.jpg` every move at half its warning. All out of the running game, staged as the page stands: `--only=physicianfight --newfights=physician
--placesanew=14 --barefilm=1 --what=page --shots=<ABS dir> --phone=1266x585 --touch=1` (check_physician_fight.gd), put together by tools/physician_page_sheet.py.

## What was not the page's, in numbers, and what it is now

Heights are dots of the pictures at the phone's size, crown of his hat to his heel, in `01_look`.

| what | page | before | now |
|---|---|---|---|
| he against the hero | 1.86 times as high | 1.92 | 1.92 (the figure itself is the same) |
| he in the picture | 51 % of its height | 24 % | 31 % |
| how near the picture is | 1.5 | 1.14 | 1.5; back to 1.08 as the two draw apart |
| the floor he is fought on | calm violet, a few broad sunny squares | violet some 5 tiles round the table, brown boards beyond | violet all over the free floor, brown only along the walls |
| the largest free round on it | | 9.0 tiles across, close under the near wall | 10.4 tiles across, before his table |
| beds | none till used | three stand on the open floor, one across from them | three in the ward's row along the wall, one along the wall across |
| shafts of light in the air | a few faint ones | nine | none |
| near walls | none seen | 74 dots high | 11 dots, one course |
| the light of his glass on the boards, how far | 2.2 tiles pale, 3.7 in his colour | none pale; 2.8 in his colour, see-through | 2.3 pale, 4.5 in his colour (4 green), board by board |
| lines drawn round him | the enemy's pink, one dot | that, and one cream, one pale blue | the enemy's pink, one dot |
| his brass, the red arm | #dca844, #e8664a | #cfa961, #cb715e | #dca844, #e8664a |

## The light: middle of the picture / its brightest tenth over / how much of it is darker than 40 (0 to 255)

| moment | page | before | now |
|---|---|---|---|
| look | 89 / 173 / 6 % | 65 / 164 / 14 % | 90 / 171 / 8 % |
| rap | 89 / 173 / 7 % | 64 / 159 / 18 % | 91 / 164 / 13 % |
| lens | 59 / 128 / 20 % | 61 / 145 / 8 % | 67 / 145 / 22 % |
| needle_red | 74 / 138 / 10 % | 58 / 154 / 8 % | 68 / 144 / 22 % |
| red_arm | 63 / 132 / 13 % | 60 / 163 / 15 % | 73 / 150 / 19 % |
| green | 71 / 132 / 10 % | 65 / 165 / 16 % | 74 / 147 / 19 % |
| blue | 74 / 142 / 9 % | 61 / 157 / 9 % | 73 / 151 / 20 % |
| leeches | 44 / 131 / 48 % | 36 / 117 / 58 % | 59 / 130 / 25 % |
| bed | 35 / 93 / 60 % | 36 / 117 / 58 % | 59 / 130 / 23 % |
| operation | 28 / 153 / 58 % | 35 / 114 / 61 % | 59 / 130 / 22 % |
| end_held | 44 / 151 / 46 % | 38 / 120 / 52 % | 59 / 135 / 22 % |
| end_bed | 44 / 158 / 46 % | 39 / 120 / 51 % | 59 / 131 / 22 % |
| end_day | 128 / 206 / 2 % | 56 / 128 / 11 % | 122 / 197 / 3 % |

## How he and the hero stand out: how much of the outline is at least 35 lighter or darker than what lies beside it (tools/physician_stand_out.py)

| moment | him before | him now | the hero before | the hero now |
|---|---|---|---|---|
| look | 79 % | 66 % | 72 % | 46 % |
| rap_up | 95 % | 72 % | 78 % | 38 % |
| rap_down | 46 % | 70 % | 27 % | 67 % |
| lens | 93 % | 86 % | - | 84 % |
| red | 87 % | 68 % | 86 % | 51 % |
| club_up | 64 % | 61 % | - | 75 % |
| green | 43 % | 44 % | 37 % | 50 % |
| blue | 78 % | 67 % | 75 % | 74 % |
| leeches | 74 % | 61 % | 46 % | 65 % |
| bed_run | 44 % | 51 % | 36 % | 60 % |
| op_down | 68 % | 55 % | 61 % | 31 % |
| end_held2 | 96 % | 89 % | 95 % | 87 % |

His "before" is high because of the cream and the pale blue line that were drawn round him; they are gone, as ordered. "-": not measured in that picture.
