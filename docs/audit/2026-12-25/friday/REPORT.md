FRIDAY: READY

RELEASE COMMIT: d1e193b288e0d11ffa263c152729aa1288c41acf
Its only parent is Thursday's new commit, cf2358a9adb218e09a8726bbd41f3af42d92f8f5 (THURSDAY: READY (4), the Princess's entrance held back). No docs, no films, no
package-lock.json, no stray .uid. It is the second parent of this commit; the first parent is the five steps, one commit each, and the mends after them.

WITHOUT THE TEST PAGE, if it must stay out: bb276c149bff8a4db0e125442a3a9383cdd9c4c2, same parent, the third parent of this commit (pieces 1 to 4 and every mend).
All its scripts load; the small mends 22 checks, 0 wrong; the hero cards and two played runs without a script error. Nothing more was run on it.
One line instead of a piece out: piece 5 TEST_PAGE := false (test_page.gd); piece 4 PICTURE_LISTS := false (ink.gd; the workflows then pack nothing); piece 3
TRUE_HAND := false (facings.gd). Pieces 1 and 2 have no switch; taking either out leaves one small clash (main.gd; act1/quest610.gd).

WHAT CLASHED, AND HOW IT WAS SOLVED
- 1, 2, 3 went in without a clash.
- 4 with 3, perils.gd: both hold pictures as numbers. The left-and-right films keep their own way (they are not packed), all others go through ink.gd. Main.gd: both sides.
- 5, twenty files. Kept from the release: left and right, the Queen's entrance and all entrances, the entrance's keys, the guards of the looks. Both sides: quest610,
  baked_hero, hero, warlock, fx_words7, inventory, perils, main. The packed pictures brought to what had never met them: the Tinkerer's card and folding turrets, the daily floor's hero.
  The Demon's sheets are numbers of his own already: left unpacked (tools/pack_pictures.py). The painted Mage's folder is not packed either: right, only bigger.
- TEST_PAGE on, the row of the right hand out, its check with it.
- The brief says feat/bosses-join has four newer things in boss_cines/queen.gd. It has not: against 424a803af it differs only in its switch being off. 424a803af's was taken.
- The Princess's entrance off, her pictures out, as Thursday's new commit has it.

THREE FAULTS FOUND ON THE WAY AND MENDED (all from pieces meeting, or in piece 4)
1. ink.gd: two sheets of the Brawler's action lines could fall on one place of the table, and one then showed in wrong colours, for every player. Each size has two places now,
   and one pushed out is told again. Every line of his moves drawn twice over, packed against PNG: the same.
2. hero.gd: a hero just made on raised ground did not read his packed picture in his first frame, and stayed so while the game was held (behind the hero cards).
3. daily_panel.gd did not name ink.gd (mine, in the join).
Checks mended, not the game: the left-and-right check read PNGs that a packed game has not; the playing machine did not know one life nor the Demon.

CHECKS. "Packed" is a copy built as the build machine does it, the PNGs gone.
- Import; all scripts load, 0 bad. tsc: 30 lines, the same as its parent. The Queen's and the Princess's tests: 9 of 9.
- Everything off against ddda3a7a2, clock and dice held, hands and all: 228 pictures on 19 floors (not 10: no such scene there), fight, boss and walk. 227 the same to the dot; the
  one (floor 18, a ring) the old game draws both ways itself. Run again on the last code: 215 the same; 12 of floor 16 differ because the Princess's entrance was on in the old copy;
  with it off in both, floors 14 and 16: 24 of 24. For this TRUE_HAND was off, for it is meant to change fights.
- Entrances, packed, --inkwatch=1: Queen, Cantor, Crier, Prince 33 checks each, Chained One 34, Headsman 36, the Unfinished 10: 0 wrong, 0 unread. The Princess, off: 12, 0 wrong.
- Left and right, all kinds, packed: 636 blows and facings, 3 wrong: chained:lash, crawler:swipe, carter:lash, "nothing of it seen" from three sides a moment before the blow. The same three
  on 73f72c3e alone, packed or not, and with the switch off: old. Not looked into.
- The small mends: 22 checks, 0 wrong.
- The machine that plays, packed: twelve runs off, twelve on: every exit 0, no script error, never stuck. One frame of 2.4 to 4.5 s, the Brawler falling to floor 9's boss, off; it is
  there without the packing as well (2.4 s), so not of the join.
- Bosses, floors 1 to 20, packed: 0 unread. "dead true" on 17. Floor 20 "dead false" on Thursday's game too. Floor 13 false once and true twice: the Quill cannot be felled in the air, and the
  check strikes once. Floor 10 has no such line: 12 of 13 steps, he dies; the thirteenth ("carried") is wrong on Thursday's game too.
- Test page: seven starts, 0 wrong, the real files the same bytes; its pictures looked at. The hidden page has NEW THINGS.
- A life of each of seven heroes with everything on: 24 things each, 0 wrong but one, the Warlock's card with the Demon on; the same on 47a0d38c alone. Saves with the switches turned: one line wrong
  once in eight runs: the way he faces, 0.0000405..., loses its fourteenth digit when written again. Harmless, not of the join.
- The daily floor: 0 wrong, six days dealt twice, equal.
- Saves: written by Thursday's game, read by this: 11 of 11. Opened, left running a minute, closed, opened: no script error. Written by this and read by Thursday's: the eleven lines OK (its sum
  was cut off by the time limit).
- Packed against PNG, dot for dot: 241 figures, 964 pictures, 0 wrong; 236 moments of heroes, bosses, cards, gear page, with the new things off and on, 0 wrong. Towns: 0 unread.
- Read by eye: every place that draws a figure's picture by hand (the watch sees sprites only).

THE PACKING. A fresh clone from GitHub (depth 1, only godot/ and tools/), the Windows workflow's own steps run from its file in their order: every step code 0. "3921 right, 0 wrong, 4 left as they are".
Packing 12 min 11 s with nothing beside it, import 8 min 17 s (other checks beside it), export 1 min 42 s. Main's last import on GitHub: 12 min 28 s. So the first build may be some eight minutes longer; later
ones shorter, once the packs are kept. The step may take 45 minutes; when the machine was very busy it took 30.
The .pck it made, started with Godot for Linux from an empty folder: the hero cards 6 steps of 6, the Chained One's entrance 34 checks, 0 wrong, 0 unread, no script error.
SIZE, beside main's last build (33b8cc678): Windows .pck 1,234.4 MB, was 1,276.0. Android's data squeezed 1,002 MB (zip, reckoned), was 1,083.3 in the bundle.
The three workflows read line by line: tools/ is checked out in all three; python in a venv of its own with numpy, pillow, zstandard; if packing fails or is too slow, the game is built with the PNGs and a
warning says so; the PNGs go before the import, so the disk holds less than before. Nothing found to change.

NOT CHECKED: a phone, its frame time above all. GitHub's own machines: the cache, the Mac (fewer cores, another python). The signed Android bundle and the Xcode project: only their packs were exported, and not
started. The .exe itself (no Windows here). The desert's monsters (--desert=1, on no row). Endless floors. The Colossus.
