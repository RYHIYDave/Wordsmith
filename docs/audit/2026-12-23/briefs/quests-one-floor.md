# FIVE QUESTS THAT FIT INTO ONE FLOOR

Your starting commit is feat/one-life's last (aac856d364f4553a977d131a817581fd1ae470cd): one floor is one run, one life; the hero's way home rises at the floor's end; inside a floor there is no going home. READ FIRST, whole: the helpers' page your prompt names, the messages of the last four commits of your base, godot/scripts/one_run.gd, quest_guard.gd, act1/quest610.gd, act1/holds.gd, act1/pillars.gd, act2/quest1115.gd, act3/quest1620.gd, ways.gd, guide.gd, town.gd. START THE IMPORT AT ONCE, in the background.

WHY. A run is one floor now: from the town to its boss and back. Some quests still send a hero through several floors, or tell him to come back to a floor he has left, or hold something back that only another floor gives. The owner's word: they are fitted into one floor each. A quest is told in town or at the floor's first steps, done on that floor, and paid when the boss is down or in town after it. Nothing of one hero's run is needed by the next.

THE CHANGES (each behind ONE switch, QUESTS_ONE_FLOOR, off: --questsonefloor=1; with it off the game is as it is today)
1. THE MUSTER ROLL (the cult's strongholds, floors 6 to 10): each stronghold has gone over five floors with a roll in parts. Now the first stronghold a hero finds gives the whole roll; every stronghold is a deed of its own with its own prize.
2. THE QUEEN'S FEATHER (floor 7): the mystic in town gives a WORD for it, at once, when he brings it.
3. THE WARD-STONE'S THREE BEASTS: a hunt of its own on floor 9, asked just before 9; all three beasts are on 9; the way home rises only when all three AND the boss are down (the guide says so in plain words); the prize is a chest piece (there is no table of prizes for chest pieces yet: loot/items.json fullRares, tools/godot_loot.ts about line 398).
4. THE PIECE SET IN AN OBELISK: goes, whole: no text, no marker, no leftover on a floor.
5. THE CRIER'S VOICE: the same word as the prize; the asking and the answer shorter, both on his own floor.
6. THE UNSTRUCK PAGES (floor 15): all three in side rooms of floor 15 itself. They must lose everything of pages, books and paper: the owner has taken that look out of the game. Think of something of the same place and meaning that is not paper (three bells without a clapper; three seals; three stopped clocks), draw nothing new that needs more than a small picture, and say what you chose.
7. THE LAST CHAPTER'S lines: each floor's two lines are made to stand alone, so that somebody who meets that floor first understands them.
8. THE SONGBIRD: only the bird itself, before the King's throne on 19, asked just before 19. It gives neither PLUNDERING nor MIRRORING (birdWords): find what it gives instead by the words that still exist and are not too strong; say which.
9. THE KNIGHT-CAPTAIN'S VOICE: the jar stands in a side room of floor 19.
10. THE QUIET TOWER'S LOCK: goes; the tower opens.

THE RULES THAT HOLD FOR ALL: never does a quest hold the way back to town (it is the floor's end that opens it, except number 3's hunt, which IS the floor's task); a quest left undone is simply gone with the run, without scolding; a character of the game's world never speaks in game rules; short sentences, plain words, no "it" without a name before it; a mark at everything a quest needs (label, colour, banner), so that nobody leaves without it; the quest log shows only what can be done on this floor.
Saves: a hero in the middle of an old quest when the switch comes on loses nothing he has earned: the quest closes, its prize is given if more than half of it was done; one line tells him.

CHECK: each of the ten in the running game, from the asking to the prize, with a hero who does it, one who ignores it and one who falls half way; saves from before; the quest log; the guide's arrows; with the switch off --only=storylines and the quests' own checks as they are on the base (say which lines were wrong there already).
Text for me: a file docs/audit/2026-12-23/quests/lines.md with every line old and new side by side, short. Pictures at the phone's size: quests/screens.png (the asking, the mark on the floor, the prize, for numbers 2, 3, 6, 9).
Report: "QUESTS: ONE FLOOR EACH".

RULES: only your own branch, feat/quests-one-floor. Another helper works on feat/run-rules from the same commit (the run's rules: no Normal mode, the deepest floor from town, no going home inside a floor, no second try at the boss): do not do his work, touch his files (one_run.gd, one_life.gd, class_cards.gd, endless_splash.gd) with single lines only. No new sounds or voices, no paid generation of any kind. If something fails twice, stop and say so. Nothing about the owner goes into the repository.

WHERE IT STANDS IN THE CODE (line numbers as of commit ffb1703f86437da2c9895e644bf58440f804d324; your base is later, so look, do not trust)
- Muster roll: act1/quest610.gd 63 (switch), 248-255, 265-280, 460-472, 515-524, 576-592, 750, 759, 785-799, 813, 852; act1/holds.gd 520; guide.gd 103-113, 177-191; act1/muster_quest.json; muster.pages in act1/quest610.json (3 to 1); saved as roll, rollPages, rollTaught, laidOut.mystic.
- Feather: act1/quest610.gd 231-242, 281-288, 358-362; saved as feather. Give a word the way act2/quest1115.gd 183-186 does, one of the ten that are new from floor 6 (words.at in loot/items.json).
- Three beasts: act1/quest610.gd 344-352, 376-448, 507-514; guide.gd 117-119, 198-206; quest_guard.gd 120-130; saved as pieces. Asked at cleared 8, no longer hung on the feather. The Mist Wolf and the Troll Chieftain are no "boss" for the ways (ways.gd 149-156 asks only for bosses).
- Setting a piece into an obelisk: act1/quest610.gd 538-541; act1/pillars.gd 95, 104, 122.
- Crier's voice: act2/quest1115.gd 108-112, 134-141, 179-189, 430-451; saved as jar. The pages no longer hang on it.
- Pages: act2/quest1115.gd 113-128, 340-360, 456-475; act2/censor.gd 353 (each wipes the Censor's ink off the floor once, in the fight: that stays); guide.gd 123-124, 214-216. All three laid on 15 as the third is now; the place has four side rooms; told at cleared 14.
- Last chapter: act2/censor.gd 767; act3/tower.gd 73; act3/moth.gd 24; censorFall, mothTop in story/lines.json; saved as storySaid.
- Songbird: act3/quest1620.gd 149-156, 183-190, 237-249, 305-333, 484-493, 524-546, 575-607; guide.gd 128-129, 223-226, 345-351; saved as bird, birdParts. The key and the spring go; asked at cleared 18. Its song in the last fight stays.
- Knight-captain: act3/quest1620.gd 137-148, 157-166, 276-286, 439-466, 496-509; saved as captainJar. The jar's picture is part of floor 12's recorded look, so on 19 it is a piece of its own; the way act2/quest1115.gd 115-128 chooses a side room will do.
- The tower's lock: act3/quest1620.gd 244-248, 298-299; ways.gd 415-423.
- WHEN A FLOOR COUNTS AS BEATEN: loot.cleared and way_depth once went up as he walked INTO the next floor; now that he goes home instead they must go up at the boss's fall, or the clapper, the jar, the songbird, the town's new lines and the shelves come a floor late. Your base has done something about this (one_floor.gd): check it for every floor; on floor 5 way_depth waits for the Meldstone's hand-in, or the town's gate stands open without its scene.
- quest_guard.gd's _after_last_boss brings every piece to him as the boss falls on 10 and 15: make it every floor.
- PACKS ARE DEALT ANEW ON EVERY VISIT (shuffle_visit.gd 309-358): on floor 16 the Queen's pack is missing in about a third of the visits. Keep one Queen's and one Prince's pack of 16 out of the deal, so that the royal court is a sure quest on one floor.
- Numbers 2 (a word, or a piece of gear) and 10 (no lock, or the lock stays) still wait for the owner's own answer: build them as above, each with one constant that turns it round.
