# The numbers of floors 6 to 20, as the game goes out this evening (72fd99b79)

Of each floor sixteen places: nine evenly along the way from where he comes in to his boss's hall, seven as far from those and from each other as the map allows. The phone's size (1266 x 584), bars and buttons
hidden, no monsters. "Nearly black": the brightest channel under 16; "dark": under 48; "light": 128 and over (as tools/solid_numbers.py of art/prison-anew counts them; "dark" is added). The mean of the
sixteen, in brackets the worst single one. The rule for the new floors: nearly black at most 4, light at least 12, middle at least 45.

| floor | place | nearly black % | dark % | light % | middle | draw calls (most) | MB on disk | MB held |
|---|---|---|---|---|---|---|---|---|
| 6 | The Quarry | 0 (1) | 9 (20) | 40 (28) | 117 (98) | 127 (171) | 10.8 (all 4 layings 18) | 33 |
| 7 | The Ledge Road | 0 (0) | 5 (6) | 19 (10) | 100 (92) | 116 (150) | 22.7 (all 4 layings 38) | 67 |
| 8 | Echo Canyon | 0 (0) | 10 (12) | 27 (18) | 100 (94) | 161 (193) | 13.1 (all 4 layings 21) | 32 |
| 9 | The Pinewood | 0 (1) | 30 (49) | 14 (2) | 74 (48) | 276 (681) | 26.7 (all 4 layings 48) | 56 |
| 10 | The Sunken Fen | 2 (2) | 71 (74) | 1 (0) | 35 (33) | 152 (244) | 25.7 (all 4 layings 44) | 100 |
| 11 | The Gate Ward | 0 (1) | 37 (43) | 3 (1) | 56 (53) | 155 (230) | 11.1 | 56 |
| 12 | The Undercity | 50 (71) | 89 (95) | 1 (0) | 16 (13) | 135 (203) | 18.1 | 57 |
| 13 | The Millrace | 1 (2) | 36 (59) | 4 (2) | 58 (43) | 89 (116) | 16.7 | 70 |
| 14 | The House of Quiet | 47 (70) | 76 (89) | 2 (1) | 18 (14) | 137 (222) | 7.6 | 49 |
| 15 | The Great Library | 50 (70) | 79 (89) | 3 (1) | 16 (11) | 142 (202) | 10.7 | 50 |
| 16 | The Swan Gardens | 22 (58) | 52 (83) | 9 (0) | 48 (14) | 137 (180) | 7.0 | 29 |
| 17 | The Masque | 28 (50) | 74 (90) | 3 (0) | 24 (16) | 150 (209) | 6.3 | 45 |
| 18 | The Glass Gallery | 21 (29) | 75 (86) | 1 (1) | 22 (18) | 140 (193) | 4.2 | 33 |
| 19 | The Keep | 22 (38) | 81 (99) | 1 (0) | 20 (17) | 153 (212) | 6.6 | 44 |
| 20 | The Quiet Tower | 27 (40) | 67 (83) | 4 (3) | 22 (16) | 149 (204) | 6.2 | 41 |

- MB ON DISK: the place's own files in godot/assets (looks/floorN* and floorN*), PNG and JSON; for floors 6 to 10 the main laying, then all four. All fifteen floors with all their layings: about 264 MB.
- MB HELD: the place's pictures the engine had in hand after the walk through the sixteen places (counted as check_memory.gd counts them, width x height x bytes a dot). Monsters, heroes and effects are not in it.
- DRAW CALLS: the whole frame WITHOUT any monster, bars and buttons on: a fight comes on top. Over the 250 already, empty: floor 9 (six of its sixteen places over 350, at worst 681).
- For measure, by the reports on their branches: floors 1 to 4 anew have 11 to 11.5 MB on disk for four layings, 25 to 28 MB held (reckoned), light 12% and more, nearly black 0 to 0.5%.

WHO PASSES THE RULE TODAY (all three numbers, on the mean): 6, 7, 8 and 9. On the worst place too: 6 and 8 alone. Nobody from floor 10 on.

## The pictures of the three sheets, one by one

Nearly black / dark / light / middle, bars and buttons hidden (the Drowned Eye's hall and the two floors for measure: with them, so a little lighter than they are).

| floor | on the way | its greatest sight | the boss's hall |
|---|---|---|---|
| 6 | 0 / 5 / 46 / 122 | 0 / 9 / 47 / 123 | 1 / 14 / 34 / 106 |
| 7 | 0 / 3 / 13 / 96 | 0 / 6 / 22 / 101 | 1 / 6 / 38 / 116 |
| 8 | 0 / 9 / 31 / 102 | 0 / 6 / 27 / 106 | 0 / 11 / 30 / 102 |
| 9 | 1 / 29 / 19 / 73 | 1 / 20 / 24 / 91 | 0 / 29 / 2 / 64 |
| 10 | 2 / 73 / 0 / 34 | 2 / 68 / 2 / 36 | 3 / 68 / 5 / 33 |
| 11 | 0 / 32 / 3 / 59 | 1 / 38 / 4 / 56 | 0 / 33 / 1 / 60 |
| 12 | 39 / 88 / 1 / 18 | 43 / 86 / 1 / 18 | 25 / 84 / 1 / 26 |
| 13 | 0 / 24 / 4 / 65 | 2 / 39 / 5 / 58 | 2 / 45 / 3 / 50 |
| 14 | 39 / 78 / 1 / 22 | 25 / 65 / 4 / 34 | 31 / 60 / 8 / 36 |
| 15 | 48 / 75 / 2 / 17 | 42 / 85 / 1 / 20 | 29 / 65 / 5 / 28 |
| 16 | 18 / 46 / 15 / 52 | 35 / 55 / 7 / 42 | 20 / 44 / 5 / 54 |
| 17 | 8 / 56 / 9 / 42 | 14 / 68 / 3 / 35 | 30 / 91 / 1 / 20 |
| 18 | 20 / 72 / 2 / 19 | 12 / 68 / 1 / 34 | 14 / 63 / 1 / 41 |
| 19 | 13 / 71 / 1 / 31 | 27 / 89 / 1 / 18 | 18 / 68 / 2 / 36 |
| 20 | 19 / 63 / 4 / 32 | 24 / 58 / 5 / 37 | 39 / 66 / 5 / 17 |
| 1 anew | 0 / 5 / 20 / 92 | 0 / 4 / 23 / 94 (a fight) | 0 / 6 / 30 / 103 |
| 3 anew | 0 / 7 / 15 / 80 | 0 / 12 / 22 / 77 (a fight) | 0 / 7 / 27 / 91 |
