SMALL FAULTS OF THE LIVE GAME, FOUND ON THE WAY: ONE READY COMMIT
================================================================
Branch: fix/small-mends. Start: 72fd99b79d188b263d8a9ab0dac1c7d662820dc4 (the game as it goes out tonight).

AIM: one commit whose ONLY parent is 72fd99b79, without docs and films, that mends real faults of the live game and changes nothing of how it looks, so that it can go out in an evening's update after its checks. Nothing behind a switch unless you think it may be wrong; no new feature, no taste.

A. KNOWN. Each: find it at the source, make it happen once before you mend it, mend it, show that it no longer happens. What you cannot make happen, say so and mend it only if the code shows it plainly.
1. THE BRAWLER CRASHES THE GAME now and then: his old look is drawn after it was freed. A guard is in godot/scripts/brawler_look.gd on feat/hordes 29f8a6066530eb54712d9ace3f36d5c127161ba8. Is the same kind of thing possible with another hero's look, a companion, a turret, the Golem?
2. GOING HOME can crash: the floor is freed while the waypoint's own code still runs. Mended on feat/one-floor-runs 73e3485e2b5bced726be374f1dccad068f56f777. Look for the same pattern everywhere a floor is left (door, delve, fall, retry, tower, town gate, start over).
3. THE SOUND TOUCHES 0 dB in a big fight and may crackle. A limiter on the master bus (ceiling -1 dB, soft), measured on three loud fights (floors 3, 12, 20) before and after with the recorded film's peak and loudness; the quiet parts must not become quieter or pump.
4. TERRIBLE ROAR: its 22 MB of pictures stay in memory for the whole floor once it was used.
5. A BOSS WAITING AT HIS WORK is thrown away when another scene begins (boss_cine.gd; mended on feat/side-arrivals-2 9e83960f14b63d820d57ef37fe963a48247ee982, `_aside`): can it happen in the live game, where the Headsman and the Chained One have entrances? If so, take it.
6. AFTER "FIGHT AGAIN" the Chained One has no picture for his first 3 to 5 frames; the Unfinished lies 1.5 tiles off his place.
7. FLOOR 3: "The way is clear" is said while the wall of fire still burns; it belongs to the moment the fire is out.
8. A PAUSE, the bag or the map opened in the middle of a scene lets go of the joystick: he stands still under a thumb that still pushes.
9. The mini Fleshmancer killed as he pours fire: the stream runs on without him to its end and still burns.
10. The checks that now fall into the Headsman's entrance and stop there (f2moves, check_cell_row_floor `_yard`, check_boss_door `_fight`, check_boss_profile, check_boss_hit; check_boss_deaths and check_boss_shapes wait only 12 s): let them wait for the scene's end. The missing .uid files of scene_safe.gd, check_scene_safe.gd, check_memory.gd.
Another helper (feat/all-entrances-2) is hunting a FREEZE that came in 3 of 18 runs of `--only=boss` on floors 16 and 17 as an entrance began. Do not look for it too; if his mend belongs into the live game I send it to you.

B. LOOK FOR MORE, by machine: all six heroes on all twenty floors, headless, 90 seconds each of a computer that walks, fights, uses every button, opens and shuts the bag, goes home and comes back, falls and gets up; four at a time at most. Collect every SCRIPT ERROR, every ERROR of the engine that is ours, every exit that is not clean and every stand-still of more than two seconds. Sort by how often; mend what is small and certain; the rest goes in the report with the line of the code. Use the checks there are (`--only=bughunt` and the like: godot/scripts/check_*.gd) before you write one.

CHECKS on the ready commit: the ones that touch what you changed; `--only=boss` for floors 2, 3, 6 and 9; the first screens of floors 1, 6, 11, 16 against 72fd99b79 dot for dot; a save from tonight's game is read and written the same. No whole unit suite: only tests/ files that name what you changed.

REPORT, first line exactly "MENDS: READY", with the ready commit's full sha (keep it on your branch as the second parent of a commit-tree commit: you can push only to your own branch), a line for each fault: made to happen? mended? how shown?; then what part B found; then what was not checked. Then end your turn.
