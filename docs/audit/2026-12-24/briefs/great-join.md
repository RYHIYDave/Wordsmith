# THE GREAT JOIN: everything new in one build, on the test page

THE GOAL, for Saturday 26 December in the evening: the owner opens the game on his phone, goes to the test page, turns the new things on, and plays: new boss fights, new floors, all twelve heroes with their new moves, swipe and hold, crowds, one-floor runs. For everybody else the game is what Friday's update is, dot for dot.

READ FIRST: HELPERS.md 1 to 9, 14, 16, 22; the briefs join-places.md, join-fights.md, join-heroes.md; the last three reports of each of the three join branches (`git log` on feat/places-join, feat/fights-join, feat/heroes-join); docs/audit/2026-12-25/friday/REPORT2.md on release/25-dec (the test page and the crowds).

## 1. THE TREE
Branch feat/great-join. START: feat/heroes-join 967ec29825fe5eeea4e30beb5debbac929e22eda (it stands nearest to Friday). Friday, Saturday and the places are FINAL: bring them in first, one careful time. The heroes and the fights still grow. Then merge, one after the other, and after EACH ONE: the game starts, the choice of heroes opens, one floor is walked, no script error (the runner that counts script AND shader errors is on feat/fights-join), everything off is the same as before:
1. Friday's release, 0bc12f4b93473955a69f5d8f76214bcd6a6fcaec (crowds, test page, lighter frame): 32 files meet, 25 of them scripts.
2. Saturday's three entrances: be06e52326c52607bdf5694ad2eb50710f870841 and the packed pictures' lines 3a183e718077e4971de4e643d0467c389ab9a3cf. TRAP in shadows.gd: Friday's `_shadow` takes a point of the SCREEN, the other a point of the FLOOR: keep Friday's `_ring_dots(tex, p, ...)`, then the `no_shadow` lines, then `_shadow(tex, _floor_at(m.get_meta("drawn_on")) if m.has_meta("drawn_on") else p, m.r * 0.75, SHADOW)`; Friday also skips what is off the screen by `m.world`.
3. The places, feat/places-join 7041ec33980e8deae7ebcab6190ed11fc7496ff1, FINAL: 28 files. Its report says what to do: ink.gd and hide_clip.gd whole from the HEROES' side (with the places' own hide_clip.gd a hero whose colours lie in a list is not drawn at all on floors 1 and 3); solid_place.gd from the PLACES' side (it holds the mend, and three floors' own shaders are mended there too). Then `--only=allplaces --part=inked` on floors 1, 3, 14 and 18.
4. The fights, feat/fights-join: 72 files with the heroes, 50 with the places.
The heroes and the fights go on growing: merge each again when it reports, small bites. Small painters come later the same way (the monsters' five sets, the last old things on the floors, the Brawler's fist, the town): each behind its own switch. Films in the history are allowed here: this branch is never merged into main; a release is a tree of its own.

## 2. WHAT MEETS, AND WHOSE SIDE IS TAKEN
- The attack kit (assets/attacks/*, attack_*.gd, sheet.gdshader): the heroes' side, final 4fd54bc2bcc8ee81e58742425a67ef0a212b776e.
- The floors (`*.solid`, *_anew.gd, src/art/solid/*, tools/godot_solid.ts): the places' side, except what a boss's branch added to HIS hall: the Princess on 16 (75f00a0c6), the Queen of glass on 18, the Physician's theatre on 14, the Drowned Eye's water on 10, the Warden's gate and cells on 1. 
- Pictures of one byte a dot: every new `sprite.texture = f["tex"]` goes through ink.gd, or it is GREY; `--inkwatch=1` names it. tools/pack_pictures.py: keep the rule that leaves sheets alone that are one byte a dot already. Boxes round struck or burning figures: the heroes' join mended them (ink.gd wear_like).
- hero.gd: one `look_want`, one `look_up`; the hero's second layer once (painted_moves.gd Layer). sfx.gd: ONE table of what is softened when (the fights' side). main.gd: both sides' `--only=` blocks. The last hall: prison_whole.gd's way (the places' side) with the Warped Wordsmith's `answer(word, strength, where)`. left and right: TRUE_HAND on; act3/gking.gd keeps `1 if Anew.GKING_ANEW else hand_of(...)`. crier.gd and prince.gd ask for the old scene's file first: look that the new one is found.
- hide_clip.gd, fx_words7.gd, fx_figures.gd, monster.gd, monsters.gd, perils.gd: hooks of many figures: keep one of each.
- godot/export_presets.cfg: all lists of both sides (`*.solid`, `*.bin`, `*.list`, `*.bin.gz`).

## 3. THE TEST PAGE: ONE ROW A THING, all off
"Everything new" (a master row that turns on all below); the new way to play; crowds; swipe rolls, hold it for more; new paint and new blows (the six heroes); the six new heroes; new attacks and melds; the new floors; the new boss fights; longer fights (`--bosslife`); the new monsters; the town (when it is in). Plain sentences, one line each, no names of switches. What needs another row turns it on by itself and says so. Settings of rows live in user://test/ as now.
HIS WAY TO IT must be short: practice room, the board TRY THE NEW THINGS; from there BOSSES lets him walk straight into any new fight in its own hall with any of the twelve heroes, at a level and with words that fit the floor. If that way does not exist, build it: it is what he will do first.

## 4. NUMBERS BEFORE BEAUTY, in your first report
- SIZE: the Android data pack and the Windows .pck with everything in (Friday: 1,002 MB and 1,234 MB). What weighs most, in a table. If the .pck comes near 2,000 MB, or the Android pack near 1,500, say so at once and name what could stay out of THIS build.
- MEMORY held on each of the twenty floors with its boss and a hero, everything on, in MB; the ten worst.
- A PICTURE'S TIME, scripts and draw calls, everything on against everything off: floors 2, 9, 15, 16, 18 with the crowds; the Warden, the Drowned Eye, the Moth. No phone here: compare, do not promise.
- LOADING: seconds from the gate to the floor, on against off.

## 5. CHECKS (only what this changes)
Everything off: the 228 pictures of release/25-dec (462d78512) once at the end. Everything on: each of the twenty floors walked from its gate to its boss by a check's hand with a crowd, by at least two heroes (all twelve used over the twenty), the boss fought to the end, the way out taken; saves (11 of 11), the test page's own check, the choice of heroes, a fall and the rise, giving up in town. A script or shader error is a fault, also when the last line says 0 wrong.

## 6. REPORTS, first lines exactly
"GREAT JOIN: IT STARTS" (after the first round of merges: what runs, what is broken, the numbers of 4), "GREAT JOIN: PLAYED" (5, with a 60 to 90 s film of him who turns everything on and plays: two floors, a boss, three heroes; under 12 MB), "GREAT JOIN: READY" (the commit; and beside it ONE commit with Friday's release as its only parent, no docs, no films: the tree to release). READY by Saturday 17:00 UTC.
Work alone, no helper agents, push only to feat/great-join, no paid generation, a commit at least every hour.
