# Launch audit, 13 Dec 2026: THE RULES AND THE BALANCE (`balance`)

His words, 13 Dec 2026: “Okay.  What is missing from the game?  I'd like to publish but I need an extremely comprehensive check on
every aspect of the game to see what's missing” and “Really dig deep.  I need to know.”

This part: bad mechanics and weak things in how the game plays, held against his rulebook (`docs/gameplay/RULEBOOK.md`). The game
looked at is the Godot game on `origin/main` (88f6d436) with tonight's 53 class melds merged in (`build/class-melds`, e17a11c6), on
the report branch `audit/balance`. Nothing of the game was changed: the branch adds measuring scripts only (`godot/scripts/audit/`,
`tools/audit/`, and two lines in `main.gd` that are reached only by `--only=audit_<name>` and `--only=wordsaudit`).

Every number below was measured or read from the code on this branch today. The long tables are in `balance/tables.md`, every
word in `balance/raw/audit_words.tsv`, every meld against its two words in `balance/words_melds_vs_parts.tsv`, every boss fight
in `balance/raw/audit_boss_<boss>.txt`.

Grades: BLOCKER (store rejects it, crash, lost save, stuck, broken for every player in the first hour) / BAD (most players notice
and think less of the game) / WEAK (below the game's own best; some notice) / POLISH. Size: S under an hour, M a few hours, L a
day or more. Needs: Build, Art, Sound, Words, his decision, him.

---

## 1. THE TEN WORST, worst first

| # | What a player meets | Evidence (short) | Grade | Size | Needs |
|---|---|---|---|---|---|
| 1 | **Smoking, the word that comes with the $2.99 Tinkerer, does half of nothing from floor 6 on, and is an "untouchable" switch on floors 1 to 5.** Its Smoke Cloud ("enemies outside cannot target you") and its Smoke ("loses sight of you beyond 2 tiles") are never asked by 66 of the 80 monster kinds of floors 1 to 20: every kind with rules of its own, which is every monster of floors 11 to 20 and most of 6 to 10. On the old kinds (skeletons, bats, archers, cultists, daggers, trolls) the reverse: a Tinkerer who aims at her own feet keeps a cloud over herself **98% of a 45 s fight, 44 s unbroken**, and what stands outside it holds still. | `monster.gd` 653-662 (an own-rules monster takes its step and returns) before 671-676 (the only call of `hidden_from`); no own-rules script reads it (`grep hidden_from`, `hero_hidden` in `act1/ act2/ act3/`: none). Measured: `audit_smoke.txt`. Scald's steam (`hero_hidden`) has the same hole. | BAD | M | Build |
| 2 | **Bosses whose one blow can still fell a whole hero, against his own cap.** His rule (bosses_and_barrier.md rule 3c): no harder blow takes more than 60% of a hero who was whole, no move or chain more than 80%. Measured today, live switches: one blow over 60%, the **Quill's lines 71%** (a Ranger fell), the **Princess's Vow 68%** (a Warlock fell), the **Ossuary Amalgamation's devour 63%**; a chain over 80%, **floor 9's Troll Chieftain 94%** and **the King's Weight 89%**. And the **Censor fells a good player 0.7 times a fight** (target: 1 in 10 at most), his ink keeping the Barrier down: on a good player his harms land on a full Barrier 3% of the time (every other boss 26% to 100%). | `raw/audit_boss_scraper.txt` (the Quill's table), `audit_boss_princess.txt`, `audit_boss_amalgam.txt`, `audit_boss_warchief.txt`, `audit_boss_gking.txt`, `audit_boss_censor.txt`: "worst one harder blow", "worst move or chain" and "good: falls" lines. | BAD | M | Build (with Design's targets) |
| 3 | **The six heroes are far apart.** On the same floors with the game's own test heroes and the same plain player, the Warlock deals about half of what the Warrior and the Brawler deal and kills an ordinary monster 3 to 12 times slower; the Ranger is as slow on floor 10. Damage a second while fighting: floor 10, Brawler 343, Warrior 281, Mage 229, Tinkerer 170, Warlock 156, Ranger 95; floor 15, Brawler 415, Mage 321, Warrior 294, Tinkerer 231, Ranger 182, Warlock 129; floor 20, **Mage 1,068** (128 of the floor's 129 monsters dead in 90 s), Brawler 760, Warrior 669, Warlock 504, Ranger 374, Tinkerer 362. | `balance/tables.md`, "The curve" (90 s of the autopilot per hero per floor, `--only=audit_curve` with `WS_AUDIT_TRIAL=1`). | BAD | M | Design, then Build |
| 4 | **Ordinary monsters are no threat to a hero geared as the game gears him.** From floor 5 on an ordinary monster's blow that lands takes 1% to 7% of the test hero's life and Barrier, and for four of the six heroes most ordinary monsters die to the first hit (median 0.00 to 0.8 s from first hit to death). His rulebook: “Tense early, godlike late. A new hero reads every wind-up, and every fight counts”. | `balance/tables.md`, "The curve": kill times and "a normal's blow landed". | BAD | L | Design (his decision on how hard), Build |
| 5 | **Gear stops getting better at floor 20, but Delve Deeper makes every monster a third stronger per depth without end.** Every drop table, the vendors and the gamble stop at floor 20's; Delve's "better loot" is only +15 magic find a depth. Past a few depths every hero meets a wall he cannot gear past. | `loot.gd` 1221-1230 (`power()`/`_tp()` clamp 1-20), 3241 (vendors 1-20), 3570-3575 (gamble 20 in endless); `main.gd` 236 (`DELVE` tough 4/3, mf 15), 450-455. `assets/loot/depth/` has 20 files. | BAD | M | his decision, then Build |
| 6 | **Some melds are worse than their own words.** On one test hero (the words check's Warrior and pack), **Avalanche (Power + Frost) in front of the Strike deals 0.48 times what NO word deals** (Frost alone 4.00x, Power 2.67x): its push throws the pack out of a melee swing's reach. **108 of 378 melds in front deal less than the better of their two words** (29 of them more than 10% less, e.g. Wildfire, Fire + Lightning, 4.43x against Fire's 5.25x); 63 behind. | `balance/raw/audit_words.tsv`, `balance/words_melds_vs_parts.tsv` (`--only=wordsaudit`). | BAD | M | Design |
| 7 | **Words and melds for money, against his rulebook's pillar 5.** Buying the Tinkerer or the Brawler gives Smoking or Charging, words nobody else can ever find, and 53 class melds only their owners can make. Pillar 5: “Fair to everyone. The game is free; money never buys power, a random draw, or a way past waiting.”; and: “Power: no words, gear, levels or talent points for money.” | `class_words.gd` 1-25 (owners' words alone), `check_class_melds.gd` 4-6 (owners only, never drops); RULEBOOK.md lines 39 and 474. | BAD | S (a decision) | his decision |
| 8 | **The wordsmith never sells the deep words.** His shelf is drawn from floor 10's list from floor 11 on and in endless, so Pulling, Splitting, Hexing, Stilling, Binding, Piercing, Bleeding, Reaping, Culling, Surging, Plundering and Mirroring are never on it; and a word costs 300 gold for each floor cleared (6,000 at floor 20). | `loot.gd` 3340 (`clampi(depth, 1, 10)`), 3357-3358 (`word_price`); `assets/loot/items.json` `words.at` (11 and 16 add the 12). | WEAK | S | Build |
| 9 | **CORRECTED (14 Dec 2026, on fix/visit-same): the visitwords failures were mostly the check's own.** It held each visit against a floor's first laying, though floors 2, 5 and 9 are laid from one of several (new_floor.gd), and miscounted floor 2's wall climbers and an endless prize-carrying leader; with the check mended the game passes 43 of 43. What was real: on an endless level, reloading re-rolled its extra pack members' places, its prize carriers and its royals; and on any floor a carried word that may not drop there was replaced by a random word drawn from the previous place's list. Both mended on fix/visit-same (34c106b0). | `fix/visit-same` e396e689, 34c106b0; `--only=visitwords` 43/43, `--only=visitsame` 23/23 | (was WEAK) | M | Build (done) |
| 10 | **The level select, in the shipped OPTIONS menu, hands out floor 16 to 20 test heroes all at level 21**, so those of floors 17 to 20 are 1 to 4 levels under the game's own hero level for them (22 to 25), so the High City played from it is harder than the game means; and the floor 2 and 3 test Warlock, Ranger and Tinkerer have no Barrier at all, though the boss tuning assumed every test hero has some. | `assets/loot/trials.json` (levels: 2,5,6,8,10,11,11,13,15,16,17,18,19,20,21,21,21,21,21); `loot.gd` `XP_BY_LEVEL.targets` (…20,21,22,23,24,25); `title.gd` 216-217 (PRACTICE ROOM, LEVEL SELECT in OPTIONS); `audit_boss_chained.txt` (ranger, warlock, tinkerer: "barrier full 0%"). | WEAK | S | Build (remake the five), his decision (ship the level select?) |

---

## 2. Every finding, grouped

### 2a. The curve (level, gear, damage, danger), floors 1 to 20

How it was checked: the hero level on arriving worked from the floors' own files and `loot.gd`'s experience rules
(`tools/audit/xp_curve.py`); each class's level select test hero (the game's own model of a hero ready for that floor) put on
floors 2, 5, 10, 15 and 20 with the game's plain autopilot for 90 s at the game's own monster life, nothing harming him, every
blow that would have landed on him counted after his armour, dodge and resistances (`godot/scripts/audit/curve.gd`).

The level curve is ON TARGET (checked, fine): a player who kills every monster arrives one level over the game's own hero level for
the floor (floor 10 at 16 against 15; floor 20 at 26 against 25); one who kills 70% arrives on it or one under. The experience
rule (`XP_BY_LEVEL`: more under, less over) pulls everyone back to the line. Worked by `tools/audit/xp_curve.py`:

| floor | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| level on arriving, all killed | 1 | 3 | 5 | 7 | 9 | 10 | 11 | 13 | 14 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 |
| level on arriving, 70% killed | 1 | 2 | 4 | 6 | 8 | 9 | 10 | 12 | 13 | 14 | 16 | 16 | 17 | 19 | 20 | 21 | 22 | 23 | 24 | 24 |
| the game's hero level for it | 1 | 2 | 5 | 6 | 8 | 10 | 11 | 11 | 13 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |
| the level select's test hero | - | 2 | 5 | 6 | 8 | 10 | 11 | 11 | 13 | 15 | 16 | 17 | 18 | 19 | 20 | **21** | **21** | **21** | **21** | **21** |

The test heroes on their floors (the full table, every class: `balance/tables.md`):

| floor | his damage a second (fighting) | an ordinary monster: life, dies in (median, first hit to death) | an ordinary monster's blow landed, of his life+barrier | the biggest blow landed |
|---|---|---|---|---|
| 2 | Warrior 54, Warlock 22 | 21-24; 0.60 s / 2.47 s | 2-3% | 9-20% |
| 5 | Brawler 143, Mage 117, Warrior 114, Ranger 74, Tinkerer 72, Warlock 57 | 45-50; 0.00 to 0.84 s, Warlock 3.43 s | 1-4% | 4-19% |
| 10 | Brawler 343, Warrior 281, Mage 229, Tinkerer 170, Warlock 156, Ranger 95 | 76-98; 0.00 to 0.77 s, Warlock 2.77 s | 1-4% | 1-22% |
| 15 | Brawler 415, Mage 321, Warrior 294, Tinkerer 231, Ranger 182, Warlock 129 | 139-199; 0.00 to 0.44 s, Warlock 3.90 s | 2-4% | 5-9% |
| 20 | Mage 1,068, Brawler 760, Warrior 669, Warlock 504, Ranger 374, Tinkerer 362 | 281-358; 0.00 to 2.73 s | 5-7% | 9-29% |

| Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|
| Ordinary monsters are a walkover for the game's own test heroes (ten worst, 4). Where the curve goes flat: floors 5 to 15, where his damage climbs (114 → 294 a second for the Warrior) faster than a monster's life (48 → 139) and its blow stays at 1-4% of him. Floor 20 is the only floor where an ordinary blow reaches 5-7%. | tables.md, "The curve" | BAD | L | his decision, Design, Build |
| The heroes far apart (ten worst, 3). The weakest: the Warlock (lowest damage on floors 2, 5 and 15; his ordinary kills 3 to 12 times slower than the rest), with the Ranger and the Tinkerer behind the rest from floor 10; the strongest: the Brawler, and the Mage at floor 20 (1,068 a second, three times the Tinkerer's 362). Read with care: the autopilot is a plain player (nearest monster, quick attack and hold, no clever play), the same for all. | tables.md | BAD | M | Design |
| Champions (the yellow packs' leaders, 3 times the life) are the one wall on the floors: on floor 15 (1,416 life) none of the six test heroes killed one in 90 s; on floor 20 (2,754) only the Warrior (6.5 s) and the Mage (5.5 s); on floor 10 four did, in 7 to 23 s. | tables.md, "champion: life, dies in" | WEAK | M | Design |
| Endless levels do not get harder level by level, though his rulebook says “each after it 10% more life and damage than the one before”: since Delve Deeper (his, 25 Nov 2026) an endless level is as strong as "floor 21" at depth 1 and only Delve raises it (x4/3 a depth). The rulebook's line is out of date. | `main.gd` 216-236 (DELVE, "an endless level is no harder than the one before it"), 699-710 (`endless_strength`), 450-455; RULEBOOK.md "Endless mode" | POLISH | S | Words (the rulebook line, with his yes) |
| Endless experience stops at about level 30: an endless level's hero level is its depth + 6 (27 at Delve 1), every level over its band pays 30% less, down to a tenth. The second behind slot opens at 30, so it is reached; past it a hero barely grows unless he delves. | `loot.gd` 1907-1925 (`XP_BY_LEVEL`), 1983-1995 | POLISH | S | his decision |
| Gear stops at floor 20 while Delve grows the monsters (ten worst, 5). | as above | BAD | M | his decision |

### 2b. The bosses

How it was checked: the profile fight run (`check_boss_profile.gd`, Design's own tool) for every boss with the switches as they
are live (`WS_PROFILE_SIDES=on`), both its players (CARELESS stands in and swings; GOOD dodges every warned move) and all six test
heroes, with a watcher beside each fight (`godot/scripts/audit/boss.gd`): every frame, whether the boss is in a move or not, the
hero's Barrier and life; each harm that lands kept with his Barrier just before it. 23 runs (the Scraper's run weighs the Quill too), 276 fights.

His complaint, 1 Dec 2026: “Bosses don’t really attack fast enough to get through barrier.  By the time they attack again it’s
filled back up.” **Measured today: answered for nearly every boss.** Against the careless player (who stands in and takes it),
82% to 94% of the harms reach his life for the Chained One, the Crier, the Rat King, the Scraper and Quill, the Censor, the
Amalgamation, the Unfinished, the Carrion Queen, the Princess, the Cantor, the Hollow Stag and the Mist Wolf (and the Warped
Wordsmith tuned), his Barrier full only 10% to 37% of those fights; 63% to 75% for the Fleshmancer, the Prince, the Glass Queen, the
Moth, the King and the Drowned Eye. The good player (who dodges) keeps a full Barrier for half the fight or more, as he should (the
Censor apart: 16%). Still soft on the careless player: the **Headsman** (51% of his harms land on a full Barrier, 41% reach life),
the **Physician** (43%, 37%), and **floor 9's Troll Chieftain**, of whom it is still just what he said: 75% of his harms land on a
full Barrier, his blows 3.0 to 3.3 s apart with gaps over 5 s in most fights, the Barrier full 48% of the fight, a careless player
falling 0.2 times (target 2-3). Table: `balance/tables.md`, "Bosses: barrier and idle time".

| Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|
| Five bosses break his caps (three on one harder blow, two on a chain; the finale's tuned Flame a sixth), and the Censor fells good players 7 times as often as his target (ten worst, 2). | as in the ten worst | BAD | M | Build |
| Bosses still off their own profile targets (the known card “Balance every boss to his profile”), measured today: the **Ossuary Amalgamation** strikes a good player 0.1 times a minute (target 1.2) and a careless one falls 0.5 times (target 1-2); the **Fleshmancer** gives 15.7 moves to dodge a minute (target 31) and never fells a careless player (target 1-2); the **Physician** never fells a careless player (target 3); the **Prince** fight runs 64 s for a good player (target 50) and the **Carrion Queen** 60 s (target 40); the **Princess** and the **Prince** fell a careless player 1.3 times (target 3-4); the **Glass Queen** (floor 18) gives a good player 16.6 moves to dodge a minute (target 37), strikes him 2.3 times a minute (target 5.5) and fells a careless one 0.7 times (target 3-4); the **Cantor**'s fight runs 73 s for a good player (target 55) and fells a careless one once (target 2-3); the **Hollow Stag**'s runs 67 s for a good player (target 40). | the "today against target" tables in `raw/audit_boss_<boss>.txt` | WEAK | M each | Build |
| **Floor 9's Troll Chieftain** (the warchief): the Barrier complaint still true of him (above); his worst chain of blows takes 94% of a whole hero (his cap 80%: smash, slam, slam, war cry, slam, rush …); and the careless Warlock did not kill him in 150 s (the only fight of the run not won). | `raw/audit_boss_warchief.txt`, `bossprofile_warchief.txt` ("NOT WON in 150 s") | BAD | M | Build |
| **The King (floor 19) cannot be beaten by a good player inside two and a half minutes**: three of the six good players (the Warrior, the Brawler, the Ranger) had not killed him at the run's 150 s cap (his life 15,941; 20,723 with the Ranger's fight's rolled words); the good fight's mean is 123 s with those three stopped at 150 (his target 115). Against the careless player he fells 0.3 times (target 3-4). | `raw/bossprofile_gking.txt` ("NOT WON in 150 s"), `audit_boss_gking.txt` | WEAK | M | Build |
| **The Drowned Eye (floor 10) is not beaten inside two and a half minutes**: 11 of the 12 fights reached the run's 150 s cap (only the careless Warrior won, at 117 s); his GIANT target is 95 s, and his build notes already read his three bars as a fight of three to six minutes for the test heroes (README part l, "for Design"). A long, flat fight on floor 10. | `raw/bossprofile_eye.txt` ("NOT WON in 150 s", 11 lines); `godot/README.md` line ~3089 | WEAK | M | Design, Build |
| **The Moth (floor 20)** gives a good player 18.5 moves to dodge a minute (target 39) and strikes him 2.7 times a minute (target 5.8); a careless one falls 0.3 times (target 3-4); the good Brawler did not kill her in 150 s. | `raw/audit_boss_moth.txt`, `bossprofile_moth.txt` | WEAK | M | Build |
| **The Mist Wolf** (floor 9's other side boss): an 18 s fight, a careless player falls 0.2 times (target 2-3). | `raw/audit_boss_mistwolf.txt` | POLISH | S | Build |
| **The Warped Wordsmith** (the finale) is not tuned in the game: his switch is the only one left off. His tuned numbers, tried in the run with his switch on for it: a good fight 124 s (target 150), a careless player falls 7 times, but his Flame chain takes 90% of a whole hero (a Warrior fell; cap 80%), and four of the twelve fights were not won in 150 s (his life 39,780). | `boss_fear.gd` 125 (`"wsboss": false`); `raw/audit_boss_wsboss.txt`, `bossprofile_wsboss.txt` | WEAK | M | Build, his yes to a film |
| **The Unfinished** (floor 6) has no entry in the bosses' table at all; he plays "as today" (his life 4,320, a careless player falls 2.8 times, his heaviest blow 29%): close to his GIANT targets, but never tuned. He walks at 0.9 tiles a second, a fifth of the hero's 4.6. | `boss_fear.gd` TABLE (no "unfinished"); `act1/unfinished.gd` 10-12; `raw/audit_boss_unfinished.txt` | POLISH | S | Design |
| How much of a fight a boss spends in no move at all: the Warden 44% (his gentle floor), the Scraper and Quill 30-41%, the Carrion Queen 33-36%, the Moth 31%, the Warped Wordsmith 26-30%, the Crier 22-31%, the Unfinished 25-36%; the rest 10% to 25%. | tables.md | POLISH | - | Design (to read) |

### 2c. The dumbest enemies

How it was checked: each kind's rules read (`monster_moves.gd`, each own-rules script's `ACTS`), and watched in the curve runs
above (moves begun a minute, ground walked, time standing still in no move while the hero was more than 2.5 tiles off: table
`balance/tables.md`, "What each monster kind did"). 80 kinds live on floors 1 to 20; 66 have rules of their own; 9 fight by the
old moves table (archer, boneward, brute, champion, cultist, dagger, marksman, priest, warden); **5 have no move at all**, one blow
and a walk.

The 15 that do least (they walk up and hit, or do one thing; worst first):

| # | Kind (floors) | What it does | Evidence |
|---|---|---|---|
| 1 | **Troll Chieftain** (3, 4; an ELITE, a named leader with a word) | nothing but walk (1.6 tiles/s) and one blow; floor 9's Troll Chieftain (the warchief) has four moves | no `chieftain` in `monster_moves.gd` MOVES nor in `monster.gd` BOSS_AI; `floor3v4`, `floor4v4` monsters.json |
| 2 | **Ossuary Golem** (4, 5; large) | walk 1.3, one blow | the same: no moves |
| 3 | Skeleton (1-5) | walk, one blow | the same; watched: no move begun in 515 s awake |
| 4 | Bat (1-5) | flies at him, one blow | the same |
| 5 | Shade (2-5) | the same | the same |
| 6 | Hushed townsfolk (11-15, the city's mob on every floor) | shuffles at 0.9 tiles/s (the hero 4.6), one lunge-grab | `act2/hushed.gd` 4-7 |
| 7 | Plague rat (12) | one bite | `act2/rat.gd` |
| 8 | Dagger cultist (4-10) | one move, its frenzy of stabs | `monster_moves.gd` "dagger" |
| 9 | Cultist (2-10) | one move, its fire sigil; stands still 30% of its time | watched |
| 10 | Swan (16) | charge and one bite | `act3/swan.gd` |
| 11 | Hushed gardener (16) | one lunge | `act3/gardener.gd` |
| 12 | Hound (11) | one pounce | `act2/hound.gd` ACTS |
| 13 | Fog wolf (9) | one lunge | `act1/wolf.gd` ACTS |
| 14 | Bog leech (10) | one latch | `act1/leech.gd` ACTS |
| 15 | Firepot thrower (6-10) | one lob | `act1/firepot.gd` ACTS |

| Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|
| Two kinds with fewer moves than his rule gives them: the Troll Chieftain (a medium elite, one blow) and the Ossuary Golem (large, one blow). His rulebook: “Tiny and small monsters have one attack, medium two, large two or three, the boss four”. | as above (their `size` in the floors' `defs`: medium, large); RULEBOOK.md line 400-401 | WEAK | M | Design, Art (pictures for a move), Build |
| The floor 2 wall climbers stand still in no move 74% of their awake time with the hero more than 2.5 tiles off (lunge 1.7 a minute). | tables.md (kind `climber`) | WEAK | S | Build |
| The Hushed move at a fifth of the hero's pace: on floors 11 to 15 they never reach a hero who walks. | `act2/hushed.gd` 4 | POLISH | S | Design |

### 2d. Words and melds

How it was checked: every one of the 440 words the game knows (5 damage words, 30 shape words, 26 ranks, 378 melds, the 53 class
melds among them), alone in front of the Strike and alone behind it, on one test hero (the words check's Warrior with the
greatsword, level 20's slots, floor 2's pack of six held in place, one an elite), the dice the same, stepped by hand
(`godot/scripts/audit/words.gd`, built on `check_ten_melds_dump.gd`'s fight): eight Strikes into the pack and what lies on it after.
Its worth: what the pack lost, against no word (1,368). This measures DAMAGE only; a word whose worth is holding, healing, gold or
safety shows 1.00 and is judged by what it does instead.

| side | the best | base words (x no word) | ranks |
|---|---|---|---|
| front | Lens (Surging+Precise) 8.03, Anvil (Heavy+Fire) 7.34, Embers 7.09, Nova 6.96, Cinderhaze 6.92 (a class meld) | Fire 5.25, Lightning 4.23, Frost 4.00, Power 2.67, Piercing 2.23, Splitting 2.07, Surging 1.61, Heavy 1.57, Poison 1.40, Precise 1.34, Hexing 1.18, Frenzied 1.09, Bleeding 1.07, Twin 1.06, Vast 0.85, the rest 1.00 | Fire II 5.81 … Vast II 0.77 |
| behind | Cluster (Twin+Volatile) 5.38, Galvanic 5.23, Fuse 4.90, Demolition 4.89 | Piercing 2.43, Volatile 2.43, Precise 1.75, Vast 1.53, Poison 1.38, Twin 1.33, Power 1.23, Mirroring 1.23, Bleeding 1.21, Fire 1.18, Lightning 1.18, Splitting 1.10, the rest 1.00 | Piercing II 3.14 … |

| Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|
| Avalanche halves a melee Strike; 108 front melds under their better word (ten worst, 6). | `raw/audit_words.tsv`, `words_melds_vs_parts.tsv` | BAD | M | Design |
| Vast in front costs 15% of the damage for 40% more area (its card says so); in a pack that already stands in reach it is a pure loss (0.85x; Vast II 0.77x), and every one of its eleven melds with a word that adds no damage is 0.85x. | `words.gd` 1591-1598; tsv | WEAK | S | Design |
| Fire is the best word in front by far (5.25x; its melds 4.4x to 7.3x), twice Power (2.67x). Fire in front is the build every player will find. | tsv | WEAK | M | Design |
| Smoking in front and Charging in front and behind add no damage on this test (1.00x); their worth is their twist (misses, the lunge, the Unstoppable). Charging's lunge needs room this held pack does not give, so its +25% did not show here. 19 of the 53 class melds in front and 24 behind add no damage at all; the best are Cinderhaze 6.92x (Smoking+Fire) and Comet 4.94x in front, Breaker 4.18x and Run Through 3.42x behind. | tsv | POLISH | - | Design (to read) |
| Smoking's cloud does nothing to own-rules monsters, and on old monsters can be kept up for ever (ten worst, 1). | as in the ten worst | BAD | M | Build |
| Noose (Culling+Binding) in front tightens 4% of a held monster's whole life a pull; its card says only "a little life each second". | `mh_cull.gd` 596 (`max_life * 0.04`); `melds52.json` "noose" frontText | POLISH | S | Words |
| Rime Ward still only works when a blow is blocked, and blocking comes only from Guarding on gear (TO_LOOK_AT 38, unchanged). | `words.gd` 1956, 2033 ("blocking a hit chills its maker") | WEAK | S | Design |
| Four of the 440 cannot be set in an attack at all (Chains, Siege, Toll, Crown): "Only for the Rim's door", as they should be. | `log_words.txt` | (fine) | - | - |

### 2e. Talents and moves

How it was checked: every talent of the six trees as the game shows it (`--only=audit_talents`, 131 rows:
`balance/raw/audit_talents.tsv`); each talent's id looked for in the code that plays (not the check scripts): **all 131 are read
somewhere** (none dead by being unread); the numbers on 74 cards held against the numbers the code uses (listed in part 3).

| Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|
| The Brawler can take Light Feet, Stoke, Hang Time and Momentum with four points (level 20): his jump's cooldown 4 s → 2.67 s, each flying blow that lands takes 2 s off it, Momentum lights a new globe for every flying blow that lands, and Hang Time makes him untouchable through every jump and flying blow. The share of a fight he can spend untouchable could not be measured (part 4); by the numbers his jump is ready again about 0.7 s after each landing blow. | `talents.json` vetTalents (lightFeet 0.667, stoke 2); `heroes/brawler.gd` 370, 843-844, 1049-1053; `vjump` cooldown 4 (`words.json` skills) | WEAK (to measure) | S | Build |
| None found where a card's number is not the code's (74 checked). | part 3 | (fine) | - | - |

### 2f. Items and money

| Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|
| The level where gear stops getting better: floor 20, for drops, vendors and the gamble (ten worst, 5). | `loot.gd` 1221-1230, 3241, 3570-3575 | BAD | M | his decision |
| The wordsmith's shelf stuck on floor 10's words (ten worst, 8). | `loot.gd` 3340 | WEAK | S | Build |
| **No unique off-hand at all** (no quiver, shield or tome off-hand among the 130 uniques), besides the known missing wand uniques. | `items.json` uniques: mainhand 43 (bow 6, staff 6, wrench 6, wraps 6, tome 6, greatsword 5, battleaxe 4, warhammer 4, wand 0), amulet 15, ring 13, boots 13, helm 12, chest 12, gloves 12, belt 10, off-hand 0 | WEAK | L | Design, Art |
| The Lexicon (the roguelike's carry-over: “what they leave behind helps the next”) doubles its price for every word kept: 150, 300, 600 … the 10th word costs 76,800 and ten together 153,450 gold, more than all the gold a full run of floors 1 to 20 drops (about 119,000 from its monsters); six words cost 9,450 together, eight 38,250. | `loot.gd` 3664-3670 (`keepCost` x 2^kept); `items.json` tune `keepCost` 150; gold worked from the floors' files and `on_kill` (part 3) | WEAK | S | his decision |
| Gold against prices: from floor 2 a full floor's monsters drop about 1.2 to 2.9 words' worth of the wordsmith's price (300 x floors cleared): 219 gold on floor 1, about 1,000 on floor 2, 5,200 on floor 10, 7,250 on floor 20; 119,000 over the 20 floors. Vendors' gear is cheap beside it (a floor 6 piece 140 to 180 gold). Gold has few sinks once a player stops buying words. | `loot.gd` 858-990 (`on_kill`), 3357; `items.json` tune | POLISH | - | Design |
| Runedust: the meld costs 1; the Fleshmancer drops 3, every stronghold and the Bells drop more. Never short in the floors read. | `words.json` melds.tune cost 1, fleshmancerDust 3; `act1/holds.gd` 533, `act2/bells.gd` 325 | (fine) | - | - |

### 2g. Exploits and dead ends

| Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|
| An untouchable Tinkerer on floors 1 to 5 (her own Smoke Cloud for ever), ten worst 1. | measured | BAD | M | Build |
| Saving and reopening mid-floor re-lays floors 2, 5, 9 and endless levels differently (ten worst 9): a way to re-roll a floor's packs. | visitwords | WEAK | M | Build |
| Death's cost is as his rulebook says (Normal: what was found on the floor and a quarter of the gold carried in; level, gear worn in, words and talents kept; Hardcore and every endless death: the hero gone, the Lexicon and stash kept). | `main.gd` 10150-10230 (`will_wake`, `wake_save`, `losses`), 724 (`GOLD_SHARE` 0.25) | (fine) | - | - |
| A word burned into gear asks first (BURN IT / CANCEL); a sale can be bought back for the rest of the visit (30 pieces, 9 words kept); Delve Deeper asks twice. Nothing is lost for good by one wrong tap that was found. | `inventory.gd` 2413-2414; `loot.gd` 3170-3215, 3380-3395; `inventory.gd` 4462-4483 | (fine) | - | - |
| The level select and the practice room give nothing that lasts: a test hero is never saved and starts with an empty Lexicon and stash; the practice room pays no experience and drops nothing but orbs. | `main.gd` 1538-1545 (`saving = false` for both), 1997; `loot.gd` 860-866, 906-910 | (fine) | - | - |

### 2h. The known failing check, `--only=visitwords`, in plain words

Run today: 43 lines, **14 wrong** (3, 4, 7, 10, 11, 12, 14, 17, 18, 19, 38, 39, 40, 42), as known. What they mean for a player:

| Lines | What the check found | What a player meets |
|---|---|---|
| 7, 14, 42 | the run written and read back, the floor laid again: of 257 / 283 / 325 monsters, all "otherwise than on the visit before" | Close the game on floor 2, 5 or 9 or an endless level and open it again: the floor's packs come back different (floors 13 and 17 come back the same). A way to re-roll a hard floor. |
| 4, 11, 18, 39 | monsters made anew whose kind is not one of its place's ("cultist in pack 13: no kind of its place"), with more words than any of its rank in the files ("deer with 2 words") | Packs that the floor's design never has: plain monsters with an elite's words. |
| 12, 19, 40 | "pack 4: shade leading shade", "deer leading deer", "pack 5 with 0 leaders" | A pack led by an ordinary kind made into a leader (floor 9 pack 5: a Volatile Precise Twisted Deer, 502 life, leading deer of 167). |
| 10, 17, 38 | monsters kept as the files have them come out as other kinds ("brute 324, the files' wolf", 1,210 life against 68) | **Unsure:** the same number 324 is used by a new deer on the other visit (`visitwords_f9.txt` pack 44), so this may be the check matching by a number the shuffle reuses, not a wolf truly turned into a troll. Needs Build to look. |
| 3 | "climber 283 … not in the files" | Floor 2's wall climbers are newer than the check: the check is out of date, nothing for a player. |

---

## 3. Checked and fine

- **The level curve**: arriving levels against the game's hero level for each floor (part 2a table), floors 1 to 20, for players who kill 100% and 70%.
- **Experience by the gap** (`XP_BY_LEVEL` on): more under the band, less over it, floors 16 to 20 at 70%; endless at depth + 6.
- **The floor's pay held** (`PAY_HELD`, on with the longer floors): factors 0.61 to 0.97 on floors 2 to 10 (from each `monsters.json` `payHeld`), keeping the longer floors on the curve.
- **The Barrier against the bosses** (his complaint of 1 Dec): for 19 of the 22 bosses measured against heroes with a Barrier (all but the Headsman, the Physician and floor 9's Troll Chieftain; the Warden's floor 1 heroes have none), a careless player's Barrier is broken and most harms reach his life (part 2b).
- **Boss switches**: 22 of 23 bosses' own switches on (`boss_fear.gd` 123-125), each at his yes to a film.
- **Words a floor**: about 4 to 9 words a floor from floor 2 (monsters' `carries` in the files, the ordinary 0.3% grown by depth, the boss's 1 and its chance of a second): about 54 by floor 10 and 116 by floor 20. Enough to fill every slot (12 at level 30) and meld.
- **Every item affix that can roll is read by the game** (42 stats in `items.json`; the one no code reads, `pickupPct`, is never rolled: 0 in the pools). Max Mana and Mana Regen are turned into Cooldown Recovery as their lines say (`loot.gd` 717).
- **Uniques' drop rates** (`items.json` uniques.drops): 0.2% an ordinary item, 0.4% an elite's, 0.8% a hoard's, a boss 10%; 130 uniques.
- **Talent card numbers against the code** (74): Twin Axes 65%, Rend 33%/3 s, Red Mist 8%/4 s/5, Tremors 3 x 0.35 s, Heavy Head 0.5 s, Bulldozer 0.8 s, Executioner 25%/+100%, Thick Skin +100% under 50%, Bulwark 20% to 100%, Shieldwall 2.4/1.6/1 s, Second Wind 2.4/1.8/1 s, Honed Edge 50%/3 s, Giant Slayer 3% x 10, Venom 8 stacks, cloud 1.6/3 s, Quick Draw every 5th, Long Shot 0.9, Light Step 3 charges, Hunter's Mark +200%, Split Shot 3/6 tiles, Hail 2.5, Far Sight 8, Steady Aim 1 s, Kindling 2 s/30%, Flame Warp 40%/3 s, Hearth +100% (BURN_MORE 1.0), Inferno 25%, Charged 6 tiles/120%/5/3.5, Forking +2, Storm Warp 4/3.5/100%, Overload 3/4/50%, Stormcaller 2 s/5/80%, Bitter Cold 50%/2 s, Deep Freeze 3 tiles, Frost Warp 2.2, Shatter +100% and 40%, Ice Shell 20%/2.2/2 s, Warding Warp 25%, Hunger 2 s, Terrible Roar 2 s, Feast 10%, Bloodlust 10% to 100%, Hellwave every 3rd/5 tiles/80%, Damned Souls 6/100%, Hex Chain 3/4/35% (`talents.gd` 333 over the file's 0.7), Blazing Arm 1.6/25%, Withering 50%, Pyre 1.6/60%, Phantom Step 2 s/5, Soul Debt 10%, Soul Ward 10%/150%, Hellhide +100%, Cluster Bombs 3/1.5/35%, Tar 80%, The Big One 5th/200%/0.8/1.2 s, Lightning Rod 4/3 s, Shrapnel 1.4/60%, Prospector 4, Overdrive +100%/5 s, Growth Serum 100%/100%/5 s, Bodyguard 3/50%, Smoke Screen 3 s/50%, Fortune 1%/100 gold, Viper Jab 60%, Guard Up 50%, Knockdown 2 s, Launcher +100%, Switch Kick 50%, Long Legs 1, Aftershock 1.5, Thunder Knee 3/3.5/50%, Light Feet 33%, Stoke 2 s, The Full Set +200%/3 tiles. (`assets/talents.json` tune, warriorTune, vetTalents, warlockTalents, tinkerTalents; `talents.gd` DEF_TUNE 108-120.)
- **All 131 talents are read by the game's code** (none unread).
- **Death, Hardcore, endless deaths**: as the rulebook (part 2g).
- **Nothing lost for good by one wrong tap** among burning, selling, Delve (part 2g).
- **The level select and practice room leak nothing into a real save** (part 2g).
- **Runedust** never short (part 2f).
- **The four Rim-door words** refuse an attack, as meant.

## 4. Could not check, and why

- **The Brawler's Hang Time**: the run (`--only=audit_hangtime`, floor 10's test Brawler swiping at whatever was near for 45 s)
  gave untouchable 1% of the time with no talents and 3% with Light Feet, Stoke and Hang Time (and with Momentum too), but no
  monster's blow reached him in any of the three runs, so the fight it was meant to show did not happen (a first try on floor 15
  stood still: the game paused itself once a run, let go on the second try). The worked numbers are in part 2e; it needs a
  hand-played look.
- **The Drowned's frost grab (floor 10)** was never seen begun in 483 s of Drowned awake across the six heroes; their retch was
  (7 a minute). The heroes kill them in under a second once in reach, so this may be only that; not called a finding.
- **Endless levels 1 to 20 with a hero**: not played. Worked from the code instead (part 2a): at Delve 1 every endless level is as
  strong as one; the step from floor 20 to endless 1 is +5% life (life scale 8.0 over floor 20's 7.65).
- **Each game mode**: Normal and Hardcore differ only in what a death costs (checked in the code); the curve is the same.
- **Every talent doing what it says in a fight** (131): their numbers and that each is read were checked; each one's effect in a
  fight was not played one by one (the game's own `--only=talents` checks the trees' rules, not their effects; not run today).
- **Weak or broken uniques one by one** (130): not played. Only their spread over slots and their drop rates.
- **"Affixes never worth having"**: needs a value for safety and gold against damage; not measured.
- **Floors 1, 3, 4, 6-9, 11-14, 16-19 with the test heroes**: floors 2, 5, 10, 15 and 20 were played (the curve's
  sample); a fresh level 1 hero on floor 1 could not be played by the autopilot (it stood still 240 s at floor 1's first archers:
  `raw/log_curve_warrior.txt`; the autopilot's own trouble with the floor's new laying, not checked further), so floor 1 rests on the
  files and the Warden's fights.
- **Words' worth beyond damage**: the words test measures what the pack loses; holding, healing, gold and safety words read 1.00 and
  were judged from their rules only. Kill-time words (Volatile, Culling, Noose) read huge on its million-life dummies in the full
  count: the table uses the first eight Strikes (`lost8`), before any kill.
- **The Drowned Eye's idle time**: his moves are his fight's, not acts the watcher can read, so his "in no move 100%" in
  `balance/tables.md` means nothing; his other numbers stand. The **Warped Wordsmith** was measured with his switch on for the run
  (his tuned numbers); his live, untuned fight was not run.

## 5. How it was checked (to run it again)

All from the repository root, on branch `audit/balance`, after `godot --headless --path godot --import`.

```
# the level curve, worked from the files
python3 tools/audit/xp_curve.py 1.0 0.7

# the bosses: every fight run with the watcher (one boss after another), live switches, both players, six heroes
tools/audit/run_bosses.sh docs/audit/2026-12-13/balance/raw warden headsman chained amalgam fleshmancer unfinished queen \
  cantor stag eye crier ratking scraper physician censor princess prince gqueen gking moth wsboss warchief mistwolf

# the curve: each class's test hero on a floor, 90 s of the autopilot at the game's own monster life
CAP=90 tools/audit/run_dps.sh docs/audit/2026-12-13/balance/raw "2 5 10 15 20" warrior ranger mage warlock tinkerer brawler

# every word's worth
XDG_DATA_HOME=$(mktemp -d) godot --headless --path godot --fixed-fps 30 -- --only=wordsaudit --shots=<dir> --phone=1266x585 --touch=1

# the Smoke Cloud
XDG_DATA_HOME=$(mktemp -d) godot --headless --path godot --fixed-fps 30 -- --only=audit_smoke --shots=<dir> --phone=1266x585 --touch=1

# the talents' list
XDG_DATA_HOME=$(mktemp -d) godot --headless --path godot --fixed-fps 30 -- --only=audit_talents --shots=<dir>

# the known failing check
XDG_DATA_HOME=$(mktemp -d) godot --headless --path godot --fixed-fps 30 -- --only=visitwords --shots=<dir> --phone=1266x585 --touch=1

# the tables
python3 tools/audit/make_tables.py > docs/audit/2026-12-13/balance/tables.md
```

## Outside my area, tripped over (one line each)

- `docs/GODOT_HANDOVER.md` and `godot/TO_LOOK_AT.md` item 4 describe vendor shelves that never change; `VENDOR_REFRESH` is on now (`loot.gd` 3222): the notes are behind.
- The Brawler's look (`heroes/brawler_look.gd` 156) logs a shader error every run: `Condition "!actions.custom_samplers.has(...)" is true` (`raw/log_hangtime.txt`).
- `loot.gd` 3657-3659 says the Lexicon is kept "as long as the game is open"; it is saved (`save.gd` 169, 218): a stale note.
