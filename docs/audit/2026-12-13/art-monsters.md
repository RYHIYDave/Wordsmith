# Launch audit, 13 Dec 2026: the monsters' and bosses' art and animation (`art-monsters`)

Base: `origin/main` 88f6d436. Audit only: nothing in the game was changed. Every number below was measured from the game's own
files (`godot/assets/monsters/*.json` and their sheets, `lists.json`, `fx/looks.json`) or the game's own code, with the scripts in
`tools/audit/` and `godot/tools_audit/` (part 5). Pictures are beside this file in `art-monsters/`.

**What the game shows** (checked in code): a monster's picture is chosen by `monsters.gd redrawn()`; so the ten redrawn figures
replace the old ones everywhere: Cave Bat → `bat4`, Brute → `brute4`, Troll Chieftain (floors 3–4 pack leader) → `chief4`,
Quarry Golem → `qgolem4`, Fog Wolf → `wolf4`, Rubbling → `rubbling4`, Bog Leech → `leech4`, Dust Devil → `devil4`, Eyespawn →
`spawn4`, Inkling → `inkling4`; and by their own switches (all on) floor 9's Troll Chieftain → `warchief8`, floor 6's Unfinished →
`unfinished2`, floor 7's Cliff Crawler → the giant `centipede`. New since: floor 2's `climber8`, `irons8`, `turnkey8`. Floors as laid
today (`main.gd _files_today`): 1 v4, 2 v3, 3 v4, 4 v4, 5 v4, 6 v3, 7 v3, 8 v3, 9, 10 v3, 11–18 plain, 19 v2, 20, the final arena.
The 53 class melds (branch build/class-melds) touch heroes, not monster figures: nothing in this area changes with them.

## 1. THE TEN WORST (worst first)

| # | What is wrong | Grade | Fix | Needs |
|---|---|---|---|---|
| 1 | **The Warped Wordsmith, the final boss, freezes in one standing picture whenever he faces straight down, straight up, left or right** (4 of his 8 sides). His file has pictures for those four sides only for a handful of frames; every other frame reads picture 0, his first standing frame. So mid-charge, mid-spell or dying he snaps to a still, standing pose and back as he turns. Proof: `godot/tools_audit/ws_sides.gd` run in the engine: idle 72 of 72, charge 88 of 88, death 112–113 of 118 frames on sides 2, 4, 6, 7 are picture 0 (sides 0, 1, 3, 5: 0–1 of them). Picture: `art-monsters/wsboss-eight-sides-charge.png` (“toward / sideL / away / side → picture 0”: a standing mount where the others charge). The game asks for all eight (`monster.gd:2545`, `kind == "wsboss"`), and he is turned straight at the hero (`act3/wsboss.gd:388`). | BLOCKER (the last fight; every player who reaches it sees it) | M | Art (bake the 4 sides) or Build (draw the nearest painted side, as the Troll Chieftain's moves are) |
| 2 | **The Carrion Queen (floor 7's boss) flashes to her first standing picture every time she is struck** while seen from the front or back. Her lists name `reel` twice (`lists.json`: list 3 and list 10); the game takes the second, whose pictures for sides 0 and 1 are all picture 0 (engine run: 15 of 15). Act 1 bosses play `reel` whenever struck outside a move (`act1/act1.gd:368`). The old Unfinished has the same doubled `reel` but is no longer shown. | BAD | S | Build (or Art, re-bake her lists) |
| 3 | **Choppy walks and stands: 35 lists still on screen play at 6–9 pictures a second** (rule: stand 10, walk 16). Among them the Censor's stand at 6/s, the Mist Wolf's stand at 6/s, the Chained One's walk at 6.7/s, the Warden's, the red troll's and the redrawn Brute's and Chieftain's stand at 8/s, the redrawn Quarry Golem's stand and walk at 8/s, and every Hushed, Watchman, Orderly, Physician, Quill, Carter, Dredger, Drowned, Chanter, Firepot, Fleshmancer and Mini Fleshmancer walk at 8/s. Meanwhile like figures beside them run at 24–30/s (Silent Order 30, dancers 24, Prince 30, Lady 30, the Reflections' walk 60). This is the “inconsistent frame rates” he sees. Full list: part 2, table B. | BAD | M (re-pace and add in-between pictures: an Art re-bake each) | Art; his decision on the walk pace rule |
| 4 | **The red troll (“Brute”, a lair's guardian, the `guardian` figure) is still the old two-sided, ball-shaped troll on floors 1–5 and 7–10.** The Brute redraw changed only figure `brute` (`act1/brute2.gd:65`, its own note: “the red troll … is not touched”). Side by side the old red troll and the redrawn green one look like two different games (`sides-2x-01.png`, `sides-2x-00.png`). | BAD | L | Art |
| 5 | **The Warden, floor 1's boss and the first boss every player meets, is old two-sided art** (already known; confirmed): 2 sides mirrored, round “circles-and-squares” armour, his stand at 8/s, his health and name drawn from his old size. Picture `sides-2x-02.png` (bottom). | BAD | L | Art |
| 6 | **The Ossuary Golem (floors 4–5) is old two-sided art made of balls and tubes** (`golem`, 72×73, mirrored; `sides-2x-01.png`). So are the Amalgamation's Bone Mite and Bone Beast (`mite`, `beast`: 2 sides) which it calls up on floor 4. | WEAK | L | Art |
| 7 | **Most of the redrawn figures have no height of their own for the bar and name over them**, so the game uses the old figure's (`fx/looks.json FIGURE_SIZE` has none for bat4, brute4, chief4, qgolem4, wolf4, rubbling4, leech4, devil4, spawn4, inkling4, warchief8, unfinished2, centipede, climber8, irons8, turnkey8 and 27 variants; `monster.gd _head`). Worst: the redrawn Cave Bat's bar sits 14 game px down inside its body (bat's top measured 35, bar at 21). | WEAK | S | Build |
| 8 | **Figures that sink into the dark floor**: the redrawn Inkling (floor 15) and Bog Leech (floor 10) read as a dark blob and a plain brown sausage; the Royal Shadows (floor 20, 4 figures), the Physician (floor 14 boss), the Silent Order (17, 19, 20) and the Silent Scribe are near-black on near-black; the redrawn Fog Wolf is a speckle with no clear outline. Look at `sides-2x-01.png`, `sides-2x-02.png`. | WEAK | M–L | Art |
| 9 | **No hurt picture for the commonest monsters of floors 1–5**: Skeleton, Bone Archer, Cave Bat (old and redrawn), Cultist, High Priest, Brute and Troll Chieftain (old and redrawn), the red troll and the Warden have no `reel` list (inventory). They flash and are pushed back (code) but never flinch (Hits 3, “small ones are fun to smash”). | WEAK | M | Art |
| 10 | **A cyan-family colour on the commonest enemy**: the Skeleton (floors 1–5) wears teal cloth `#3cc4c0` in every standing and attack picture (25–33 pixels a frame, measured), close to the friend's cyan `#28dcf0` (Pillar 4, Monsters 6: “nothing on a monster glows cyan”). Not a glow, so it is his call. | WEAK | S | his decision, then Art |

## 2. Every finding, grouped

### A. Broken pictures and wrong frames

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Warped Wordsmith: 4 of 8 sides read picture 0 for nearly every frame (top 1). | engine run `ws_sides.gd`; `wsboss.json` `at`: sides 0,1,3,5 have 1,570 entries each, sides 2,4,6,7 only 126–159; picture `wsboss-eight-sides-*.png` | BLOCKER | M | Art / Build |
| Carrion Queen's struck picture is picture 0 from front and back (top 2). | `lists.json` queen: `reel` at 3 and 10; `baked_figure.gd` `_names[name] = i` keeps the last; engine run: side 0 and 1 list 10 15 of 15 picture 0 | BAD | S | Build |
| Carrion Queen has no `die` pictures (0 frames); her death is her `fall` off the edge (`act1/queen.gd:313`). Fine where she dies at an edge; her `fall` list is paced 20/s, 41 frames. | inventory | checked, fine as designed | – | – |
| Warped Wordsmith's `walk` is 1 frame at 1/s and `attack` 2 frames (0.07 s). He moves by his own acts (`act3/wsboss.gd shown`: idle or foot); whether `walk` is ever asked for was not confirmed in play. | inventory | POLISH | S | Build to confirm |
| Frames flagged as a jump between two frames in a stand or walk (height or centre moving over 20%): bat4 idle and walk (24), Fleshmancer idle (6), Stag walk (5), Carrion Queen walk (3), Vulture walk (3), Moth idle/walk (3), Dust Devil (old, not shown), Reflection 4. Most are fliers' wing beats; not looked at frame by frame. | `art-monsters-frame-checks.json` | listed in part 4 | – | – |
| Blank frames: all at the ends of deaths or vanishings (Fleshmancer sink/die, Mist Wolf die, Royal Shadows die/blink, Reflections die, Glass Queen glassIn/Out, Queen's Guard die/stepOut, Rat King knot start, wolf die, Warped Wordsmith death end, skeleton crawl start) — fades by design. | frame checks | fine | – | – |
| “Straight cut” edges: only the Royal Shadows' death (a playing card) and the Reflections' step-out (a mirror's frame) and the breach dead's heap: drawn so on purpose. | `cut-edges-rshadow-die-reflection-stepout.png` | fine | – | – |

### B. Frame rates (his “inconsistent frame rates”)

The game steps every monster picture by time, never by frames drawn: `monster.gd:2533` `i = int(_anim_t * art.fps(list))`, `_anim_t += dt` (lines 581, 607); boss scripts the same (`shown()` uses their clocks × fps). No monster animation runs faster on a faster phone (searched every `get_process_frames`/`get_frames_drawn` and `+= 1` frame counter in the monster and boss scripts: none steps a picture). Every list has the same frame count on every side of its figure (checked all 140 figures).

The rule: standing 10, walk 16, moves 30 (`docs/art/RULEBOOK.md` line 253; `src/art/kit.ts` IDLE_FPS, WALK_FPS, CLIP_FPS; deaths 20 in the kit).
224 lists are paced off the rule (`art-monsters/../art-monsters-inventory.json`; `tools/audit/monster_rates.py`). Those that read worst:

| Group | Lists (figure list frames@per second) | Grade | Fix | Needs |
|---|---|---|---|---|
| CHOPPY, under 10 a second, on screen (35) | bookwarden walk 12@8; carter walk 12@8; censor (boss f15) idle 12@6, walk 12@8; chained (boss f3) walk 8@6.7; chanter walk 8@8; brute4 idle 12@8; chief4 idle 12@8; dredger walk 12@8; drowned walk 10@8; fieldhand ×2 walk 10@8; firepot walk 8@8; fleshmancer (boss f5) walk 8@8; guardian idle 12@8, walk 8@9; hushed ×3 walk 10@8; keyflame walk 8@8; minifm walk 8@8; mistwolf (f9) idle 12@6; orderly walk 12@8; patient walk 10@8; physician (boss f14) walk 12@8; priest walk 8@9; qgolem4 idle 16@8, walk 12@8; quill (boss f13) walk 12@8; rubbling4 idle 8@8; warden (boss f1) idle 12@8; watch ×2 walk 12@8; breachfm walk 8@8; wsboss walk 1@1 | BAD | M | Art |
| VERY FAST short loops (a whole walk in under half a second) | leech4 walk 8@30 (0.27 s); lady walk 8@30 (0.27 s); mite walk 6@30 (0.2 s); rat and ratking walk 6@24 (0.25 s); order ×3 walk 10@30 (0.33 s); rubbling4 walk 8@24 (0.33 s); swan walk 12@30; prince walk 12@30; rshadow_1 walk 12@30; irons8 walk 10@24; footman walk 12@26 | WEAK | M | Art |
| Off-rule stands (should be 10) | Reflections idle @30 (60–198 frames); Cave Bat idle 12@20 (a 0.6 s loop: the twitchiest stand in the game); Dust Devil 24@16; Wolf, Hound, Rat, Swan, Stag, Moth, Carrion Queen, Rat King, Deer, Warped Wordsmith idle @15 | POLISH (each by itself fine; together uneven) | S–M | his decision |
| Same move, like monsters, different pace | walks of floor 11–15's townsfolk @8 beside floor 17's dancers @24 and Silent Order @30; Reflections walk @60 (twice the screen's 30 a second the films run at: half its frames can never be seen at 30 fps); deaths @30 on 12 figures (Stag, Scraper, Quill, Rat King, Hound, Wolf, Rat, Swan, Deer, Scorpion, Vulture, Warped Wordsmith) and @20 on the rest | WEAK | M | Art |
| A move too short to read | wsboss attack 2 frames (0.07 s) (see A); scorpion glob 6@18 (a projectile) — every other move is at least 0.2 s | POLISH | S | – |

### C. Sides (Monsters 9: four true paintings a monster, eight a boss)

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Still two-sided and mirrored, on screen: Warden (boss f1, known), red troll `guardian` (f1–5, 7–10), Ossuary Golem `golem` (f4–5), Bone Mite and Bone Beast (called up by the f4 boss). Breach Dead and Breach Golem (f4's breach, `breachdead`, `breachgolem`) likewise, if the breach is laid (part 4). | inventory `sides` | BAD (Warden, red troll), WEAK (rest) | L | Art |
| Every 4- and 8-sided figure's left sides are true paintings, not flips: the left-facing standing and mid-attack frames differ from the mirrored right-facing ones by 15–100% of their pixels (only the Vulture's back pair as low as 12.7% mid-attack, still different). | `tools/audit/monster_truesides.py` | fine | – | – |
| Every boss but the Warden is 8-sided; the Troll Chieftain's and Warped Wordsmith's moves are painted from 4 of them (by design for the Chieftain, README 3722; the Wordsmith's 4 missing sides are top 1). | inventory | see top 1 | – | – |

### D. Missing animations

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| No struck (`reel`) list: Skeleton, Bone Archer, Cave Bat (bat, bat4), Cultist, High Priest, Brute (brute4), Troll Chieftain (chief4), red troll, Warden, Reflections (f18). | inventory | WEAK | M | Art |
| Every figure on screen has a stand of 8 or more frames (alive when still): shortest the Rubbling 8@8 and Cave Bat 12@20; none is a single held picture. | inventory | fine | – | – |
| Every figure on screen has a death list except the Carrion Queen (her fall, by design). Deaths last 0.85 s (Skeleton, Bone Archer) to 5 s (the Unfinished): small die quick, big die heavy (Hits 5). Whether each death is “true to what died” was not judged frame by frame (part 4). | inventory | fine | – | – |
| Wind-up against the move's clock: for the 22 moves in `monster_moves.gd`, every picture is at least as long as its wind-up (the two flagged charges play `chargeWind` first, `monster_moves.gd:69`). | `tools/audit/monster_moves_vs_pictures.py` | fine | – | – |

### E. How they look (Monsters 7 “equal to the heroes”, How art is made 9 “no circles and squares slapped together”)

The 20 weakest-looking monsters on screen, worst first, from the galleries (`sides-2x-*.png`, `sides-1x-*.png`), one line each:

| # | Monster (floors) | Why |
|---|---|---|
| 1 | Red troll `guardian` (1–5, 7–10) | Balls for shoulders, fists and feet; flat pink; 2 sides; beside the redrawn green troll. |
| 2 | Ossuary Golem `golem` (4–5) | Skulls and tubes stacked as balls; 2 sides. |
| 3 | Bog Leech `leech4` (10, 85 on the floor) | A plain brown sausage with no face, mouth or segments to read; smaller than the old one. |
| 4 | Inkling `inkling4` (15) | A dark-blue blob that disappears on the dark floor. |
| 5 | Fog Wolf `wolf4` (9) | Scattered grey speckle; no clear outline at the phone's size. |
| 6 | Bone Mite `mite` (4, called up) | Circles on stick legs; 2 sides. |
| 7 | Bone Beast `beast` (4, called up) | Same kit of circles; 2 sides. |
| 8 | Royal Shadows `rshadow`×4 (20) | Grey on black; read as smudges. |
| 9 | Silent Order `order`×3 (17, 19, 20) | Black cones on a black floor; back views are featureless. |
| 10 | King's Rat `rat` (12) | Flat brown oval, little shape. |
| 11 | Cave Bat `bat4` (1–5) | Dark plum on dark; wings read poorly from the back; bar inside it (top 7). |
| 12 | Silent Scribe `scribe` (11, 12, 15) | Black robe, almost no light side. |
| 13 | Mute Hound `hound` (11) | Flat brown body, little light from the upper left. |
| 14 | Lady-in-Waiting `lady` (18) | A grey cone of a dress; walk 8 pictures at 30/s. |
| 15 | Shade `shade` (2–5) | Small dark wisp, low contrast. |
| 16 | Hushed ×3 (11–15) | Plain, and hold a pale curved shape straight up over the head in every standing picture (Monsters 5 “weapons rest low”, if it is a blade). |
| 17 | Orderly (14) | Holds his hammer up over his head while standing (Monsters 5). |
| 18 | Drowned (10) | Dark purple on dark. |
| 19 | Dust Devil `devil4` (8) | A loose cloud of embers; as a dust devil it may be meant so. |
| 20 | Rubbling `rubbling4` (6) | Tiny (43×25) pale crab; fine shape, very small. |

The weakest bosses: the **Warden** (f1; old, 2 sides, round armour), the **Rat King** (f12; a heap of the same rat repeated, brown on dark), the **Physician** (f14; black on black at 79×81), the **Fleshmancer** (f5; 71×84, barely bigger than his own Mini Fleshmancers at 35×54), and, from his own word, the Troll Chieftain (f9, known). Line-up: `art-monsters/bosses-lineup.png`.

### F. Sizes, bars and names, sorting, shadows

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Redrawn and variant figures use their old figure's (or the default 30 px) height for the bar and name (top 7). Measured standing tops against the bar's height, more than 8 game px apart: bat4 35/21, breachgolem 38.5/30, climber8 21.5/30 (bar floats 8.5 px high), dredger 40.5/31 (his hook), order_2 37.5/29, Mist Wolf 58/44. (Bosses draw no bar over them; their carried rune uses the same height: Carrion Queen 120/78, Stag 73.5/52, Moth 347.5/322, Unfinished 127/103.) | `art-monsters-heads.jsonl`; `tools/audit/monster_heads.py` (a weapon held high counts as the top, so the King's Knight's and Palace Guard's spears are not faults) | WEAK | S | Build |
| Sizes beside the hero (Brawler, 33 game px): monsters 19–60 px, bosses 80–425 px. Odd ones: the Fleshmancer boss (84) is smaller than the floors' ordinary Dredger (79) and Watchman (92); the Wild Swan is 23 px. | inventory, line-up | POLISH | – | his decision |
| Shadows and draw order: not checked (part 4). | | | | |

### G. The bosses one by one

| Floor | Boss (figure) | Sides | Size | Own moves (pictures) | Warnings on the floor (perils laid in his script) | Start | Phases | Death | Shares |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Warden (`warden`) | **2** | 76×81 | heavy, swing, summon, lockdown | marks in `monster_moves.gd` moves (red circles) | gate falls, name card, a line (`doors.gd` LINES) | not checked | die 45@20 = 2.25 s | – |
| 2 | The Headsman | 8 | 154×148 | flurry, wheel, vault, dashL/R | vault mark (`headsman.gd:344`) | card + line | not checked | 53@20 = 2.65 s | – |
| 3 | The Chained One | 8 | 165×166 | hook, whirl, ball, breakL | crack, reach ring, whirl ring (`chained.gd:360–397`) | card + line | not checked | 53@20 | `chained1`, `chained2` his own forms |
| 4 | The Ossuary Amalgamation | 8 | 205×106 | burst, rain, floorArms, devour | via `amalgam.gd` | card + line | yes (`amalgam.gd` “phase”) | 57@20 | calls up 2-sided mites and beasts |
| 5 | The Fleshmancer | 8 | 71×84 | rings, raise, fire, sink, rise | via perils | card + line | not checked | 61@20 | body of the Mini Fleshmancer (`minifm`, `breachfm`) |
| 6 | The Unfinished (`unfinished2`) | 8 | 320×290 | stomp, hurl, rockslide, tearFree | 9 perils | tears out of the wall (`unfinished.gd cine_intro`) | not checked | 100@20 = 5 s | – |
| 7 | The Carrion Queen | 8 (+true back) | 365×353 | gust, dive, call, eclipse, fall | 4 perils | card + screech | not checked | her fall over the edge 41@20 | **struck picture broken (top 2)** |
| 8 | The Cantor | 8 | 206×246 | shout, copies, rockfall, echoes | 2 perils + `cantor_marks.gd` | card + line | not checked | 53@20 | his echoes play at 15/s |
| 9 | The Hollow Stag | 8 | 151×132 | charge, bellow, close, stare | 4 perils + `stag_marks.gd` | card + bellow | not checked | 97@30 = 3.2 s | – |
| 9 side | The Troll Chieftain (`warchief8`) | 8 | 216×250 | slam, warcry, rush | 2 perils | side boss (start not checked) | – | 61@20 | **shares the name “Troll Chieftain” with the floors 3–4 pack leader** (`chieftain`/`chief4`) |
| 9 side | The Mist Wolf | 8 | 234×139 | claw, howl, lunge, cloud | 1 peril | side boss (start not checked) | – | 49@20 | stands at 6/s |
| 10 | The Drowned Eye (drawn in code: `act1/colossus_*.gd`) | 5 angles (`colossus-a0…a4`) | – | own (entrance, gaze, bile, death sheets) | `colossus_fight.gd` | entrance sheets + line | yes (`colossus_fight.gd`, 31 hits) | death sheets | – |
| 11 | The Crier | 8 | 123×134 | shout, proclaim, crowd | 4 perils + `crier_marks.gd` | card, silent “...” | not checked | 57@20 | – |
| 12 | The Rat King | 8 | 167×107 | unknot, knot, words, roll | 10 perils + `rk_marks.gd` | card + line | not checked | 85@30 | rats |
| 13 | The Scraper and the Quill | 8 / 8 | 150×109 / 107×98 | scour, rush, strip / lines, fly, swoop, write | 8 / 4 + `pair_marks.gd` | one card for both | not checked | 97@30 / 103@30 | – |
| 14 | The Physician | 8 | 79×81 | draw, rounds, diagnose, operate | 7 + `ph_marks.gd` | card + line | not checked | 57@20 | – |
| 15 | The Censor | 8 | 353×235 | strike, redact, hush | 9 + `censor_marks.gd` | card, silent | not checked | 61@20 | stands at 6/s |
| 16 | The Princess | 8 | 281×145 | snare, eleven, vow, ride | 7 | card, **no line** (`doors.gd` LINES has none) | yes (20 “phase” hits) | 65@20 | her snare is floor 20's `rshadow` |
| 17 | The Prince | 8 | 116×75 | dart, dance, waltz, masks, midnight | 3 + `pr_marks.gd` | card, **no line** | yes | 73@20 | his masks are `rshadow_1` |
| 18 | The Queen (`gqueen`) | 8 | 99×80 | glassIn/Out, reflect, shatter | 3 | card + line | yes | 69@20 | her Reflections |
| 19 | The King (`gking`) | 8 | 96×110 | decree, weight, curtains, climbOff | 7 + `gk_marks.gd` | card + line | yes | 73@20 | his weight is `rshadow_3`; `gking_1`/`_2` his forms |
| 20 | The Moth | 8 | 468×425 | dust, eyes, swarm, land, perch, beat | 9 + `moth_marks.gd` | card, **no line** | yes | 97@20 = 4.85 s | – |
| final | The Warped Wordsmith | 8 (**4 empty**) | 181×187 | charge, wheel, gore, stomp, ten melds… | 15 + `ws_marks.gd` | his own lines (`act3/wsboss.json` lines) | “fall”, “spent”, “winded” acts | death 118@30 | **top 1** |

Floor 20's Royal Shadows wear the bodies and moves of the bosses of floors 16, 17, 19 (snare 49, masks 57, weight 169 frames, the same counts). Strongholds and endless lay only the floors' own monsters (all 15 figures in every `holds.json` are among the above); no stronghold or endless level has a boss figure of its own.

### H. Outside my area, tripped over (one line each)
- `godot --import` leaves untracked `scripts/check_altar_names.gd.uid` and `scripts/check_facings_film.gd.uid` on main: two scripts were committed without their .uid files.
- Three Palimpsest figures (`palimpsest`, `_1`, `_2`, 2 sides, 120×94) are baked and listed (`doors.gd` LINES, `shuffle_visit.gd` BOSS_LIFE) but laid on no floor: dead weight in the 733 MB build.

## 3. Checked and fine

- All 140 baked monster figures read: every list has the same number of frames on every side (no side shorter than another).
- No monster or boss picture is stepped by frames drawn: all by time (part 2 B).
- Every 4- and 8-sided figure's left-facing sides are true paintings, not flips (all 4- and 8-sided figures, standing and mid-attack).
- No missing picture index on any figure on screen except the Warped Wordsmith's four sides and the Carrion Queen's second `reel` (and the old Unfinished's, not shown).
- No cyan glow on any monster's standing or attack pictures (every frame of every side measured for friend-cyan pixels), except the Skeleton's teal cloth (top 10).
- Every monster and boss on screen has a stand of 8+ frames and a death (or, for the Carrion Queen, a fall).
- Every boss has a start: a gate and his name across the screen (`doors.gd _intro`, `main.boss_card`), a spoken line for all but the Princess, the Prince and the Moth, the Unfinished his own rising, the Drowned Eye his entrance; and a death of 2.25–5 s.
- Every boss script lays warnings on the floor (perils and marks counted per script, part 2 G); each move's own warning was not matched one by one (part 4).
- Blank frames and straight-cut edges found are all fades, a card and a mirror (looked at).
- The 22 moves in `monster_moves.gd`: pictures at least as long as their wind-ups.
- Strongholds and endless use only the floors' figures above.

## 4. Could not check (and why)

- **Feet sliding (Movement 8)**: needs each foot tracked through each walk against the monster's speed in play; not measured. The paces in part 2 B are where to look first (an 8-picture walk at 30/s, a 12-picture walk at 8/s).
- **Wind-up poses of the bosses' own moves** against each move's clock: their timings are in each boss script's own tables; not compared one by one.
- **Phases** of the bosses marked “not checked”: their scripts were searched for phase words only.
- **Deaths true to what died (Hits 5)** and **danger marks hidden by a boss's own art**: need films of each boss in play; no boss fight was run (the import took most of the session and the rule was to run only what answers a question).
- **Shadows (Pixels 7) and draw order** (over/under the hero): drawn by code at run time; not filmed.
- **Frame jumps** flagged automatically (part 2 A) were not each looked at frame by frame.
- **The breach figures** (`breachdead`, `breachgolem`, `breachfm`): floor 4 is laid from `floor4v4` today, and only `breachfm` is in its file; whether the breach is reached on that laying was not checked.
- **The centipede and the redrawn Troll Chieftain's lists** are made in code (`Crawler.lists_of`, `redrawn_lists`), so they are not in the inventory table's animation column; their pictures are in the game's own films (README).
- **The Drowned Eye** is drawn in code from `assets/colossus` (5 angles); its frames were not measured.

## 5. How it was checked (to run again)

From the repo root, on this branch:

```
python3 tools/audit/monster_inventory.py > inv.json                 # the inventory: sides, sizes, lists, frames, paces, floors laid
python3 tools/audit/inventory_table.py inv.json                     # the table in the appendix
python3 tools/audit/monster_rates.py inv.json                       # paces off the rule, short lists
python3 tools/audit/monster_truesides.py inv.json                   # left sides true or flipped
python3 tools/audit/monster_heads.py inv.json                       # standing top against the bar's height
python3 tools/audit/monster_moves_vs_pictures.py inv.json           # monster_moves.gd wind-ups against their pictures
python3 tools/audit/monster_gallery.py docs/audit/2026-12-13/art-monsters inv.json   # galleries, attack strips, frame checks
python3 tools/audit/boss_lineup.py docs/audit/2026-12-13/art-monsters                # bosses line-up, the Wordsmith's 8 sides
godot --headless --path godot --script tools_audit/ws_sides.gd      # the engine's own reading of the Wordsmith's and Queen's lists
```

Pictures (`art-monsters/`): `sides-1x-*.png` every figure's standing picture from each side at the phone's size, beside the Brawler,
on the floor colour; `sides-2x-*.png` the same at twice (figures up to 110 game px tall; the bigger ones are already large at 1×);
`attack-*.png` each figure's attack, up to 14 frames evenly; `bosses-lineup.png`; `wsboss-eight-sides-idle.png` and `-charge.png`;
`cut-edges-rshadow-die-reflection-stepout.png`. Data: `art-monsters-inventory.json`, `art-monsters-frame-checks.json`,
`art-monsters-heads.jsonl`.

## Appendix: the inventory

“Floors laid” is today's files for each floor (and their new layings). A redrawn figure is shown on its old one's floors.
Frames are side 0's (every side has the same). Size is the figure's largest picture in game pixels (one game pixel is two on the phone).

| Figure (file) | Name in game | Floors laid (today's files) | Art | True sides (rule: 4 monster / 8 boss) | Mirrored | Size (game px, w×h) | Animations: frames @ frames a second = seconds |
|---|---|---|---|---|---|---|---|
| amalgam | boss: Lightning Poison Ossuary Amalgamation | 4 | not in the redrawn list | 8 | — | 205×106 | idle 30@10=3.0s; walk 8@10=0.8s; attack 79@30=2.633s; die 57@20=2.85s; reel 10@30=0.333s; setOff 22@30=0.733s; halt 16@30=0.533s; burst 46@30=1.533s; rain 91@30=3.033s; floorArms 85@30=2.833s; devour 97@30=3.233s |
| archer | Bone Archer | 1, 2, 3, 4, 5 | not in the redrawn list | 4 | — | 26×52 | idle 12@10=1.2s; walk 8@16=0.5s; attack 27@30=0.9s; die 17@20=0.85s; rain 53@30=1.767s |
| bat | Cave Bat | 1, 2, 3, 4, 5 | old, NOT SHOWN (drawn as bat4) | 2 | front & back mirrored for the left | 25×19 | idle 12@20=0.6s; walk 8@16=0.5s; attack 17@30=0.567s; die 17@20=0.85s |
| bat4 |  | as bat: 1, 2, 3, 4, 5 | redrawn (new rules) | 4 | — | 46×40 | idle 12@20=0.6s; walk 8@16=0.5s; attack 17@30=0.567s; die 17@20=0.85s |
| beast |  | called up / variant / unused (see notes) | not in the redrawn list, old two-sided | 2 | front & back mirrored for the left | 38×24 | idle 16@10=1.6s; walk 8@20=0.4s; attack 35@30=1.167s; die 27@20=1.35s; reel 10@30=0.333s; setOff 10@30=0.333s; halt 10@30=0.333s; emerge 31@30=1.033s; dragged 8@20=0.4s |
| boneward | Boneward | 3, 4, 5 | not in the redrawn list | 4 | — | 42×46 | idle 16@10=1.6s; walk 8@16.5=0.485s; attack 39@30=1.3s; die 31@20=1.55s; reel 10@30=0.333s; throw 41@30=1.367s; bash 34@30=1.133s; pickUp 31@30=1.033s; standBare 16@10=1.6s; walkBare 8@16.5=0.485s; glance 10@30=0.333s |
| bookwarden | Bookwarden | 15 | not in the redrawn list | 4 | — | 47×70 | idle 32@10=3.2s; walk 12@8=1.5s; attack 64@30=2.133s; die 53@20=2.65s; reel 13@30=0.433s; barrage 76@30=2.533s |
| breachdead |  | called up / variant / unused (see notes) | not in the redrawn list, old two-sided | 2 | front & back mirrored for the left | 39×41 | idle 12@10=1.2s; walk 8@12=0.667s; attack 22@30=0.733s; die 21@20=1.05s; crawl 29@20=1.45s; out 31@30=1.033s; heapOut 29@20=1.45s |
| breachfm | Mini Fleshmancer | 4 | redrawn (new rules) | 8 | — | 58×59 | idle 30@10=3.0s; walk 8@8=1.0s; attack 85@30=2.833s; die 41@20=2.05s; reel 13@30=0.433s; raise 67@30=2.233s; setOff 13@30=0.433s; halt 16@30=0.533s; atHeap 30@10=3.0s; heapRaise 67@30=2.233s; slide 43@30=1.433s |
| breachgolem |  | called up / variant / unused (see notes) | not in the redrawn list, old two-sided | 2 | front & back mirrored for the left | 89×73 | idle 24@10=2.4s; walk 8@11.6=0.692s; attack 49@30=1.633s; die 33@20=1.65s; reel 9@30=0.3s; throw 76@30=2.533s; slam 48@30=1.6s; hurled 12@19.2=0.625s; heapRise 61@30=2.033s |
| brute | Brute | 3, 4 | old, NOT SHOWN (drawn as brute4) | 2 | front & back mirrored for the left | 51×50 | idle 12@8=1.5s; walk 8@11=0.727s; attack 94@30=3.133s; die 22@20=1.1s; chargeWind 31@30=1.033s; charge 6@30=0.2s; chargeStop 31@30=1.033s |
| brute4 |  | as brute: 3, 4 | redrawn (new rules) | 4 | — | 72×76 | idle 12@8=1.5s; walk 12@20=0.6s; attack 94@30=3.133s; die 22@20=1.1s; chargeWind 31@30=1.033s; charge 6@30=0.2s; chargeStop 31@30=1.033s |
| cantor | boss: The Lightning Volatile Cantor, boss: The Power Twin Cantor | 8 | not in the redrawn list | 8 | — | 206×246 | idle 32@10=3.2s; walk 24@16=1.5s; attack 67@30=2.233s; die 53@20=2.65s; reel 22@30=0.733s; shout 67@30=2.233s; copies 67@30=2.233s; rockfall 79@30=2.633s; echoAttack 34@15=2.267s; echoShout 34@15=2.267s; echoRockfall 40@15=2.667s; echoCopies 7@15=0.467s |
| carter | Night Carter | 13 | not in the redrawn list | 4 | — | 71×58 | idle 32@10=3.2s; walk 12@8=1.5s; attack 58@30=1.933s; die 53@20=2.65s; reel 13@30=0.433s; lashes 93@30=3.1s |
| censor | boss: The Frenzied Flame Stilling Censor | 15 | not in the redrawn list | 8 | — | 353×235 | idle 12@6=2.0s; walk 12@8=1.5s; attack 55@30=1.833s; die 61@20=3.05s; reel 10@30=0.333s; strike 67@30=2.233s; redact 79@30=2.633s; hush 79@30=2.633s |
| centipede |  | as crawler: 7 | redrawn (new rules) | 4 | — | 77×65 | (lists made in code) |
| chained | boss: Lightning Poison Chained One | 3 | not in the redrawn list | 8 | — | 165×166 | idle 25@10=2.5s; walk 8@6.7=1.2s; attack 109@30=3.633s; die 53@20=2.65s; reel 10@30=0.333s; setOff 13@30=0.433s; halt 13@30=0.433s; hook 112@30=3.733s; whirl 103@30=3.433s; ball 135@30=4.5s; breakL 70@30=2.333s |
| chained1 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 163×166 | idle 25@10=2.5s; walk 8@6.7=1.2s; attack 109@30=3.633s; die 53@20=2.65s; reel 10@30=0.333s; setOff 13@30=0.433s; halt 13@30=0.433s; hook 112@30=3.733s; whirl 103@30=3.433s; ball 135@30=4.5s; breakBall 70@30=2.333s |
| chained2 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 163×166 | idle 25@10=2.5s; walk 8@6.7=1.2s; attack 109@30=3.633s; die 53@20=2.65s; reel 10@30=0.333s; setOff 13@30=0.433s; halt 13@30=0.433s; hook 112@30=3.733s; whirl 103@30=3.433s |
| champion | Skeleton Champion | 1, 2, 3, 4, 5 | not in the redrawn list | 4 | — | 55×55 | idle 24@10=2.4s; walk 8@13.3=0.6s; attack 44@30=1.467s; die 41@20=2.05s; reel 10@30=0.333s; rally 55@30=1.833s |
| chanter | Chanter | 10, 6, 7, 9 | not in the redrawn list | 4 | — | 37×50 | idle 24@10=2.4s; walk 8@8=1.0s; attack 55@30=1.833s; die 33@20=1.65s; reel 10@30=0.333s |
| chief4 |  | as chieftain: 3, 4 | redrawn (new rules) | 4 | — | 99×92 | idle 12@8=1.5s; walk 16@20=0.8s; attack 43@30=1.433s; die 22@20=1.1s; swing 43@30=1.433s |
| chieftain | Troll Chieftain | 3, 4 | old, NOT SHOWN (drawn as chief4) | 2 | front & back mirrored for the left | 79×85 | idle 12@7=1.714s; walk 8@8=1.0s; attack 43@30=1.433s; die 33@20=1.65s; swing 46@30=1.533s |
| climber8 |  | called up / variant / unused (see notes) | redrawn (new rules) | 8 | — | 34×37 | idle 24@10=2.4s; walk 8@14=0.571s; attack 37@30=1.233s; die 29@20=1.45s; reel 10@30=0.333s; climb 18@20=0.9s; perch 20@10=2.0s; skitter 8@16=0.5s; leap 20@30=0.667s; fall 8@20=0.4s; land 24@30=0.8s |
| crawler | Cliff Crawler | 7 | old, NOT SHOWN (drawn as centipede) | 2 | front & back mirrored for the left | 71×52 | idle 12@10=1.2s; walk 8@16=0.5s; attack 28@30=0.933s; die 31@30=1.033s; reel 13@30=0.433s; leap 40@30=1.333s |
| crier | boss: The Vast Lasting Crier | 11 | not in the redrawn list | 8 | — | 123×134 | idle 30@10=3.0s; walk 12@15=0.8s; attack 127@30=4.233s; die 57@20=2.85s; reel 10@30=0.333s; setOff 8@30=0.267s; halt 10@30=0.333s; shout 101@30=3.367s; proclaim 85@30=2.833s; crowd 101@30=3.367s |
| cultist | Cultist | 10, 2, 3, 4, 5, 6, 7, 8, 9 | not in the redrawn list | 4 | — | 27×51 | idle 12@10=1.2s; walk 8@14=0.571s; attack 60@30=2.0s; die 20@20=1.0s |
| dagger | Dagger Cultist | 10, 4, 5, 6, 7, 8, 9 | not in the redrawn list | 4 | — | 36×46 | idle 24@10=2.4s; walk 8@13.0=0.615s; attack 82@30=2.733s; die 27@20=1.35s; reel 10@30=0.333s |
| dancer | Masked Dancer | 17 | not in the redrawn list | 4 | — | 61×61 | idle 24@10=2.4s; walk 24@24=1.0s; attack 88@30=2.933s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_1 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 60×63 | idle 24@10=2.4s; walk 24@24=1.0s; attack 70@30=2.333s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_10 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 61×61 | idle 24@10=2.4s; walk 24@24=1.0s; attack 88@30=2.933s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_11 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 60×63 | idle 24@10=2.4s; walk 24@24=1.0s; attack 70@30=2.333s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_2 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 61×61 | idle 24@10=2.4s; walk 24@24=1.0s; attack 88@30=2.933s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_3 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 60×63 | idle 24@10=2.4s; walk 24@24=1.0s; attack 70@30=2.333s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_4 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 61×61 | idle 24@10=2.4s; walk 24@24=1.0s; attack 88@30=2.933s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_5 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 60×63 | idle 24@10=2.4s; walk 24@24=1.0s; attack 70@30=2.333s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_6 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 61×61 | idle 24@10=2.4s; walk 24@24=1.0s; attack 88@30=2.933s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_7 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 60×63 | idle 24@10=2.4s; walk 24@24=1.0s; attack 70@30=2.333s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_8 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 61×61 | idle 24@10=2.4s; walk 24@24=1.0s; attack 88@30=2.933s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| dancer_9 | Masked Dancer | 17 | not in the redrawn list | 4 | — | 60×63 | idle 24@10=2.4s; walk 24@24=1.0s; attack 70@30=2.333s; die 65@20=3.25s; reel 13@30=0.433s; waltz 24@24=1.0s; chime 58@30=1.933s; spin 55@30=1.833s |
| deer | Twisted Deer | 9 | not in the redrawn list | 4 | — | 76×65 | idle 30@15=2.0s; walk 8@16=0.5s; attack 49@30=1.633s; die 46@30=1.533s; reel 15@30=0.5s; charge 76@30=2.533s |
| devil | Dust Devil | 8 | old, NOT SHOWN (drawn as devil4) | 2 | front & back mirrored for the left | 51×78 | idle 24@16=1.5s; walk 16@16=1.0s; attack 157@30=5.233s; die 43@30=1.433s; reel 15@30=0.5s |
| devil4 |  | as devil: 8 | redrawn (new rules) | 4 | — | 82×92 | idle 24@16=1.5s; walk 16@16=1.0s; attack 157@30=5.233s; die 43@30=1.433s; reel 15@30=0.5s |
| dredger | Dredger | 12 | not in the redrawn list | 4 | — | 85×79 | idle 30@10=3.0s; walk 12@8=1.5s; attack 61@30=2.033s; die 53@20=2.65s; reel 13@30=0.433s; net 76@30=2.533s |
| drowned | Drowned | 10 | not in the redrawn list | 4 | — | 33×44 | idle 26@10=2.6s; walk 10@8=1.25s; attack 58@30=1.933s; die 41@20=2.05s; reel 15@30=0.5s; rise 58@30=1.933s; retch 67@30=2.233s |
| fieldhand | Hushed Reaper | 13 | not in the redrawn list | 4 | — | 50×56 | idle 30@10=3.0s; walk 10@8=1.25s; attack 91@30=3.033s; die 45@20=2.25s; reel 13@30=0.433s |
| fieldhand_1 | Hushed Reaper | 13 | not in the redrawn list | 4 | — | 49×55 | idle 30@10=3.0s; walk 10@8=1.25s; attack 91@30=3.033s; die 45@20=2.25s; reel 13@30=0.433s |
| firepot | Firepot Thrower | 10, 6, 7, 8, 9 | not in the redrawn list | 4 | — | 29×43 | idle 20@10=2.0s; walk 8@8=1.0s; attack 67@30=2.233s; die 39@20=1.95s; reel 10@30=0.333s |
| fleshmancer | boss: Poison Flame Power Fleshmancer | 5 | not in the redrawn list | 8 | — | 71×84 | idle 36@10=3.6s; walk 8@8=1.0s; attack 81@30=2.7s; die 61@20=3.05s; reel 16@30=0.533s; setOff 16@30=0.533s; halt 19@30=0.633s; rings 93@30=3.1s; raise 85@30=2.833s; fire 103@30=3.433s; sink 31@30=1.033s; rise 43@30=1.433s |
| footman | Footman | 17, 19 | not in the redrawn list | 4 | — | 53×60 | idle 30@10=3.0s; walk 12@26=0.462s; attack 70@30=2.333s; die 59@20=2.95s; reel 13@30=0.433s; candelabrum 64@30=2.133s |
| gardener | Hushed Gardener | 16 | not in the redrawn list | 4 | — | 71×57 | idle 24@10=2.4s; walk 10@15=0.667s; attack 85@30=2.833s; die 45@20=2.25s; reel 13@30=0.433s |
| gking | boss: The Bleeding Hexing King, boss: The Plundering Frost King | 19 | not in the redrawn list | 8 | — | 96×110 | idle 36@10=3.6s; walk 18@10=1.8s; attack 82@30=2.733s; die 73@20=3.65s; reel 13@30=0.433s; decree 85@30=2.833s; weight 169@30=5.633s; curtains 76@30=2.533s; climbOff 79@30=2.633s |
| gking_1 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 92×105 | idle 36@10=3.6s; walk 18@10=1.8s; attack 82@30=2.733s; die 73@20=3.65s; reel 13@30=0.433s; decree 85@30=2.833s; weight 169@30=5.633s; curtains 76@30=2.533s |
| gking_2 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 67×82 | idle 36@10=3.6s; walk 36@–=–s; attack 70@30=2.333s; die 61@20=3.05s; reel 10@30=0.333s; fog 58@30=1.933s; wrap 16@30=0.533s; struckOff 46@30=1.533s |
| golem | Ossuary Golem | 4, 5 | not in the redrawn list, old two-sided | 2 | front & back mirrored for the left | 72×73 | idle 24@10=2.4s; walk 8@11.6=0.692s; attack 49@30=1.633s; die 33@20=1.65s; reel 9@30=0.3s; throw 76@30=2.533s; slam 48@30=1.6s; hurled 12@19.2=0.625s |
| gqueen | boss: The Reaping Heavy Queen | 18 | not in the redrawn list | 8 | — | 99×80 | idle 28@10=2.8s; walk 16@12=1.333s; attack 46@30=1.533s; die 69@20=3.45s; reel 13@30=0.433s; glassIn 43@30=1.433s; glassOut 46@30=1.533s; reflect 55@30=1.833s; shatter 76@30=2.533s |
| groom | Hushed Groom | 16 | not in the redrawn list | 4 | — | 66×66 | idle 24@10=2.4s; walk 10@15=0.667s; attack 64@30=2.133s; die 45@20=2.25s; reel 13@30=0.433s |
| guardian | Brute | 1, 10, 2, 3, 4, 5, 7, 8, 9 | not in the redrawn list, old two-sided | 2 | front & back mirrored for the left | 66×77 | idle 12@8=1.5s; walk 8@9=0.889s; attack 36@30=1.2s; die 25@20=1.25s; swing 38@30=1.267s; chargeWind 28@30=0.933s; charge 17@30=0.567s; chargeStop 19@30=0.633s |
| headsman | boss: Power Flame Headsman | 2 | not in the redrawn list | 8 | — | 154×148 | idle 20@10=2.0s; walk 10@15=0.667s; attack 46@30=1.533s; die 53@20=2.65s; reel 10@30=0.333s; setOff 11@30=0.367s; halt 13@30=0.433s; flurry 72@30=2.4s; wheel 72@30=2.4s; vault 76@30=2.533s; dashL 16@30=0.533s; dashR 16@30=0.533s |
| hound | Mute Hound | 11 | not in the redrawn list | 4 | — | 38×44 | idle 36@15=2.4s; walk 8@16=0.5s; attack 37@30=1.233s; die 61@30=2.033s; reel 15@30=0.5s |
| hshape | Hush | 20 | not in the redrawn list | 4 | — | 70×82 | idle 24@10=2.4s; walk 12@10=1.2s; attack 52@30=1.733s; die 41@20=2.05s; reel 13@30=0.433s; circleLeft 12@10=1.2s; circleRight 12@10=1.2s; circleLeftFast 12@10=1.2s; circleRightFast 12@10=1.2s; swoopLeft 52@30=1.733s; swoopRight 52@30=1.733s |
| hushed | Hushed | 11, 12, 13, 14, 15 | not in the redrawn list | 4 | — | 29×52 | idle 28@10=2.8s; walk 10@8=1.25s; attack 43@30=1.433s; die 45@20=2.25s; reel 13@30=0.433s |
| hushed_1 | Hushed | 11, 12, 13, 14, 15 | not in the redrawn list | 4 | — | 31×52 | idle 28@10=2.8s; walk 10@8=1.25s; attack 43@30=1.433s; die 45@20=2.25s; reel 13@30=0.433s |
| hushed_2 | Hushed | 11, 12, 13, 14, 15 | not in the redrawn list | 4 | — | 30×52 | idle 28@10=2.8s; walk 10@8=1.25s; attack 43@30=1.433s; die 45@20=2.25s; reel 13@30=0.433s |
| inkling | Inkling | 15 | old, NOT SHOWN (drawn as inkling4) | 2 | front & back mirrored for the left | 32×31 | idle 28@10=2.8s; walk 10@12=0.833s; attack 40@30=1.333s; die 37@20=1.85s; reel 12@30=0.4s; melt 28@30=0.933s; rise 34@30=1.133s |
| inkling4 |  | as inkling: 15 | redrawn (new rules) | 4 | — | 33×31 | idle 28@10=2.8s; walk 10@12=0.833s; attack 40@30=1.333s; die 37@20=1.85s; reel 12@30=0.4s; melt 28@30=0.933s; rise 34@30=1.133s |
| irons8 | Skeleton | 2 | redrawn (new rules) | 8 | — | 32×40 | idle 12@10=1.2s; walk 10@24=0.417s; attack 22@30=0.733s; die 32@20=1.6s; reel 10@30=0.333s; out 25@30=0.833s |
| keyblade | The Keybearer of the Knife | 5 | not in the redrawn list | 8 | — | 45×56 | idle 24@10=2.4s; walk 8@13.0=0.615s; attack 82@30=2.733s; die 27@20=1.35s; reel 10@30=0.333s; leap 46@30=1.533s; throw 37@30=1.233s |
| keyflame | The Keybearer of the Flame | 5 | not in the redrawn list | 8 | — | 40×65 | idle 30@10=3.0s; walk 8@8=1.0s; attack 60@30=2.0s; die 27@20=1.35s; reel 10@30=0.333s; fan 43@30=1.433s; ring 64@30=2.133s |
| kknight | King's Knight | 19 | not in the redrawn list | 4 | — | 110×134 | idle 32@10=3.2s; walk 36@30=1.2s; attack 70@30=2.333s; die 73@20=3.65s; reel 13@30=0.433s; setOff 10@30=0.333s; halt 10@30=0.333s; banner 79@30=2.633s |
| kknight_1 |  | called up / variant / unused (see notes) | not in the redrawn list | 4 | — | 95×124 | idle 32@10=3.2s; walk 36@30=1.2s; attack 70@30=2.333s; die 73@20=3.65s; reel 13@30=0.433s; setOff 10@30=0.333s; halt 10@30=0.333s |
| lady | Lady-in-Waiting | 18 | not in the redrawn list | 4 | — | 143×109 | idle 24@10=2.4s; walk 8@30=0.267s; attack 49@30=1.633s; die 73@20=3.65s; reel 13@30=0.433s; glideBack 8@30=0.267s; glideLeft 8@30=0.267s; glideRight 8@30=0.267s |
| leech | Bog Leech | 10 | old, NOT SHOWN (drawn as leech4) | 2 | front & back mirrored for the left | 39×27 | idle 16@10=1.6s; walk 8@30=0.267s; attack 58@30=1.933s; die 21@20=1.05s; reel 12@30=0.4s |
| leech4 |  | as leech: 10 | redrawn (new rules) | 4 | — | 27×28 | idle 16@10=1.6s; walk 8@30=0.267s; attack 58@30=1.933s; die 21@20=1.05s; reel 12@30=0.4s |
| marksman | Bone Marksman | 3, 4 | not in the redrawn list | 4 | — | 55×48 | idle 24@10=2.4s; walk 8@12=0.667s; attack 39@30=1.3s; die 39@20=1.95s; reel 10@30=0.333s; pierce 81@30=2.7s |
| minifm | Mini Fleshmancer | 10, 4, 5, 6, 7, 8, 9 | not in the redrawn list | 8 | — | 35×54 | idle 30@10=3.0s; walk 8@8=1.0s; attack 69@30=2.3s; die 41@20=2.05s; reel 13@30=0.433s; raise 67@30=2.233s; setOff 13@30=0.433s; halt 16@30=0.533s |
| mistwolf | The Mist Wolf | 9 | not in the redrawn list | 8 | — | 234×139 | idle 12@6=2.0s; walk 10@16=0.625s; attack 49@30=1.633s; die 49@20=2.45s; reel 10@30=0.333s; claw 58@30=1.933s; howl 94@30=3.133s; lunge 55@30=1.833s; cloud 97@30=3.233s |
| mite |  | called up / variant / unused (see notes) | not in the redrawn list, old two-sided | 2 | front & back mirrored for the left | 50×29 | idle 12@10=1.2s; walk 6@30=0.2s; attack 32@30=1.067s; die 10@20=0.5s; reel 10@30=0.333s; form 16@30=0.533s |
| moth | boss: The Mirrored Plundering Splitting Moth | 20 | not in the redrawn list | 8 | — | 468×425 | idle 36@15=2.4s; walk 36@15=2.4s; attack 64@30=2.133s; die 97@20=4.85s; reel 15@30=0.5s; dust 70@30=2.333s; eyes 76@30=2.533s; swarm 76@30=2.533s; land 67@30=2.233s; perch 36@15=2.4s; beat 70@30=2.333s; perchReel 15@30=0.5s |
| order | The Silent Order | 17 | not in the redrawn list | 4 | — | 49×49 | idle 32@10=3.2s; walk 10@30=0.333s; attack 61@30=2.033s; die 45@20=2.25s; reel 13@30=0.433s; knife 61@30=2.033s; rush 28@30=0.933s |
| order_1 | The Silent Order | 19 | not in the redrawn list | 4 | — | 50×51 | idle 32@10=3.2s; walk 10@30=0.333s; attack 61@30=2.033s; die 45@20=2.25s; reel 13@30=0.433s; knife 61@30=2.033s; rush 28@30=0.933s |
| order_2 | The Silent Order | 20 | not in the redrawn list | 4 | — | 48×54 | idle 32@10=3.2s; walk 10@30=0.333s; attack 61@30=2.033s; die 45@20=2.25s; reel 13@30=0.433s; knife 61@30=2.033s; rush 28@30=0.933s |
| orderly | Orderly | 14 | not in the redrawn list | 4 | — | 73×64 | idle 32@10=3.2s; walk 12@8=1.5s; attack 70@30=2.333s; die 53@20=2.65s; reel 13@30=0.433s; gurney 70@30=2.333s |
| palimpsest |  | called up / variant / unused (see notes) | not in the redrawn list, old two-sided | 2 | front & back mirrored for the left | 120×94 | idle 32@10=3.2s; walk 12@8=1.5s; attack 64@30=2.133s; die 69@20=3.45s; reel 15@30=0.5s; cuts 85@30=2.833s; leaves 67@30=2.233s; rewrite 91@30=3.033s |
| palimpsest_1 |  | called up / variant / unused (see notes) | not in the redrawn list, old two-sided | 2 | front & back mirrored for the left | 120×93 | idle 32@10=3.2s; walk 12@8=1.5s; attack 64@30=2.133s; die 69@20=3.45s; reel 15@30=0.5s; cuts 85@30=2.833s; leaves 67@30=2.233s; rewrite 91@30=3.033s |
| palimpsest_2 |  | called up / variant / unused (see notes) | not in the redrawn list, old two-sided | 2 | front & back mirrored for the left | 118×93 | idle 32@10=3.2s; walk 12@8=1.5s; attack 64@30=2.133s; die 69@20=3.45s; reel 15@30=0.5s; cuts 85@30=2.833s; leaves 67@30=2.233s; rewrite 91@30=3.033s |
| patient | Hushed Patient | 14 | not in the redrawn list | 4 | — | 36×53 | idle 30@10=3.0s; walk 10@8=1.25s; attack 46@30=1.533s; die 53@20=2.65s; reel 13@30=0.433s; abed 30@10=3.0s; rise 70@30=2.333s |
| pguard | Palace Guard | 16, 19 | not in the redrawn list | 4 | — | 64×72 | idle 32@10=3.2s; walk 12@10=1.2s; attack 58@30=1.933s; die 57@20=2.85s; reel 13@30=0.433s; javelin 69@30=2.3s |
| pguard_1 | Palace Guard | 16, 19 | not in the redrawn list | 4 | — | 68×64 | idle 32@10=3.2s; walk 12@10=1.2s; attack 58@30=1.933s; die 57@20=2.85s; reel 13@30=0.433s; javelin 78@30=2.6s |
| pguard_2 |  | called up / variant / unused (see notes) | not in the redrawn list | 4 | — | 51×72 | idle 32@10=3.2s; walk 12@10=1.2s; attack 58@30=1.933s; die 57@20=2.85s; reel 13@30=0.433s; pullOut 81@30=2.7s |
| pguard_3 |  | called up / variant / unused (see notes) | not in the redrawn list | 4 | — | 57×63 | idle 32@10=3.2s; walk 12@10=1.2s; attack 58@30=1.933s; die 57@20=2.85s; reel 13@30=0.433s |
| physician | boss: The Volatile Stilling Physician | 14 | not in the redrawn list | 8 | — | 79×81 | idle 32@10=3.2s; walk 12@8=1.5s; attack 67@30=2.233s; die 57@20=2.85s; reel 13@30=0.433s; draw 101@30=3.367s; rounds 117@30=3.9s; diagnose 99@30=3.3s; operate 111@30=3.7s |
| priest | High Priest | 2, 3, 4, 5, 7, 8 | not in the redrawn list | 4 | — | 37×49 | idle 12@10=1.2s; walk 8@9=0.889s; attack 33@30=1.1s; die 31@20=1.55s; censer 43@30=1.433s |
| prince | boss: The Pulling Mirrored Prince | 17 | not in the redrawn list | 8 | — | 116×75 | idle 24@10=2.4s; walk 12@30=0.4s; attack 61@30=2.033s; die 73@20=3.65s; reel 16@30=0.533s; setOff 7@30=0.233s; halt 10@30=0.333s; dart 25@30=0.833s; dance 46@30=1.533s; waltz 49@30=1.633s; masks 57@30=1.9s; midnight 79@30=2.633s |
| princess | boss: The Swift Leeching Princess | 16 | not in the redrawn list | 8 | — | 281×145 | idle 28@10=2.8s; walk 12@20=0.6s; attack 49@30=1.633s; die 65@20=3.25s; reel 13@30=0.433s; snare 49@30=1.633s; eleven 55@30=1.833s; vow 58@30=1.933s; rideForm 43@30=1.433s; rideLeap 31@30=1.033s; rideEnd 43@30=1.433s |
| qgolem | Quarry Golem | 6 | old, NOT SHOWN (drawn as qgolem4) | 2 | front & back mirrored for the left | 69×91 | idle 16@8=2.0s; walk 12@8=1.5s; attack 61@30=2.033s; die 27@20=1.35s; reel 10@30=0.333s; setOff 19@30=0.633s; halt 19@30=0.633s; throw 82@30=2.733s; rolling 12@26.2=0.458s |
| qgolem4 |  | as qgolem: 6 | redrawn (new rules) | 4 | — | 65×91 | idle 16@8=2.0s; walk 12@8=1.5s; attack 61@30=2.033s; die 27@20=1.35s; reel 10@30=0.333s; setOff 19@30=0.633s; halt 19@30=0.633s; throw 82@30=2.733s; rolling 12@26.2=0.458s |
| qguard | Queen's Guard | 18 | not in the redrawn list | 4 | — | 68×78 | idle 32@10=3.2s; walk 20@20=1.0s; attack 52@30=1.733s; die 57@20=2.85s; reel 13@30=0.433s; stepIn 19@30=0.633s; stepOut 19@30=0.633s; fan 54@30=1.8s |
| queen | boss: The Lightning Fleeting Carrion Queen, boss: The Lightning Poison Carrion Queen | 7 | not in the redrawn list | 8 | — | 365×353 | idle 30@15=2.0s; walk 12@20=0.6s; attack 57@30=1.9s; die 0@20=–s; reel 15@30=0.5s; gust 61@30=2.033s; dive 85@30=2.833s; call 52@30=1.733s; eclipse 91@30=3.033s; fall 41@20=2.05s; reel 15@30=0.5s |
| quill | boss: The Pulling Twin Quill | 13 | not in the redrawn list | 8 | — | 107×98 | idle 30@10=3.0s; walk 12@8=1.5s; attack 40@30=1.333s; die 103@30=3.433s; reel 16@30=0.533s; lines 79@30=2.633s; takeoff 28@30=0.933s; fly 12@24=0.5s; land 25@30=0.833s; write 30@30=1.0s; swoop 79@30=2.633s |
| rat | King's Rat | 12 | not in the redrawn list | 4 | — | 31×39 | idle 36@15=2.4s; walk 6@24=0.25s; attack 31@30=1.033s; die 46@30=1.533s; reel 12@30=0.4s; look 40@30=1.333s |
| ratking | boss: The Splitting Fleeting Rat King | 12 | not in the redrawn list | 8 | — | 167×107 | idle 45@15=3.0s; walk 6@24=0.25s; attack 67@30=2.233s; die 85@30=2.833s; reel 13@30=0.433s; unknot 49@30=1.633s; knot 30@30=1.0s; words 79@30=2.633s; roll 97@30=3.233s |
| reflection | Your Reflection | 18 | not in the redrawn list | 8 | — | 136×69 | idle 60@30=2.0s; walk 15@30=0.5s; attack 37@30=1.233s; heavy 35@30=1.167s; die 43@30=1.433s; stepOut 49@30=1.633s |
| reflection_1 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 133×69 | idle 72@30=2.4s; walk 25@60=0.417s; attack 27@30=0.9s; heavy 33@30=1.1s; die 43@30=1.433s; stepOut 49@30=1.633s |
| reflection_2 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 131×69 | idle 72@30=2.4s; walk 23@60=0.383s; attack 15@30=0.5s; heavy 21@30=0.7s; die 43@30=1.433s; stepOut 49@30=1.633s |
| reflection_3 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 160×76 | idle 198@30=6.6s; walk 26@60=0.433s; attack 45@30=1.5s; heavy 67@30=2.233s; die 43@30=1.433s; stepOut 49@30=1.633s |
| reflection_4 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 145×69 | idle 60@10=6.0s; walk 24@60=0.4s; attack 37@30=1.233s; heavy 37@30=1.233s; die 43@30=1.433s; stepOut 49@30=1.633s |
| reflection_5 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 146×69 | idle 60@30=2.0s; walk 16@30=0.533s; attack 28@30=0.933s; heavy 36@30=1.2s; die 43@30=1.433s; stepOut 49@30=1.633s |
| reflection_6 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 146×69 | idle 60@30=2.0s; walk 15@30=0.5s; attack 37@30=1.233s; heavy 60@30=2.0s; die 43@30=1.433s; stepOut 49@30=1.633s |
| reflection_7 |  | called up / variant / unused (see notes) | not in the redrawn list | 8 | — | 147×69 | idle 60@30=2.0s; walk 15@30=0.5s; attack 39@30=1.3s; heavy 50@30=1.667s; die 43@30=1.433s; stepOut 49@30=1.633s |
| rshade | Rime Shade | 20 | not in the redrawn list | 4 | — | 62×68 | idle 24@10=2.4s; walk 12@10=1.2s; attack 76@30=2.533s; die 45@20=2.25s; reel 13@30=0.433s |
| rshadow | Royal Shadow | 20 | not in the redrawn list | 4 | — | 179×100 | idle 28@10=2.8s; walk 12@20=0.6s; attack 49@30=1.633s; die 49@20=2.45s; reel 13@30=0.433s; snare 49@30=1.633s |
| rshadow_1 | Royal Shadow | 20 | not in the redrawn list | 4 | — | 80×67 | idle 24@10=2.4s; walk 12@30=0.4s; attack 61@30=2.033s; die 49@20=2.45s; reel 16@30=0.533s; masks 57@30=1.9s |
| rshadow_2 | Royal Shadow | 20 | not in the redrawn list | 4 | — | 43×66 | idle 28@10=2.8s; walk 16@12=1.333s; attack 46@30=1.533s; die 49@20=2.45s; reel 13@30=0.433s; blinkIn 31@30=1.033s; blinkOut 28@30=0.933s |
| rshadow_3 | Royal Shadow | 20 | not in the redrawn list | 4 | — | 65×79 | idle 36@10=3.6s; walk 18@10=1.8s; attack 82@30=2.733s; die 49@20=2.45s; reel 13@30=0.433s; weight 169@30=5.633s |
| rubbling | Rubbling | 6 | old, NOT SHOWN (drawn as rubbling4) | 2 | front & back mirrored for the left | 37×22 | idle 8@8=1.0s; walk 8@24=0.333s; attack 25@30=0.833s; die 17@20=0.85s; reel 9@30=0.3s; emerge 22@30=0.733s |
| rubbling4 |  | as rubbling: 6 | redrawn (new rules) | 4 | — | 43×25 | idle 8@8=1.0s; walk 8@24=0.333s; attack 25@30=0.833s; die 17@20=0.85s; reel 9@30=0.3s; emerge 22@30=0.733s |
| scorpion | Canyon Scorpion | 8 | not in the redrawn list | 4 | — | 48×37 | idle 16@10=1.6s; walk 8@16=0.5s; attack 31@30=1.033s; die 34@30=1.133s; reel 15@30=0.5s; spit 49@30=1.633s; glob 6@18=0.333s |
| scraper | boss: The Guarding Leeching Scraper | 13 | not in the redrawn list | 8 | — | 150×109 | idle 24@10=2.4s; walk 12@12=1.0s; attack 31@30=1.033s; die 97@30=3.233s; reel 18@30=0.6s; scour 79@30=2.633s; rush 58@30=1.933s; strip 79@30=2.633s |
| scribe | Silent Scribe | 11, 12, 15 | not in the redrawn list | 4 | — | 40×47 | idle 30@10=3.0s; walk 10@10=1.0s; attack 42@30=1.4s; die 49@20=2.45s; reel 12@30=0.4s |
| shade | Shade | 2, 3, 4, 5 | not in the redrawn list | 4 | — | 31×33 | idle 12@10=1.2s; walk 8@12=0.667s; attack 27@30=0.9s; die 21@20=1.05s; reel 11@30=0.367s |
| skeleton | Skeleton | 1, 2, 3, 4, 5 | not in the redrawn list | 4 | — | 34×42 | idle 12@10=1.2s; walk 8@16=0.5s; attack 22@30=0.733s; die 17@20=0.85s; crawl 29@20=1.45s |
| spawn | Eyespawn | 10 | old, NOT SHOWN (drawn as spawn4) | 2 | front & back mirrored for the left | 62×67 | idle 24@10=2.4s; walk 12@15=0.8s; attack 34@30=1.133s; die 37@20=1.85s; reel 13@30=0.433s; gaze 67@30=2.233s; hatch 40@30=1.333s |
| spawn4 |  | as spawn: 10 | redrawn (new rules) | 4 | — | 66×54 | idle 24@10=2.4s; walk 12@15=0.8s; attack 34@30=1.133s; die 37@20=1.85s; reel 13@30=0.433s; gaze 67@30=2.233s; hatch 40@30=1.333s |
| stag | boss: The Twin Volatile Hollow Stag | 9 | not in the redrawn list | 8 | — | 151×132 | idle 36@15=2.4s; walk 36@30=1.2s; attack 61@30=2.033s; die 97@30=3.233s; reel 19@30=0.633s; charge 85@30=2.833s; bellow 79@30=2.633s; close 91@30=3.033s; stare 55@30=1.833s |
| stoker | The Stoker | 3 | not in the redrawn list | 8 | — | 224×166 | idle 24@10=2.4s; walk 12@10=1.2s; attack 94@30=3.133s; die 85@20=4.25s; reel 13@30=0.433s; rake 91@30=3.033s; burst 103@30=3.433s |
| swan | Wild Swan | 16 | not in the redrawn list | 4 | — | 26×23 | idle 36@15=2.4s; walk 12@30=0.4s; attack 33@30=1.1s; die 49@30=1.633s; reel 15@30=0.5s |
| turnkey8 | Skeleton Champion | 2 | redrawn (new rules) | 8 | — | 40×49 | idle 24@10=2.4s; walk 8@11=0.727s; attack 44@30=1.467s; die 49@20=2.45s; reel 10@30=0.333s; irons 54@30=1.8s |
| unfinished | boss: The Swift Frenzied Unfinished | 6 | old, NOT SHOWN (drawn as unfinished2) | 2 | front & back mirrored for the left | 171×210 | idle 24@10=2.4s; walk 24@8=3.0s; attack 76@30=2.533s; die 61@20=3.05s; reel 13@30=0.433s; setOff 31@30=1.033s; halt 31@30=1.033s; stomp 79@30=2.633s; hurl 97@30=3.233s; rockslide 103@30=3.433s; reel 13@30=0.433s; fusedStand 24@10=2.4s; fusedSlam 76@30=2.533s; fusedStomp 79@30=2.633s; fusedHurl 97@30=3.233s; fusedRockslide 103@30=3.433s; fusedReel 13@30=0.433s; tearFree 100@30=3.333s |
| unfinished2 |  | as unfinished: 6 | redrawn (new rules) | 8 | — | 320×290 | idle 24@10=2.4s; walk 24@12=2.0s; attack 83@30=2.767s; die 100@20=5.0s; reel 13@30=0.433s; setOff 18@30=0.6s; halt 18@30=0.6s; stomp 86@30=2.867s; hurl 99@30=3.3s; rockslide 116@30=3.867s; fusedStand 24@10=2.4s; tearFree 171@30=5.7s |
| vulture | Vulture | 7 | not in the redrawn list | 4 | — | 53×56 | idle 24@10=2.4s; walk 16@16=1.0s; attack 37@30=1.233s; die 31@30=1.033s; reel 13@30=0.433s |
| warchief | The Troll Chieftain | 9 | old, NOT SHOWN (drawn as warchief8) | 2 | front & back mirrored for the left | 216×247 | idle 12@6=2.0s; walk 12@12=1.0s; attack 88@30=2.933s; die 61@20=3.05s; reel 10@30=0.333s; slam 79@30=2.633s; warcry 100@30=3.333s; rush 79@30=2.633s |
| warchief8 |  | as warchief: 9 | redrawn (new rules) | 8 | — | 216×250 | (lists made in code) |
| warden | boss: Warden | 1 | not in the redrawn list, old two-sided | 2 | front & back mirrored for the left | 76×81 | idle 12@8=1.5s; walk 8@10=0.8s; attack 39@30=1.3s; heavy 31@30=1.033s; die 45@20=2.25s; swing 43@30=1.433s; summon 60@30=2.0s; lockdown 66@30=2.2s |
| watch | Hushed Watchman | 11 | not in the redrawn list | 4 | — | 111×92 | idle 32@10=3.2s; walk 12@8=1.5s; attack 64@30=2.133s; die 53@20=2.65s; reel 13@30=0.433s; lantern 73@30=2.433s |
| watch_1 | Hushed Watchman | 11 | not in the redrawn list | 4 | — | 111×92 | idle 32@10=3.2s; walk 12@8=1.5s; attack 64@30=2.133s; die 53@20=2.65s; reel 13@30=0.433s; lantern 73@30=2.433s |
| wolf | Fog Wolf | 9 | old, NOT SHOWN (drawn as wolf4) | 2 | front & back mirrored for the left | 122×72 | idle 36@15=2.4s; walk 12@16=0.75s; attack 46@30=1.533s; die 43@30=1.433s; reel 15@30=0.5s |
| wolf4 |  | as wolf: 9 | redrawn (new rules) | 4 | — | 90×53 | idle 36@15=2.4s; walk 12@16=0.75s; attack 46@30=1.533s; die 43@30=1.433s; reel 15@30=0.5s |
| wsboss | boss: The Warped Wordsmith | final | not in the redrawn list | 8 | — | 181×187 | idle 72@15=4.8s; walk 1@1=1.0s; attack 2@30=0.067s; reel 13@30=0.433s; charge 88@30=2.933s; wheel 23@30=0.767s; gore 64@30=2.133s; stomp 61@30=2.033s; winded 97@30=3.233s; power 103@30=3.433s; flame 139@30=4.633s; frost 103@30=3.433s; lightning 133@30=4.433s; poison 157@30=5.233s; fall 163@30=5.433s; foot 72@15=4.8s; hailstorm 70@30=2.333s; spent 91@30=3.033s; death 118@30=3.933s |
| xbow | Crossbowman | 19 | not in the redrawn list | 4 | — | 67×86 | idle 24@10=2.4s; walk 12@20=0.6s; attack 64@30=2.133s; die 53@20=2.65s; reel 13@30=0.433s; plant 25@30=0.833s; reload 67@30=2.233s |
