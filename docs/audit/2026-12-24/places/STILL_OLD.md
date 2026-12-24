# What is still old on the new floors

Every floor walked from end to end with `--placesanew=all`, once as it is and once with the place itself hidden; what was then left in the picture
was looked at. The numbers are the pictures' in `still_old.png`. To see any floor again: `--only=allplaces --part=old --floor=N --placesanew=all`.
Files are under `godot/` unless they say otherwise.

no | floor | thing | drawn by | its picture's file, and what bakes it
---|---|---|---|---
1 | 6 to 10 | the strongholds, inside: walls, floor, slab, braziers | scripts/act1/holds.gd | assets/looks/floorNvX_hold0, _hold1 .png/.json
1 | 1 to 5, 11 to 20, endless levels only | the same halls again, behind the gates of 2 | scripts/act1/altar_rooms.gd | the same pictures (tools/godot_edge_halls.mjs)
2, 3 | 1 to 5, 11 to 20, endless levels only | the cult's gate at the map's edge: gatehouse, altar, braziers, banners, flagstones. Seen on 3 and 13 | scripts/act1/altar_rooms.gd | assets/altar_room/: front_<floor>_*.png, altar_, brazier_, banner_, flag_ (tools/godot_altar_room.ts)
4 | all 20 | the fallen wordsmith's body, searched and not | scripts/loot.gd (`_show_body`) | assets/loot/icons.png, `body`, `body:searched` (tools/godot_loot.ts)
5 | all 20 | gold in three sizes, the red orb | scripts/loot.gd | assets/loot/icons.png (tools/godot_loot.ts)
6 | all 20 | gear on the ground, and its name plates | scripts/loot.gd | assets/loot/icons.png (tools/godot_loot.ts)
7 | all 20 | the flask, the life globe, the small gold: the HUD's | scripts/hud.gd | tools/godot_hud.ts
8 | 6 to 10; any endless level | the altar of the words: its half of the gear screen and the word signs on it | scripts/inventory.gd | the word signs are the gear screen's own
9 | 2 | the dead in irons, the turnkey, his irons (the cells round them are new) | scripts/cell_row.gd | assets/monsters/irons8, turnkey8; assets/cellrow/irons_*.png (tools/godot_bake_cell_row_figs.ts)
10 | 19 | the knight-captain. A figure: he is whatever the Keep's own knight is, and will follow it when that is painted | scripts/act3/quest1620.gd | the figure of `kknight`
11, 13, 14 | 2, 6, 10, 19 | spikes and spike plates, small pictures cut from the old floor (12, floor 3's, are NEW: there to compare) | scripts/yard_anew, quarry_anew, fen_anew, keep_anew.gd (`small_pics`) | assets/looks/<laying>.png, keys in its `traps`
15 | 3 | the two pillars the Chained One hangs between, in his entrance | scripts/boss_cines/chained.gd | tools/bake_chained_entrance.ts
16 | 7 | the fields and the town seen through the tears in the cloud. Kept on purpose: the story's scene uses them | scripts/ledge_anew.gd | today's look of floor 7
17 | 10 | the mist at the far gate | scripts/act1/f10_gate.gd | assets/f10gate/ (tools/godot_f10_gate.ts)
18 | 12 | the muffled bell's name plate and its cyan rings (the bell itself is new) | scripts/act2/bells.gd, bells_any.gd; assets/bells
19 | 19 | the songbird's pieces and their green light | scripts/act3/quest1620.gd | not traced further
20 | 11 | what lies about in the Crier's entrance: fruit, papers, pots | scripts/boss_cines/crier.gd | assets/monsters/crier_entrance_props.json and its sheet

From the floors' own reports, not in the sheet: 15, the inklings' ink; 16, the shirt and needles of the Princess's entrance (scripts/boss_cines/princess.gd).

NOT OLD: chests, barrels, pots, waypoints, doors, levers, ways on, the strongholds' gates and altars on 6 to 10, the chandeliers of 4, the
nooses of 2, the great shards of 11 and the swans of 16 are all new. (They also show when the place is hidden, because they move.)

## Where they stand

In tiles, for each way a floor is laid. See one: `--only=allplaces --part=show --floor=N --laying=<laying> --at=x,y --placesanew=all`.

laying | the wordsmith's body (4) | the strongholds' gates, the hall is behind them (1) | old spikes, their first corner (11, 13, 14)
---|---|---|---
floor1v4 | 70.5,97.5 |  | 
floor1v4_n1 | 98.5,57.5 |  | 
floor1v4_n2 | 62.5,90.5 |  | 
floor1v4_n3 | 109.5,129.5 |  | 
floor2v3 | 70.5,56.5 |  | 113,66; 107,36
floor2v3_n1 | 83.5,67.5 |  | 62,56; 99,64
floor2v3_n2 | 90.5,69.5 |  | 130,58
floor2v3_n3 | 82.5,62.5 |  | 16,51
floor3v4 | 114.5,148.5 |  | 
floor3v4_n1 | 111.5,114.5 |  | 
floor3v4_n2 | 32.5,59.5 |  | 
floor3v4_n3 | 92.5,97.5 |  | 
floor4v4 | 56.5,160.5 |  | 
floor4v4_n1 | 119.5,92.5 |  | 
floor4v4_n2 | 109.5,149.5 |  | 
floor4v4_n3 | 128.5,160.5 |  | 
floor5v4 | 77.5,75.5 |  | 
floor5v4_n1 | 74.5,176.5 |  | 
floor5v4_n2 | 131.5,119.5 |  | 
floor5v4_n3 | 81.5,82.5 |  | 
floor6v3 | 91.5,71.5 | 75,40 | 119,85; 66,65; 43,84; 123,59; 112,83; 102,88
floor6v3_n1 | 96.5,77.5 | 36,47 | 95,83; 111,111; 52,67; 92,59; 113,91; 107,73
floor6v3_n2 | 57.5,84.5 | 47,32 | 92,56; 67,88; 71,83; 30,100; 66,102; 81,46
floor6v3_n3 | 57.5,70.5 | 75,18 | 57,29; 52,38; 74,50; 55,74; 37,58; 42,62
floor7v3 | 162.5,127.5 | 243,49 and 227,69 | 
floor7v3_n1 | 126.5,169.5 | 101,188 and 117,159 | 
floor7v3_n2 | 161.5,129.5 | 227,67 and 83,169 | 
floor7v3_n3 | 175.5,123.5 | 242,68 and 93,155 | 
floor8v3 | 143.5,151.5 | 73,52 | 
floor8v3_n1 | 113.5,133.5 | 41,18 | 
floor8v3_n2 | 139.5,64.5 | 243,144 | 
floor8v3_n3 | 141.5,159.5 | 172,206 | 
floor9 | 74.5,67.5 | 94,19 | 
floor9_n1 | 71.5,60.5 | 31,43 | 
floor9_n2 | 72.5,65.5 | 87,19 | 
floor9_n3 | 56.5,63.5 | 75,18 | 
floor10v3 | 161.5,77.5 | 281,35 and 100,78 | 77,175; 166,59; 36,193
floor10v3_n1 | 174.5,160.5 | 167,146 and 228,19 | 62,254; 175,162; 234,36
floor10v3_n3 | 228.5,206.5 | 270,40 and 89,228 | 62,252; 273,57
floor10v3_n4 | 203.5,162.5 | 144,183 and 283,26 | 182,183; 42,239
floor11 | 55.5,57.5 |  | 
floor12 | 92.5,39.5 |  | 
floor13 | 69.5,85.5 |  | 
floor14 | 81.5,118.5 |  | 
floor15 | 83.5,109.5 |  | 
floor16 | 42.5,55.5 |  | 
floor17 | 61.5,72.5 |  | 
floor18 | 67.5,37.5 |  | 
floor19v2 | 26.5,71.5 |  | 38,110; 38,113; 38,116
floor20 | 14.5,37.5 |  | 

The rest: 2, 3 the cult's gates are placed by chance at the edge of each endless level (`--only=altarrooms` shows two of them). 5, 6 wherever something dies or a chest is
opened. 9 floor2v3, the cells along the hall from 31,19 to 101,19 (`cellRow` in each laying's layout.json). 10 floor19v2 14.5,72.5. 15 floor3v4, behind the
Chained One at 120.5,220.5. 16 floor7v3, wherever the cloud is torn, from the road's edge and from the eyrie. 17 floor10v3, in front of the way on, by the
Unblinking Eye's stone at 339.5,31.5: assets/f10gate has its place. 19 floor19v2 55.5,23.5, before the throne. 18 seen on the walk; the quest sets it. 20 floor11, the square,
round 101.5,60.5, only while his entrance runs. 7 and 8 are on the screen, not in the world.

NOT LOOKED AT: the muffled bell where endless play sets it on floors other than 12 (assets/bells: it is today's picture there); the traps that throw darts
on 2 to 5; every laying's own strongholds inside (one was opened on each of 6 to 10; the hall is the same room).

WHERE A PAINTER GETS MOST FOR LEAST: 4, 5 and 6 (one sheet, every floor); then 1 with 2 (one hall and one gate, seen on all twenty in
endless play). Bright gold and the body's cyan stand out most on 14, 17, 18 and 19, the dark floors.
