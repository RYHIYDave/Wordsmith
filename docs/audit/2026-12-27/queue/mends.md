# LEVEL-UP NUMBERS, THE PORTAL AFTER THE DEATH, FIRST WORDS, EARLY DROPS

Branch `fix/words-and-portal`, from main 4d9ff58d0. Effort: medium. Four small mends; they go out together, the same day. Nothing else is touched.
Parts 1 and 2 are written and wait only to be run: do not write them again. Read only the files named here.

## 1. The level-up screen always shows the real numbers (WRITTEN)
His words, 27 Dec 2026: “Why did it show me the actual number value of my attack changing yesterday and now it just says 4% harder?”
`python3 -I docs/audit/2026-12-27/queue/mends.py <root of the working tree>` edits hero.gd, inventory.gd, inventory_anew.gd, check_levelup_gear.gd (and part 2's
home_way.gd and main.gd), each replacement asserted. With a small weapon the hit reads with one decimal (two if need be), else in whole numbers; the percentage is gone.
CHECK: `--only=levelupgear --touch=1 --cls=warrior`, then mage, ranger, spellslinger. Look at after_<cls>.png and tick_<cls>.png yourself: before and after differ,
the text stays inside its button, no "HARDER" anywhere. (One line of this check was WRONG on plain main before: say if it still is, and why.)

## 2. The portal waits for a boss's end (WRITTEN)
His words, 27 Dec 2026: “If you're going to have death animations, the portal needs to wait to spawn until the animation is done”
The same script changes home_way.gd: the floor does not crack before `boss_end.gd secs()` of every boss of the level is over. Copy
`docs/audit/2026-12-27/queue/check_portal_after.gd.txt` to `godot/scripts/check_portal_after.gd` (not yet run: mend it where it errs).
CHECK, all twenty-one places, headless, in the background, several at once:
`--only=portalafter --portalrun=1 --cls=warrior --fair=2:prison,2:yard,3:furnace,3:ossuary,4:quarry,4:ledge,6:canyon,6:pinewood,7:tusk,7:gate,8:sewers,8:millrace,9:ward,9:garden,9:masque,11:gallery,11:keep,5:lair,10:fen,15:archive,20:tower`
A line each: how long his end plays, when the floor cracks, when the light stands. The light must stand about two seconds after his end, never during it, and always
come. A boss whose end `boss_end.gd` reckons too short (his pictures still move, his pieces still fall, the pit has not closed when the floor cracks) is mended there, in
`secs`, not in home_way.gd. Then with a screen and `--shots` for lair, fen, archive, yard: look at 2last and 3burst: his death is over and whole, nothing of the portal over it.
The final boss (level 25) has a hall of his own: see that his way home, too, comes only after his end.

## 3. Every hero gets his own first word
A fault: `loot.gd first_word()` reads the loot's own table (`words.firstOf` in assets/loot/items.json), which knows only the six old heroes. `heroes/six.gd:132` and
`heroes/demon.gd:141` write theirs into `Words.data()["firstOf"]`, which nobody asks for, so the Demon and the six new heroes all get POWER.
MEND: one table for all twelve in ONE place, asked by `first_word()`; the two dead entries go. THE WORDS ARE THE OWNER'S PICK, one of the five damage words for each hero; he is
picking them now and they come to you as a message (put these in until then: Warrior power, Ranger poison, Mage frost, Demon fire, Tinkerer lightning, Brawler power,
Necromancer frost, Assassin poison, Cannoneer fire, Gladiator power, Cleric lightning, Gunslinger = `spellslinger` lightning). 
THE OWNER'S PICKS, all twelve, by pop-up, 27 Dec 2026, in force: Warrior power, Ranger poison, Mage frost, Brawler power, Tinkerer lightning, Demon fire, Necromancer fire,
Assassin poison, Cannoneer fire, Gladiator power, Cleric frost, Gunslinger lightning.
The lesson puts the word on the TAP for every hero
(`skill` 0). See that nothing in the first lesson still says POWER to somebody who holds another word (town_talk.gd:84, guide.gd, burn_tut.gd, the big word card in hud.gd).
Who has his first word already keeps it.
CHECK: a new hero of each of the twelve, the first talk in town to its end: a line each: hero, the word given, what the wordsmith said of it, the tap's name with it on.

## 4. Levels 1 to 5: only damage words drop
His words, 27 Dec 2026: “Finisher should not be dropping early on.  Only damage words should be dropping in the first five levels”
On the portal's levels 1 to 5 (`PortalRun.level`, not the floor's number), every word that FALLS is one of the five damage words: power, fire, frost, lightning, poison.
That is from monsters, champions, chests, bosses, strongholds, the bosses' gifts (portal_gifts.gd) and level 5's boss himself. No shaping word, no hero's own word (Finisher and the
like, class_words.gd), no meld. From level 6 on as today. The words are chosen in loot.gd (`drops_at` near 1095 and 1335, 1373, 3545) and portal_gifts.gd: put the rule in the ONE
place all of them go through. How MANY words fall stays the same. What the shops sell stays as it is: say in the report which words the wordsmith sells there on levels 1 to 5.
CHECK: 2,000 rolled words a level for levels 1 to 6 and each of the twelve heroes, every hero's own word unlocked, through the game's own functions; the gifts of levels 1 to 6: a table.

## 5. The number in the red orb is too big
His words, 27 Dec 2026: “The numbers for life total are too big.” In hud_anew.gd (from line 151, life) the number is drawn in S.LINE, the size of the potion's number beside it (today it is about half as large again), in the
middle of the orb, with three digits and with four; the orb stays as it is. A picture of the top left corner with 107, 1079 and with a barrier.

## The end
`python3 tools/waiting_files.py --check`, `python3 tools/old_files.py --check`, `python3 tools/raw_lists.py --check` if a file was added; all scripts load; the finger test
(`tools/test_page_finger.py`) once. Then the report: a commit whose message begins THE MENDS OF 27 DECEMBER: DONE, with the checks' numbers, what is weak, and the pictures' paths
(docs/audit/2026-12-27/mends/). Then one short message to the dispatcher.
