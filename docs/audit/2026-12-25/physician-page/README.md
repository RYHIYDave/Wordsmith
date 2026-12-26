# THE PHYSICIAN (floor 14): BACK TO THE PAGE

`he_fights_close.mp4` the Warrior beside him, `he_fights_far.mp4` the Ranger who keeps away: whole fights, one run each, from his arrival to his end, nothing on the glass
(tools/physician_clean_film.sh close|far). Beside each its `*_sounds.json` and `*_fight_music.m4a`. `signs.jpg` his signs, begun, at their last, and that moment without him and the hero.
`mends.jpg` the holes, the bed's track and the entrance's lamp, before and now, four times enlarged. `page_and_game.jpg` his drawn page and the game, moment by moment. `three_shapes.jpg` the operation, and the same as flat shapes.

## The three mends (mends.jpg)

- **The holes his blows leave** (ph_holes.gd). A floor somebody went through: four different breaks for the red arm and four smaller ones for the needle (long and narrow along the boards; stepped across the
  joints; with a whole board still lying over it; caved in), never one that is already in the picture nor the last one again. Broken ends hang into the hole or lie pushed aside; the highest that stands up is
  about a tenth of the hero's height, under the knee. In it two joists, laths, dust, a deep violet brown. At most two are open: at the third blow the oldest is knocked shut board by board, 0.13 s each, a little dust at each
  (for up to three quarters of a second three are seen). The needle's closes by itself after 4 s. As he falls all but the newest close; in both films none is left in the last picture.
- **The bed's track** (ph_hall.gd `_grooves`). Two scraped furrows in stretches of about two tiles, pale wood with scratches along it, thin scratches before and after each; few slivers, long, middling and
  short, all leaning the way the bed runs; here and there a board end sprung up. The boards that bend before it are as they were.
- **The lamp in his entrance** (boss_cines/physician.gd). The fight's own lamp, drawn by the same code at the entrance's size, its light on the floor stepped board by board. The chain has real links now, in the
  fight too: it is the same lamp.

The films: tools/physician_clean_film.sh close `--placesanew=all --hits=0.66 --first=red`; far `--placesanew=all --seed=7 --hits=0.3`.

| film | length | the fight | size | loudness, peak | his sounds a second |
|---|---|---|---|---|---|
| close, Warrior | 86 s | 65.3 s | 10.6 MB | -17.5 LUFS, -3.0 dB | 1.20 |
| far, Ranger | 82 s | 61.6 s | 10.1 MB | -17.5 LUFS, -2.9 dB | 1.04 |

## The signs (ph_boards.gd): nothing is drawn on the floor any more, the floor itself moves

It is cut into its own boards, a quarter or half a tile broad, each drawn again out of the hall's own picture of it, in the hall's own light, bent up or pressed down. Which boards are at it says what
is struck; no line round it. Measured: how much of what the rule strikes lies under boards that are at it, at the sign's last moment.

| blow | what happens in the room | covers | longest before the blow |
|---|---|---|---|
| the rap | the boards bend up from his foot outwards, each tap makes them jump, nails leap, sand runs into the cracks, his green light between them, their edges pink, gold at the last | 99 % | 1.0 s |
| the red arm | the shade of the arm and its fist lies on the boards and grows darker; they sag up to a hand's breadth, the joints burn red, then gold | 99 % | 0.75 s |
| on all fours | the green runs ahead of him along the joints to where he will end, faster and faster; each board hops as it comes by; dust and scraps of bandage lift; it goes out behind him | 99 % | 0.62 s, then 0.52 s (was 0.42 and 0.34) |
| the bed | two furrows scraped ahead of its wheels, light down in them, a few slivers leaning the way it runs; its own shade over the first tiles; the boards between them rattle | 93 % | 0.8 s |
| the leeches | drops out of the jar burst on the boards where each will come down, pink in them, gold at the last; its own small shade grows | not measured (a leech lands on a point) | 0.6 to 0.85 s |
| the operation, tied to the bed | the boards round the bed bend up in the lamp's gold | not measured (he who is struck lies in the bed) | 0.9 s |

## The operation

He lets go of the bed and steps back: his feet 2.35 tiles from its middle (was 1.44), both wings of the coat open, a long knife straight up in his left hand, the fan of steel out over the sheet in his
right; down with it, up again, round after round for 2.5 s, feathers whirling up round the lamp's light. The lamp takes his edges, the coat stays dark; the ward round it a quarter darker. The bed stands
clear of his table, his needle on its far rail. `three_shapes.jpg`: from left to right the hero, he, the bed; only his hands reach over its foot rail.

## From far

Green when the hero is over 4.5 tiles away as he plants the needle. The jar, from the first on, at whoever is over 4.5 tiles away: the five come down where that one stands (one on the very spot), and over
whatever stands between. An arm nobody comes near he has off again after 2.6 s. While he is on all fours the time to his next great moves runs on (it stood still: that was the walking after the hero).

| move | up close (Warrior, 2 fights): begun / struck | from far (Ranger, 4 fights): begun / struck | from far it |
|---|---|---|---|
| the rap | 30 / 17 | 9 / 3 | only if he is let come near |
| the red arm | 10 / 0 (rolled under each time) | 0 / 0 | is thrown off again |
| on all fours, each dash | 14 / 8 | 32 / 2 | makes the hero run, every time; brings him to the hero's heels |
| the lens | 5 / 4 found the hero | 9 / 9 found the hero | reaches; the next blow is double |
| the leeches | 2 throws / 5 of 10 had hold of the hero | 10 throws / 45 of 50 had hold of the hero | reaches; makes the hero move and come for them |
| the bed | 2 / 2 caught, both rolled off in time | 6 / 3 caught, all rolled off in time | reaches; brings him 5.8 tiles nearer a run |

Longest he went after the far hero in vain: 2.5 to 3.3 s in the four (it was up to 14 s). Out of the picture: 0.0 s. The far hero stood 5.5 to 5.8 tiles off in the middle of all the time, a tenth of it under 2.1 to 2.4
(on all fours he is at one's heels), a tenth over 7.6. Nobody fell.

## Length and strength

By the hand of tools/physician_deadly.sh ("middling", Warrior, Ranger, Mage, two fights each), his life in who_comes.gd left as it was: 46 to 60 s, middle 52; the same on the commit before all this: 41 to 55,
middle 50. That hand is quicker than the table's own (64 s for him): by the table he is then at about 68 s. Not measured with the table's own six heroes. The worst blow 29 % of a whole life (tied to the
bed, not rolled off). Nobody fell. The films' heroes wear no words and no talents, as in all the clean films, and strike far less: for the films he has 66 % (close) and 30 % (far) of that life.

# THE STILLS (taken before the three mends: where a hole or the bed's track is in them, it is the old one)

His page: `docs/audit/2026-12-23/physician-fight/fight_drawn.png` (71106c3e9). `NN_<moment>.jpg`: the page, the game before (c2b706119), the game now, each at the phone's own size.
`sheet.jpg` all of them; `grey.jpg` small and grey. All out of the running game, staged as the page stands: `--only=physicianfight --newfights=physician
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
| operation | 28 / 153 / 58 % | 35 / 114 / 61 % | 44 / 109 / 32 % |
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
