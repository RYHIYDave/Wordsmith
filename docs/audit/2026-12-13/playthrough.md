# Launch audit, 13 Dec 2026: PLAYING IT THROUGH

Where the game breaks, sticks, stutters or errors. One of ten areas (`playthrough`). Base: `origin/main` 88f6d436 (the 12 Dec
evening update), Godot 4.7.2. Branch `audit/playthrough`, a report branch never merged: it adds `godot/scripts/audit/`,
`tools/audit/` and, in `main.gd`, only the routing of `--only=audit*` (and `audit_save` among the modes that save); the game runs
as main runs. Pictures and tables: `docs/audit/2026-12-13/playthrough/`.

How to read the grades: BLOCKER (a store would reject it, or it crashes, loses a save, stops progress, or looks broken to every
player in the first hour) / BAD (most players would notice) / WEAK (some would) / POLISH. Fix: S under an hour, M a few hours, L a
day or more.

## 1. THE TEN WORST

1. **Floor 7's boss, the Carrion Queen, needs 3.8 GB of picture memory: a phone will close the game in her fight.** Measured at
   the end of floor 7 in three runs (3,764, 3,778 and 3,810 MB; other floors' ends 300-600 MB); every run that fought her went to
   about 4 GB of process memory, and one was killed by the machine there. All 182 of her picture sheets are opened at once as he
   comes near her (2,542 MB uncompressed). BLOCKER, M, Build (+Art). [P1]
2. **A save cut short loses everything: hero, Lexicon, stash.** The one save file is written in place, without a spare; killed while
   writing (the game saves exactly as it is put away), the next start finds nothing and writes a new game over it. Tried: cut to
   half, the game started as a fresh install and 7 s later the file held a level 1 hero, Lexicon empty. BLOCKER, S, Build. [S1]
3. **Most boss fights need 1.0 to 1.8 GB of picture memory** (floor 19's King 1,809 MB, floor 17's Prince 1,696, floor 3's Chained
   One 1,515, floor 9's Stag 1,375, floor 13 1,259-1,390, floor 18 1,256, floor 4 1,143, floor 15 1,131, floor 8 1,076). Every
   picture in the game is stored uncompressed. On phones with 3-4 GB these fights risk the same close as floor 7. BAD, M-L,
   Build (+Art). [P1]
4. **Floor 10's walkways, the remade ones, still hold the hero at their mouths on two of four layings** unless the stick is
   pushed in a narrow band of angles (tried by hand: on `floor10v3_n3` held straight on and at -15/-30 degrees; on `_n4` held at
   +15, -15 and -30 degrees); the autopilot was held there 44 and 39 times. BAD, M, Build. [A1]
5. **Every new place takes seconds to load, and the picture freezes in it** (his "lags at every new screen"): 2.0 to 3.4 s a
   floor with the machine nearly quiet (up to 10.7 s busy), and within each load one frame of 1.3 s at the median of 76 loads, 5.5 s
   at worst. BAD, M, Build. [P3]
6. **The Tinkerer's figure on the gear screen plays three times too fast** (his "weird frame rate in the inventory screen"): her
   standing loop is made for 10 pictures a second and the gear screen plays every hero's at 30. Cause found; one line. BAD, S,
   Build. [F1]
7. **One hero at a time.** A new hero deletes the saved one (after a warning). With three heroes sold, a buyer must give up the one
   he has to play the one he bought. BAD, L, his decision. [S3]
8. **Floor 5 is the slowest place to run, and a boss's first sight hitches**: floor 5's frames take 3.3 times the town's and 1.5
   times floor 16's (which has more monsters alive), cause not traced; and frames of 258-679 ms beside floor 13's boss as his
   pictures open mid-fight. WEAK, M, Build. [P4, P2]
9. **The first thing a new player sees is the Godot engine's grey logo** for as long as the game loads (12 s here), before the
   studio's splash; the title at about 19 s. WEAK, S, Art + Build. [T1]
10. **Closing the app mid-floor undoes the floor**: back in town, and the floor laid anew, every monster back, a boss half-beaten
    whole again. WEAK, M, his decision. [S4]

## 2. Every finding

### 2.1 The autopilot through the game

140 floors played, 36,145 monsters killed: all six classes through floors 1 to 20, every laying of floors 1-10 at least once (most
twice or more), endless levels 1-10 for the Warrior and the Mage. The whole matrix (floor by
class, with the laying played): `playthrough/matrix.md`; every floor's line: `playthrough/floors.md`; frames by floor:
`playthrough/perf_by_floor.md`; every stall pictured: `playthrough/stalls_01.jpg` … `stalls_16.jpg` (each labelled with its run and picture name); the ones
named below also whole in `playthrough/key/`.

What the stalls were (each a place where he could get no nearer in 6 s, or struck 12 s without harm). Of the 183 pictures, 18 were
looked at whole, one by one (those named below and in section 4); the rest only as the contact sheets and through their log lines
(where he stood, what he went for, how often), grouped by place:

| # | What a player meets | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| A1 | **Floor 10's walkways (the remade ones) still hold him at their mouths on two of its four layings, unless the stick is pushed in a narrow band of angles.** The remade walkways were ON in these runs (`f10_walkways.gd:29` `F10_WALKWAYS := true`; the "off until his yes" comment over it is stale; my first report said off, wrongly). Tried by hand at each stall place, monsters near killed every frame, a held push for 3 s along the walkway and at 15 and 30 degrees either side: on `floor10v3_n3` at (31.45, 271.74), by the dead tree at the boardwalk's mouth, pushed straight on he went 0 tiles along it, at -15 and -30 degrees 0 and 0.14, at +15 and +30 degrees 11.7 and 3.1; on `floor10v3_n4` at (74.62, 230.26), at the island's corner post where the lower boardwalk meets it, straight on 8.8 tiles, at +15, -15 and -30 degrees 0 each, at +30 degrees 4.0. On `floor10v3` at (272.43, 47.18) he went on at every angle (2.1 to 10.6 tiles): that stall was the autopilot's. In play the autopilot was held there 44 times (`_n3`, Warrior; 5 times the Warlock) and 39 times (`_n4`, Ranger). His words of 11 Dec: “Fix the walkways in level 10. Too janky and too narrow, hard to navigate”. | `CHECK2 PUSH` lines (`--only=audit_checks2`, WS_CHECK=push), pictures `playthrough/key/push_floor10v3_n3_+0.jpg` (held straight on, the dead tree beside) and `push_floor10v3_n4_+15.jpg` (held at the corner post); the autopilot's `stall on floor 10` lines. What holds him at each (the fence's curve at the mouth, the tree, the post) not traced in the code. | BAD | M | Build |
| A3 | **Floor 18's Ladies-in-Waiting by the gallery's start: not reproduced.** In the Ranger's run his blows did them no harm for five minutes from beside the waypoint (18 stalls, 6 of 156 killed; the Tinkerer's vials too, 2 stalls). Tried again on its own: from the very same spot (13.40, 52.24) he took 870 of their 1,566 life in 12 s, and as much from a spot at the same distance on the far side; floor 18's map has no heights, so no ledge stops a shot in the rules. The "MISS" over them in the first picture is his own dodges of their blows (`hero.gd:2542-2560`), not his shots missing. The pack in the failed runs carried words (their icons over them; this visit's pack had none): which word, if any, kept them unharmed is not found. They do not come up to him: standing 20 s beside the waypoint, the living ones stayed 4.6-5.7 tiles off. | `CHECK2 LADIES` lines, pictures `playthrough/key/ladies_0.jpg`, `ladies_1.jpg`, `vain_ranger_f18_1.jpg`, `vain_tinkerer_f18_1.jpg`. | WEAK (not reproduced) | M | Build |
| A4 | **On one of floor 3's four layings the way to the boss runs through a sealed door that wants SWIFT.** On `floor3v4_n1` the furnace room, with the Stoker who carries the gear for the crank, lies behind a word door (room 19, at (115.5, 155.5)) that opens only to a blow carrying SWIFT. Played with FLAME and POISON in his attacks, he pulled the lever and then found the Chained One out of reach for the rest of the run (no gear, no crank). With SWIFT set, he broke the seal, took the gear, turned the crank and killed the Chained One in 266 s, the way out opening. A new player is not sure to have SWIFT by floor 3: the wordsmith's shelf draws 3 of the 6 first words, and floors 2-3 deal SWIFT to a monster on some layings only (floor2v3_n2, floor3v4, floor3v4_n2). He is held there until he has it, or until he leaves: the floor is laid anew on each visit, never the laying he had last (new_floor.gd). The seal says what it wants the first time it is seen from near (doors.gd:13-17). (The comment there says floor 3's seal is FLAME; the layings' own are FROST, SWIFT, FROST, FROST.) | `CHECK2 BOSS floor 3 laying floor3v4_n1: boss DEAD after 266 s` with SWIFT; the same laying without it: `out of reach on floor 3 ... Chained One at (159.5, 49.5)` every time (two runs); each laying's seal word from its `layout.json`; `assets/loot/items.json` `words.at`. | BAD | S (a word the floor itself deals, or the seal off the main way) | his decision, Build |
| A2 | **The other stalls looked at were the autopilot's own**, not a place a player would stick: chained rares it would not free from range ("Break the chains (E)"); floor 2's vault, whose key it never takes to the door; a ledge or a wall corner it walked into where a player sees the way round; a key against a wall corner it approached straight on (open tile, within reach from the open side: floor2v3 walk grid around (108, 19)); a boss set aside after one failed approach and the floor ended (section 4). | The pictures named; the rest by their log lines (`playthrough/floors.md`, the stall sheets); `check_autorun.gd` (E only within 2.2 tiles; the skip-then-quit rule). A stall not looked at whole may still hide a place a player sticks: see section 4. | - | - | - |

### 2.2 Errors in play

| # | What a player meets | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| E1 | **A shape of the Physician's operation goes undrawn for a frame** (floor 14). | `ERROR: Invalid polygon data, triangulation failed`, backtrace `ph_marks.gd:883 _laid` ← `:735 _operation` ← `:623 glow` ← `perils.gd:3024/3032`; once on floor 14 in each of five of the six floors-11-20 runs (Mage, Ranger, Tinkerer, Warlock, and the Warrior's, read before its log was written over). `playthrough/errors.md`. | POLISH | S | Build |
| E2 | **A red warning circle goes undrawn for a frame** (floor 6, the Unfinished's fight). | The same error at `perils.gd:1402`, the outer ring of a red warning circle (`draw_colored_polygon(_ring(...))`) whose shape could not be made; once (Tinkerer, floor 6). | POLISH | S | Build |

The known `monster.gd _land` error (`_move_cd[_move]` past its end) came up in none of these runs, nor any other script error of the
game's: `playthrough/errors.md` lists every error and warning line of every run, the machine's own (no sound card, no V-Sync) set
aside. (The autopilot's own `Lambda capture ... was freed`, from its key spot, is the check's, not the game's.)

### 2.3 Saves

| # | What a player meets | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| S1 | **A save cut short loses everything.** The game writes its one save file in place. If the app is killed while writing (the phone's battery dies; the phone closes the app just after it was put away, which is exactly when the game saves), the next start reads nothing: no hero, no Lexicon, no stash, no deaths; the game starts as a fresh install and its next save writes over what was left. | `save.gd:189-197` opens `user://wordsmith_save.json` for writing (truncating it) and writes it whole, with no temporary file and no backup; `save.gd:200-206` throws away any file that does not read whole (`{}`). Tried: the save cut to half its length (`tools/audit/run_saves.sh`, stage `cut`): `SAVEAUDIT cut file: read back NOTHING (a new game)`; 7 s later the file was 1,954 bytes, a level 1 hero, Lexicon `{}`, stash empty (it had been a level 12 hero with 4,321 gold, a stash piece and FROST in the Lexicon). It saves when put away (`main.gd:2984-2985`) and every 5 s (`main.gd:3124-3127`). | BLOCKER | S | Build |
| S2 | **A save from another save version is thrown away whole.** Any file whose `v` is not 1 reads as no save at all; the day the number is raised, every player loses everything. | `save.gd:18` `V := 1`; `save.gd:204` `int(d.get("v", 0)) != V` returns `{}`. Not happening today (V has been 1 throughout). | WEAK (a trap for later) | S | Build |
| S3 | **One hero at a time.** Starting a new hero deletes the saved one (after a warning: "Press CONFIRM again to start over. Your saved Warrior will be lost."). With three heroes sold at $2.99, a player who buys the Warlock must give up the hero they have to play him. | One save file holds one `run` (`save.gd:4`, `write`); `main.gd` `_title_picked` writes `Save.write(self, null)` before the new hero; the warning `title.gd:298`. | BAD | L | his decision, then Build |
| S4 | **Closing the app mid-floor puts him back in town, the floor laid anew.** Back down, it is another laying of the floor with new packs, and every monster killed before is alive again (a boss half-beaten starts over). The save writes the floor's laying and its number (`visit`) but it is used only if the first place laid after the start is that floor, which it never is for floors 2 to 20 (the game starts in town). | Stage `write`: floor 3 laid `floor3v4_n2`, seed 1360322960, 10 killed, saved (the file's `visit` holds both); stage `read`: back `in town at (15.5, 14.5)`, then floor 3 again: `laying floor3v4_n1, visit seed 1281158467 ... of the 10 killed before the app closed, 0 stand where they stood`; `main.gd:2178-2187` (`visit_keep` consumed by the first place laid), `save.gd` header "BACK: in his town". As the browser game did. | WEAK | M | his decision |

### 2.4 Frame rate

| # | What a player meets | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| F1 | **The Tinkerer on the gear screen plays her standing loop three times too fast** (his "the tinkerer frame rate is really weird in the inventory screen"). Her loop is a 60-picture flourish (the wrench twirled, the goggles down) made to play at 10 pictures a second (6 s); the gear screen plays every hero's loop at 30 a second, so hers goes round in 2 s. Every other hero's loop is made for 30, so only hers is wrong. | `assets/heroes/clips.json`: `tinkerer.idleFps` 10, every other class 30; in play `kit.gd:907` uses `idleFps`; the gear screen `inventory.gd:1739` uses `int(_t * 30.0) % n` for everyone. Measured (`--only=audit_doll`): on the gear screen her picture changed 64 times in 66 frames, indices running 4…59, 0…8 one a frame; in town in play it changed 29 times in 90 frames. Pictures: `playthrough/doll_tinkerer.png` (24 frames: the flourish rushing), `doll_warrior.png`. | BAD | S | Build |
| F2 | **Nothing caps the frame rate.** On a 90 or 120 Hz Android phone the game draws 90 or 120 frames a second for pictures that change 30 times a second: more heat and battery for nothing. (On an iPhone it stays at 60 at most: see "could not check".) | `project.godot` sets no `max_fps`; no `Engine.max_fps` anywhere in the game's scripts (searched); V-Sync is the default; the run printed `FPSAUDIT max_fps 0`. | WEAK | S | his decision (30 or 60), then Build |
| F3 | **Two melds' bits come thicker at 60 and 120 frames a second.** Hemlock's bubbles and Carapace's chips are rolled once per drawn frame, so a 60 Hz phone shows twice as many as a 30 Hz one, a 120 Hz phone four times. Looks only. | `fx_m52p_guard.gd:283` `if randf() < 0.3: bits.append(...)` and `fx_m52p_last110.gd:1575` `if randf() < 0.2:`, both inside `paint_floor_more()`, called from `draw_floor` every frame (`fx_m52kit.gd:312`). | POLISH | S | Build |

### 2.5 Speed, memory and loading

| # | What a player meets | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| P1 | **Floor 7's boss needs 3.8 GB of picture memory; most other bosses 1 to 1.8 GB.** Every picture of the game is kept uncompressed, and a boss's are opened as he is met; the Carrion Queen's figure opens all 182 of her sheets at once as he comes near (2,542 MB on their own). Picture memory at the end of floor 7, her dead: 3,764 MB (Mage), 3,810 (Warlock), 3,778 (Veteran); every run that fought her went to about 4 GB of process memory there (Ranger 4,315 MB) and the Warrior's run was killed by the machine at 4 GB just after. Beside each other boss for 8 s (`audit_scenes`): floor 19's King 1,809 MB, floor 17's Prince 1,696, floor 3's Chained One 1,515, floor 13's Scraper and Quill 1,259-1,390, floor 9's Stag 1,375, floor 18's Queen 1,256, floor 4's Amalgamation 1,143, floor 15's Censor 1,131, floor 8's Cantor 1,076, floor 2's Headsman 826, floor 11's Crier 767, floor 20's Moth 538-701, floor 12's Rat King 676, floor 6's Unfinished 599-608, floor 16's Princess 495, floor 5's Fleshmancer 457-483, floor 1's Warden 427-448, floor 10's Eye 429-434, floor 14's Physician 389; walking a floor 170-400 MB. A phone with 3 or 4 GB will close the game at floor 7's boss and may at the 1-1.8 GB ones. | The `AUDIT ... f7` lines (`playthrough/floors.md`, column "pictures MB at the end"); `playthrough/process_memory.log` (each run's memory, minute by minute); `SCENEAUDIT boss ...` lines. `baked_figure.gd:50-70`: a figure without `groups` in its JSON opens every sheet when near (the Queen, the Censor, the Chained One, the Cantor, the Stag, the Stoker, the Amalgamation, the Scraper, the Quill do; the Moth, the Unfinished's second form and the Twisted Wordsmith open theirs in groups). The counter read is Godot's `Performance.RENDER_TEXTURE_MEM_USED` (`audit_run.gd`, `audit_scenes.gd`); another helper reports that it reads about a third above the pictures' true size, which I did not check. Every `.png.import` sampled (400) has `compress/mode=0`. All the monsters' sheets come to 23,305 MB opened (the Moth 7,478 MB), counted from the PNGs' own sizes. Let go again after: 380 MB at the end of floor 8. | BLOCKER (floor 7); BAD (the rest) | M (the Queen into groups, as the Moth is) to L (compressed pictures for every figure) | Build, Art if sheets are redrawn smaller |
| P2 | **A hitch as a boss is first seen.** The first frames beside a boss are several times longer than the rest, his pictures being opened in the fight. | `floor13_boss`: a frame of 552 ms (Warrior) and 679 ms (Tinkerer) at its 2nd frame, against a median of 104-118 ms in the same fight on the same busy machine; 258 ms against 78 on the quieter one. Floor 1's Warden: 381 ms at frame 168 (median 90); quieter, 324 ms at frame 154 (median 67). (Each scene's frame 0 follows the check's own screenshot and is not counted.) Monsters' pictures are opened when first called up (`monsters.gd:235, 1012, 1022, 1090`; `holds.gd` wave: `BakedFigure.new` for a figure not yet open). | WEAK | M | Build |
| P3 | **Every new place takes seconds, and the picture freezes for part of it** (his "lags at literally every new screen"). Loading a floor took 2.0 to 3.4 s with the machine nearly quiet (1.9 to 10.7 s while it was busy), the town 1.6 s; within each load one frame lasts far longer than the rest: over 76 floor loads of the autopilot the longest frame was 1.34 s at the median and 5.5 s at worst (the frames either side 150-350 ms on that busy machine). | Quieter scene run (`Sq_warrior`): `load floor1: 2436 ms`, `floor5: 3163`, `floor6: 3399`, `floor10: 2870`, `floor11: 2270`, `floor13: 2456`, `floor16: 2450`, `floor20: 2039`, `camp: 1602`; the autopilot's `load` column (`playthrough/floors.md`) and its `_load` rows (`playthrough/perf_by_floor.md`). The place is built on the game's one thread (`main.gd` `go_to`). xvfb on a 4-core machine is not a phone: compare places, not with a phone. | BAD | M | Build |
| P4 | **Floor 5 is the slowest place in the game to run**: its frames take 3.3 times the town's and 1.5 times floor 16's, though floor 16 has 468 monsters alive to its 276, and it draws the least of any floor (48-96 draw calls). Something of floor 5's own costs time every frame. | Quieter scene run: median frame floor 5 112-140 ms (its game logic, Godot's `TIME_PROCESS`, 130-164 ms) against the town 36 (47), floor 16 76-86 (97-117), floor 13 78-91, floor 1 67-79, floor 20 45-51, the stronghold's fifth wave 68 (`Sq_warrior`, table in the log); the busy runs the same order (`S_warrior`, `S_tinkerer`). Not traced to its cause. | WEAK | M | Build |
| P5 | **Floor 10 holds by far the most things**: 13,124 nodes, against 1,196 to 6,312 elsewhere (the town 419). It is not slower for it on this machine (69-78 ms), but it is the floor most likely to be heavy on a weak phone. | `Sq_warrior`: nodes floor 10 13,124; floor 6 5,963; floor 5 4,597; floor 1 3,484; floors 11-20 1,196-2,443. | POLISH | M | Build |

### 2.6 The first start

| # | What a player meets | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| T1 | **The first thing a player sees is the Godot engine's logo**, grey, for as long as the game takes to load (12 s here), then the Hannar Manor Games splash, then the title (at about 19 s here). | `project.godot` has no `application/boot_splash/*`, so the engine's own splash shows; filmed: `playthrough/first_start_net.jpg` and `first_start_nonet.jpg` (a frame every 2 s, busy machine): the Godot logo 0-10 s, Hannar Manor 12-16 s, a blank purple frame at 18 s, the title from 20 s; filmed again on the quieter machine: the logo 0-12 s, the splash 12-17 s, the title from 19 s. | WEAK | S | Art (a boot picture), Build |

### 2.7 Outside this area (one line each)

- Words: the Tinkerer's gear screen says "NO WORD SLOTS UNTIL HIS RING IS LIT." of her (`playthrough/key/gear_screen_tinkerer.jpg`).


## 3. Checked and fine

- **The game's speed does not change with the frame rate.** The same scene at `--fixed-fps` 30, 60 and 120 for all six classes
  (`--only=audit_fps`, floor 1 laid from a fixed number): his walk 4.60 tiles a second at 60 and 120 and 4.50 at 30 (one frame lost
  as he sets off, 0.15 tiles); damage he deals a second and takes a second, and the Skeleton's wind-ups (12 or 13 in 20 s), within
  the dice at every rate; the Skeleton's chase 2.93-3.00 tiles a second at all three. Table: `playthrough/framerate.md`. In the
  code: no `_physics_process` in any of the 328 game scripts; searched for what goes by frames rather than time (the frame
  counters, an ease by a constant, a chance rolled each frame), the frame counters found are each a once-a-frame cache
  (`fx_melds3.gd:2707`, `monster.gd:2698`, `guide.gd:239`, `quest_guard.gd:248`, `fx_wakes.gd:250`), the eases by a constant are
  colour mixes, the chances rolled each frame are scaled by the time step (`fx.gd:440` `follow_shots`, called with `dt * 60`) or
  once a tenth of a second (`quest1115.gd:532`, `quest1620.gd:601`), but for the two in F3; the game's "hold" on a heavy blow runs
  on the wall clock (`fx.gd:404`). The search was by patterns, not a reading of every line.
- **A Ranger hits a monster right beside him.** Held still at 1.0, 1.5, 2, 3 and 4 tiles: 11.3-13.2 damage a second at each,
  1.5 hits a second every time; the Mage 13.7-17.2, a hit a second, at each (`--only=audit_range`).
- **Saves from earlier builds read back.** Saves written by main of 26 Nov (fc6ba01a) and 3 Dec (ceb32186), each with check_save's
  level 12 hero, read by today's game: level, experience, points, attributes, gold, gear and bag, spare words and set words,
  talents and weapon, the ring, furnace, Meldstone, the floors reached, the wordsmith's shelf, the stash and the Lexicon all back
  (3 Dec: 11 of 11; 26 Nov: 8 of 11, the 3 others being things that did not exist on 26 Nov: the muster roll's quest, so its
  quest line shows, and the town's cage, read as ridden, as `check_save.gd` says an older save is).
- **A save written and read back** (check_save's level 12 hero, `run_saves.sh` stages write/read): everything above, he in his town
  at its start, life and flasks full.
- **A Hardcore hero's fall**: the run is taken out of the save, the Lexicon (FROST), the stash and the count of the fallen (1) kept
  (`5_hardcore.txt`).
- **The cost of a save**: `Save.write` 1.95 ms (median of 30) with the stash empty, 3.48 ms with all 36 stash slots and 20 bag
  pieces full (41,578 bytes), on this machine; every 5 s, so no hitch from saving.
- **Starting a new hero over a saved one warns first** ("Press CONFIRM again to start over. Your saved Warrior will be lost.",
  `title.gd:298`, within 5 s).
- **Put away mid-fight** (read in the code): saved (`main.gd:2984-2985`) and, in a dungeon, the pause panel put up
  (`main.gd:2988-2991`), so he comes back to a held game, not a fight going on.
- **Long play** (`--only=audit_long`: 31 minutes of game time, town and floors 6-15 in turn, 15 town visits): the game's memory
  412 → 449 MB and flattening (445 by minute 21, 449 at 31), pictures 200 → 266 MB, nodes 404-424 and not climbing, no orphan
  nodes, objects 3,220 → 4,146 and flattening; the town's frame no slower at the end (median 52 ms at minute 31 against 77 at the
  start; the machine was shared). Not a leak. Table: `playthrough/long_play.md`.
- **A boss's pictures are let go after his floor**: 3,764 MB at the end of floor 7, 380 MB at the end of floor 8.
- **The first start without any network** is the same as with it (`first_start_nonet.jpg` against `first_start_net.jpg`): nothing
  waits on the network in this build. (The phone's shop and ads: see "could not check".)
- **The stronghold's fifth wave** (floor 6, a word laid, the door opened, wave 5 called, 450 frames of fight): median frame 68 ms
  against 64 walking floor 6 (quieter run; 96-98 against 81-87 busy); no frame over 4x the median; 6,264-6,383 nodes.
- **The gear screen's cost**: it doubles the draw calls (377 against 185 in town) but not the frame time (37 against 36 ms quieter;
  60 against 58 busy, Warrior; 72 against 64, Tinkerer). The game is held while it is up.
- **The town**: 404-424 nodes, 183-188 draw calls, the lightest place in the game (36 ms quieter); its load 1.6-2.6 s here.
- **Script errors in play**: across every autopilot run (see 2.2) the game itself logged only two kinds of error line, both a shape
  not drawn for a frame. The known `monster.gd _land` error (`_move_cd[_move]` past its end) did not come up once in the 140 floors
  played (36,145 monsters killed): so far as these runs show it is met only in the voices check.
- **The ways on**: of the 95 floors whose boss died where the way on was looked at, it was open on 90 and still opening on 5 (it
  was looked at 4 s after the last kill); none stayed shut (`playthrough/floors.md`, column "way on").


## 4. Could not check

- **A real phone.** Everything here ran on the computer build under xvfb with software drawing (llvmpipe) on a shared 4-core
  machine: frame times are for comparing places with each other, not what a phone shows. Whether a phone closes the game at a given
  picture memory (P1) is not tried on one; the memory itself is measured, and the phone build uses the same uncompressed pictures
  (`compress/mode=0` is per file, for every platform).
- **What frame rate the phones really run at.** Nothing in the project caps it (F2). An iPhone with a 120 Hz screen runs Godot at
  60 at most unless the app's Info.plist sets `CADisableMinimumFrameDurationOnPhone`, which `export_presets.cfg` (empty
  `additional_plist_content`) and `.github/workflows/ios.yml` (adds only the encryption and tracking lines) do not; an Android phone
  of 90 or 120 Hz may run at its screen's rate or the system's choice. Not measured on a device.
- **The app put away and brought back, or killed, live.** The game skips the pause on losing focus in any run with `--shots`
  (`main.gd:2988`), and every check needs `--shots`; read in the code only (section 3).
- **The first start's timing on a phone**, and the shop and ads at start-up with and without a network (Google Play billing and
  AdMob are added only in the phone builds' CI: `.github/workflows/android.yml:78-94`). The computer build waits on nothing.
- **Several heroes or save slots**: there are none to check (S3).
- **Deleting a hero** other than by starting a new one (or END RUN): there is no other way in the game.
- **Floor 10's boss, the Drowned Eye**, was killed only in an endless level (e10, on `floor10v3_n3`): in the story runs the
  autopilot did not work his fight (the obelisks' ward, his stone) and struck him in vain at full life (`vain_mage_f10_1.png`).
  Whether a player can is not shown here.
- **Floors 3, 4 and 5, every laying (settled after the first report)**: played one laying at a time by the level select's hero for
  floor 10, the autopilot going again whenever it gave up, up to 1,500 s: the boss killed and the way on opened on all twelve
  (floor 3: 368, 266, 567 and 402 s; floor 4: 348, 312, 295, 300 s; floor 5: 277, 220, 278, 289 s); `floor3v4_n1` only with SWIFT
  (A4). In the story runs these bosses were left alive by the five-minute cap, not by the floors.
- **The stalls not looked at whole** (165 of 183): judged from the contact sheets and their log lines only.
- **Some bosses were left alive by the autopilot's own rule, not the game**: after one failed approach it sets the last monster
  aside for 20 s, finds nothing else left, and ends the floor (`check_autorun.gd`, `pick == null and unreached == 0` → break):
  floor 5's Fleshmancer (endless e5, e7), floor 6's Unfinished (`floor6v3_n1`, two runs; the walk grid reaches him on all four
  layings: tools/audit, the BFS in section 5), and others marked "1 stall, boss alive" in the tables. Not findings.
- **The new hero's run past floor 2 for the Warrior and the Tinkerer** mostly ran out of its five minutes on the big floors (3, 4,
  5, 7-10) before reaching the boss: "time up" with a long way still to walk, not a stall. The level select's hero for floor 10
  (Mage, Ranger, Warlock, Veteran) shows those floors' bosses and ways.
- **Chained rares and floor 2's vault** are left by the autopilot (it presses E only from close, and never takes the vault key to its
  door): the High Priest and the Skeleton Champion "struck in vain" (`vain_mage_f2_1.png`, `vain_mage_f3_1.png` show "Break the
  chains (E)") and floor 2's vault Skeletons "out of reach". As designed.
- **The class melds** (build/class-melds) were not in these runs: they are on their own branch; "a crowd with big melds firing" was
  measured with main's melds (Chain Reaction, LIGHTNING with VOLATILE, in front of his Strike and Whirlwind) in the stronghold's
  fifth wave and every boss fight of the scene runs.
- **A quiet machine**: the first scene timings were taken with three or four other runs going; they were taken again with one
  other run going (`Sq_warrior`, the numbers quoted as "quieter"), never with none.
- **The Warrior's floors 11-20 full log** was written over by a second start of the same run (my queue's restart); its floor lines
  and pictures were kept (`floors_warrior.txt`), its error lines were read before (one triangulation line, ph_marks.gd:883).


## 5. How it was checked (to run it again)

Everything from the repository root on branch `audit/playthrough`, after `godot --headless --path godot --import` (about 35
minutes fresh). Each run has its own `XDG_DATA_HOME`; `OUT` is where runs go (default the session's scratchpad).

- **The autopilot with a frame recorder** (`godot/scripts/audit/audit_run.gd`, extending `check_autorun.gd`): one run
  `tools/audit/run_one.sh <name> <class> 30 --only=audit --trial=<N>` with `WS_AUTORUN_FROM`, `WS_AUTORUN_TO` (or
  `WS_AUTORUN_ENDLESS=10`), `WS_AUDIT_LAYS` (the layings, `python3 tools/audit/lays.py godot/assets/newfloor/layouts.json <i>`:
  laying `(i + floor) % 4`). Window `--phone=1266x585`, `--fixed-fps 30`, without `--touch`, xvfb, opengl3. Life of monsters x0.2,
  his blows never his own harm, his life filled each frame, five minutes of game a floor (check_autorun.gd's own rules). Added to
  the autopilot for these runs: a gear screen left up on its own is closed after a second (as a player presses DONE; without it
  the autopilot waits for ever on a held game); his aim taken from the nearest awake monster in sight while he attacks, as the
  phone's aim help gives it (without it his kit shoots at the nearest monster through walls, `kit.gd:226`, which no phone or pad
  player meets); a line per floor with its laying, monsters, boss, stalls, times, load, the way on and memory, and the frames
  written floor by floor to `perf_<class>.csv`.
  The runs made (`tools/audit/queue.sh <list>`, four at a time):
  - floors 1-10, a hero as he starts (`--trial=1`): Warrior (killed by the machine at 4 GB after floor 8; floors 9-10 again with
    `--trial=9`), Tinkerer;
  - floors 1-10, the level select's hero for floor 10 (`--trial=10`): Mage, Ranger, Warlock, Veteran (brawler);
  - floors 11-20, the level select's hero for floor 11: Warrior, Tinkerer, Mage, Warlock, Veteran, Ranger;
  - endless levels 1-10 from the hero for floor 20 (`WS_AUTORUN_ENDLESS=10 --trial=20`): Warrior, Mage.
  Kept but not counted: the first Ranger run (aimed through walls), the first Mage and Ranger runs with the aim set all the time
  (it held the Mage still), two floor-12 runs stopped on a held gear screen.
- **Summing up**: `python3 tools/audit/report_tables.py <runs> docs/audit/2026-12-13/playthrough` (matrix.md, floors.md,
  perf_by_floor.md, errors.md and the stall sheets; `summarize.py` is its first draft).
- **The frame rate**: `tools/audit/run_fps.sh warrior ranger mage warlock tinkerer brawler` (`--only=audit_fps` at 30, 60, 120);
  the close range: `--only=audit_range`.
- **Scenes and boss memory**: `run_one.sh S_<class> <class> 30 --only=audit_scenes --trial=11`; every other boss:
  `WS_SCENE_FLOORS=2,3,4,8,9,12,14,15,17,18,19`.
- **The gear-screen figure**: `run_one.sh doll_<class> <class> 30 --only=audit_doll`.
- **Saves**: `tools/audit/run_saves.sh` (write, read, cost, cut to half, Hardcore). Old builds: a worktree of main at fc6ba01a and at
  ceb32186, today's `.godot` copied in and imported, `--only=save_write` there, the file read by today's `--only=save_read`.
- **Long play**: `WS_LONG_MIN=30 WS_LONG_LEG=120 run_one.sh L_warrior warrior 30 --only=audit_long --trial=6`.
- **The first start**: `tools/audit/first_start.sh net` and `nonet` (the plain app, a fresh data folder, the screen filmed at 2 a
  second; `nonet` under `unshare -n`).
- **Process memory**: `tools/audit/rss_sampler.sh` (each run's resident memory a minute).
- **Bosses on the walk grid**: `python3 tools/audit/boss_reach.py <laying> ...`.
- **Picture sizes**: the PNG headers of `godot/assets/monsters/<figure>-N.png` (width x height x 4 bytes), and each figure's
  `<figure>.json` (`groups` present: opened in groups; absent: every sheet opened as he comes near, `baked_figure.gd:50-70`).

- **The follow-up checks** (`godot/scripts/audit/audit_checks2.gd`, `--only=audit_checks2`): the walkway pushes
  (`WS_CHECK=push WS_PUSH="floor10v3_n3:31.45:271.74:-1:0;floor10v3_n4:74.62:230.26:1:0;floor10v3:272.43:47.18:-1:0"`, Warrior,
  `--trial=10`); floor 18's Ladies (`WS_CHECK=ladies`, Ranger, `--trial=18`); every laying of floors 3, 4, 5 to its boss
  (`WS_CHECK=boss WS_BOSS_LAYS=3:floor3v4,...`, `--trial=10`, `WS_FRONT_WORDS=swift,fire` for floor 3's seals; a sealed door
  whose word he carries is struck as he comes within 2.2 tiles, by the game's own `doors.gd unseal`).
