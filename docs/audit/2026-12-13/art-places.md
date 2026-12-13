# Launch audit, 13 Dec 2026: THE PLACES (`art-places`)

Every town and floor as it looks and reads in play, in the Godot game on `origin/main` 88f6d4369, as a phone of 1266 × 585 shows
it (touch on, 30 frames a second). Report branch `audit/art-places`; nothing in the game was changed (the only change to
`main.gd` is one line that runs this audit's own picture tour when asked for by name, `--only=auditplaces`).

Pictures beside this page in `art-places/`: one contact sheet per place and laying (`sheets/`), the ranking (`ranking.jpg`),
each fault's own picture (`findings/`), the open exits (`exits_today.jpg`), the altar rooms, endless, the Shaft's bottom and the
practice room (`altar_final_practice_endless.jpg`), and the numbers (`*.tsv`, `memory_by_holder.txt`).

How it was looked at: 57 places and layings (3 towns, floors 1 to 10 in all four of their layings, floors 11 to 20), each set
down as the game lays it, the HUD and small map on, and pictured at 13 to 25 spots each (1,209 pictures in the full tour, 1,613 with the quick pass and the game's own checks); every
contact sheet was looked at, and about 40 pictures at full size. Plus the numbers: how light each place is, how much memory
each holds, which files it loads, what moves in it.

---

## 1. THE TEN WORST

| # | What is wrong | Grade | Fix | Needs |
|---|---|---|---|---|
| 1 | **The bosses' pictures fill the phone's memory.** On floor 7 the Carrion Queen alone holds 2,542 MB of pictures (182 sheets) and the floor as a whole 3.8 GB; floor 3 (the Chained One, 566 MB) 1.7 GB; floors 9, 13, 8, 4 and 15 over 1 GB. A phone that cannot hold that closes the game at the boss. Measured here, not on a phone. | BAD (BLOCKER if a phone shuts it) | L | Build, Art |
| 2 | **Floor 1, the first floor every player sees, is the darkest place in the game.** Its play area averages 18 of 255 in lightness and 53% of it is near-black; the Gate Ward (the measure) is 64 and 0%. The skeletons and the Warden are dark figures on dark stone. | BAD | M | Art |
| 3 | **The castle hall (the first town) is cut off by a straight line.** Walk to the armourer's side and the hall's floor ends in a straight up-and-down edge, with flat dark blue beyond: seen in the first minutes of every game. | BAD | S | Art |
| 4 | **The Shaft's Rim (the endless town) ends in straight lines.** Walk to its south or east side and the picture stops in a hard straight edge with plain black under it. | BAD | S | Art |
| 5 | **Walls cut away to show the hero leave holes and slabs.** On floor 2 a stepped black hole is left in the ground, with the torches' orange glows floating in it (two of the four layings pictured). In floor 19's throne hall black stepped blocks are left round the fight, and in the monsters' film a wall block covers the hero all but his sword. In floor 17's hall the Prince fights beside a huge flat grey see-through slab with light square notches cut in it. | BAD | M | Build, Art |
| 6 | **On floors 17 to 19 the icons over a pack hide the fight.** Each guard carries a shield icon; a pack of them makes a wall of 40-odd icons over the monsters and the hero (floor 19's big room: the hero cannot be found). | BAD | S | Build |
| 7 | **The stairwell films of floors 1 and 2 are each one giant picture**, 4096 × 9805 and 4096 × 8407 pixels: 161 MB and 138 MB once loaded, from 2 MB files, and taller than the 8,192 pixels many phones' graphics can take. | BAD | M | Build, Art |
| 8 | **The prison's opened floors (3, 4, 5) are big, bare and dark.** Rooms of plain flagstone with a few pillars, mostly black around the hero's light (play area 23 to 25 lightness, 33 to 47% near-black); floor 5's grey rooms are plain square tiles. Far below the Gate Ward. | BAD | L | Art |
| 9 | **63.5 MB of the Android app is places the game never loads**: 50.9 MB of old looks (old floors 1 to 10, the old camp, five preview pictures, and floor 19 twice: `floor19` is a byte-for-byte copy of `floor19v2`) and 12.6 MB of old floor folders. The phone build takes everything under `godot/` (`export_filter="all_resources"`). | WEAK | S | Build |
| 10 | **Every stronghold hall is the same plain room.** On floors 3, 6, 7, 8, 9 and 10 and in endless, the hall behind the cult's gate is one dark square room on black with a crystal: nothing of the floor it belongs to. | WEAK | M | Art |

---

## 2. EVERY FINDING

### 2a. Memory and files (the places' pictures)

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Floor 7 holds 3.8 GB of pictures, 2.5 GB of it the Carrion Queen's 182 sheets, loaded while he is 3 tiles from her. Floor 3: 1.7 GB (the Chained One's 38 sheets, 566 MB); floor 9: 1.4 GB (the Hollow Stag 511 MB); floor 13: 1.2 GB (the Scraper 430 MB and the Quill 262 MB); floor 4: 1.0 GB (the Amalgamation 491 MB); floor 11: 0.7 GB (the Crier 314 MB). The pictures are kept uncompressed (`compress/mode=0`), so each costs width × height × 4 bytes. Same numbers with the floor laid alone after start, so it is not something left over from the floor before. | `exits_and_memory.tsv` (Godot's own texture-memory count, every floor and laying), `memory_by_holder.txt` (by holder) | BAD (BLOCKER if confirmed on a phone) | L | Build, Art |
| Floor 1's and floor 2's stairwell films: one picture each, 4096 × 9805 (`floor1v4_stair.png`) and 4096 × 8407 (`floor2v3_stair.png`), 161 MB and 138 MB once loaded (153 and 131 MB counted in play), from 2.2 and 2.4 MB files; both taller than 8,192 px. Floor 1's three other layings' films are 1.1 MB files of the same kind. | image sizes (PIL), `memory_by_holder.txt` | BAD | M | Build, Art |
| Static memory on floor 4 is about 870 to 900 MB, against 440 to 650 on every other floor (all four layings). Not traced further. | `exits_and_memory.tsv` | WEAK | M | Build |
| 1,154 look files and 18 floor folders the game no longer loads still ship: **63.5 MB in the app** (50.9 MB of looks, 12.6 MB of floor folders; 133.5 + 12.7 MB as source files). As source files: `camp` 32.7 MB, `floor10v2` 14.7, `floor10` 12.6, `floor7v2` 11.5, `floor8v2` 8.5, `floor8` 8.0, `floor7` 6.7, `floor6` 6.5, `floor19` 6.2 (an exact copy of `floor19v2`), `floor2` 5.4, `floor1v2` 2.9, `floor1` 2.9, `floor4` 1.6, `floor4v3` 1.6, `floor3v3` 1.4, `floor5v3` 1.3, `floor3` 1.2, `floor5` 1.2, and five `_preview` pictures (6.6 MB, used by nothing). Only checks still name them. | `unused_looks.tsv` (tools/audit/places_unused.py); `grep` of `scripts/` | WEAK | S | Build |
| The files each place loads, today's layings: the open floors 6 to 20 stream their ground in 512 px blocks near the hero (17 to 29 blocks held at a time in the counts above) and load their sheets whole (10 to 55 MB). Floor 2's sheets are the heaviest at 262 MB loaded (its stairwell film, cliffs, rock, wall tops). | table in section 3; `looks_files.tsv` | (for the record) | | |

| **What the places weigh in the app** (correcting the brief: last night's Android bundle is 1,151 MB, its asset pack 1,317 MB unpacked). Godot ships each picture's imported copy (a lossless `.ctex`), not the PNG: the looks of every place come to **229 MB in the app** (pictures 204 MB, their JSON 26 MB): 178.5 MB for the places in use, 50.9 MB unused. The source PNGs are 446 MB, but they do not ship. The places are a fifth of the app. The rest is the monsters' 555 MB of source pictures, the heroes', the colossus, music and the other JSON (another helper's area). | `shipped.tsv` (tools/audit/places_shipped.py); the Android run's own list of the bundle (run 49070126240: assetPackInstallTime 1,317.5 MB unpacked); `.godot/imported` 1,063 MB plus 233 MB of JSON | (for the record) | | |
| The heaviest places in the app: floor 9 9.9 MB (its other layings 7.9 to 9.1), the camp 7.2, floor 10 7.2 (other layings 5.9 to 6.4), floor 7 5.5 (other layings 5.2 to 6.1), floor 13 5.6, floor 2 5.8, floor 8 4.1, floor 6 3.3, floor 1 3.3, floor 11 2.8. The biggest single pictures: `floor15.png` 2.45 MB, `floor1v4_preview.png` 2.01 (unused), the stairwell films of floors 1 and 2 (1.4 to 1.9 MB each, eight of them across the layings), `floor12.png` 1.71, `floor14.png` 1.44. | `shipped.tsv` | (for the record) | | |
| **Smaller formats, tried on floor 11** (all 68 of its pictures). Lossless WebP: 2.09 MB (it ships as 2.62 MB today). Lossy WebP at quality 90: 5.61 MB, bigger, because pixel art packs better lossless; at quality 75: 2.96 MB, slightly softer edges, 7% of pixels changed. Half size: 0.89 MB on disk and a quarter of the memory (98.5 → 24.6 MB), but plainly jagged, with 17% of pixels changed. The pictures are not drawn in clean 2 × 2 blocks (14 to 28% of the blocks' pixels differ), so halving them is never free. On floor 9: lossless 7.06 MB, lossy q75 5.13, half size 2.48. So the places' files can shrink by about a fifth at most without a visible loss; the places' real saving is dropping the 63.5 MB unused. Memory is where formats matter: the phones' own compressed formats (ETC2 or ASTC, a quarter of the memory) were not tried here, since they need the game imported again. | `findings/floor11_format_trial.jpg` (today, q90, q75 and half size side by side at 3×), tools/audit/places_format_trial.py | (for the record) | | |

### 2b. Light: can the hero, the monsters and the danger be seen (Pillar 2)

How light each place is in play (the screen less the HUD's edges; average of all its play pictures; `light.tsv`):

| Place | Lightness (0–255) | Share near-black |
|---|---:|---:|
| Floor 1 (all 4 layings) | 18–19 | 52–55% |
| Floors 3, 4, 5 (all layings) | 23–25 | 33–47% |
| Floor 19 | 30 | 42% |
| Floor 2 | 31 | 7–8% |
| Floor 12 | 31 | 27% |
| Floor 18 | 37 | 27% |
| Castle hall (town) | 38 | 32% |
| Floors 17, 15, 10, 14 | 41–45 | 4–29% |
| Rim, floor 20, floor 16 | 52–61 | 8–29% |
| Floor 11 (the measure), floor 13, the camp | 64–67 | 0% |
| Floors 9, 7, 8 | 73–98 | 2–6% |
| Floor 6 | 114–125 | 2–4% |

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Floor 1 is the darkest place (above). Its skeletons are grey-blue on near-black; the Warden stands outside the hero's pool of light as a dark shape with pink eyes. | `findings/floor1_big_room_dark.jpg`, `findings/floor1_warden_in_dark.jpg`, `sheets/floor1v4*.jpg` | BAD | M | Art |
| Floors 3, 4 and 5 (opened up) are the next darkest; the rooms are mostly black beyond the hero's light. | `light.tsv`, `findings/floor4_bare_open_room.jpg` | BAD | M | Art |
| Floor 12, the Undercity: dark-robed Order and grey rats on dark stone; hard to pick out at phone size. | `findings/floor12_dark_figures.jpg` | WEAK | M | Art |
| Floor 20, the Quiet Tower: pale grey monsters on pale grey stone. | `findings/floor20_pale_on_pale.jpg` | WEAK | M | Art |
| Floor 18, the Glass Gallery: grey-violet guards and ladies on a grey-violet floor. | `sheets/floor18.jpg` | WEAK | M | Art |
| Floors 17 to 19: shield icons over every guard make a wall of icons over a pack; on floor 19's big room the hero cannot be seen in it. | `findings/floor19_icons_hide_fight.jpg`, `sheets/floor17.jpg`, `floor18.jpg`, `floor19.jpg` | BAD | S | Build |
| The light jumps from floor to floor: floor 5 at 25, floor 6 at 125, floor 10 at 43, floor 11 at 64, floor 12 at 31. | `light.tsv` | POLISH | M | Art, his decision |

### 2c. Edges, seams and holes

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Castle hall: the floor's right-hand corner is cut by a straight vertical line beside the armourer, flat dark blue beyond. Also on the left (spot 6). | `findings/town_floor_cut_edge.jpg`, `sheets/town.jpg` (spots 2, 6) | BAD | S | Art |
| Shaft's Rim: the picture ends in a straight line along the south and a straight line on the east; plain black beyond. | `findings/rim_picture_ends.jpg`, `findings/rim_picture_ends_right.jpg`, `sheets/rim.jpg` (spots 2, 5–8) | BAD | S | Art |
| Floor 2: where the near walls are cut away to show the hero, a stepped black hole is left, with orange light glows lying in it. Seen in today's laying and `_n2`. | `findings/floor2_black_hole.jpg`, `findings/floor2_layings_pass.jpg` | BAD | M | Build, Art |
| **Floor 17, the Prince's hall** (the monsters' audit saw it in his film): the hall's near wall is drawn as one huge flat grey see-through slab over the lower half of the screen, with light-grey square notches where pieces of it are cut away. The fight is seen through it, but it reads as a fault. Seen in 7 of 16 steps of a walk round the hall. | `findings/floor17_prince_hall_grey_slab.jpg`, `findings/floor17_prince_hall_walk.jpg`; origin/audit/art-monsters `boss-films/prince.jpg` (108 to 195 s) | BAD | M | Build, Art |
| **Floor 19, the throne hall** (the monsters' audit saw it in the King's film): where the near walls are cut, black stepped blocks are left round the fight, as on floor 2. In the monsters' film at 100 s a wall block covers the hero all but his sword; at 112 s black blocks cross the fight. In my walk round the hall the King is drawn over the wall in front of him correctly, but the black blocks are there beside the hero. | `findings/floor19_throne_hall_black_blocks.jpg`, `findings/floor19_throne_hall_walk.jpg`; origin/audit/art-monsters `boss-films/gking.jpg` (100 to 113 s) | BAD | M | Build, Art |
| Floor 9: the trees cleared round the hero make a hard-edged square window in the forest. | `findings/floor9_seethrough_box.jpg` | POLISH | S | Build |
| Floor 17: the tops of the walls are wide flat grey slabs with no stone drawn on them; whole parts of the screen are blank grey. Floors 14 and 19 show the same, less. | `findings/floor17_flat_wall_tops.jpg`, `sheets/floor14.jpg`, `floor19.jpg` | WEAK | M | Art |
| No floor has its map's edge in view from where the hero may walk in the pictures taken (open floors: only in the whole-floor views, which a player never sees). | `sheets/*` (`14_whole`) | (fine) | | |

### 2d. Bare, repeated or older-looking places

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| The prison's opened rooms (floors 1, 3, 4, 5, all layings): three times the old size and mostly empty flagstone; floor 5's grey half is plain square tiles with dark gaps. | `findings/floor4_bare_open_room.jpg`, `findings/floor5_plain_tiles.jpg` | BAD | L | Art |
| The stronghold halls: the same dark checkered room with a crystal on floors 3, 6, 7, 8, 9, 10 and in endless. | `findings/stronghold_halls_all_alike.jpg` | WEAK | M | Art |
| Floor 13, the Millrace: wide open fields of the same olive mud, few things on them. | `sheets/floor13.jpg` | WEAK | M | Art |
| The camp and floor 11: the roofs outside the streets are long even stripes of red and blue tiles that fill much of the screen. | `findings/camp_roofs_pattern.jpg`, `sheets/floor11.jpg` | POLISH | M | Art |
| The practice room: a bare blue checkered square. | `altar_final_practice_endless.jpg` | POLISH | S | Art |
| Traps: from floor 6 on the only trap on any floor is the spike floor; floors 16 and 17 have no traps at all (floors 2 to 5 also have dart walls). | layouts' `hazards` | WEAK | M | his decision, Art |

### 2e. Life in a place (the art rulebook, Places 8)

What moves in each place's recorded look (`life.tsv`, tools/audit/places_life.py):

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Floors 12, 14, 15, 16, 18 and 20: nothing in the look moves but the waypoint (two runs at 10 fps) and, on all but 16, one thing more. Floor 16, the Swan Gardens, has only the waypoint. Floor 11 has 11 moving things, floor 13 55, floor 9 48. Life added by the floors' own scripts was not traced (section 4). | `life.tsv`; positions checked against each waypoint | WEAK | M | Art |
| The prison floors 1 and 2 have thousands of moving runs (11,516 and 7,646), most at 30 fps with 1 to 8 frames. Not a fault seen; recorded for whoever looks at speed. | `life.tsv` | (for the record) | | |

### 2f. Monsters against their floor

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Packs stand in plain sight at the way in on floors 9, 16 and 18 (on 18 they are fighting him at the waypoint as he arrives). | `findings/floor16_pack_at_way_in.jpg`, `findings/floor18_pack_at_way_in.jpg`, `sheets/floor9.jpg` | WEAK | S | his decision |
| Monsters standing where nobody may stand: none, except floor 2's climbers on the walls (14 and 11 of them, which climb by design), floor 7 `_n3`'s vultures (6, they fly) and floor 10's Drowned Eye (1, in its water). | `tour_lines.txt` (`in walls`) | (fine) | | |

### 2g. Names, small map, exits

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Floors 17 to 20 name their way out "WAY ON", where every other floor's has its own name (STAIRS, DOOR, CAVE, CAGE, CHIMNEY, SLOT, TRAIL, CAUSEWAY, GRATE, OUTFALL, POSTERN, GREAT DOORS, GATE). Their way out is a waypoint's dais, not a drawn door. | `exits_and_memory.tsv`, `exits_today.jpg` | POLISH | S | Words, Art |

### Known (asked to confirm and size)

| Known item | What this audit saw | Grade | Fix | Needs |
|---|---|---|---|---|
| Floor 10's walkways (“Too janky and too narrow”) | Seen on today's laying and `_n4` (sheets of `_n1` and `_n3` the same): plank walkways one to three tiles wide over murky water of nearly the ground's colour. | BAD | L | Art, Build |
| The Warden not drawn for 8 sides | Not checked (the tour holds monsters still). | — | — | — |
| Floor 10's laying `floor10v3_n4` deck edge | Laid and pictured; nothing seen at the phone's size. | — | — | — |
| quests610's `f7_scene_town` | Not re-run. | — | — | — |

### Outside this area, tripped over (one line each)

- The endless check fails two lines (`--only=endless`: GLOWS 07 “the way on: Endless 2, floor 19 (not 14)”; GLOWS 08 “home: on no endless level”); `logs` in section 5.
- The practice check's options list fails a line (`--only=practice`: TITLE 81, the options' names).
- On floors 17 and 19 the monsters' names are written under their icons and cannot be read.

---

## 3. RANKING: best to worst looking (today's layings)

Picture: `art-places/ranking.jpg`, one picture each, in this order.

| Rank | Place | What it lacks (the weak ones) |
|---:|---|---|
| 1 | Floor 11, the Gate Ward (the measure) | — |
| 2 | Floor 6, the Quarry | — |
| 3 | Floor 8, Echo Canyon | — |
| 4 | Floor 7, the Ledge Road | — |
| 5 | The camp inside Vellum's gate | Roofs in long even stripes |
| 6 | Floor 9, the Pinewood | The trees' see-through square |
| 7 | Floor 16, the Swan Gardens | Nothing moves in it |
| 8 | Floor 2, the Headsman's Yard | Black holes where walls are cut |
| 9 | Floor 13, the Millrace | Wide bare mud fields |
| 10 | Floor 15, the Great Library | Dark; little moves |
| 11 | Floor 10, the Sunken Fen | The walkways; water and ground of one colour |
| 12 | The Shaft's Rim | Its picture ends in straight lines |
| 13 | Floor 14, the House of Quiet | Flat wall tops; little moves |
| 14 | Floor 17, the Masque | Flat grey wall tops fill the screen |
| 15 | Floor 18, the Glass Gallery | Figures the colour of the floor; little moves |
| 16 | Floor 20, the Quiet Tower | Pale figures on pale stone; little moves |
| 17 | Floor 12, the Undercity | Too dark; dark figures |
| 18 | Floor 19, the Keep | Dark, plain flagstone and walls; icons hide packs |
| 19 | The castle hall (first town) | Floor cut by a straight edge |
| 20 | Floor 3, the Chained One's Pit | Big dark bare rooms |
| 21 | Floor 4, the Ossuary | Big dark bare rooms |
| 22 | Floor 5, the Fleshmancer's Lair | Bare rooms; plain square tiles |
| 23 | Floor 1, the Warden's Tomb | The darkest place; figures lost in it |

The other layings of floors 1 to 10 look as their floor's first laying (same pieces, other maps): `sheets/<floor>_n1..n3.jpg`.

### Files each place loads (today's layings)

| Place | Files | On disk | Sheets in memory (loaded whole) | Ground blocks (streamed) | All blocks if every one were loaded |
|---|---:|---:|---:|---:|---:|
| town | 3 | 0.5 MB | 27.0 MB | 0 | 0 MB |
| campclear | 219 | 33.1 MB | 15.4 MB | 216 | 226 MB |
| rim | 3 | 0.8 MB | 17.5 MB | 0 | 0 MB |
| practice | 3 | 0.1 MB | 2.4 MB | 0 | 0 MB |
| final | 3 | 0.6 MB | 6.3 MB | 0 | 0 MB |
| floor1v4 | 5 | 3.8 MB | 173.5 MB | 0 | 0 MB |
| floor2v3 | 32 | 7.5 MB | 261.5 MB | 0 | 0 MB |
| floor3v4 | 3 | 1.6 MB | 23.2 MB | 0 | 0 MB |
| floor4v4 | 3 | 1.9 MB | 18.9 MB | 0 | 0 MB |
| floor5v4 | 3 | 1.6 MB | 19.7 MB | 0 | 0 MB |
| floor6v3 | 116 | 10.1 MB | 29.3 MB | 110 | 115 MB |
| floor7v3 (+ lookouts) | 210 | 20.7 MB | 108.9 MB | 190 | 199 MB |
| floor8v3 | 152 | 11.7 MB | 25.9 MB | 146 | 153 MB |
| floor9 | 94 | 25.9 MB | 45.7 MB | 88 | 92 MB |
| floor10v3 | 239 | 23.0 MB | 34.3 MB | 230 | 241 MB |
| floor11 | 70 | 10.8 MB | 28.3 MB | 67 | 70 MB |
| floor12 | 102 | 17.5 MB | 31.9 MB | 99 | 104 MB |
| floor13 | 89 | 16.0 MB | 46.3 MB | 86 | 90 MB |
| floor14 | 56 | 7.0 MB | 29.2 MB | 53 | 56 MB |
| floor15 | 64 | 10.0 MB | 38.2 MB | 61 | 64 MB |
| floor16 | 85 | 6.3 MB | 9.7 MB | 82 | 86 MB |
| floor17 | 49 | 5.7 MB | 28.1 MB | 46 | 48 MB |
| floor18 | 40 | 3.8 MB | 19.4 MB | 37 | 39 MB |
| floor19v2 | 71 | 6.2 MB | 19.1 MB | 68 | 71 MB |
| floor20 | 71 | 5.9 MB | 16.1 MB | 68 | 71 MB |

`godot/assets/looks` in all: 5,294 files, 446.7 MB as source; **229 MB as it ships in the app** (`shipped.tsv`). The other layings of floors 1 to 10 are packed small (2 to 6 MB each in the app).

---

## 4. CHECKED AND FINE

- Every place and laying is laid and shown: 3 towns, 40 layings of floors 1 to 10, floors 11 to 20, the altar rooms (floor 3 and floor 13), endless (floors 14 and 5 as endless levels), the bottom of the Shaft, the practice room. No script error in any run.
- The floor's name card as he comes in: shown and right on every floor and laying (`00_in_card` on every sheet); every laying of a floor carries its floor's own title.
- The small map: on screen in every picture; the large map opens and shows the floor on every floor (`13_map`).
- The exits: on every floor the way out opens and its name is shown over it once the boss is down (all 50 floors and layings: `exits_and_memory.tsv`).
- A palette of its own: every floor from 6 to 20 has its own ground colours (`palette_ground_blocks.png`); floors 1, 3, 4, 5 differ from one another (green-grey moss, violet with orange grates, brown with candle niches, brown and grey), if all very dark.
- Floor 7's three lookouts: dressed and with their views on all four layings (`findings/floor7_lookouts_all_layings.jpg`).
- Walking past tall things (a nine-step walk past the first thing that covers him, on every place): the hero stays visible on every floor (walls and trees fade round him), but for the faults in 2c.
- No monster stands in a wall, but those that climb, fly or swim (2f).
- Memory does not build up from floor to floor: the same floor laid alone after start holds the same (floor 2: 845 MB both ways; floor 3: 1,701 both ways).
- Strongholds: each open floor's gates and halls are there and reached (`07_hold*` pictures, floors 6 to 10).

## 5. COULD NOT CHECK

- **Anything on a real phone**: whether a phone holds floor 7's 3.8 GB or floor 3's 1.7 GB, whether the 9,805-px stairwell film shows, the true frame rate of anything. The runs here are a desktop's GL under a virtual screen at a fixed 30 fps, so frame rates cannot be measured.
- **Boss fights in full**: the tour holds the monsters still or lets them run 3 s; a boss that cannot yet be hurt was not beaten, and his way out was opened directly as his fall opens it. Boss halls during the whole fight were not filmed.
- **Floor 7's cliffs, floor 10's water and walkways, floors 8 and 9's bridges, by walking**: whether ground that looks walkable is (and the reverse) was judged only from pictures, not walked tile by tile.
- **Life from the floors' own scripts** (moments run by act2/act3 scripts rather than recorded in the look): not traced; 2e counts only what the look records.
- **The Warden's 8 sides**, quests610's town scene, floor 10's deck edge: known items, not re-run.
- **Every quest place**: the quest places pictured are the strongholds, levers, waypoints, the fallen wordsmith, floor 10's obelisks and floor 13's bells as met on the route; quest pieces lying on the floor after a kill were not.
- **The whole floor drawn small on floor 10**: the camera pulled back shows black there (the ground blocks are not fetched that far out); the large map stands in for it.
- **A walk past tall things for every tall thing**: one walk a place, at the first thing covering the route.

---

## 6. HOW IT WAS CHECKED (to run again)

From the repository root, on this branch (its `godot/scripts/check_audit_places.gd` and one dispatch line in `main.gd`):

```
godot --headless --path godot --import                      # once, about 40 minutes
S=<an empty folder>
# the tour: all spots (towns get nine spots each; floors: the way in, the route, the biggest room, a crowd, each hazard,
# lever, waypoint, strongholds, lookouts, a walk past a tall thing, the boss before and in his fight, the way out, the map,
# the whole floor). --ap names the places (default: all); --apshots=quick only the way in, the boss, the way out and the map;
# --aptex=1 adds the memory by holder.
XDG_DATA_HOME=$S/xdg xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- \
  --only=auditplaces --shots=$S/shots --phone=1266x585 --touch=1 [--ap=town,floor1v4,floor7v3_n2,...] [--apshots=quick] [--aptex=1]
python3 tools/audit/places_sheet.py $S/shots $S/sheets 360       # contact sheets, one a place
python3 tools/audit/places_light.py $S/shots                      # lightness per place (light.tsv)
python3 tools/audit/places_files.py > looks_files.tsv             # files, disk and memory per look
python3 tools/audit/places_unused.py                              # looks and folders the game no longer loads
python3 tools/audit/places_life.py                                # what moves in each look (life.tsv)
python3 tools/audit/places_palette.py palette_ground_blocks.png   # one ground block per open floor
python3 tools/audit/places_shipped.py > shipped.tsv               # what each look weighs in the app (needs the import)
python3 tools/audit/places_format_trial.py floor11 trial.png      # one floor's pictures in other formats, side by side
# a walk round a boss's hall, the fight live: add --apboss=1 to the tour (with --apshots=quick, --ap=floor17,floor19)
# the game's own picture checks used as they are:
xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=altarrooms|final|practice|endless --shots=$S/x --phone=1266x585 --touch=1
```

Runs made for this report: the full tour in two halves (28 + 25 places, about 45 minutes each), the towns' walk, the quick pass
over all 50 floors and layings (exits and memory), the memory by holder (floors 1, 2, 3, 4, 7, 9, 11, 13), and the four checks
above. `tour_lines.txt` is the tour's one line a place.
