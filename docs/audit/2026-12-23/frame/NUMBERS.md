# The frame: what it costs, before and after (23 Dec 2026)

Before: 72fd99b79. After: branch fix/frame-cost. Measured by `--only=framecost` (check_frame_cost.gd) on a watched copy of the game
(`tools/frame_cost_copy.py <dir> --watch [--rev=<commit>]`: a stopwatch round every _process, _physics_process and _draw).

**How to read it.** Phone size, touch, the level select's Warrior of that floor. FIGHT: 35 of the floor's monsters woken round him, none
can die, he strikes. BOSS: at half his life. WALK: to and fro down an empty stretch, every monster taken off the floor. Each number is
the middle one of three runs of 45 frames, old and new running side by side, three at a time on four cores. This machine is slow and
draws in software: read the SHARE that went, not the milliseconds; single functions swing by a few ms from run to run (fx.gd, for one,
was not touched and shows both up and down). COMMANDS are the rectangles sent (Godot's own count of 2D objects). Godot does not count
pictures swapped: what lies on one picture goes to the screen together, so read the draw calls for it. The dice are not held still in these runs, so
a scene can differ a little from run to run (floor 5's fight, the commands). The 35 in a fight are the nearest of the floor's own: on floor 20 that lays
more royal shades at once than play would, so its marks (perils.gd) are dearer here than in the game.

## The table

| scene | script ms, before | after | draw calls, before | after | commands, before | after |
|---|---|---|---|---|---|---|
| floor 3, fight | 101.6 | **65.3** | 142 | **118** | 2706 | **2692** |
| floor 5, fight | 109.4 | **75.5** | 108 | **99** | 4047 | **2521** |
| floor 9, fight | 224.4 | **134.5** | 533 | **489** | 5981 | **5799** |
| floor 13, fight | 172.7 | **102.7** | 196 | **164** | 3125 | **2985** |
| floor 16, fight | 208.5 | **152.3** | 232 | **189** | 8517 | **8229** |
| floor 20, fight | 189.0 | **145.9** | 254 | **238** | 3684 | **3568** |
| floor 3, boss | 106.8 | **56.4** | 76 | **75** | 2470 | **2219** |
| floor 5, boss | 163.6 | **89.4** | 71 | **70** | 2322 | **2308** |
| floor 9, boss | 153.7 | **70.5** | 627 | **627** | 4111 | **3941** |
| floor 13, boss | 153.4 | **69.2** | 117 | **115** | 2620 | **2425** |
| floor 16, boss | 114.5 | **84.8** | 178 | **141** | 2392 | **2054** |
| floor 20, boss | 126.0 | **91.7** | 125 | **122** | 9306 | **9238** |
| floor 3, walk | 38.1 | **27.3** | 64 | **64** | 1936 | **1931** |
| floor 5, walk | 39.4 | **29.4** | 56 | **56** | 1797 | **1790** |
| floor 9, walk | 123.3 | **30.3** | 115 | **104** | 2648 | **2446** |
| floor 13, walk | 23.6 | **22.6** | 86 | **81** | 1580 | **1337** |
| floor 16, walk | 16.7 | **15.5** | 189 | **138** | 2356 | **1798** |
| floor 20, walk | 17.5 | **13.9** | 186 | **169** | 1796 | **1633** |

## What was mended

| mend | where | what for |
|---|---|---|
| rings and soft shadows drawn from one picture, in their old order; none outside the screen; a ring's dots worked out once | shadows.gd | draw calls: most of what went in the fights |
| the ground's still pictures: only those within 384 dots of the screen are sent | look.gd _near_now | draw calls and rectangles, walking too |
| one out of his sight: its picture is put right as it comes into sight, not every frame | monster.gd _show, sight.gd | script, for 230 to 440 of a floor's monsters |
| who is shut in: kept till a door is set, he changes room or it moves | monsters.gd _shut_fast | script (hero.gd _process), floors with doors |
| the melds' and words' rules ask how far, or whether there is a word at all, before anything dear | meldshigh_rules.gd, mh_bleed.gd, foe_words.gd and others | the same |
| the temple's keys looked for by name, not among everything standing on the floor, five times a frame; the quest pieces asked for once | quest_guard.gd, keybearers.gd, quest610.gd | script: floor 9 above all (hud, minimap and guard) |
| the words he holds, and the barrier's band on the life globe, worked out once | hud.gd | script, everywhere |
| warnings hold their dots while they lie still; none sent outside the screen | garden_warn.gd, act1/marks.gd | script, floor 16 |
| the painters' dice in one sum in place of four calls; floor 20's rime painted with cheaper pens | gp.gd, fx_looks.gd, rime_paint.gd | script, floors 11 to 20 |
| the ground's moving pictures asked by their pace | look.gd _run2 | script, floors 3 and 5 |

No switch: nothing is drawn or decided otherwise.

**Which should matter most on a phone.** For the script: monsters out of sight left alone, with the shut-in answers kept, since that cost ran
all the time in every fight and grew with the floor's size. For the picture: the shadows and rings from one picture, since each swap of
picture is dear on a phone. On floor 9 alone: the search through some 19,000 standing things, which ran while he only walked. (Judged from
the counts; no phone was measured.)

## Nothing changes to the eye: the proof

- 36 pictures (six floors, three scenes, two moments each; the clock and the dice held still by `--still`), old beside new:
  SAME 36, DIFFERENT 0, every dot; and the hero's place, the monsters' life and places and the next throw of the dice are the same too.
- Three boss fights whole (chained, princess, moth: `--only=bossprofile`, Warrior, the good player), old and new: the same report, line for line.
- Floor 5 played by the autopilot: "AUTORUN warrior floor 5 OK: 254 of 254 monsters, boss dead, 0 stalls". (The old game's run was cut off by its time limit.)
- `--only=shutsame`, floors 3 and 5: "SHUTSAME: 162981 calls, 0 different". `--only=questguard`: "119 checks, 0 wrong", old and new.
- The painters' dice: 300,000 throws, 0 different. The rime: 360 pictures, 0 different, 1075 ms before, 684 after.

## Still dear, and left alone

- monster.gd step, for every monster of the floor, asleep and far too: the dearest of all now (feat/hordes is at it). monsters.gd _part too: each one awake against
  every one on the floor.
- Floor 9: some 19,000 separate nodes stand on it, and they are most of its 490 to 630 draw calls, sheets taking turns as the trees are sorted by depth. Laying the pictures that stand together
  on ONE sheet would bring most; that is a baking job.
- perils.gd: floor 20's rime and the chanters' lightning on floor 9 (_draw_air, 15 to 24 ms with thirty bolts at once) are painted dot by dot, a rectangle a dot, up to 15,000 a frame. As small pictures they would nearly vanish.
- fx.gd (_process and _draw): the melds' painters each go through every monster of the floor.
- Seen by the way: check_boss_profile.gd:2659 (_born) fails once on a boss's danger with no "len", in the old game as in the new; only the check is touched.

## The 25 dearest functions (ms a frame of their own, before > after)

"0.0" can also mean: not among that run's 25 dearest. `times a frame`: fewest to most over the six floors, before.

### fight
| function | times a frame | fl. 3 | fl. 5 | fl. 9 | fl. 13 | fl. 16 | fl. 20 |
|---|---|---|---|---|---|---|---|
| monster.gd step | 139 to 478 | 18.9 > 14.3 | 20.3 > 19.5 | 33.5 > 24.9 | 44.9 > 27.0 | 48.5 > 33.0 | 15.5 > 14.3 |
| perils.gd _draw | 0 to 3 | 0.5 > 0.5 | 0.0 > 0.0 | 6.7 > 7.8 | 0.9 > 0.0 | 31.3 > 18.7 | 75.8 > 57.1 |
| hero.gd _process | 1 to 1 | 22.1 > 5.9 | 22.8 > 5.9 | 11.5 > 7.0 | 15.8 > 6.7 | 18.7 > 10.9 | 6.5 > 7.9 |
| hud.gd _draw | 1 to 1 | 8.4 > 4.5 | 9.0 > 4.9 | 46.3 > 7.0 | 9.9 > 4.4 | 9.2 > 7.0 | 8.9 > 5.5 |
| monster.gd _show | 139 to 478 | 7.3 > 2.3 | 7.5 > 2.6 | 11.6 > 4.6 | 17.3 > 3.8 | 20.3 > 3.8 | 5.8 > 3.7 |
| fx.gd _process | 2 to 2 | 6.5 > 6.4 | 6.3 > 7.2 | 12.2 > 15.4 | 17.4 > 11.8 | 17.8 > 16.5 | 5.6 > 6.2 |
| fx.gd _draw | 4 to 4 | 6.9 > 6.2 | 8.5 > 7.9 | 7.4 > 13.4 | 12.7 > 11.0 | 16.1 > 14.7 | 5.7 > 6.2 |
| perils.gd _process | 1 to 1 | 1.1 > 1.0 | 1.5 > 2.0 | 3.6 > 4.1 | 0.9 > 0.8 | 2.2 > 3.7 | 33.5 > 24.0 |
| quest_guard.gd _process | 0 to 1 | 1.6 > 0.0 | 1.7 > 0.0 | 29.3 > 0.0 | 0.0 > 0.0 | 0.7 > 0.0 | 0.5 > 0.0 |
| minimap.gd _draw | 1 to 1 | 2.0 > 1.4 | 2.3 > 1.5 | 15.6 > 2.4 | 2.0 > 2.4 | 3.4 > 1.8 | 3.1 > 1.6 |
| monster.gd _place | 139 to 478 | 6.1 > 2.1 | 6.2 > 2.3 | 2.9 > 2.2 | 5.3 > 3.0 | 6.0 > 6.3 | 1.3 > 1.2 |
| perils.gd _draw_air | 0 to 1 | 0.0 > 0.0 | 0.0 > 0.0 | 23.2 > 24.1 | 0.0 > 0.0 | 0.0 > 0.0 | 0.0 > 0.0 |
| monsters.gd _part | 1 to 1 | 3.1 > 3.5 | 1.2 > 1.5 | 2.5 > 2.5 | 9.6 > 6.1 | 4.1 > 3.6 | 1.4 > 2.0 |
| look.gd _see_through2 | 1 to 1 | 1.3 > 1.3 | 1.7 > 1.8 | 12.4 > 8.4 | 0.9 > 0.7 | 1.6 > 0.9 | 2.2 > 2.2 |
| sight.gd _process | 1 to 1 | 2.5 > 2.7 | 2.3 > 2.5 | 3.0 > 3.1 | 4.9 > 3.2 | 4.9 > 6.3 | 2.0 > 2.6 |
| monsters.gd _process | 1 to 1 | 1.8 > 1.6 | 1.7 > 2.2 | 2.9 > 2.7 | 3.6 > 3.2 | 4.9 > 4.5 | 1.2 > 1.2 |
| monster.gd _draw_over | 8 to 35 | 1.1 > 1.2 | 1.5 > 1.2 | 2.0 > 2.2 | 2.1 > 1.7 | 3.7 > 1.4 | 0.6 > 0.5 |
| monster.gd cut_lights | 139 to 478 | 0.8 > 0.8 | 0.8 > 1.0 | 1.2 > 1.2 | 1.5 > 1.0 | 1.0 > 1.9 | 0.3 > 0.4 |
| look.gd _run2 | 0 to 1 | 1.6 > 1.3 | 4.0 > 3.6 | 0.0 > 0.8 | 0.0 > 0.3 | 0.0 > 0.0 | 0.0 > 0.0 |
| touch.gd _process | 2 to 2 | 0.6 > 0.6 | 0.7 > 0.8 | 0.8 > 1.0 | 1.1 > 1.2 | 1.5 > 1.2 | 0.6 > 0.6 |
| monsters.gd _make_flow | 0 to 0 | 0.7 > 0.8 | 0.7 > 0.8 | 0.0 > 0.0 | 2.3 > 1.3 | 0.9 > 1.8 | 0.5 > 0.4 |
| shadows.gd _draw | 1 to 1 | 0.5 > 0.5 | 0.4 > 0.4 | 1.0 > 1.4 | 1.8 > 0.8 | 0.8 > 0.8 | 0.4 > 1.1 |
| prize_carry.gd _process | 1 to 1 | 0.6 > 0.4 | 0.6 > 0.6 | 1.4 > 0.4 | 0.9 > 0.7 | 1.0 > 0.8 | 0.3 > 0.0 |
| prize_carry.gd _draw | 1 to 1 | 0.5 > 0.4 | 0.5 > 0.4 | 0.6 > 0.4 | 0.9 > 0.6 | 1.7 > 1.4 | 0.3 > 0.0 |
| monster.gd _process | 139 to 478 | 0.5 > 0.6 | 0.5 > 0.6 | 0.8 > 0.7 | 1.2 > 0.8 | 0.9 > 1.0 | 0.5 > 0.4 |

### boss
| function | times a frame | fl. 3 | fl. 5 | fl. 9 | fl. 13 | fl. 16 | fl. 20 |
|---|---|---|---|---|---|---|---|
| monster.gd step | 139 to 478 | 19.0 > 13.0 | 29.3 > 21.5 | 22.6 > 17.6 | 42.8 > 20.6 | 32.3 > 24.8 | 11.2 > 11.2 |
| hero.gd _process | 1 to 1 | 25.5 > 5.4 | 36.7 > 6.7 | 8.4 > 5.2 | 16.1 > 5.1 | 12.9 > 5.6 | 7.6 > 5.3 |
| hud.gd _draw | 1 to 1 | 10.0 > 4.9 | 15.9 > 7.2 | 37.1 > 4.4 | 9.8 > 5.2 | 8.1 > 5.2 | 8.0 > 7.9 |
| monster.gd _show | 139 to 478 | 6.9 > 1.5 | 11.9 > 2.2 | 9.5 > 1.4 | 17.3 > 1.6 | 13.3 > 2.3 | 5.5 > 2.4 |
| fx.gd _process | 2 to 2 | 6.8 > 5.9 | 9.0 > 7.1 | 7.3 > 7.5 | 14.1 > 8.4 | 11.4 > 11.2 | 4.4 > 5.6 |
| fx.gd _draw | 3 to 4 | 6.6 > 5.7 | 9.3 > 8.8 | 6.8 > 5.8 | 11.6 > 6.5 | 5.6 > 5.1 | 4.4 > 6.0 |
| perils.gd _process | 0 to 1 | 0.0 > 0.0 | 0.0 > 0.3 | 1.0 > 1.1 | 0.0 > 0.0 | 0.4 > 0.7 | 35.9 > 31.6 |
| monster.gd _place | 139 to 478 | 6.9 > 1.8 | 10.4 > 2.8 | 3.0 > 2.0 | 5.5 > 2.6 | 4.6 > 3.1 | 1.5 > 1.1 |
| quest_guard.gd _process | 0 to 1 | 1.7 > 0.0 | 2.8 > 0.0 | 21.3 > 0.0 | 0.0 > 0.0 | 0.7 > 0.0 | 0.6 > 0.0 |
| minimap.gd _draw | 1 to 1 | 2.5 > 1.5 | 2.8 > 2.5 | 11.1 > 1.2 | 2.3 > 1.2 | 1.8 > 1.6 | 3.2 > 1.9 |
| sight.gd _process | 1 to 1 | 3.3 > 3.0 | 3.0 > 3.5 | 2.4 > 2.3 | 4.5 > 2.9 | 3.8 > 3.5 | 2.5 > 2.7 |
| perils.gd _draw | 0 to 3 | 0.0 > 0.0 | 0.0 > 0.0 | 2.5 > 2.6 | 3.2 > 1.4 | 0.0 > 0.0 | 13.2 > 3.5 |
| monsters.gd _process | 1 to 1 | 2.2 > 1.9 | 3.1 > 3.5 | 2.3 > 2.0 | 4.7 > 2.2 | 3.3 > 3.2 | 1.1 > 1.6 |
| look.gd _see_through2 | 1 to 1 | 1.6 > 1.7 | 2.3 > 1.4 | 7.8 > 6.4 | 1.0 > 0.8 | 1.0 > 1.1 | 1.0 > 0.8 |
| look.gd _run2 | 0 to 1 | 1.5 > 1.3 | 7.2 > 6.8 | 0.3 > 0.3 | 0.0 > 0.3 | 0.0 > 0.0 | 0.0 > 0.0 |
| touch.gd _process | 2 to 2 | 1.1 > 0.9 | 0.8 > 0.8 | 0.9 > 1.0 | 2.7 > 1.2 | 1.6 > 1.5 | 0.6 > 1.4 |
| monsters.gd _part | 0 to 1 | 0.0 > 0.0 | 0.0 > 0.0 | 0.0 > 0.0 | 3.1 > 1.8 | 2.5 > 2.5 | 0.0 > 0.0 |
| prize_carry.gd _process | 1 to 1 | 0.7 > 0.5 | 0.7 > 1.1 | 0.7 > 0.5 | 1.5 > 0.6 | 1.2 > 0.8 | 0.3 > 0.2 |
| monster.gd cut_lights | 139 to 478 | 0.7 > 0.7 | 0.8 > 1.1 | 0.9 > 0.9 | 0.8 > 1.0 | 0.9 > 1.3 | 0.4 > 0.5 |
| monsters.gd _make_flow | 0 to 0 | 0.8 > 0.8 | 1.5 > 1.3 | 0.6 > 0.5 | 0.5 > 0.4 | 0.9 > 0.9 | 0.2 > 0.2 |
| prize_carry.gd _draw | 1 to 1 | 0.6 > 0.4 | 1.2 > 0.3 | 0.6 > 0.4 | 0.9 > 0.5 | 1.0 > 0.7 | 0.3 > 0.4 |
| monster.gd _process | 139 to 478 | 0.5 > 0.6 | 0.6 > 1.3 | 0.6 > 0.6 | 1.0 > 0.7 | 0.9 > 0.9 | 0.3 > 0.4 |
| doors.gd _process | 0 to 1 | 0.5 > 0.4 | 1.5 > 1.0 | 0.0 > 0.0 | 0.7 > 0.6 | 0.0 > 0.3 | 0.0 > 0.0 |
| traps.gd _process | 0 to 1 | 0.0 > 0.0 | 0.0 > 0.4 | 0.6 > 0.7 | 1.0 > 0.7 | 0.0 > 0.0 | 0.4 > 1.2 |
| monsters.gd _fetch_lairs | 0 to 1 | 0.3 > 0.3 | 0.3 > 0.4 | 0.5 > 0.6 | 0.4 > 0.4 | 0.5 > 0.6 | 0.0 > 0.0 |

### walk
| function | times a frame | fl. 3 | fl. 5 | fl. 9 | fl. 13 | fl. 16 | fl. 20 |
|---|---|---|---|---|---|---|---|
| hud.gd _draw | 1 to 1 | 13.3 > 6.0 | 11.2 > 6.4 | 53.8 > 6.0 | 8.8 > 5.6 | 6.1 > 4.4 | 6.0 > 3.8 |
| quest_guard.gd _process | 1 to 1 | 2.3 > 0.1 | 2.3 > 0.1 | 29.7 > 0.1 | 0.2 > 0.1 | 0.3 > 0.1 | 0.4 > 0.1 |
| minimap.gd _draw | 1 to 1 | 2.1 > 2.7 | 3.5 > 2.4 | 16.2 > 1.6 | 1.5 > 1.8 | 1.5 > 1.3 | 1.3 > 1.1 |
| hero.gd _process | 1 to 1 | 3.9 > 4.0 | 3.6 > 4.0 | 4.4 > 4.8 | 2.7 > 3.5 | 2.7 > 2.6 | 2.7 > 2.4 |
| look.gd _see_through2 | 1 to 1 | 1.8 > 1.4 | 1.7 > 1.8 | 10.3 > 7.8 | 0.4 > 0.3 | 1.2 > 1.0 | 2.2 > 1.5 |
| sight.gd _process | 1 to 1 | 3.5 > 2.7 | 2.9 > 2.6 | 2.6 > 1.7 | 2.3 > 2.6 | 1.5 > 1.8 | 0.9 > 0.8 |
| fx.gd _process | 2 to 2 | 2.3 > 2.6 | 2.4 > 2.2 | 2.5 > 2.3 | 2.5 > 1.9 | 1.4 > 1.5 | 1.4 > 1.4 |
| look.gd _run2 | 0 to 1 | 2.3 > 2.0 | 7.3 > 5.9 | 0.4 > 0.4 | 0.8 > 0.4 | 0.0 > 0.0 | 0.0 > 0.0 |
| monsters.gd _make_flow | 0 to 0 | 2.0 > 1.1 | 1.4 > 0.9 | 1.0 > 1.8 | 1.5 > 1.8 | 0.7 > 0.8 | 0.4 > 0.4 |
| touch.gd _process | 2 to 2 | 0.1 > 0.8 | 0.1 > 0.1 | 0.1 > 0.1 | 1.1 > 0.3 | 0.1 > 0.2 | 0.2 > 0.4 |
| hud.gd _draw_plate | 2 to 2 | 0.2 > 0.2 | 0.2 > 0.2 | 0.2 > 0.2 | 0.2 > 0.1 | 0.2 > 0.1 | 0.1 > 0.1 |
| doors.gd _process | 1 to 1 | 0.2 > 0.2 | 0.3 > 0.3 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 |
| hud.gd _draw_dodge | 1 to 1 | 0.2 > 0.1 | 0.1 > 0.1 | 0.2 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 |
| hud.gd _draw_phrase | 2 to 2 | 0.1 > 0.8 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 |
| main.gd _process | 1 to 1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 |
| act1/quest610.gd _draw | 2 to 2 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 |
| traps.gd _process | 0 to 1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.2 > 0.1 | 0.1 > 0.7 | 0.0 > 0.0 | 0.1 > 0.1 |
| look.gd _stream_blocks | 0 to 1 | 0.0 > 0.0 | 0.0 > 0.0 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 |
| monsters.gd _process | 1 to 1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 |
| touch.gd _draw_screen | 0 to 1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.0 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 |
| traps.gd _draw | 0 to 1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.0 > 0.0 | 0.1 > 0.1 |
| shadows.gd _draw | 1 to 1 | 0.0 > 0.0 | 0.0 > 0.0 | 0.1 > 0.0 | 0.0 > 0.0 | 0.0 > 0.1 | 0.0 > 0.0 |
| look.gd _process | 0 to 1 | 0.1 > 0.1 | 0.1 > 0.1 | 0.0 > 0.1 | 0.0 > 0.1 | 0.0 > 0.1 | 0.0 > 0.1 |
| act1/quest610.gd _process | 0 to 3 | 0.0 > 0.0 | 0.0 > 0.0 | 0.1 > 0.1 | 0.0 > 0.0 | 0.0 > 0.0 | 0.0 > 0.0 |
| hero.gd _draw_lights | 0 to 1 | 0.0 > 0.0 | 0.0 > 0.0 | 0.0 > 0.0 | 0.0 > 0.0 | 0.0 > 0.0 | 0.0 > 0.0 |

## Draw calls by node, before

The frame held still, what each kind of node has drawn taken away in turn. "of @Node2D..." are the place's ground pictures (look.gd).
Not taken: floor 9's boss and walk, floors 13 and 16 walking, floor 20 (the count was cut short there).

```
NODES floor 3 fight | held still: draw calls 138, commands 3702
    Sprite2D (of monster.gd)                               35 nodes     30 draw calls      35 commands
    shadows.gd                                              1 nodes     25 draw calls     298 commands
    Sprite2D (of stands.gd)                                74 nodes     18 draw calls      29 commands
    perils.gd                                               1 nodes      7 draw calls      20 commands
    Sprite2D (of @Node2D@5915)                             17 nodes      4 draw calls      11 commands
    Node2D (of monster.gd)                                 70 nodes      3 draw calls     193 commands
NODES floor 3 boss | held still: draw calls 85, commands 2122
    Sprite2D (of stands.gd)                               118 nodes     17 draw calls      84 commands
    Node2D (of fx.gd)                                       4 nodes      6 draw calls     317 commands
    Sprite2D (of @Node2D@9982)                             27 nodes      4 draw calls      13 commands
    Node2D (of monster.gd)                                  3 nodes      4 draw calls      49 commands
    monster.gd                                              1 nodes      3 draw calls      50 commands
    Sprite2D (of hero.gd)                                   3 nodes      3 draw calls       3 commands
NODES floor 3 walk | held still: draw calls 69, commands 1933
    Sprite2D (of stands.gd)                                83 nodes     16 draw calls      39 commands
    Node2D (of hero.gd)                                     5 nodes      2 draw calls       0 commands
    Sprite2D (of hero.gd)                                   2 nodes      2 draw calls       2 commands
    ColorRect (of @CanvasLayer@37)                          2 nodes      2 draw calls      -2 commands
    Sprite2D (of @Node2D@14247)                            21 nodes      2 draw calls       9 commands
    shadows.gd                                              1 nodes      2 draw calls       1 commands
NODES floor 16 fight | held still: draw calls 236, commands 5823
    Node2D (of @Node2D@15815)                              18 nodes     81 draw calls     571 commands
    Sprite2D (of stands.gd)                               378 nodes     39 draw calls      52 commands
    Sprite2D (of monster.gd)                               36 nodes     38 draw calls      40 commands
    shadows.gd                                              1 nodes     19 draw calls     273 commands
    Node2D (of fx.gd)                                       4 nodes     13 draw calls    2429 commands
    Node2D (of monster.gd)                                 72 nodes      8 draw calls     159 commands
NODES floor 16 boss | held still: draw calls 170, commands 2063
    Node2D (of @Node2D@18309)                              18 nodes     96 draw calls     621 commands
    Sprite2D (of monster.gd)                                8 nodes      9 draw calls       8 commands
    Sprite2D (of stands.gd)                               363 nodes      9 draw calls      31 commands
    Node2D (of monster.gd)                                 16 nodes      4 draw calls      10 commands
    Sprite2D (of @Node2D@18756)                            39 nodes      3 draw calls       6 commands
    shadows.gd                                              1 nodes      3 draw calls      46 commands
NODES floor 5 fight | held still: draw calls 104, commands 3760
    Sprite2D (of monster.gd)                               35 nodes     23 draw calls      31 commands
    Sprite2D (of stands.gd)                                52 nodes     17 draw calls      30 commands
    Node2D (of fx.gd)                                       4 nodes     10 draw calls    1710 commands
    Node2D (of monster.gd)                                 70 nodes      5 draw calls     224 commands
    shadows.gd                                              1 nodes      3 draw calls      85 commands
    Sprite2D (of @Node2D@6334)                             19 nodes      2 draw calls       3 commands
NODES floor 5 boss | held still: draw calls 99, commands 1999
    Sprite2D (of stands.gd)                                74 nodes     37 draw calls      41 commands
    Node2D (of monster.gd)                                  6 nodes      4 draw calls      19 commands
    Sprite2D (of monster.gd)                                3 nodes      4 draw calls      -1 commands
    Sprite2D (of @Node2D@10816)                            19 nodes      2 draw calls       8 commands
    Sprite2D (of hero.gd)                                   2 nodes      2 draw calls      -2 commands
    shadows.gd                                              1 nodes      2 draw calls      26 commands
NODES floor 5 walk | held still: draw calls 69, commands 1546
    Sprite2D (of stands.gd)                                49 nodes     14 draw calls      48 commands
    Sprite2D (of @Node2D@15487)                            21 nodes      4 draw calls       9 commands
    Node2D (of hero.gd)                                     5 nodes      2 draw calls       4 commands
    Sprite2D (of hero.gd)                                   2 nodes      2 draw calls      -2 commands
    ColorRect (of @CanvasLayer@37)                          2 nodes      2 draw calls       2 commands
    shadows.gd                                              1 nodes      2 draw calls      -3 commands
NODES floor 13 fight | held still: draw calls 205, commands 3945
    Node2D (of @Node2D@17234)                              63 nodes     50 draw calls     445 commands
    Sprite2D (of monster.gd)                               42 nodes     41 draw calls      42 commands
    shadows.gd                                              1 nodes     35 draw calls     399 commands
    Sprite2D (of stands.gd)                               145 nodes     19 draw calls      37 commands
    Sprite2D (of @Node2D@17234)                            50 nodes     14 draw calls       7 commands
    Node2D (of fx.gd)                                       4 nodes      8 draw calls    1285 commands
NODES floor 13 boss | held still: draw calls 118, commands 2207
    Node2D (of @Node2D@19244)                              63 nodes     31 draw calls     378 commands
    Sprite2D (of stands.gd)                               119 nodes     12 draw calls      21 commands
    Node2D (of monster.gd)                                  4 nodes      8 draw calls      10 commands
    Sprite2D (of @Node2D@19488)                            21 nodes      5 draw calls      11 commands
    perils.gd                                               1 nodes      5 draw calls     437 commands
    Sprite2D (of monster.gd)                                2 nodes      3 draw calls       2 commands
NODES floor 9 fight | held still: draw calls 622, commands 6194
    Node2D (of stands.gd)                                10580 nodes    281 draw calls    1336 commands
    Sprite2D (of stands.gd)                              8796 nodes    184 draw calls     396 commands
    Sprite2D (of monster.gd)                               36 nodes     45 draw calls      36 commands
    shadows.gd                                              1 nodes     45 draw calls     569 commands
    Node2D (of @Node2D@3324)                               76 nodes     31 draw calls     318 commands
    Node2D (of monster.gd)                                 72 nodes     15 draw calls     338 commands
```
