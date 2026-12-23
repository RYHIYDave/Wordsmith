# FRIDAY'S UPDATE (25 December, evening): FIVE READY PIECES INTO ONE RELEASE COMMIT

You are on release/25-dec, made from ddda3a7a2285b80171074be372f72c6544bc6689 = Thursday's ready commit (five bosses' entrances). Tonight's update is its parent 33b8cc67855a2cfd0f33a42e49d4ba8f6f11b32e.
Join these five on it. Each is ONE clean commit with one parent, tested on its own; none has met the others yet. Take each as the difference to its own parent, without docs/ (never merge a branch: some hold films in their
history). The order below is the one I would take: small and certain first, the big one last.

1. THE MENDS          59e54f730894a73ba8bf595c976bd2ee500245da   (fix/small-mends)        36 files: crashes, a freed look, the sound limiter, the stick kept through a pause
2. THE LIGHTER FRAME  fb28f18a3147229bf5b622958c7d71823e1158c8   (fix/frame-cost)         30 files: 23 to 41% less script a frame in crowds, the same picture
3. LEFT AND RIGHT     73f72c3ef9ccb56950475453eb49dc9cd0cccbd8   (see fix/left-and-right) 53 files: TRUE_HAND ON: a blow counts on the side it is drawn on. ON for everybody (the owner's yes)
4. THE MEMORY         b03a01975bbd2200d5b41e4b82ef718f2ffc38a7   (fix/picture-memory-2)   48 files: PICTURE_LISTS on; tools/pack_pictures.py in the three workflows; figures one byte a dot
   with it, or a boss's figure is drawn in grey: every place that hands a baked picture to a sprite goes through ink.gd. For the entrances of Thursday that is done in 424a803af75638cb248db122d96071325c6b8538
   (feat/all-entrances-2; its only parent is e13fe8a53): take of it boss_cines/{cantor,crier,prince,princess,queen}.gd, hero_echo.gd and check_boss_intro.gd. Saturday's three (fleshmancer, physician, censor) are not in
   this release. For boss_cines/queen.gd look also at feat/bosses-join ba51846582da8acd8202f4740127ae178782d1f7: it has the same lines and four newer things of her scene: take that one if it fits.
5. THE TEST PAGE      47a0d38cdafbb23a3a1dda6be632501bb022dd9d   (feat/play-join)         1,099 files: the new way to play, the painted heroes, the Demon, the Tinkerer's turrets, true cards: ALL OFF for a player, to be
   switched on by hand on the hidden test page. It holds older copies of the left-and-right files and of the Queen's entrance: keep the newer ones (3, and Thursday's).
   Then two lines of its own: TEST_PAGE in godot/scripts/test_page.gd to true (the owner's yes for Friday), and the row "Enemies strike with the right hand" OUT (it is on for everybody now).

Files that three or more of them touch: main.gd (all), perils.gd (1, 3, 4, 5, Thursday), monster.gd (2, 4, 5, Thursday), hero.gd (1, 4, 5, Thursday), monsters.gd, minifm.gd, look.gd, keybearers.gd, doors.gd, fleshmancer.gd,
boss_cine.gd, boss_cines/chained.gd, baked_hero.gd, act1/marks.gd, act1/cantor_marks.gd, heroes/{brawler,tinkerer,warlock}_look.gd. Read both sides of every clash; never take one side whole without knowing what the other wanted.

## WHAT MUST BE TRUE AT THE END
- A player who touches nothing new gets Thursday's game, with: the mends, the lighter frame, blows on the right side, less memory. Not one new look, rule or hero.
- The hidden page (PAUSE, the word "Paused" tapped five times: diag_page.gd) has the button NEW THINGS; the board "TRY THE NEW THINGS" stands in the practice room only with a row on; its saves are kept apart (user://test/).
- No figure in grey, no figure missing: `--inkwatch=1` through every hero, every boss's hall, every entrance, a floor of each act, the towns: 0 unread.

## CHECKS (each once; a wrong one is looked at on the parent too: is it old?)
import once; tsc no worse than its parent; then: test page (`--only=testpage`, as feat/play-join ran it: seven starts, 0 wrong); all entrances of Thursday and the Headsman's, the Chained One's, the Unfinished's (0 wrong, arrivals);
left and right of all kinds; the mends' check (22, 0 wrong); the machine that plays (`--only=soak`) twelve runs with everything off and twelve with everything on: every exit 0; saves: a save of the live game opens, plays, closes, opens;
boss floors 1 to 20 "dead true"; with everything off a pixel comparison of some 200 frames against Thursday's commit where nothing should have moved.
THE PACKING: run the workflows' own new steps by hand, in their order, in a fresh copy (tools/pack_pictures.py, then import, then an export of the Windows pack and of the Android bundle as far as this machine can): it has never run on GitHub.
Read the three workflow files line by line for what such a machine has and yours has not (python version, pillow, time limits, disk space: old and new pictures side by side). Say the size of what comes out beside main's last one.

## HAND IN
One release commit with ONE parent (ddda3a7a2...), no docs, no films, no stray .uid, no package-lock.json. Then a commit on top with your report in docs/audit/2026-12-25/friday/: its first line "FRIDAY: READY", with the full sha of the
release commit, what clashed and how you solved it, every check and its numbers, what was NOT checked (a phone; GitHub's own machines), the size, and which older commit to fall back on if one piece must stay out (keep the five steps as
five commits on your branch, so that a release without one of them can be made in minutes).
If two of them cannot be joined well: stop, say so, and hand in the release without the later one.
