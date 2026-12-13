# Launch audit, 13 Dec 2026: CONTENT (what is in the game, what is unfinished, what is missing)

The Godot game on `origin/main` 88f6d436, with tonight's 53 class melds (`origin/build/class-melds` e17a11c6) treated as in. Audit only:
nothing the game does was changed. Branch `audit/content`; pictures beside this file in `content/` (three contact sheets, 0.6 MB).

How to read the grades. BLOCKER: a store would reject it, or it crashes, loses a save, stops progress, or looks broken to every player
in the first hour. BAD: most players would notice and think less of the game. WEAK: below the game's own best; some would notice.
POLISH. Fix size: S under an hour of a helper, M a few hours, L a day or more.

I found **no BLOCKER in content**: every floor 1 to 20 can be reached and left, every quest line can be finished (the game's own quest
checks run here: 42 of 42, 20 of 20, 22 of 22), every monster has its picture, its death and a sound, every unique has its bag
picture, every word and meld has its three texts and its rune stone.

---

## 1. THE TEN WORST

| # | What a player meets | Grade | Fix | Needs |
|---|---|---|---|---|
| 1 | **The story has no ending.** The Moth dies on floor 20, the hero says “The end.”, the way home opens, and walking into it puts up endless mode's splash. No closing scene, no word on what was won, no credits. | BAD | M | his decision, Words, Art, Build |
| 2 | **The last third of the story is silent, and so is the endless town.** Floors 16 to 20 (the High City, the final floor and the Moth) have no music; nor does the Shaft's Rim (the town every endless player lives in) or the practice room. (Floors 16 to 20 known; the Rim and the practice room are new here.) | BAD | L | Sound |
| 3 | **On iPhone and on Windows, 55 words can never be had.** Smoking, Charging and their 53 class melds come only from a store purchase. With the iPhone shop off and no shop on Windows, nothing is ever "bought": the three paid heroes are free there, but their words never drop and the melds can't be made. | BAD | M | his decision, Build, him (App Store) |
| 4 | **One save, one hero.** Starting a new hero wipes the old one (“Your saved Warrior will be lost.”). A player who buys the Tinkerer must delete their hero to play her. No cloud save: a lost phone is a lost game. | BAD | L | his decision, Build |
| 5 | **The deeper floors are the small ones.** Floors 1 to 10 were made longer at his word; 11 to 20 were not. Floors 18, 19 and 20 have the least ground to walk of any floor in the game, and floor 20, the climax, has fewer monsters than any floor but the first (129, against 248 to 472 on floors 12 to 17). Floors 11 to 20 also have one map each, where 1 to 10 have four. | BAD | L | Design, Build, Art |
| 6 | **The Act 3 bosses and the final boss have no voice.** The Physician (14), the Prince (17), the Glass Queen (18), the King (19) and the Warped Wordsmith (endless's final boss) roar and die with the same stock `boss_roar` every boss without a voice uses. Eight common kinds (scribe, dredger, carter, orderly, dancer, lady, ossuary golem, lesser fleshmancer) die with the stock `monster_die`. | WEAK | M | Sound |
| 7 | **No credits, no licences, no privacy page in the game.** Nothing names who made it, Godot's licence notice (its MIT licence asks for it to ship) is nowhere, and there is no privacy link though the game carries Google's ads and store purchases. | BAD | S (in game) + him | Build, Words, him (privacy policy, store forms) |
| 8 | **Uniques are missing for whole kinds of gear.** None for the wand (known) and none for any off-hand: shield, quiver, focus. The battle axe and the warhammer have 4 each where other weapons have 6. And two High City rewards meant to be uniques (the Whole Court, the Captain's Voice) give a plain rare. | WEAK | M | Design, Build, Art |
| 9 | **Level Select hands every player all 20 floors on day one.** OPTIONS, LEVEL SELECT: any floor 1 to 20 with a test hero, levelled and geared, from the first launch. Every boss and place can be seen before the story reaches it. | WEAK | S | his decision |
| 10 | **Poison has no look of its own.** Poison has been a damage type of its own since 30 Nov. But its numbers, bursts, shots, beams and plate rims still look like physical hits: `POISON_LOOK` is off, waiting for Art. | WEAK | M | Art |

Evidence for each is in its table row below (part 2).

---

## 2. EVERY FINDING

### 2a. Places

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| No ending after floor 20 (TEN WORST 1). | Picture `content/01_the_end_of_the_story.jpg` (the walk check, `--only=cityways`, steps 28 to 30). `act3/moth.gd` `died`: a roar, a kick of the screen, the words flying home; the hero's one line “The end.” (`assets/voices/voices.json` 294, 518, 726, 942, 1148); `ways.gd` 421 to 441: “The Quiet Tower, Level 20 cleared.”, then home and `endless_fanfare()`. No scene, no credits: a search for credits, epilogue, ending, “thank you” in `godot/scripts` finds nothing. | BAD | M | his decision, Words, Art, Build |
| No music on floors 16 to 20, in the Shaft's Rim or in the practice room (TEN WORST 2). | `assets/music/music.json` places: town, f1 to f15, final, vellum. `main.gd` 3153 `_music_place`: the Rim and the practice room become `"f0"`, which is not in the table, so `music.gd level_music` plays nothing. 32 ogg files in `assets/music`. | BAD | L | Sound |
| Floors 11 to 20 were not made longer; floors 18 to 20 are the smallest (TEN WORST 5). | `main.gd` 901 `LONGER` = 2, 3, 4, 5, 6, 7, 8, 10 (floor 1 remade, floor 9 kept). `tools/audit/content_floors.py`, and the walkable tiles of each floor's layout (`walk` not 0, as `floor_map.gd` 195 reads it): floor 1 7,252 tiles, 4 11,253, 5 10,955 ... 18 2,075, 19 1,913, 20 1,491; monsters 18: 168, 19: 205, 20: 129. His words, 30 Nov 2026: “The quarry is way too small of a level.  You aren’t in it long enough.  I could say that about most levels besides maybe the first”. | BAD | L | Design, Build, Art |
| Floors 11 to 20 have one map each; floors 1 to 10 have four (a new one each visit). Endless levels land on floors 11 to 20 half the time. | `assets/newfloor/layouts.json`: 10 entries, floors 1 to 10 only, 4 layings each. The packs are still dealt anew each visit (`SHUFFLE_EACH_VISIT`, `NEW_EACH_VISIT`, main.gd 790 to 800). | WEAK | L | Build, Art |
| On floors 11 to 14 the way on says “The siege magic falters. The way home is open.” though it leads on to the next floor, and the siege was broken on floor 10. | `main.gd` 3269: `ways.HOME_OPEN if map.depth >= 10`; `ways.gd` 52. Seen in the walk check (steps 2, 8, 11) and `content/03_quest_pieces_hold_the_way.jpg`. | WEAK | S | Words, Build |
| Floors 16 and 17 have no traps; darts only on floors 2 to 5; from floor 6 on, every floor's only trap is spikes. | `tools/audit/content_layouts.py`: hazards per floor. | POLISH | M | Design |
| Endless levels do not get harder one after another unless the player delves (by his Delve Deeper design), while the rulebook still says “each after it 10% more”. The game's own endless check still asks for the old rule and fails on it (2 of 10). | `main.gd` 450 `endless_tough`: with `DELVE` on, only the depth counts. `--only=endless`: GLOWS 07 “10% harder (x1.00)”. | WEAK (rulebook) | S | Words, his yes |
| Floor 1 has no waypoint. | Its layout has none (`content_layouts.py`). As the rulebook says (from floor 2): kept, not a fault. | none | none | none |

### 2b. Monsters and bosses

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Bosses with no voice (TEN WORST 6): the Physician, the Prince, the Glass Queen, the King, the Warped Wordsmith; their scripts make no sound of their own and they are not in `BOSS_VOICE`. | `monster.gd` 191 `BOSS_VOICE` (12 bosses), 2437 to 2453 the fallbacks; `act2/physician.gd`, `act3/prince.gd`, `act3/gqueen.gd`, `act3/wsboss.gd`: 0 sound calls; `act3/gking.gd` 1 (the songbird). Also without a voice family: the Warden, the Troll Chieftain, the two keybearers (their fights carry other sounds). | WEAK | M | Sound |
| Common kinds with no voice of their own: scribe, dredger, carter, orderly, dancer, lady, ossuary golem, lesser fleshmancer. They die with `monster_die`. | `monster.gd` 156 `VOICE`; `tools/audit` check in part 5. | POLISH | M | Sound |
| The Stoker's and the keybearers' floor marks are still drawn as plain stand-ins (pink and gold shapes), not the art's pictures. | `perils.gd` 2510 (“Drawn as stand-ins for the art chat's painters”), 2218 (“these are stand-ins”); `_film_of` (perils.gd 489) has films for 13 kinds of mark, none for `st_*` or `kb_*`. Not pictured: the keygate check is broken against today's floor 5 (part 4). | WEAK | M | Art |
| Floors 11 to 20 carry 4 to 6 kinds each (floor 14: patients, orderlies, a few hushed and the Physician). | `content_floors.py`. Each act's kinds are its own, so nothing is reused across acts, but a floor's fights are of few kinds. | POLISH | L | Design, Art |
| Every kind in the floors' data has its picture and its death; no picture file is unused. | 122 figures in `assets/monsters/lists.json`, each with a die list; the 22 figures no floor names are all loaded by code (bat4, wolf4, chained1/2, breach dead, mites ...: grep of `scripts`). | fine | | |

### 2c. Heroes

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| All 110 talents of the six trees are used by the game's code; each has its name and text. | `assets/talents.json`: 25, 20, 20, 15, 15, 15; every id found in the game's scripts outside the tree page (the two Ranger companion talents through `companions.json`). The `works: false` flags on 8 talents (Snare, Snipe, Rally, Ball, Beam, Spear, Aura, Lasting Aura) are left over from the web game; the Godot code does them (`heroes/ranger.gd` 60, 149; `heroes/mage.gd` 629, 676). | fine | (S to clear the flags) | Build |
| The line each hero says when a stronghold falls is shown but never voiced, the only hero lines without a recording. | `voices.json` `holdFalls`: 6 lines, none among the 1,276 voiced lines; `act1/quest610.gd` 40 “(voices.json holdFalls; no takes yet)”. | POLISH | S | Sound |
| The three rings that change the hold (Runic Slam, Rune Blast, Rune Storm), the final boss's own uniques, are built and off. | `hold_rings.gd` 31 `ON := false`, “OFF until his yes to the pictures”. | WEAK | S | his decision |
| Six new heroes (Necromancer, Assassin, Cannoneer, Gladiator, Templar, Spellslinger) and the Druid: none of them is in the code (parked, as the queue says). | grep of `godot/scripts`: no file names them (Necromancer appears in a comment only). | none (parked) | L | his decision |
| The shop sells no skins and no storage, though the rulebook names hero looks and storage as what it sells. | `shop.gd` 38 `PRODUCTS`: three heroes; the no-ads pass is the only other. | WEAK (rulebook) | M | his decision |

### 2d. Items

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| No unique wand (known), and no unique shield, quiver or focus (TEN WORST 8). | `assets/loot/items.json` uniques: 130; by base: Amulet 15, Ring 13, Boots 13, Helmet 12, Gloves 12, Armour 12, Belt 10, Bow 6, Wraps 6, Tome 6, Staff 6, Wrench 6, Greatsword 5, Battle Axe 4, Warhammer 4, Wand 0, Shield 0, Quiver 0, Focus 0 (all three off-hands are in the drop pools). | WEAK | M | Design, Build, Art |
| The Whole Court (the stranger) and the Captain's Voice give a fully modded rare, where the design gave a unique. The code's note says the uniques “are not in the Godot version”, which stopped being true when 130 went in. | `act3/quest1620.gd` 21 to 22, 260 to 276 `_reward` from `fullRares`; quest check: “a rare Dread Circle”, “a weapon given him (Dusk Song)”. | WEAK | S | Design, Build |
| A unique dropping plays the same sound as a rare. His ask of 11 Nov (“We need a new sound for when a unique drops. Something with a bit more pizazz than a regular piece of gear dropping”) is not done. | `loot.gd` 1294 to 1297 `sfx.play("rare")`; no sound file named for uniques in `assets/sound`. | WEAK | S | Sound |
| Every unique has its bag picture; every slot and weapon has bases in the drop pools; the flask (3 charges, refilled by kills) is the one consumable, as the rulebook says. | `assets/loot/icons.json`: 292 pictures, `u:<id>` for all 130; pools: 8 armour slots and 7 weapons and 3 off-hands. | fine | | |

### 2e. Words and melds

The words today: 29 base words (the 28 of `words.json` and Greed, added as the game loads: `melds52.gd` 181 to 198), the four words for
the Rim's gate (Chains, Siege, Toll, Crown), Smoking and Charging (the paid heroes'), 26 Rank II words (5 + 21), 325 melds (23 + 302)
and the 53 class melds: 439 in all. Every one has its front, behind and monster texts and its rune stone (`assets/words/words.json`,
`melds52.json`, `class_words.json`, and `class_melds.json` on build/class-melds: 0 missing). The Lexicon's five pages hold the 29 base
words; melds and ranks are by design not kept in it (rulebook: “Neither is laid on the gate or kept in the Lexicon”).

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Smoking, Charging and the 53 class melds cannot be had on iPhone or Windows (TEN WORST 3). | `class_words.gd` 11 to 14: “NO SHOP (a computer build ...): nothing is locked, but nothing has been BOUGHT either, so no word is given and none drops”; `shop.gd` 34 `IOS_SHOP := false`, 149: “with the switch off on the iPhone, none: nothing is locked”; class melds `class_melds.gd` (branch) “Owners only”. | BAD | M | his decision, Build, him |
| Paying for a hero buys words found nowhere else. The rulebook's Pillar 5 says money never buys words. His word of 11 Dec chose this; the rulebook was not changed. | `class_words.gd` 1 to 6; `docs/gameplay/RULEBOOK.md` “Money never buys: Power: no words, gear ...”. | WEAK (rulebook) | S | his decision, Words |
| No Lexicon pages for Smoking and Charging (known). | `words.json` `lexPages` (28 words, Greed added as it loads): neither of them. | WEAK | S | Build, Words |
| Poison looks physical (TEN WORST 10). | `words.gd` 676 to 677 `POISON_LOOK := false`: “as a KIND it has no look of its own yet ... ART'S TO MAKE”. | WEAK | M | Art |
| Promised in the rulebook, not in the game: forging three of a word into one up to rank V (only Rank II exists); the word Mystical. | RULEBOOK “Forging” and “Still to come”; Rank II only in `melds52.json` `ranks`, no id `mystical` anywhere. | WEAK (rulebook) | L | his decision |

### 2f. Quests and story

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Every quest line can be finished, start to end, and each gives something: the mystic's feather and ward-stone (6 to 10), the Muster Roll, the Unstruck Pages and the Stolen Clapper (11 to 15), the Songbird, the Whole Court, the Captain's Voice (16 to 20). | The game's own checks run on this audit: `--only=quests610` 42 of 42, `--only=quests1115` 20 of 20, `--only=quests1620` 22 of 22 (logs in part 5). | fine | | |
| A quest piece holds the way out until it is picked up, even for a player who was never given the quest (the Crier's voice on floor 12, the songbird's parts on 17 to 19). The banner says so plainly. | `content/03_quest_pieces_hold_the_way.jpg`; `quest_guard.gd` (`QUEST_PIECE_GUARD` on). By design; noted because the walk check reads it as a stuck way. | none | | |
| The rulebook's “what quests give” and “which words and places earlier heroes unlock” are still open questions, and the game has no unlocks for the next hero beyond the Lexicon and the stash. | RULEBOOK “Still open”. | WEAK | M | his decision |

### 2g. Systems

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| One save, one hero; no cloud save (TEN WORST 4). | `save.gd` 4 and 17: one file `user://wordsmith_save.json`; `title.gd` 298 the overwrite warning; picture `content/02_title_and_options.jpg`. | BAD | L | his decision, Build |
| No credits, licence notice or privacy link (TEN WORST 7). | grep of `godot/scripts` for credits, license, Godot Engine, privacy: only an AdMob comment (`admob_ads.gd` 8). Options page: AUDIO, VIBRATION, ATTACKS, PROMPTS, PRACTICE ROOM, LEVEL SELECT, BACK (`title.gd` 210 to 222). | BAD | S + him | Build, Words, him |
| Level Select open to all (TEN WORST 9). | `title.gd` 219 and 592 to 633: the floors up to the last built, “A test hero, levelled and geared for the floor. Not saved.”, no condition. | WEAK | S | his decision |
| No online board of best depths (the rulebook's “a board that ranks best depths against other players”): the record stone keeps his own heroes' bests only, “online later” at his pick. | `main.gd` 227 to 241; no Game Center / Play Games code. | WEAK | L | his decision, him (accounts) |
| No events (shrine, cursed chest, trapped treasure), no secret rooms, no word door, no puzzles, all of which the rulebook lists as part of a dungeon. | RULEBOOK “Inside a dungeon”; no `secret`, `shrine`, `cursed` or word-door piece in any floor's layout or script (grep). | WEAK | L | his decision, Design |
| No options for language, text size, controls or graphics; English only. | `title.gd` 210 to 222. | POLISH | M | his decision |
| Vendors, stash, Lexicon (in the stash), burning a word onto gear (taught at the armourer, `BURN_TUT` on), the melding bench, waypoints, endless with Delve Deeper and the tablet, the record stone and trophies, the shop (Android), Normal and Hardcore: all there and switched on. | Switch list (part 2h) and the checks named there. | fine | | |

### 2h. Every switch

173 true/false switches in `godot/scripts` (checks and films left out) and 11 more held as `{"on": ...}`: `tools/audit` grep in part 5, the
list in the scratch file it writes. All are ON but these:

| Switch | What it is | State |
|---|---|---|
| `shop.gd IOS_SHOP` | the iPhone's App Store purchases | finished, waiting (known) |
| `ad_revive.gd AD_REVIVE` | watch an ad to get up again, and the no-ads pass | finished, waiting (known) |
| `hold_rings.gd ON` | the final boss's three hold-changing rings | finished, waiting for his yes to pictures |
| `words.gd POISON_LOOK` | poison's own colours on hits, numbers, shots | waiting on Art (half-built: the hook is there, the colours are not) |
| `hero.gd BOSS_HIT_HARDER` | bosses' own blows harder by kind | sent back to Design (README 2746: “the design's numbers fell a whole hero”); boss balance in progress (known) |
| `main.gd UPRIGHT_ON` | playing with the phone held upright | abandoned at his word, 22 Nov 2026 (“Take upright out”); the layout stays in the code |
| `look.gd SEE_ONE` | one soft see-through window on every floor | off by name, but ON in play: `FULL_WALLS` (on) turns it on (`main.gd` 2291 to 2294) |
| `loot.gd PAY_HELD` | the longer floors' experience held to today's | off by name, but ON in play: it comes on with any longer floor (`loot.gd` 1946) |
| `PARTIAL_OK` in bat2, wolf2, rubbling2, qgolem2, devil2, spawn2, brute2, leech2, inkling2 | lets a check draw a redrawn monster before all its lists exist | check-only; nothing to do |

### 2i. Stand-ins and old notes

698 lines in the game's scripts carry stand-in, placeholder, temporary, “for now”, “not yet”, “left out” or TODO (no TODO or FIXME is a
real one). Of the 59 that say stand-in:

| Stand-in | Still true? |
|---|---|
| The Stoker's and the keybearers' floor marks (`perils.gd` 2510, 2218) | **Yes** (part 2b). |
| The Chained One's and the Ossuary Amalgamation's marks (`perils.gd` 1722, 1954) | Mostly no: their rings, cracks, drops and arms now play the art's films (`_film_of`); their aim lines and fan lines are still the plain drawing. |
| The ground a word leaves (`wakes.gd` 29, 724: “HOW IT LOOKS IS A STAND-IN, all of it”) | **No**: `_draw` hands every patch to `fx.draw_wake` (the art's looks); the plain ring shows only with no fx. The note is stale. |
| The Brawler's two flying moves (`heroes/brawler2.gd` 74 to 80) | **No**: `veteran.json` lists `hammerfist` and `flyknee`; the art's own are used. |
| The Swamp Colossus's pictures (`act1/colossus_art.gd` 6) | Only while a group of his pictures is still loading (they stream in by phase); on a slow phone a plain mound can show for a moment. |
| The checks' stand-in shop, stand-in ad, stand-in StoreKit | Check-only, by design. |
| Hero line when a stronghold falls (`quest610.gd` 40, “no takes yet”) | **Yes** (part 2c). |
| The High City's rewards (“THE UNIQUES are not in the Godot version”, `quest1620.gd` 21) | The note is stale; the rare it gives is still what is given (part 2d). |
| `talents.json` `works: false` on 8 talents | Stale (part 2c). |

Old names still read by the code: the Swamp Colossus is `eye` and its boss name is “The Drowned Eye” (his pick, 22 Nov 2026: kept).

### 2j. His own lists

| His list | Checked against the Godot game |
|---|---|
| `docs/handoff.md` THE LIST: the redrawn townsfolk, the Rim, the unique items, the new words (Lasting, Fleeting, Vast, the six of floors 16 to 20), every rune on gear, endless's fanfare and tablet | **All in.** |
| The same list: the Rim's own sounds | No music (part 2a); its trophies fill now (`rim.gd` 165). |
| The same list: the Brawler from eight sides | Not checked here (the art audit's area). |
| The same list: “the lag at every new screen” | Not checked here (the speed audit's area). |
| The same list: the unique drop sound | **Not done** (part 2d). |
| The same list: floor 18's reflections of the heroes | 8 reflection figures are baked (`assets/monsters/reflection*.json`); how they look is the art audit's to judge. |
| The same list: the Druid, multiplayer | Not in (parked). |
| `docs/handoff.md` (4 Nov ideas): words that split or join items; mixed-element and flat-damage mods | Not found in the Godot game's item code. Still an idea, not a promise. |
| The queue's open cards: the five other towns, the Troll Chieftain's look, bosses' balance, the Druid, the wordsmiths' temples, publishing, six new heroes, the wand's uniques | None of the towns (the isle, the mere, the stilt town: no asset or script), no temples beyond floor 5's, no Druid, no new heroes, no wand unique. The Chieftain and balance are being worked on (known). |
| The gameplay rulebook, rule by rule | Kept: the loop, the ways between floors, a boss on every floor, the climb in sets of five, Normal and Hardcore (endless always Hardcore), the first levels, slots at 1, 4, 20 and 30, words by depth, packs and their colours, leaders, monsters' attacks, flasks, talents (10 points, undo for gold), quests handed in by using the giver. **Not kept or out of date**: no last floor and no final boss (there is both); “eighteen words” (30); three classes and four to come (six); the shop's goods (heroes and ads, no looks or storage); money never buys words (it does now); events, secrets, the word door, puzzles; forging to rank V; Mystical; the online board; endless 10% a level (Delve Deeper instead). Fix: rewrite the rulebook to the game, with his yes (Words, S), and decide which of the not-kept promises still stand. |

---

## 3. CHECKED AND FINE

- Every floor 1 to 20: reachable in a normal game (floors 6 to 10 and 11 to 20 walked by the game's own checks: `--only=cityways` here, every way on opens and leads on once its quest piece is taken); its map; its name shown (“The Gate Ward, Level 11” ... “The Quiet Tower, Level 20”); its boss; a waypoint at its start from floor 2; its way out; its music for floors 1 to 15.
- The towns: the castle hall (music `town`), the Vellum camp (music `vellum`), the Shaft's Rim (no music, part 2a), the final arena (the title theme, `final`).
- The strongholds of floors 6 to 10, the strongholds on any endless level, the Bells of 11 to 15 and on any endless level, the chained rare of floors 2 to 5, the royal cards of 16 to 20: each has its script and is switched on.
- Every boss of floors 1 to 20 and the final boss is in its floor's data; floor 9's two side bosses (the Mist Wolf, the Troll Chieftain) and floor 13's pair.
- All 122 monster figures: a picture, a death list; no figure without a use; no monster in any floor's data without a figure (the Drowned Eye drawn by `colossus_draw.gd`).
- Every sound name the scripts ask for by name exists (part 5: 0 missing); every voice file named in `voices.json` exists (1,276).
- All 110 talents in use; all 6 companions with their pictures.
- 130 uniques, each with its bag picture and a slot; the starters of the six heroes.
- Every word, rank, meld and class meld: name, front, behind and monster text, rune stone (0 missing of 439).
- Quest lines 6 to 10, 11 to 15, 16 to 20 finished end to end by the game's checks (84 steps, 0 wrong).
- The save keeps the quest lines (each quest check's last step reloads the saved game).
- No placeholder or TODO text a player can see (grep of every JSON in `assets` and every quoted string in the scripts).

## 4. COULD NOT CHECK

- **Floors 1 to 5's quests and the armourer's furnace and burn lessons, run end to end:** not run (time). Their checks exist (`--only=descent`, `--only=burntut`, `--only=musterquest`).
- **The Stoker's and keybearers' stand-in marks, pictured:** `--only=keygate` fails against today's opened-up floor 5 (SCRIPT ERROR in `check_key_gate.gd` 107 and 167, its room numbers from the old map). A check's fault, not the game's. The finding rests on the code.
- **How long each floor takes to play:** not measured. Walkable tiles and monster counts stand in for it (part 2a).
- **Whether each word's twist works in play:** not re-run here. The game's own word checks last passed as the build record says (`godot/README.md`: tenmelds 42 of 42, shapewords 48 of 48, lastwords 22 of 22, citywords 16 of 16). The class melds' own check is on their branch.
- **Two of the game's own checks are out of date and report false WRONGs:** `--only=title` 4 and 5 (they look for the old SOUND button), and `--only=endless` 7 and 8 (they look for the old 10% rule). `--only=cityways` reads the quest-piece guard as a shut way (floors 12, 17, 18, 19). None of these is a fault in the game.

Outside my area, seen in passing (one line each): the run logs end with “ObjectDB instances leaked” and “resources still in use at exit”
on every check (`runs/*.log`). The game's `.import` step left two untracked `.uid` files of check scripts (`check_altar_names.gd.uid`,
`check_facings_film.gd.uid`): someone's scripts were committed without them.

## 5. HOW IT WAS CHECKED (to run again)

```
git checkout audit/content                                  # from origin/main 88f6d436
godot --headless --path godot --import                      # once, about 40 minutes
python3 -I tools/audit/content_floors.py                    # each floor's files, layings, kinds, bosses, music; unused figures
python3 -I tools/audit/content_layouts.py                   # each floor's waypoint, ways, doors, levers, chests, hazards
OUT=<dir> tools/audit/content_run.sh quests610              # the game's own checks, one at a time, each with its own save
OUT=<dir> tools/audit/content_run.sh quests1115
OUT=<dir> tools/audit/content_run.sh quests1620
OUT=<dir> tools/audit/content_run.sh cityways
OUT=<dir> tools/audit/content_run.sh endless
OUT=<dir> tools/audit/content_run.sh title
OUT=<dir> tools/audit/content_run.sh rim
python3 -I tools/audit/content_sheet.py out.jpg "caption" pic.png ...   # the contact sheets
```

The rest was read from the data and the code with these searches (run from `godot/`):

- switches: `grep -rnE '^\s*(static )?(var|const) [A-Z][A-Z0-9_]+ *(:= *|: *bool *= *|= *)(true|false)\b' scripts --include=*.gd | grep -v '/check_\|/film_'`, and `'"on": *(true|false)'`;
- stand-ins: `grep -rniE "stand-in|placeholder|temporary|for now|not yet|left out|TODO|FIXME|no takes yet" scripts --include=*.gd | grep -v '/check_\|/film_'`;
- sounds asked for by name against `assets/sound`; `VOICE`, `ATK` and `BOSS_VOICE` in `monster.gd` against every kind on a floor;
- talents: every id of `assets/talents.json` searched for in the scripts;
- uniques: `assets/loot/items.json` `uniques.defs` and `pieces` by slot and base; `icons.json` keys `u:<id>`;
- words: `words.json`, `melds52.json`, `class_words.json`, `class_melds.json` (branch), each word's three texts, stone and glyph;
- music: `assets/music/music.json` against `main.gd _music_place`;
- the rulebook read rule by rule against the code named in each row of 2j.

---

## 6. WHAT A PLAYER EXPECTS FROM A GAME LIKE THIS THAT IS NOT IN THIS ONE

Measured against the games the rulebook names (Path of Exile, Diablo) and phone action RPGs of this kind.

| Expected | Here | Grade | Fix | Needs |
|---|---|---|---|---|
| An ending to the story: a closing scene, a reward, credits | One line, “The end.”, then endless mode | BAD | M | his decision, Words, Art, Build |
| Music everywhere | Floors 16 to 20, the Shaft's Rim, the practice room silent | BAD | L | Sound |
| More than one character (a slot per hero) | One save; a new hero wipes the old | BAD | L | his decision, Build |
| Progress kept when the phone is lost or changed (cloud save) | None | BAD | L | Build, him (Play Games / iCloud) |
| Credits, licences, a privacy page | None in the game | BAD | S | Build, him |
| What is bought is the same on every device | Paid words and melds only on Android | BAD | M | his decision, Build |
| Unique items for every kind of gear | None for the wand, shield, quiver, focus | WEAK | M | Design, Art, Build |
| A board of best runs against other players | His own bests only (“online later”) | WEAK | L | his decision, him |
| Each boss with a voice of its own | Five bosses on the stock roar | WEAK | M | Sound |
| A special sound and look when a unique drops | The rare's sound | WEAK | S | Sound |
| Secrets, events and puzzles off the main path | None (the rulebook promises them) | WEAK | L | his decision, Design |
| A fresh map on every visit, late floors too | Floors 11 to 20: one map each | WEAK | L | Build, Art |
| Achievements | None (no Game Center / Play Games code) | WEAK | M | his decision, him |
| Options for language, text size, controls | English only; no text size or remapping | POLISH | M | his decision |
| Cosmetics in the shop (the rulebook's “hero looks”) | Heroes only | POLISH | M | his decision, Art |
