# THE PLACES IN ONE BUILD: all twenty floors and the last hall painted anew

The owner wants to walk through all of it on his phone on SATURDAY 26 DECEMBER, evening. You bring every painted floor into one branch; another helper does the same with the bosses' new fights (feat/fights-join), a third with the heroes; then the three become one build on Friday's release with a page of switches for him. Be done by Friday 14:00 UTC with what is there; earlier is better.

START: feat/prison-whole 0eabd752bef7aa82f5e3a42de2511f291bfb37d6 (floors 1 to 5 in one build, with its JOIN.md). Branch feat/places-join. HELPERS.md first (my branch, briefs folder 2026-12-23: HELPERS.md, scale/THE_SCALE.md, scale/CUT_WALLS.md), then docs/audit/2026-12-23/prison/HOW.md: the one tool for places.

## The floors (all looked at and passed; floor 6 has the owner's own yes)
| floor | commit | built on |
|---|---|---|
| 1 to scale | 7642d8dd35bd9ebab5697a888122c5e5e2236810 | 3bbe17c42 (in your start) |
| 2 to scale | de6affd336bce5bc73f8a96e15b787d44f5728da | 3bbe17c42 |
| 3 to scale | e60d8ef2d5f26611a7c0f05edc06c75525389ac8 | 3bbe17c42 |
| 4 to scale | 0d0c8b5845c94b0c041532a5d34eb411e5dd042b | 3bbe17c42 |
| 5 to scale | e8888eabb6be91cb7853e61e93c861751586e5d4 | 3bbe17c42 |
| 7 | 38b4bb191434e5a0784fac3c15196b63159ed1ad | 712af41db (in your start) |
| 8 | d37ed7909a8b5caa41c0d11ff71ba1f4c1e9a566 | 712af41db |
| 9 | 835254ca451ab4c627e57ffccda256195d8d666a | 712af41db |
| 11 | 98814573b68094061a4824b092cc082e8a13f046 | 712af41db |
| 14 | a411c96f944db630493ee11b3dbb0aca2559248d | 712af41db |
| 17 | b4dc22be43db5648a608d3a1172cb4912c43ffb3 | 712af41db |
| the last hall | 33112be4a6530373f886b8fbd4dbe4fa430b5fe1 | 712af41db |
| 13 | 6fb12dbef73a7853b1264c63302b138fb9a07aaf | 4593ac901 (in your start) |
| 18 | 1cac20e545eb69be7342cfc8e8a104f3703d25be | 4593ac901 |
| 19 | 972d11415b1440ecbf30b7c1bed8d6e6ab51c8c1 | 4593ac901 |
| 20 | a62c9ad2df18a8fc14a8a4522416c54a825088ee | 4593ac901 |
| 12 | f0d4efbddc1a7dd042b5e2e9c9dd0e4712e56678 | 74e9e549d (in your start) |
| 6 | 6c4ae591e296da7c191e372a9cfcb904255500b6 | d5d9bd810, an older main (in your start) |
| 10 | 33f8d41d3651f87c26ef97fee931990babcd9f65 | d5d9bd810 |
| 15 | 292366229ca671c1a61ce16f3b33686286fdbcde | 9837188a1, art/bosses line: `git merge-base` |
| 16 | being painted now (art/floor16-anew): I send you its commit | |

So plain `git merge --no-ff` one after the other works, in this order; films may stay in this branch's history (it is never merged whole into main; the release is a tree of its own). Where two floors changed the same file, KEEP BOTH, and understand what each wanted: read each floor's own report (its commit's message) for "changed outside" before merging it.

## Where they will meet
main.gd (the `--placesanew=` switch and `--only=` blocks), places_anew.gd, solid_place.gd, look.gd, shadows.gd, floor_map.gd, monster.gd, hide_clip.gd, the one tool in src/art/solid/ (land.ts, hewn.ts, world.ts, solid_places.ts, the shared shader), tools/godot_solid.ts, check_places.gd, places_film.sh, places_sheet.py, the three export lists (`*.solid`; no `.gdignore` in a place's folder).
Known: 10's live light under the water, jars, land.ts; 12's solid/deep.ts and its window rim (solid_place.gd STANDS into the shared shader); 13's `thin`, `fine`, `own` movers; 14's rain in the shader; 15's glass, carve, faces; 17's two rows of colours a room, the clock, Opening.from; 18's windows that throw their picture, mirrors, Skin.mirrorFrom; 19's `gate`, Skin.gold, `clear`; 20's fog in the ground's shader and `nests`; 7's hewn.ts, land.ts, world.ts merged by hand with the quarry's cut walls, `clouded`, `on_layer`, `set_cull`; 9's change in world.ts; 6's `low`. The last hall answers words: `main.prison_anew.answer(word, strength, where)`.
AFTER THE LAST MERGE bake nothing again unless a floor's own check says its picture no longer comes out the same (solid_same.py): then find out why before you bake.

## What it must be in the end
1. ONE switch PLACES_ANEW (`--placesanew=all`, or a list of floors), off; floors 1 to 5 obey it too (PRISON_ANEW becomes the same thing, its old name still understood).
2. With it off a picture of every floor compared with the start's: the same.
3. With it on, on every floor and every laying: newfloor, waysopen, the floor's own walk (their last lines in your report), most draw calls (limit 250), memory held (limit 28 MB), no script error; each boss's entrance and fight once on his floor.
4. The four old names that speak of books: say where they stand, change nothing: "The Reading Room" (15), "The Pulping Floor" (13), and floor 14's lines jarGiven, pagesHere, pageGot, pageLabel, pageLaid, "UNSTRUCK PAGE".
5. WHAT IS STILL OLD ON THE NEW FLOORS: walk each once and make ONE LIST with a picture of each thing: strongholds' insides, the fallen wordsmith, the word signs at the altar, loot and gold on the floor, the flask, prisoners in irons, chests, whatever stands there in the old paint (floor | thing | file). This list is the next order for a painter: do not paint yourself.
6. all_floors.png: every floor once at the phone's size, 7 across, so that I can see at one look that one hand built them; and a film of 70 s, 3 s a floor, under 12 MB.
Reports: "PLACES: TEN IN" when ten are merged and run; "PLACES: ALL IN" with the table. Floor 16 as a second round. Then end your turn; the great join comes to you or to a fresh helper.
Work alone, no helper agents, push only to your branch, no paid generation, a commit after every floor.
