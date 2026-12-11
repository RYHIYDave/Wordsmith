# A floor's map laid new on each visit: the plan, and what is built

The queue card: "Lay a floor's map new on each visit (later)". His words, 3 Dec 2026, told the floors are made once, as the game is
built: “If the monsters and chests can be done easily that would be nice, then add the floors changing to the list for later”. The
monsters and chests part is in and live (`godot/scripts/shuffle_visit.gd`: the packs dealt anew, new kinds and new words each visit;
a chest's loot rolled as it opens). This is the other half: **the map itself laid anew each time he comes onto a floor.** On 11 Dec
2026 he asked for everything in the queue to be worked on.

Read as: each time he comes onto a floor, its rooms, halls and walls are another of the floor's layings, and the floor keeps its
name, its look, its fights, its boss and its story pieces. The rulebook already says so of a dungeon: “one long level of rooms, laid
fresh each time, ending in its boss’s hall” (`docs/gameplay/RULEBOOK.md`, Inside a dungeon).

Branch `build/floor-each-visit`, then `build/floor-each-visit-2` (floors 4 and 5). The switch (`main.gd NEW_FLOOR`) is ON at his yes to
the maps of floors 1 to 3, 11 Dec 2026: “Yes, on; keep going (Recommended)”; `--newfloor=0` turns it off for a run.

---

## 1. What stays fixed on every visit, and what changes

**Fixed (every laying has them, checked):**
- **The story set pieces.** Floor 1: the gate up to the town on the first room's wall (the stairwell and its cave-in are drawn for
  it), the fallen wordsmith with the Master Rune-stone. Floor 2: the gaoler's house he comes in by, the cell row (its two halls,
  eight cells and who is in each, the guard room, the turnkey and his warders, his gate and the vault key), the sealed vault that
  opens to the key. Floor 3: the lever's gate and its nook, the Stoker's way and arena, the furnace and its forge crank, the door out
  the back of the Chained One's hall. Floor 4: the diggers' breach, the room that locks. Floor 5: the temple's chained door, the two
  keybearers' ground, the cult's temple, the Fleshmancer's bone heaps, the cage up the shaft.
- **The bosses**: the same boss in his own hall with its gate, his life, blows and words as today's (the exporter keeps them, whatever
  the seed rolled: `tools/godot_export.ts`, "the boss as today"; his words then rolled each visit as they are now).
- **The quest rooms**: the guardians' lairs, the treasure vaults, the side crypt, the wing that ends in a treasure room, every waypoint,
  the stairwell's places in the boss's hall.
- **The longer floors' special places** (when their floors come in, part 6): the quarry's carvers' floor and spoil pit (6), the Ledge
  Road's three lookouts (7), Echo Canyon's second hollow (8), the chieftain's camp and the mist wolf's glade (9), the Colossus's stone,
  his jetty and the sunken shrine (10), each floor's strongholds and their halls.
- **The floor's kind of place and its look**: the King's Tomb, the prison's grounds at night, the black iron prison, and so on.

**What changes:** where the rooms are and how big each is, the halls between them, which way the floor runs from where he comes in to
the boss, where the set pieces sit along it, the chests, barrels and urns and the traps, the pillars and raised floors, where the packs
stand. With the deal that is already on, also which pack, of which kind, with which words.

## 2. How each floor keeps its theme and its size

- **The theme** is the map-maker's own: a laying is made by the same map-maker with the same switches the floor is made with today
  (floor 1 opened up, floor 2 longer with the cell row, floor 3 opened up and longer), only another seed. Its look is recorded by
  the same tools that recorded today's (`godot_looks.ts`, floor 2's companions, `godot_record.mjs`), so it is the same stone, light
  and dressing; nothing is drawn new.
- **The size and the fights**: each seed is screened before it is made (`tools/new_floor_screen.ts`), against today's floor:
  - the same pieces (set rooms, kinds of doors and gates, levers, boss, furnace, arena, cell row, waypoint, fallen wordsmith, stairwell);
  - the ground he may walk on within a fifth of today's; the monsters within a seventh; chests no fewer than today's less one;
  - everything reached on foot from where he comes in (every chest, lever, the boss's point, the waypoint, the stairwell's places);
  - not today's own floor.
  Of the seeds tried, 4 of 8 passed on floor 1 (the others had too few chests), 5 of 6 on floor 2 (one had no word-door), and 3 of
  40 on floor 3 (it is picky: its lever's gate and nook, the Stoker's way, the furnace and its chests are not on every seed).
- **The pay**: a laying's kills pay as the floor's do today (THE FLOOR'S PAY HELD is worked out against the same floor as today's).

## 3. How long laying a floor takes

Measured on this machine (a cloud computer, 4 cores, busy with other work while measured: a load of 25 to 35).

| | floor 1 | floor 2 | floor 3 |
|---|---|---|---|
| The game's map-maker (TypeScript, in node), one floor | 0.12 to 0.37 s | 0.10 to 0.40 s | 0.23 to 0.45 s |
| Its look painted and recorded (as the game is built) | 47 to 90 s (`godot_looks.ts`) | | 11 to 13 min (in a browser) |
| A whole laying made by `tools/godot_new_floors.mjs` (files, look, companions) | 2.5 to 3 min | 22 to 25 min (`godot_looks.ts` and 8 companion tools; the rock is the slow one) | 11 to 13 min |
| The Godot game laying a made laying (files read, look laid, monsters set): `--only=newfloor` | 0.9 to 1.7 s | 1.3 to 2.6 s | 0.5 to 1.0 s |

**On a phone**, if the map were made inside the game: GDScript does map-making work about **7 times slower** than the game's
TypeScript does in a browser (measured here on the same task, rooms carved and the floor flooded from 6 places, 40 times: 4.0 s
against 0.58 s). So the map alone would take about 1 to 3 s here, and on a phone, two to four times slower than this computer for
one core, **about 3 to 10 s before anything is drawn**. And then the look: today it is painted by the web game's own art code (some
300,000 lines in `src/art`, 42,000 in `src/render`) and recorded; that took 47 s to 12 min here. On a phone, in GDScript, a floor's
look would take minutes. That is what decides it.

## 4. Seeds: the floor stays the same while he is on it, and the save keeps it

- Each time he comes onto a floor the game already draws **the visit's own number** (`main.gd visit_seed`, for the packs' deal). The
  laying is picked by it too (`new_floor.gd choose`), mixed with the floor's name, among the floor's layings, **never the one he had
  the last time on that floor** while there is another.
- **While he is on the floor it does not change**: the laying is picked once, as he comes in, before any of its files are read
  (`main.gd _build`), and every file of the floor is then read by its name (`main.gd files_of`).
- **The save keeps it**: the save's `visit` carries the visit's number and now the laying's name (`save.gd`, `visit.layout`). A game
  brought back onto that floor lays the same laying, its packs dealt by the same number.
- As with the packs today, **leaving the floor and coming back is a new visit**: the town's stairs, the waypoint, falling and coming
  back. That is what he asked of the packs (“Can I get a different seed for a level if I die or leave it?”).

## 5. The two ways to build it

**A. Port the map-maker to GDScript and lay the map on the phone.**
- What it takes: the map-maker (`dungeon.ts` 3,045 lines; with `level.ts`, the open rooms, the longer floors, the cell row, heights,
  cut corners, traps, doors, ways and the open ground, about 9,200 lines), the spawning of monsters and loot, and above all **the
  floor's look**: every floor's look is painted by the web game's art and recorded; there is no painter of floors in the Godot game.
  Without porting the painters (hundreds of thousands of lines), a map laid on the phone has no look but the plain ground.
- Variety: endless. Disk: nothing more. Time on a phone: 3 to 10 s for the map, minutes for its look. Every rule kept in two
  languages that drift apart.

**B. Make N layings of each floor as the game is built, and pick one each visit.** (Recommended)
- What it takes: the tools that make today's floors, run for more seeds (`tools/godot_new_floors.mjs`); a list
  (`godot/assets/newfloor/layouts.json`); a few lines in the game to pick one and read its files (`new_floor.gd`, `main.gd files_of`).
  The look is the game's own, recorded as today's is.
- Variety: N maps a floor. With N = 4 and never the same twice running, he meets a different map every time he comes onto a floor,
  and all four within a few visits; with the packs, their kinds and their words dealt anew each visit as they already are, no two
  visits play the same.
- Disk: each laying is as big as the floor is today. Measured (the game's files, without the look's preview picture, which is for the
  eye only): floor 1 about 4.6 MB a laying, floor 2 about 8 MB, floor 3 about 2.4 to 2.9 MB (part 7 has each). All twenty floors today come
  to **216 MB**; the Prison's five 23 MB, the outdoor floors 6 to 20 the rest (the big ones 20 to 26 MB each: their ground pictures).
  So three more layings of every floor would add about 650 MB; of floors 1 to 5 alone, about 70 MB.
- Time on a phone: the same as coming onto the floor today; nothing more is made.

**Recommendation: B, pre-baked layings.** It keeps his approved looks exactly, costs nothing on the phone in time, and is built from
the tools that already make the floors. The cost is disk, and it is the thing to watch:
- **N = 4 for the Prison's floors (1 to 5)** (today's and three more: about 70 MB in all).
- **N = 2 or 3 for the big outdoor floors (6 to 20)**, or 4 once the looks are made smaller: the looks' JSON packs ten to twenty
  times smaller zipped (floor 1's 1.4 MB to 83 KB); a laying's own pictures are mostly the same pictures as today's, which could be
  kept once and shared. Neither is done here.
- More layings can be added to any floor at any time by running the tool again; the game picks up whatever the list holds.

## 6. What is built

- `godot/scripts/new_floor.gd`: the list, the pick (never the last laying while there is another), the name of a laying's files.
- `godot/scripts/main.gd`: `NEW_FLOOR` (a static var, on since 11 Dec 2026), `--newfloor=1` or `=0`; `files_of` gives the laying's name while it is on;
  `_build` picks the laying as he comes onto a floor, before the floor's files are read, and deals the packs by the same number.
- `godot/scripts/save.gd`: the laying's name kept with the visit; brought back, the same laying.
- `godot/scripts/night.gd`, `look.gd`: a laying's look takes the night and floor 2's own as today's floor does.
- `tools/godot_new_floors.mjs`: screens seeds (`tools/new_floor_screen.ts`) and makes each laying with the floor's own tools, under
  `<today's name>_n<k>`; writes the list. `tools/godot_export.ts`, `godot_looks.ts` take `WS_OUT_NAME`; `godot_record.mjs` takes
  `--name`, the map-maker's switches (`WS_OPEN_ROOMS`, `WS_LONGER`, `WS_LEVELS2`, `WS_CELL_ROW`) and a browser of the machine's own
  (`WS_CHROME`). The web game's debug handle has the map-maker's switches (`src/main.ts dbg.mapSwitches`) for the recorder.
- Floors 1, 2 and 3: three new layings each (part 7); floors 4 and 5: three each (part 7b).
- `godot/scripts/check_new_floor.gd`, `--only=newfloor`: the switch off is today exactly; each laying's files and pieces; the switch on,
  each floor come onto six times: another laying each time, the fixed pieces there and reached, no chest out of reach, the save.
- `tools/new_floor_sheet.py`: the sheet of a floor's layings side by side, for him.

## 7. Floors 1 to 3: the layings made, and the check

Made 11 Dec 2026 with `node tools/godot_new_floors.mjs <floor> --seeds ...`. Today's laying is first in each list and is untouched.
"Ground" is the tiles he may walk on; the size is the laying's own files and look (its preview picture left out).

| Floor | Laying | Seed | Map | Ground | Monsters | Chests | On disk | Made in |
|---|---|---|---|---|---|---|---|---|
| 1, the King's Tomb | `floor1v4` (today's) | 13 | 182 by 182 | | 100 | 7 | 4.6 MB | |
| | `floor1v4_n1` | 102 | 182 by 182 | 7,409 | 101 | 7 | 4.6 MB | 154 s |
| | `floor1v4_n2` | 103 | 193 by 193 | 7,825 | 96 | 9 | 4.7 MB | 154 s |
| | `floor1v4_n3` | 104 | 185 by 185 | 7,609 | 98 | 7 | 4.6 MB | 184 s |
| 2, the Headsman's Yard | `floor2v3` (today's) | 3 | 127 by 127 | | 248 | 2 | 7.9 MB | |
| | `floor2v3_n1` | 102 | 139 by 139 | 5,087 | 246 | 2 | 7.9 MB | 1,466 s |
| | `floor2v3_n2` | 103 | 143 by 143 | 4,836 | 218 | 2 | 8.0 MB | 1,296 s |
| | `floor2v3_n3` | 104 | 140 by 140 | 4,771 | 261 | 2 | 7.5 MB | 989 s |
| 3, the Chained One's Pit | `floor3v4` (today's) | 9 | 235 by 235 | | 253 | 7 | 3.0 MB | |
| | `floor3v4_n1` | 115 | 177 by 177 | 8,781 | 269 | 6 | 2.5 MB | 766 s |
| | `floor3v4_n2` | 132 | 212 by 212 | 8,708 | 282 | 6 | 2.7 MB | 656 s |
| | `floor3v4_n3` | 146 | 182 by 182 | 8,078 | 251 | 7 | 2.5 MB | 711 s |

The nine new layings add **45 MB** to the game (floor 1 14 MB, floor 2 23 MB, floor 3 8 MB). Floor 2's yard keeps its shape more than
the other two (the cell row along one side and the yard's courts are the floor's own plan); its wings, its chests' corner and its
boss's hall move. Floors 1 and 3 change all over.

**The check, `--only=newfloor`: 42 of 42 OK** (11 Dec 2026, on this branch):
- the switch off as committed; with it off, floors 1, 2 and 3 come onto twice each are today's exactly (the same files, look and tiles,
  no laying drawn);
- each floor has four layings, today's first; each laying has all its files and its look, the same pieces as today's floor (its set
  rooms, kinds of doors and gates, levers, boss, furnace, arena, cell row, waypoint, fallen wordsmith, stairwell), and tiles of its own;
- with it on, each floor come onto six times: never the same laying twice running, and all four layings met within the six visits on
  each floor; each time, he stands on ground, and from where he comes in (every door and gate as if open) he reaches the boss, the
  boss's point, the stairwell's places, the waypoint, the levers; on floor 1 the fallen wordsmith and the gate up to town; on floor 2
  the cell row and the turnkey; on floor 3 the Stoker, his arena's crank, the furnace and the door out the back; every chest; every
  monster (floor 2's prisoners in their cells, whose doors bang open as he comes, and its wall climbers, by the ground beside them);
- the save keeps the laying, and a game brought back onto the floor is laid the same, its packs dealt by the same number.

How long the game took to lay a made laying, as he comes onto it (this machine, busy): floor 1 0.9 to 1.7 s, floor 2 1.3 to 2.6 s,
floor 3 0.5 to 1.0 s; the same as today's floor takes.

**The pictures** (for him, before any yes): `newfloor/floor1_four_layings.png`, `floor2_four_layings.png`, `floor3_four_layings.png`
(each floor's four layings side by side, from above: where he comes in, the boss, the chests, the set rooms), and
`floor1_new.png`, `floor2_new.png`, `floor3_new.png` (a new laying of each floor in the game).

## 7b. Floors 4 and 5: the layings made, and the check

Made 11 Dec 2026 with `node tools/godot_new_floors.mjs 4 --seeds 105,106,107` and `... 5 --seeds 359,536,585`, each by the floor's own
two steps as floor 3's: `godot_export.ts` and the look recorded from the game in a browser (`godot_record.mjs`, `WS_OPEN_ROOMS=1
WS_LONGER=3,4,5`). The diggers' breach is laid on floor 4 by the Godot game itself from the layout's `breach` (diggers_breach.gd
lay_floor), the keybearers on floor 5 from its `keyGate` (key_gate.gd), as on today's floors.

| Floor | Laying | Seed | Map | Ground | Monsters | Chests | On disk | Made in |
|---|---|---|---|---|---|---|---|---|
| 4, the Ossuary | `floor4v4` (today's) | 2101 | 234 by 234 | 11,253 | 280 | 6 | | |
| | `floor4v4_n1` | 105 | 232 by 232 | 10,506 | 295 | 7 | 3.3 MB | 365 s |
| | `floor4v4_n2` | 106 | 239 by 239 | 10,218 | 273 | 5 | 3.2 MB | 317 s |
| | `floor4v4_n3` | 107 | 228 by 228 | 9,945 | 281 | 8 | 3.1 MB | 242 s |
| 5, the Fleshmancer's Lair | `floor5v4` (today's) | 1201 | 214 by 214 | 10,955 | 284 | 8 | | |
| | `floor5v4_n1` | 359 | 234 by 234 | 9,070 | 268 | 10 | 2.9 MB | 180 s |
| | `floor5v4_n2` | 536 | 236 by 236 | 9,957 | 290 | 10 | 3.0 MB | 212 s |
| | `floor5v4_n3` | 585 | 199 by 199 | 10,309 | 297 | 12 | 2.7 MB | 153 s |

The six new layings add **18.1 MB** to the game (floor 4 9.6 MB, floor 5 8.5 MB; their `.import` files a few KB more). With floors 1
to 3's 45 MB, the fifteen new layings of the Prison come to about 63 MB.

**The screen** (`tools/new_floor_screen.ts`) now holds floors 4 and 5's own pieces too: the breach's two rooms (its pass-by and gallery),
its mouth in its host's wall and the miners' strongbox; the rooms that lock; the keys the temple's door needs, the keybearers' ground
before it (`keyGate`), the bone heaps, the shaft's cage, the cave out of floor 4's boss's hall; every set room (the one that locks,
the lever's gated room, the breach's, the temple's) reached. Floor 4 is easy (13 of the first 20 seeds fit). Floor 5 is picky: the
map-maker lays a floor 5 again from the next seed until its temple's door has the keybearers' ground (`level.ts`), so neighbouring seeds
lay the same map (the tool now keeps only maps of their own); of about 33 maps of their own in some 420 seeds, 4 fit, most of the others
with a word-door that today's floor has not, or no room that locks.

**The check, `--only=newfloor`, now floors 1 to 5: 76 of 76 OK** (11 Dec 2026, on `build/floor-each-visit-2`; part 7 has floors 1 to
3's proofs, the same here); floors 4 and 5 added:
- with the switch off, each come onto twice is today's exactly;
- four layings each, today's first; each with its files, its look, the floor's pieces as today's (above) and tiles of its own;
- with it on, six visits each: never the same laying twice running; he stands on ground; reached on foot from where he comes in: the
  boss and his point, the waypoint, the lever, the room that locks and the lever's gated room; on floor 4 the diggers' breach laid (its
  pass-by and gallery, its mouth, the lesser fleshmancer at his heap, the miners' strongbox) and the cave out; on floor 5 the temple's
  chained door (2 keys) and every room of the temple, the two keybearers on their ground before it, the two bone heaps, the cage up
  the shaft; every chest; every monster;
- the save keeps the laying on every floor (floors 1 to 5 now, not floor 1 alone), and a game brought back onto it is laid the same,
  its tiles that laying's.

How long the game took to lay a made laying (this machine, busy): floor 4 1.1 to 1.4 s, floor 5 0.6 to 0.8 s.

**The pictures**: `newfloor/floor4_four_layings.png`, `floor5_four_layings.png` (with floor 4's strongbox and floor 5's keybearers,
heaps and shaft marked), and `floor4_new.png`, `floor5_new.png` (a new laying of each in the game).

## 7c. Floor 9: the layings made, and the check

Made 11 Dec 2026 on `build/floor9-layings` with `node tools/godot_new_floors.mjs 9 --seeds 601,1101,1701` (part 9's tools: the export,
the stronghold, the look and the stronghold's hall recorded in a browser). Seeds screened widely first (101 to 2001, every 100th): 13
of 20 fit; the others had two strongholds and two yards (today's one), no troll chieftain, or too few monsters. The three taken are maps
of their own (different sizes and tiles).

| Floor | Laying | Seed | Map | Ground | Monsters | Chests | On disk | Made in |
|---|---|---|---|---|---|---|---|---|
| 9, the Pinewood | `floor9` (today's) | 1 | 187 by 142 | | 347 | 3 | 27 MB | |
| | `floor9_n1` | 601 | 190 by 137 | 4,009 | 342 | 2 | 27.1 MB | 350 s |
| | `floor9_n2` | 1101 | 189 by 153 | 4,174 | 333 | 2 | 28.9 MB | 334 s |
| | `floor9_n3` | 1701 | 199 by 114 | 4,030 | 332 | 3 | 26.1 MB | 282 s |

The three came to **82 MB** unshrunk (the look's ground blocks most of it). **Packed** (part 10, `python3 tools/new_floor_pack.py floor9`,
after `build/floor-each-visit-3` was merged in): 81.8 MB to **21.8 MB** (`floor9_n1` 27.0 to 7.0 MB, 10 files the same as another's;
`floor9_n2` 28.8 to 7.9 MB, 2; `floor9_n3` 26.0 to 6.9 MB, 4), measured as the packing tool measures, before the `.webp.import` files.
Packed, the check is again 16 of 16 OK, each laying's line "packed", and every laying met in the game (`floor9_n1`, the one with
the most files kept once, laid in 0.80 s); the in-game picture of `floor9_n2` the same ground, stream, bridges and pines as before
packing.

**The check, `--only=newfloor --nffloors=9`: 16 of 16 OK** (11 Dec 2026). Floor 9 is now in the check (`check_new_floor.gd` FLOORS):
- with the switch off, come onto twice, today's exactly;
- four layings, today's first, each with its files, its land, its stronghold and the stronghold hall's look, the floor's pieces as
  today's, tiles of its own;
- with it on, six visits: never the same laying twice running, all four met; he stands on ground; reached on foot from where he comes
  in: the Hollow Stag, the waypoint, the chieftain's camp with the troll chieftain in it, the mist wolf's glade with the mist wolf in
  it, the stronghold's gate's foot, altar, guards' places and yard, and through its gate its hall from where he comes in to its fight;
  every chest; every monster;
- the save keeps the laying, and a game brought back onto it is laid the same.

How long the game took to lay a laying (this machine): 0.66 to 0.98 s.

**The pictures**: `docs/mockups/newfloor/floor9/floor9_four_layings.png` (the stronghold's gate, the side bosses with their camp and
glade marked; `tools/new_floor_sheet.py` now fits an open floor to its ground) and `floor9_new.png` (`floor9_n2` in the game).

## 8. What is left for the other floors
- **Floors 6 to 10** (the open ground): the tools are ready (part 9); their layings are to be made. Disk is the real question here:
  10 to 26 MB a laying.
- **Floors 11 to 20** (the city, the High City): the same, with their quest pieces (the jars, the captain, the songbird) in the screen.
- **The endless levels** are floors laid again: with the switch on they take a laying too (nothing more to do).
- **Making the looks smaller** before many layings go in: done, part 10.
- **His yes**: pictures first. The sheets and shots are in the scratchpad's `newfloor/`.

## 9. Floors 6 to 10: how an open floor's laying is made

Branch `build/floor-tools-outdoor` (from `build/floor-each-visit-2`): the tools only; no laying is made or listed there.

**One command a floor**, as for floors 1 to 5: `WS_CHROME=/usr/bin/google-chrome node tools/godot_new_floors.mjs <6 to 10> --seeds a,b,c`
(or `--count 3 --from 101`; `--screen` only says which seeds fit), the page built first (`node tools/build_to.mjs
dist/godot_rec.html`), then `godot --headless --path godot --import`. Each laying `<today's>_n<k>` is made by:

| Step | Tool | What it writes |
|---|---|---|
| its files | `godot_export.ts <seed> <N>` with `WS_OUT_NAME` | `assets/<name>/layout.json`, `monsters.json`, `ground.*`, `land.json` |
| its strongholds | `godot_holds.ts <seed>` with `WS_OUT_NAME` (only that floor; `act1/quest610.json` left alone) | `holds.json` (floor 7's eyrie's edge, floor 10's obelisks with it) |
| its boss's ground | `godot_boss_ground.ts <seed> <N>` with `WS_OUT_NAME`, where today's floor has a `boss.json` (not floor 9) | `boss.json` |
| its look | `godot_record.mjs <N> --seed <seed> --name <name>` | `looks/<name>*`, the ground in blocks `<name>_g_*`; floor 7's sky |
| each stronghold's hall | `godot_record.mjs <N> --seed <seed> --name <name> --hold <n>`, one for each of today's strongholds | `looks/<name>_hold<n>*` |

- **The switches** each floor is laid with, as today's (the tool gives them): 6 `WS_LONGER=6`, 7 `WS_LONGER=7`, 8 `WS_LONGER=8`, 10
  `WS_LONGER=10` (each with `WS_OUT_SUFFIX=v3`; 7, 8 and 10 bring the remade floors with them); 9 none. Today's: `floor6v3`,
  `floor7v3`, `floor8v3`, `floor9`, `floor10v3`.
- **Floor 7's lookouts**: its look is recorded with THE LOOKOUTS DRESSED (`WS_LOOKOUT_ART=1`: the recorder puts the page's
  `dbg.lookoutArt` on), under the laying's own name, with each lookout's view of the town below (`<name>_skyview<k>.png`,
  `<name>_skymist<k>.png`) and the sky (`<name>_sky.png`, `_skytown.png`). The game shows today's floor 7 dressed
  (`floor7v3_lookouts`, main.gd `look_of`); a laying has only that look, dressed, so `look_of` gives its own name and it is right.
- **Floor 9's lairs** (the chieftain's camp, the mist wolf's glade) are the map-maker's own with `F9_LAIRS` on (as it is in the
  game): laid, dressed and recorded with the rest.
- **Floor 10's stone and jetty**: the stone's middle and the landing in `layout.json` (`stone`, `landing`), the obelisks in
  `holds.json`, the Colossus's ground in `boss.json`: all by the steps above.
- **The same files as today's floor**: what today's has not is left out (`land.json` on floors 7 and 10, as before); what it has and
  the laying has not stops the tool.
- **The bosses and named ones as today's** (`godot_export.ts`, for any `WS_OUT_NAME` on floors 6 to 10): the boss, floor 6's
  Foreman, floor 9's troll chieftain and mist wolf keep every bit of today's record (words, life, blows, pay) but where each
  stands, his number, his pack and his rules' own `a1`. (Floor 9 is no longer floor: before this, its layings rolled a boss of
  their own.)
- **The screen** (`tools/new_floor_screen.ts`) lays today's floor again by its seed first, held to its tiles (the switches as it was
  made with), and asks of each seed, beside parts 2 and 7b: the same kind of ground, as many start, boss, side, lair and yard areas
  (the way's own as its size wants), as many strongholds and lookouts, the same named ones; and each reached on foot from where he
  comes in: **6** the carvers' floor with the Foreman in it, the spoil pit, the quarry's lookout; **7** the three lookouts; **8** the
  second hollow (the lair grown last); **9** the chieftain's camp with the troll chieftain in it, the mist wolf's glade with the mist
  wolf in it; **10** the landing, then from where he is set down on the jetty the stone's middle and far corners and the jetty's end,
  the Colossus by his stone, the way on, and the sunken shrine (the side area grown last); **every stronghold** its gate's foot, its
  altar, its guards' places, its yard, and through its gate its hall from where he comes in to where its fight stands. Today's
  seed passes everything on every floor but "today's floor itself". Seeds 101 to 105: floor 6 all five fit, each a map of its
  own; floor 7 all fit but 101 to 103 lay one map (as floor 5's, neighbouring seeds often lay the same map: the tool keeps one of
  each, so screen widely, `--count 3` takes 20 at a time); floor 8 all five one map; floor 9 101 to 103 fit, 104 and 105 have two
  strongholds (today's one); floor 10 all five fit.

- **Proved on one laying** (11 Dec 2026, not kept: the layings are made on `build/floor-each-visit-3`): `godot_new_floors.mjs 6 --seeds
  101` made `floor6v3_n1` in 296 s (its files 0.8 MB, its look and its stronghold's hall 9.9 MB), the boss and the Foreman as
  today's; the look "the same level" as its layout. In the game (`--newfloor=1`) the second visit to floor 6 laid it: its files, look
  and tiles the laying's, he on ground, its land with the quarry's places, its boss's ground, its hall's look, the Unfinished (life
  4,320) and the Foreman there; pictures at the start, the carvers' floor and the spoil pit, in the quarry's own look.

## 9b. Floor 8: the layings made, and the check

Made 11 Dec 2026 on `build/floor8-layings` with `WS_CHROME=/usr/bin/google-chrome node tools/godot_new_floors.mjs 8 --seeds 1000,1300,1400`
(seeds screened 100 apart, 200 to 1500: 12 of 14 fit, each a map of its own; 800 and 1500 too many monsters). The three nearest
today's size were kept. Their looks are NOT yet made smaller (the shrink, `build/floor-each-visit-3`, had not landed).

| Laying | Seed | Map | Ground | Monsters | Chests | The Cantor's hall (rx by ry, cells inside) | On disk | Made in |
|---|---|---|---|---|---|---|---|---|
| `floor8v3` (today's) | 1 | 329 by 259 | | 201 | 3 | 8 by 7, 443 | | |
| `floor8v3_n1` | 1000 | 313 by 263 | 3,102 | 215 | 4 | 8 by 7, 444 | 12.5 MB | 290 s |
| `floor8v3_n2` | 1300 | 338 by 210 | 2,990 | 205 | 3 | 8 by 7, 448 | 12.7 MB | 298 s |
| `floor8v3_n3` | 1400 | 311 by 272 | 3,017 | 199 | 3 | 8 by 7, 477 | 12.5 MB | 198 s |

The three added **37.7 MB** as made; packed (part 10, `python3 tools/new_floor_pack.py floor8v3`, merged from
`build/floor-each-visit-3`) they are **8.3 MB** (n1 2.90, n2 2.75, n3 2.64 MB; 5, 14 and 18 files the same as another laying's kept
once). Each keeps today's Cantor (his record, by the export) and his hall
as today's: the same kind and size of ground (`boss.json`), so the choir (boss_shapes.gd CANTOR) sets its four chanters on its rim as
on today's.

**The check, `--only=newfloor`, now floors 1 to 5 and 8** (`--nffloors=8` for floor 8 alone: **16 of 16 OK** as made; packed, **20 of 20 OK**, each new laying's line
"packed", 10 visits to lay all four, 462 to 636 ms). Floor 8 adds: each
laying's strongholds file, land, boss's ground and its stronghold's hall look; its land's kind and areas, its strongholds' number and
the Cantor's ground (kind, size) as today's; in the game, the Cantor in his ground, the second hollow, the stronghold's gate's foot,
altar, guards' places and yard, and through its gate its hall from where he comes in to where its fight stands, every chest and
monster, and laid in under 1.5 s (456 to 526 ms here). The visits now go on (up to 16) till every laying has been laid and looked at.

**The pictures**: `docs/mockups/newfloor/floor8/floor8_four_layings.png` (the sheet now shows an open floor's ground and the rock beside
it, not its whole box; the stronghold's gate and hall, the second hollow marked) and `floor8_new.png` (`floor8v3_n2` in the game, in
the canyon's own repainted look).

## 10. The layings packed small

Asked 11 Dec 2026 before floors 6 to 10 (his pick: “Yes, shrink, then 3 each (Recommended)”): store what is the same across a floor's
layings once, pack the rest tighter, the floors to look exactly the same. On `build/floor-each-visit-3`.

**What is done to a laying** (`tools/new_floor_pack.py`, every laying in `assets/newfloor/layouts.json` but today's; today's floors
and every other place are left exactly as they were):
- a file the same as one another laying of the floor already keeps (today's first, then the layings before it), byte for byte, or
  pixel for pixel for a picture, is not kept again: the laying's entry in the list says under `same` whose file is read in its place
  (`{"*/ground.png": "floor1v4", "looks/*_stair.png": "floor1v4_n1"}`);
- its data (`layout.json`, `monsters.json`, `ground.json`, `land.json`, and every `.json` of its look) zipped beside where it was:
  `<file>.json.gz` (`holds.json`, `boss.json` and `gate.json` are small and left plain);
- its pictures stored as lossless WebP beside where they were: `<file>.webp`, every pixel checked the same as it is written; the
  game imports it with the same settings as the `.png` (its `.webp.import`, made by Godot's import).

**How the game reads them**: `godot/scripts/packed.gd`. Every reader of a file a laying may have asks it as it would have asked
the file: `Packed.text(path)` for `FileAccess.get_file_as_string`, `Packed.has(path)` for `FileAccess.file_exists`, `Packed.pic(path)`
for `load` of a picture (`Packed.pic_path` for a load on another thread). Each tries the file itself first, so anything not packed is
read just as before; then `<file>.gz` (unzipped) or `<file>.webp`; then the file of the laying named under `same`. The readers asked
so: look.gd (the look and all its parts, the sky, the ground blocks), stairs.gd, ground_art.gd, floor_map.gd (the layout and
`land.json`), monsters.gd, climbers.gd, new_floor.gd, and main.gd where it reads the floor's files. The export takes the zipped files
too (`export_presets.cfg`: `include_filter="*.json.gz"` in all three presets).

**Converting a laying** (any floor, once it is made with `node tools/godot_new_floors.mjs <floor>` and its entry is in the list):
1. `python3 tools/new_floor_pack.py <today's name, e.g. floor6v3>` (no name: every floor in the list; run again, it packs only what is
   not packed yet, so a floor's new laying can be packed beside ones already packed);
2. `godot --headless --path godot --import` (the `.webp` pictures imported; commit their `.webp.import`, not `.uid` files);
3. `--only=newfloor`: each laying's line says “packed” (no plain `layout.json` nor `.png` look left), and every file it needs is found
   (as it is or packed). The sheet tool reads zipped layouts too.

**Smaller by** (floors 1 to 5, the fifteen new layings):

| | Before | After |
|---|---|---|
| In the repository (with their `.import` files) | 63.2 MB | 15.1 MB |
| In the app (data as stored, pictures as the textures Godot makes of them) | 52.6 MB | 21.0 MB |

In the app the data goes from 32.3 MB to 3.1 MB; the pictures from 20.3 MB to 18.0 MB, only by those stored once (Godot makes its own
texture of each picture, lossless WebP of its own, whether the file is a PNG or a WebP; a picture not the same as another's costs the
app as much as before). Most of what is left is the stairwell's sheet on floors 1 and 2 (some 1.7 MB a laying) and each laying's own
look sheet.

**The proof that the floors look the same** (11 Dec 2026, floors 1 to 5):
- *every picture, as the game loads it*: each of the 105 pictures packing took away, loaded now as the game loads it (its WebP, or the
  one it is the same as), is the same texture as the PNG's was, pixel for pixel (Godot's own images of the two compared);
- *every data file, as the game reads it*: each of the 99 `.json` files packing took away, read now through packed.gd, is the same
  text as the file was, byte for byte;
- *in-game pictures*: `--only=newfloor --shots=<dir> --nfsame=<dir>` (check_new_floor.gd): every laying of floors 1 to 5, today's
  too, laid by its own kept visit, the hero set down at its way in and at four rooms along its list, a picture at each after the
  same frames, the monsters held still and hidden, the screen's own pieces hidden: 100 pictures, taken twice before packing and
  once after. After packing 91 of the 100 are the same as a run before to the pixel; the other 9 differ as two runs before packing
  differ from each other (80 of 100 the same between the two): a monster that came in after the others were hidden, loot from a
  chest he stood by; two of the 9 are of today's floor 3, which packing does not touch. Floors, walls and everything of the look
  the same.

## 11. Floors 6 and 7: the layings made, and the check

Made 11 Dec 2026 on `build/floor-each-visit-3` with the tools of part 9 (`node tools/godot_new_floors.mjs 6 --count 3 --from 101`,
the same for 7), each packed by the tool as it finished (part 10). Floors 8, 9 and 10 are being made by other workers from this branch.

| Floor | Laying | Seed | Map | Ground | Monsters | Chests | On disk, packed (before) | Made in |
|---|---|---|---|---|---|---|---|---|
| 6, the Quarry | `floor6v3` (today's) | 1 | 223 by 134 | | | | | |
| | `floor6v3_n1` | 101 | 220 by 143 | 4,673 | 244 | 4 | 2.6 MB (10.9) | 191 s |
| | `floor6v3_n2` | 102 | 192 by 156 | 4,594 | 244 | 5 | 2.5 MB (10.5) | 215 s |
| | `floor6v3_n3` | 103 | 183 by 163 | 4,471 | 244 | 4 | 2.2 MB (10.4) | 180 s |
| 7, the Ledge Road | `floor7v3` (today's) | 1 | 419 by 245 | | | | | |
| | `floor7v3_n1` | 101 | 330 by 361 | 3,056 | 290 | 6 | 5.5 MB (19.9) | 370 s |
| | `floor7v3_n2` | 104 | 423 by 245 | 2,899 | 245 | 6 | 4.9 MB (19.0) | 333 s |
| | `floor7v3_n3` | 105 | 442 by 235 | 2,851 | 269 | 6 | 5.1 MB (19.2) | 427 s |

The six add **23.2 MB** to the repository with their `.import` files (packed: 22.4 MB of files where they were 90.0 MB; the table
leaves out the `.import` files) and **25.1 MB** to the app (data as stored, pictures as Godot's textures of them). On floor 6 every seed from 101 to
120 fit; on floor 7 seeds 101 to 103 lay one map, so 101, 104 and 105.

**The check, `--only=newfloor`, now every floor with layings in the list** (11 Dec 2026, floors 1 to 7: **106 of 106 OK**; floors 6 and 7 alone 31 of 31). For the open floors,
beside what parts 7 and 7b say of every floor:
- each laying's files and look, and every picture its look names (its sheets, its ground's blocks, floor 7's sky and the lookouts'
  views), each stronghold's hall's look; each laying packed;
- its pieces as today's: as many strongholds, its land of today's kind (floor 6's quarry with its carvers' floor, spoil pit and
  lookout), its boss's ground, floor 7's sky with three lookouts' views;
- in the game, six visits each: the boss (the Unfinished, the Queen) there and reached, the waypoint, each stronghold's gate and
  altar reached and its hall's look there, the boss's ground laid; floor 6's carvers' floor with the Foreman in it, the spoil pit and
  the quarry's lookout reached; floor 7's sky and its three lookouts' views; every chest and monster reached; the save keeps the
  laying. How long the game took to lay one: floor 6 0.44 to 0.50 s, floor 7 0.38 to 0.50 s.

**The pictures**: `newfloor/floor6_four_layings.png`, `floor7_four_layings.png` (the strongholds' gates and altars and the quarry's
places marked), and `floor6_new.png`, `floor7_new.png` (a new laying of each in the game).

## 12. Floor 10: three layings made, each with its own wide walkways

Branch `build/floor10-layings` (from `build/floor-tools-outdoor`, with `build/floor10-walkways` merged in: THE FEN'S WALKWAYS
REMADE, on; then `build/floor-each-visit-3`, the packing, merged in). The owner's words for floors 6 to 10, 11 Dec 2026: “Yes,
shrink, then 3 each (Recommended)”.

Made with `WS_CHROME=/opt/pw-browsers/chromium node tools/godot_new_floors.mjs 10 --seeds 1901,1001,1601`, then `--seeds 1301`.
The seeds were screened far apart (101, 401, 701, ... 2201: all eight fit, each a map of its own); those kept are the nearest to
today's shape (701 laid a 583 by 95 strip). Seed 1001 was made and taken out again: on one of its walkways (23), at a sharp bend,
the painted deck's far edge fell up to 0.8 tiles short of the ground (planks fanned out round the bend, leaving water-looking
notches he can walk on); seed 1301 was made in its place (`floor10v3_n4`; there is no `_n2`).

**Each laying has its own walkways**: `tools/godot_f10_walkways.ts` now takes a laying (`WS_OUT_NAME`, its seed) and the floor 10
tool runs it after the boss's ground, writing `assets/<name>/walkways.json` and `walkways/w<NN>.png`. Today's walkways made again by
it come out byte for byte the same. The game lays a laying's walkways from its own folder (f10_walkways.gd `lay(map, dir)`,
`dress`), reading them through packed.gd.

| Laying | Seed | Map | Ground | Monsters | Chests | Walkways | Made in | Unpacked | Packed |
|---|---|---|---|---|---|---|---|---|---|
| `floor10v3` (today's) | 1 | 512 by 214 | 2,426 | 228 | 5 | 33 | | | |
| `floor10v3_n1` | 1901 | 468 by 274 | 2,544 | 232 | 5 | 33 | 516 s | 26.4 MB | 6.6 MB |
| `floor10v3_n3` | 1601 | 458 by 298 | 2,464 | 217 | 4 | 33 | 283 s | 26.5 MB | 6.3 MB |
| `floor10v3_n4` | 1301 | 486 by 288 | 2,468 | 220 | 5 | 33 | 347 s | 26.7 MB | 6.2 MB |

(Sizes in the repository with their `.import` files; packing alone, without them: 79.6 MB to 18.4 MB.) **The three add 19.1 MB
packed (80.4 MB unpacked).** The packer (`tools/new_floor_pack.py`) now also packs a laying's own folder one level down (floor
10's `walkways/`).

**The check, `--only=newfloor`, now floors 1 to 5 and 10** (`--nffloors=10`: 16 of 16 OK, 11 Dec 2026, after packing). Floor 10's
own: with the switch off, today's; four layings, each with its files, look, strongholds' halls' looks, boss's ground and walkways
(every picture), each packed; six visits, each a laying other than the last, laid in 0.90 to 1.00 s; the map as laid (its layout's
tiles with its walkways' ground and water made over: `_laid`); he on ground; reached on foot: the waypoint, the landing, the
sunken shrine (the side area grown last), each stronghold's gate, altar and guards' places and, through its hall, its fight; from
where the landing sets him down on the jetty: the stone's middle, far corners, the jetty's end and the way on; the Colossus by his
stone (in the water, so not asked on foot); every chest and every other monster; its own 33 walkways laid and drawn; the save keeps
the laying and a game brought back lays it again.

**`--only=f10walk` takes a laying** (`--f10laying=floor10v3_n1`). Each laying's 33 walkways: every run by the hero (stick and path,
both ways) and by monsters of three sizes goes across, each at least 3.98 tiles wide. A few are marked WRONG for one thing only, a
point where the painted deck's edge lies 0.26 to 0.28 tiles from the ground's edge (the check allows 0.25): `_n1` 37 of 40
(walkways 07, 26, 29, the deck drawn short by a plank's end), `_n3` 39 of 40 and `_n4` 39 of 40 (one each, the deck drawn a little
wider than its ground). Seen in the pictures they do not show.

**The pictures**: `docs/mockups/newfloor/floor10/floor10_four_layings.png` (the four from above, with the walkways, the stone and
jetty, the landing, the strongholds' gates and the shrine marked: `tools/new_floor_sheet.py floor10v3`) and `floor10_new_ingame.png`
(`floor10v3_n1`, packed, in the game).
