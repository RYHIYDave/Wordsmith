# WHERE THINGS STAND (handoff)

Written 26 December 2026, the day everything new went on. Keep this page SHORT and TRUE: change the state, do not add a diary. The diary is
`docs/NEXT_VERSION.md`; the retired web game's handoff is `docs/archive/handoff_web_game_nov_2026.md`.

## 1. What the game is now

- **A Godot 4.7.2 game in `godot/`** for iPhone, Android and Windows. The web game (`src/`, `tests/`, `tools/`, `Play.html`) is retired: its TypeScript is
  only the ART AND DATA TOOLS now (painters, bakers, sculpting engines) and a reference. Nothing is released from it.
- A phone action RPG seen from above at a slant: tap, hold, swipe, swipe and hold. Words are found, put on skills, melded with one another.
- The owner directs and playtests; he does no coding. Every question to him is a pop-up with options to tap, the film or picture right above it.
- His rulebooks lead: `docs/gameplay/RULEBOOK.md` and `docs/art/RULEBOOK.md`, each with a new section since 26 December (nineteen and twenty rules, right after the Pillars, his yes); `docs/art/ATTACK_STANDARD.md`
  is part of them. The sound rulebook is retired.
- What the helpers have learnt about his taste: `docs/audit/2026-12-23/HELPERS.md` on the branch `claude/happy-shannon-jfjx0w`, 18 short sections by topic (the long one beside it: HELPERS_LONG.md).
  READ IT BEFORE DRAWING ANYTHING. What he said yes to stands in `docs/mockups/*/README.md` (October, November) and in the reports named below.

## 2. What is live

- **EVERYTHING NEW IS ON FOR EVERYBODY since the second update of 26 December** (his words that morning: “No put it all in i want it today”, and “And don't bloat it with the old stuff from before”): the portal and the random
  levels, one life, crowds, the new fights, twelve heroes, the free roll with swipe and hold, the new paint, floors, town, items, menus, title, talent trees. THE HIDDEN SWITCH IS GONE. The old pictures are out of the packs; they
  still lie in the repository.
- `main` = the second update of 1 January 2027 (THE NEW BRAWLER; below), on top of `bd10965b8` (the first of that day, the Spellslinger's name, the shops' version behind a switch: iPhone 1.0 (115), Android 1.0.55, Windows 1.0.148, all up), on top of `f2ca336bb` (the second of 30 December, less memory, no black boxes: iPhone 1.0 (114), Android 1.0.54, Windows 1.0.147, all up), on top of `8bcf7a0a9` (the first, every floor its own enemies: iPhone 1.0 (113), Android 1.0.53, Windows 1.0.146, all up), on top of `54acc90ca` (the fourth of 29 December, the Meldstone's quest: iPhone 1.0 (112), Android 1.0.52, Windows 1.0.145, all up), on top of `49087b0a6` (the third, the first meld after floor 3: iPhone 1.0 (111), Android 1.0.51, Windows 1.0.144, all up), on top of `5e0396576` (the second, the Record Stone: iPhone 1.0 (110), Android 1.0.50, Windows 1.0.143, all up), on top of `0763826a9` (the first, what one plays through the portal is a FLOOR: iPhone 1.0 (109), Android 1.0.49, Windows 1.0.142, all up), on top of `146cfacf5` (the third of 28 December, the Crier's fight and his square: iPhone 1.0 (108), Android 1.0.48, Windows 1.0.141, all up), on top of `b15f3bfe1` (the second, the wordsmith's quests start like the crafting quest: iPhone 1.0 (107), Android 1.0.47, Windows 1.0.140, all up), on top of `7196e9f9f` (the first, no hero starts with a word: Android 1.0.46, Windows 1.0.139; no iPhone build), on top of `23571ac04` (the eleventh of 27 December, the town lessons calm, every hero's stand at one pace: iPhone 1.0 (105), Android 1.0.45, Windows 1.0.138), on top of `c344e4749` (the tenth, two grounds behind Scald, Hailstorm and Wildfire: iPhone 1.0 (104), Android 1.0.44, Windows 1.0.137), on top of `478145707` (the ninth, each hero's own first meld, the stranger's lesson: iPhone 1.0 (103), Android 1.0.43, Windows 1.0.136; the owner sends this one to the testers), on top of `e8050c65c` (the eighth, the pictures packed again and the wordsmith's two lessons: iPhone 1.0 (102), Android 1.0.42, Windows 1.0.135), on top of `8c3412baf` (the seventh, the Cannoneer's barrel: iPhone 1.0 (101), Android 1.0.41, Windows 1.0.134), on top of `8cf364f96` (the sixth: iPhone 1.0 (100) never came up, Apple's side; Android 1.0.40, Windows 1.0.133: the crafting lesson, the royal cards' quest, rings for barrels and turrets, no Guardians, no fire wall, every text says what happens; below), on top of `80c0c9031` (the fifth: Nova, shots over what lies low, eight melds' names: iPhone 1.0 (99), Android 1.0.39, Windows 1.0.132), on top of `5d0168e7c` (the fourth: gate levers and chests named, the potion's lesson, the yard's view, the descriptions, a boss's runes: expected iPhone 1.0 (98), Android 1.0.38, Windows 1.0.131), on top of `2fa641c11` (the third: one weapon in each hand, the attacks' names, the ATTACKS page: iPhone 1.0 (97), Android 1.0.37, Windows 1.0.130), on top of `930f13d16` (the second, his notes of the morning: iPhone 1.0 (96), Android 1.0.36, Windows 1.0.129), on top of `4d9ff58d0` (the first: iPhone 1.0 (95), Android 1.0.35, Windows 1.0.128; everything hits harder; a low sweep for the King's knights; the Mirror Hall; letters and buttons a third smaller; the Fleshmancer's split; level 7's rock goes all the way down), on top of `c84cbf25c` (the eighth of 26 December, the Fixes chat's: the black lining on the Ranger and the Mage, the Cleric's walk in her swold, the Warden's fight, the King's Knights up close, the wordsmith's talk: iPhone 1.0 (94), Windows 1.0.127; no Android build was made of it), `cc085e8d8` (the seventh, THE CENSOR; the talents inside the inventory's window; five levels in a light of their own: iPhone 1.0 (92), Android 1.0.34, Windows 1.0.126), `57f3c9f4a` (the sixth, the town, the lobster and the crane and his fixes of the evening: iPhone 1.0 (91), Android 1.0.33, Windows 1.0.125), `9f51fe8c5` (the fifth, the map, the runes and the figures' shadows: iPhone 1.0 (90), Android 1.0.32, Windows 1.0.124), `f58444cd1` (the fourth, three fixes off his list: iPhone 1.0 (89), Android 1.0.31, Windows 1.0.123), `d0597c0a3` (the third, by another chat: his own list of the afternoon) and `9066c21db` (the second, everything new). Expected numbers of this one: iPhone 1.0 (116), Android 1.0.56, Windows 1.0.149; as read out of the build logs they stand in this page on the branch `claude/happy-shannon-jfjx0w`. The last state with the old game in it: `5c946cb5c` (26 December, noon: a mend of the test page by another chat): iPhone 1.0 (86), Windows 1.0.120; for Android `b846db545`, 1.0.29. The Android .aab
  is uploaded to Google by hand.
- Behind five taps on the word Paused (PAUSE first) stands a page with FIGHT A BOSS, frames a second and memory. Every new row can still be turned off by `--name=0` on a machine, to find a fault by halves.
- ALL TWELVE HEROES CAN BE PLAYED: `ALL_HEROES_OPEN` in `godot/scripts/shop.gd`. The shop's code stands behind it as it was, for the day the game goes on sale.
- A TASK BESIDE IS WAITED FOR BY `godot/scripts/wait_beside.gd`, never by `WorkerThreadPool.wait_for_task_completion` alone where it is not done yet: a picture made on another thread needs the game's own to hand it over, and
  both stood still for good (out of town by SAVE AND EXIT while the level ahead was being read; `tools/test_page_finger.py <dir> warrior --skip --hurry=3` tries it).
- THE FINGER TEST BEFORE EVERY UPDATE: `tools/test_page_finger.py`, a new game from the start screen to walking in town with nothing but touches. On the morning of the 26th no phone got past the first talk in town
  (“I can’t advance the dialogue to get into the game”): the panel swallowed every touch, and every check of ours had pressed with a mouse. Whatever has a new panel is tried with real touch events.
- HIS WORD “SWOLD” IS SWIPE AND HOLD (26 December 2026: “I'm calling it swold now”): a hero's big move, held after a swipe. The game's own texts still say swipe and hold.
- IN THE EIGHTH UPDATE: the black lining on the Ranger and the Mage; the wordsmith's talk with dry humour, line by line his; the Warden's fight (an awake boss is locked
  from farther off, flying shots are led, his blows break the block a hero is chained to); the King's Knights' overhead blow strikes up close; the Cleric walks under her flying flail (`heroes/big/cleric.gd`, her
  pictures in `cleric_anew_swold`). THE STRANGER SAYS NOTHING until there is a line he likes (`town_talk.json`, `stranger`).
- IN THE FIRST UPDATE OF 27 DECEMBER: EVERYTHING HITS HARDER (“The bosses, and probably everything should do significantly more damage.”): one rule in `portal_run.gd` (HOW HARD IT HITS), a blow counted as a share of the
  life and the barrier a real hero has on that level; who stands still does not live (`tools/hits.sh`, `tools/real_hero.sh`). THE KING'S KNIGHTS: a low sweep beside the overhead blow, never twice running, no knockback
  (`act3/kknight.gd`). THE MIRROR HALL: she shuts out the day and stares into her mirrors. LETTERS AND BUTTONS about a third smaller (`slate.gd` holds the measures). THE FLESHMANCER'S SPLIT never strikes without its sign.
  LEVEL 7: the rock under the road goes down out of the picture. A floor waits for its own unpacking before it is let go of (`solid_place.gd`).
- IN THE SECOND UPDATE OF 27 DECEMBER, his notes while playing: THE LEVEL-UP SCREEN shows the attack's own numbers before and after, for every hero, never a percentage alone (“Why did it show me the actual number value of my
  attack changing yesterday and now it just says 4% harder?”: `inventory.gd`, `inventory_anew.gd`, `hero.gd hit_span`). THE PORTAL HOME opens only when a boss's death has played (`home_way.gd`, `boss_end.gd secs`). EVERY HERO'S
  FIRST WORD is his pick, in one table (`loot.gd FIRST_WORDS`): Warrior, Brawler, Gladiator Power; Ranger, Assassin Poison; Mage, Cleric Frost; Tinkerer, Gunslinger Lightning; Demon, Necromancer, Cannoneer Flame. ON LEVELS 1 TO 5
  ONLY THE FIVE DAMAGE WORDS FALL (“Finisher should not be dropping early on.”: `loot.gd may_drop`). The number in the red orb is a third smaller (`hud_anew.gd`).
- IN THE THIRD UPDATE OF 27 DECEMBER: ONE WEAPON IN EACH HAND for the Gunslinger, the Assassin and the Gladiator, each its own piece with its own numbers (“The spellslinger has two wands, main hand and off hand.”:
  `heroes/six_arms.gd`; the Gladiator fights with sword and shield or with two swords by what lies in his off hand). ONE ATTRIBUTE A WORD, THE SAME ON EVERY HERO (his pick, “Always Intelligence”): Power Strength, Poison Dexterity,
  Flame, Frost and Lightning Intelligence; asked again with the numbers before him (Flame adds a Warrior 20% at level 10, 10% at 20), he said “Leave it”. THE DEMON grows with Strength and Intelligence (`heroes/demon.gd`).
  EVERY ATTACK A NAME OF ITS OWN, none with “the”, and a word in front in the form that makes a phrase with it (Flame Strike, Flaming Axefall): one table, `attack_names.gd`. THE ATTACKS PAGE keeps the bag at its foot
  and shows the attack large. HERO LEVEL AND GOLD stand in the inventory, not on the play screen; wherever one pays, the gold is shown. THE HEADSMAN'S YARD has one calm wet stone ground (`yard_anew.gd`).
  LABELS SAY WHAT THEY ARE (“Explain to me why His Words: and You: is bad design.”): WORDS FOR SALE: 600 GOLD EACH, GOLD: 1238; no “his”, “you:”, “yours”, “it” on a label, and a number has its unit. On levels 1 to 5
  the wordsmith too sells only the five damage words.
- NO ATTACK HAS A KIND OF DAMAGE OF ITS OWN (27 December: “No attack is damage specific without words”): only a word makes it fire, frost, lightning or poison, in numbers and in looks.
- IN THE SECOND UPDATE OF 1 JANUARY 2027 (game files = join/new-heroes 03eff10f1, without the pictures of heroes not yet said yes to): THE BRAWLER DRAWN NEW, the first of the twelve (the owner's yes to his film: “Yes, that's him (Recommended)”): a quarter larger, Muay Thai, a combo of four (punch, elbow, elbow, spinning elbow), kicks as Side Kick, Knee Strike and Uppercut in his talents, Finisher throws the spinning elbow once more; his six wraps, cards, bag, Record Stone head and way home with him; his old pictures are out of the app. WHO IS DRAWN NEW: the one list `IN` in `godot/scripts/first/first.gd`; `--heroesfirst=0` turns it off on a machine, `--heroesfirst=mage,warrior` turns others on where their pictures lie in godot/assets/first. After a change of the list: tools/old_files.py and tools/waiting_files.py. Checks: `--only=firstcheck`, `--only=firstown --of=brawler`, `--only=firstpages`. The code of the Mage, the Spellslinger and the Warrior sleeps in it; nothing of them changes until their name is in the list.
- IN THE UPDATE OF 1 JANUARY 2027 (game files = feat/release-build bf6d25d7b): THE GUNSLINGER IS CALLED THE SPELLSLINGER wherever a player reads it (the owner's pick; the code's id was spellslinger already). THE SHOPS' VERSION, one switch, OFF: `godot/scripts/release.gd`, turned on only by the input `release` of the iPhone and Android workflows started by hand (`live_ads` beside it for real ads, only for the public file). Off, every build is as before: every hero open, no shop, no ads. On: nine heroes and the no-ads pass for sale, a hero's word found only once that hero is bought (no foe carries an unbought hero's word), the one rise a floor for an ad or the pass, no hidden test page. Steps for the stores: docs/publishing/RELEASE.md on feat/release-build. Check: `--only=release --release=1`; testers' side: `--only=testers`. An iPhone build with `release` AND `upload` would reach every TestFlight tester with nine heroes locked: do not. Not tried: a phone, a store, a GitHub build with the input on. check_one_life.gd is brought up to date (28 of 28).
- IN THE SECOND UPDATE OF 30 DECEMBER: LESS MEMORY: `main.gd` loads its 337 check_ and film_ scripts only when a check asks for them (never `preload` one there again): the scripts alone took 1185 MB in the release program on Linux, now 900. Made after “Game crashed in the fleshmancer's lair” (an iPhone, closed by itself on the way to the boss); THE CRASH ITSELF WAS NOT REPRODUCED and its cause is not proven. iPhone builds 91, 92, 94 to 97, 99 and 101 went out with unpacked pictures, about 100 MB more.
  NO BLACK BOXES: on phones (packed pictures) the Shade's frost and the bone archers' arrow rain showed as black boxes since the wall cut of 26 December; mended in `ink.gd` (`among`, `among_plain`), `on_ground.gd`, `perils.gd`. The next largest things the start loads: all boss fights' scripts (about 100 MB, an estimate), `items.json` whole (55), the Warrior's lists before the hero is known (29).
- IN THE UPDATE OF 30 DECEMBER: EVERY FLOOR HAS ITS OWN ENEMIES AND ONE BORROWED KIND AT MOST (“So I'd really only like 1 reused mob per floor,  and id like to try and avoid that reused mob to be different every level, just so we don't get a basic cultist in in like half the levels of the game”): one table, `godot/scripts/who_lives.gd` with `assets/who_lives.json`; whoever is not in a floor's row gives his place to one who is, as the floor is made; crowds, strongholds, guards and cells too;
  as many foes as before, about as hard (measured: 7 and 9 a little softer, 19 a little harder); no kind on more than two floors; two floors that share a kind are never dealt one after the other (`portal_run.gd`); what a boss calls up in his own fight is unchanged. THIN, waiting for new enemies: 2 above all, then 9, 12, 14. Picture of all: docs/audit/2026-12-30/who-lives/folk.jpg on feat/hits-harder. Check: `--only=wholives`.
- IN THE FOURTH UPDATE OF 29 DECEMBER: THE MELDSTONE HAS A QUEST (“Make sure you get a quest to pick up the meldstone and bring it to the wordsmith”), for every hero who finds a stone, the same after the game is closed and opened: "Pick up the MELDSTONE.", "Bring the MELDSTONE to the WORDSMITH in town.", "Give the MELDSTONE to the WORDSMITH." (`guide.gd` `stone_step`, `_stone_line`, `STONE_SAYS`);
  on a floor in the box at the top for six seconds, as the royal card's, then small at the left; the quests' rune over the stone, the way home, the wordsmith; the stone on the map (`plain_map.gd`). The royal card's line waits till it is over. Nothing else of the old quest log is back. Check: `--only=stonequest`.
- IN THE THIRD UPDATE OF 29 DECEMBER: THE FIRST MELD COMES AFTER FLOOR 3, NOT 5 (his pick, “After floor 3 (Recommended)”: first word after floor 1, crafting after floor 2, melding after floor 3): the boss of floor 3, whichever was dealt, leaves the MELDSTONE and the runedust one first meld costs, once the boss's end has played and before the way home opens (`loot.gd` `MELD_FROM`, `_first_stone`, `stone_place`; `home_way.gd`);
  a hero past floor 3 without the stone gets it of the next boss beaten; the Fleshmancer keeps his own runedust, and at his end too the stone now lies there till it is fetched. The crafting lesson put off with NOT NOW lets the meld's go first (`meld_lesson.gd` `goes_first`). Check: `--only=meldfloor3`, `meldstones`.
- IN THE SECOND UPDATE OF 29 DECEMBER: THE RECORD STONE (the Trial Stone till then; “I want the weekly level stone thing to be a leaderboard.  Probably have to change the name.  I want each hero to have a best personal depth, and a leaderboard that has best global depth and your ranking within that.  Friends as well so you can see what they're playing and how deep they've gotten”; his yes to the picture of its pages). The stone in town opens `record_page.gd`:
  MY HEROES, the deepest floor BEATEN with each of the twelve, deepest first, kept for the player whatever becomes of the hero (`main.gd` `deepest`, `deepest_beaten`; `save.gd` meta `deepest`, filled once from the saved heroes, `fill_deepest`), NEW BEST once, and one line as the boss falls; DAILY FLOOR, today's floor with PLAY TODAY'S FLOOR while it is not done (“within that leaderboard, if you haven’t done the level, there’s a button that takes you to it”), the times, the last ten days, the countdown. Check: `--only=recordstone`.
  STILL TO COME: the world's list with the player's rank, and friends, by Apple's and Google's own leaderboards (his pick; two lists, none on Windows); the pages keep room for the switch MINE / FRIENDS / WORLD. A hero who died before this update has no best.
- IN THE UPDATE OF 29 DECEMBER: WHAT ONE PLAYS THROUGH THE PORTAL IS A FLOOR (“Let's change levels for the portal to Floors”, “So they don't get mixed up with hero level”), in every text of the game; LEVEL is only what a hero, a piece of gear, a rune or a talent has, and where both stand together HERO LEVEL. Where a skill's text said floor and meant the ground, it says ground.
  This turns round the older rule "a level is never a floor". Both text checks (`tools/say_what_happens.py`, `--only=noit --part=says`) fail a place called level; a bare "LEVEL %d" they cannot tell apart. Code names, keys and saved files stay as they were. Check: `--only=floorwords`.
- IN THE THIRD UPDATE OF 28 DECEMBER: THE CRIER AND HIS SQUARE (“He disappears if you get too far away from him.  The loud horn blows stop all sound which is just bad … So he needs a big horn blast sound.  I need to be able to fight my way out of the bell.”; “it left some jiggle rocks at the end that looked very weird.  Also there went a muffled bell encounter that I saw in the level”):
  every boss whose fight has begun stays drawn at any distance (`sight.gd`); nothing in his fight, entrance or end takes sound away any more: a horn blast (`cf_horn`, `cf_swell`, tools/crier_horn_sounds.py) and crescents of sound over jumping paving stones (`act2/crier_fight_fx.gd`, `BLAST`); every blow under the bell counts, about three taps' worth breaks it (`crier_fight.gd` `under`, `BELL`), HIT THE BELL TO BREAK OUT once;
  the stones of a rift that shut by itself lie still (`rift.gd` `calm`); the Muffled Bell, which hangs off the way to the boss, stands on the maps from where the way passes nearest to it, and over it stands STRIKE THE BELL (his word: “No, that’s too much.  It needs to be on the map, and just have it labeled “Strike the bell”.”; `act2/bells.gd`, `plain_map.gd`). Checks: `--only=criernotes`, `criersquare`. Also: a number over the Demon during his roar starts over his head (`fx_figures.gd`).
- IN THE SECOND UPDATE OF 28 DECEMBER: THE FIRST WORD AND THE FIRST MELD START LIKE THE CRAFTING QUEST (“I'd like the meld quest and the First power word to operate tge same as the craft quest”): nothing opens by itself; a mark over the wordsmith, the player walks up and talks, SHOW ME or NOT NOW,
  only then the ring lights and the word comes, or the Meldstone is taken and the two runes come; the steps; what came of it, DONE (`word_lesson.gd`, `meld_lesson.gd` `asks_first`, `ask_first`; `town.gd` `light_ring`, `take_stone`; `--only=smithlessons`, part `still`).
- IN THE FIRST UPDATE OF 28 DECEMBER: NO HERO STARTS WITH A WORD (“From now on, I don't want any characters to start with any words in their inventory.”): the first is the wordsmith's, home from level 1. UNLOCKING A HERO HANDS NOTHING OVER; it adds that hero's word to the pool
  (“All it does is it takes that word and adds it to the pool.”): every hero of that player can find it and buy it, from level 6 on, on Android as on the iPhone and Windows while every hero is open (`class_words.gd`; `--only=nowords`). THE WARRIOR breathes in 1.2 seconds in town.
- IN THE ELEVENTH UPDATE OF 27 DECEMBER: THE LESSONS IN TOWN ARE CALM (“The crafting quest is a bit much.”, and his pick, that it is too dark and flashy): half as dark, one thin ring resting round the thing to tap, no finger, no white flash
  (`lesson_light.gd` CALM, `rest`, `edge`; `lesson.gd`). The potion's lesson keeps its look, as he approved it; the first royal card keeps its dark, for its letters have no plate. A HERO STANDS AT THE SAME PACE EVERYWHERE (“The cannoneer's animation seems sped up in the inventory
  screen”): one answer, `hero.gd stand_rate`, for the world, the inventory, the choice of heroes and the day's page; `--only=dollpace` holds them together.
- IN THE TENTH UPDATE OF 27 DECEMBER: behind an attack SCALD leaves burning and frozen ground under its steam, HAILSTORM frozen ground under its storm, WILDFIRE shocked ground beside its fire, as their cards always said (wakes.gd `with`, `_others`, `_picture`; `--only=twogrounds`,
  `--only=groundscost`: some 2 ms of script a frame with forty enemies, measured without a graphics chip). A NAMED EFFECT ON A MELD'S CARD CARRIES THE MELD'S OWN NUMBER, three quarters of the word's (“gain Might (4.5% increased damage)”; `--only=parteffects`). Scald's steam hides the
  hero but can hardly be seen: a drawing of its own is on the queue page (make-scalds-steam-visible).
- IN THE NINTH UPDATE OF 27 DECEMBER: EACH HERO'S TWO WORDS FOR THE FIRST MELD, his picks (“Meld quest needs the combos for the two different words.  What are the two words given to each hero from the wordsmith for the first meld?”; loot.gd FIRST_MELDS, the first word always first):
  Warrior Power + Swift = Onrush | Ranger Poison + Precise = Needle | Mage Frost + Flame = Scald | Brawler Power + Twin = Onslaught | Tinkerer Lightning + Volatile = Chain Reaction | Demon Flame + Frenzied = Fervor | Necromancer Flame + Reaping = Cinderbrood |
  Assassin Poison + Culling = Nightshade | Cannoneer Flame + Volatile = Powderkeg | Gladiator Power + Precise = Duelist | Cleric Frost + Power = Avalanche | Gunslinger Lightning + Twin = Forking. THE STRANGER'S LESSON (`hand_lesson.gd`, on lesson.gd): he gives a second equal
  royal card and shows what a pair wins; whoever holds a pair already plays that one. A LESSON NAMES THE NUMBER OF THE WORD'S OWN CARD; the measured gain stands only as “Damage per hit 6-10 > 8-13”. EVERY MELD'S CARD SAYS WHAT THE GAME DEALS: 34 of 436 mended
  (`--only=meldsay`); Adder and Chokedamp deal poison (`--only=meldkind`); behind an attack Duelist and Ambush deal the extra damage their cards promise (`--only=markmelds`). The MELD page reaches the screen's edges (`--only=pageedges`).
- IN THE EIGHTH UPDATE OF 27 DECEMBER: THE PICTURES ARE PACKED AGAIN. From `57f3c9f4a` (26 Dec, evening) to `8c3412baf` every build went out with the figures' sheets whole, some 150 MB bigger and with four times the picture memory: an empty name in
  assets/fx/fx.json stopped tools/pack_pictures.py, and a build only WARNS of it. So: BEFORE EVERY UPDATE, seconds, `python3 tools/pack_pictures.py --names` must say 0 wrong; AFTER EVERY BUILD read its warnings, not only “success”: no “not packed”, and
  “PICTURES CHECKED: ... 0 wrong” in the iPhone and Android logs. `tools/grey_watch.gd`, put into a packed copy, names whoever is shown without colours.
  THE WORDSMITH'S TWO LESSONS (“Make sure the wordsmith quest after level 1 and the melding quest works the same as the crafting quest”): the first word (`word_lesson.gd`) and the first meld (`meld_lesson.gd`) go the way of the crafting lesson, all
  three on `lesson.gd`; what a word does stands there in two short sentences at the most (`lesson_words.gd`), the full text on the ATTACKS page and in the Lexicon. One mark at a time: first word, crafting, royal cards, meld. The first word is no longer
  lost when the app is closed while the ring gathers its light. Check: `--only=smithlessons`. Still to come: the stranger's lesson with a second card.
- IN THE SEVENTH UPDATE OF 27 DECEMBER: THE CANNONEER'S BARREL (“I want the barrel for the cannoneer to have a larger radius to start with and I want it to be set down at his feet instead of sliding to a target.  Have a talent add the kick if
  you want”): always at his feet; explodes within 2.5m, with Double Filled 3.5m; the kick is a new talent, Hard Boot (it still shows his slap with the hand until his new figure has a kick). A cannonball sets off every barrel it meets or its burst
  reaches, but not one he stood within 1m of as he fired (“I'm pretty sure I've shot barrels and they didn't go off”). Check: `--only=barrelfeet`.
- IN THE SIXTH UPDATE OF 27 DECEMBER: THE CRAFTING LESSON ANEW (`burn_lesson.gd` in the place of burn_tut.gd; `lesson_light.gd` = the light every lesson uses): home from level 2 a mark stands over the Armourer; he asks SHOW ME or NOT NOW,
  brings a rune (the hero's own damage word from the wordsmith, “Damage words.  They have the words from the wordsmith and will probably be benefitting from a weapon with extra damage if the same word”) and a plain weapon, shows one thing at a
  time and ends with the attack's numbers before and after; whoever had the old lesson is asked once more. ALL LESSONS ARE TO WORK THIS WAY (“Make sure the wordsmith quest after level 1 and the melding quest works the same as the crafting quest”).
  THE ROYAL CARDS (“The Royal cards don't trigger any quest to bring them back to the gambler when you interact with them for the first time”): the first card picked up is shown large, a quest line and a mark lead to the stranger, his page opens
  on the cards (`royal_lesson.gd`); a lesson at the stranger comes later. RINGS, his yes: the Cannoneer's barrel has a ring where its explosion ends, a spark burns once round it until it explodes; “I’d like each turret to have its own circle so you
  can see the overlaps”: every turret has a whole ring at its range. NO ENEMY IS CALLED GUARDIAN (`foe_names.gd`); on levels 1 to 5 the names of all foes hold only damage words. NO FIRE WALL in the Stoker's level, nor the old hall behind it
  (“Also, there's still a fire wall in the stokers level”): level 3 painted anew must not bring it back.
  EVERY TEXT NAMES THE THING AND SAYS WHAT HAPPENS TO IT (“please don’t be vague, be more descriptive”): some 490 lines rewritten. A WORD is the power (found, set, melded, carried), a RUNE is the stone it is carved in (tapped, dragged, burned), its
  ENERGY goes into gear, what a word does to an attack is its EFFECT, gear carries MODIFIERS, a place is a FLOOR and never a level (since 29 December). BEFORE EVERY UPDATE both must say 0 fail: `python3 tools/say_what_happens.py` and `--only=noit --part=says`.
- IN THE FIFTH UPDATE OF 27 DECEMBER: ONE BEAM FOR THE MAGE (“She shouldn’t have two beams”): NOVA, a ring that bursts out of her, stands on HOLD where the small Beam stood, his yes to its picture and film (`heroes/mage.gd _nova`); a
  save that had learned the small Beam has Nova in the same place. Her big Beam too has no kind of damage without a word. SHOTS OVER WHAT LIES LOW (“If it's flat and nothing is blocking my eye line I should be able to shoot over it.
  Enemies should be able to as well.”): `floor_map.gd` `low`: whatever is painted no higher than a knee stops no shot, no aim, no eye and no swipe across, the hero's or an enemy's. It is asked of the painted place itself:
  AFTER A PLACE IS PAINTED ANEW RUN `npx tsx tools/flat_ground.ts <place>` AGAIN (it writes `<laying>/flat.json`). THE GUNSLINGER'S DANCE pushes and staggers nobody. EIGHT MELDS that had an attack's name have their own (his yes): Flare,
  Groundswell, Torrent, Execution, Bounty, Crackshot, Crater, Landslide; their keys are as before. What heals is called a potion everywhere a player reads.
- IN THE FOURTH UPDATE OF 27 DECEMBER: GATE LEVERS stand on both maps once the lever has been seen or the hero has stood at its closed gate, with GATE LEVER over the lever until it is pulled (“Levers for gates need to show up on the
  mini map and be properly label on screen until they are activated”), and CHEST over every closed chest that has been seen (“Label chests as well”): `lever_names.gd`, `plain_map.gd`. Six levers had stood hidden behind their own room's
  front wall and were moved into view: after a layout is made anew run `tools/lever_seen.ts` again. THE POTION'S LESSON (`potion_lesson.gd`): the first time a blow leaves the hero under half his life the game stops and shows the
  potion, once for every player. THE HEADSMAN'S YARD looks straight down on rock and town (`yard_anew.gd`, `src/art/yard_below.ts`). EVERY DESCRIPTION NAMES WHAT IT SPEAKS OF (“Stop using “it” fix the description”) and TILES ARE
  METRES, 1 tile = 1m (“the art style has moved past tiles as a measurement”): `check_no_it.gd` looks for both. A BOSS CARRIES WHAT HIS NAME SAYS (`foe_runes.gd`): his name, how he fights, the runes over his head and what he leaves
  come from one roll, never one word twice; a boss leaves every word of his name, everybody else as many runes as before, each a word of the name.
- The heroes' names stand in the colour of their attributes, each kind in a column of its own (`heroes/mixes.gd`; his words: “Str/Dex orange, Dex/int yellow, Str/int purple”).
- UPDATES GO OUT AS SOON AS THEY ARE DONE AND CHECKED, WITHOUT ASKING, for as long as this phase lasts (27 December: “Don’t ask for updates at this phase, these things need to go out”). A NEW LOOK still waits for his yes to its picture.

### How a release is made
1. The joining branch (`feat/join-26-dec`) brings the finished branches together and reports THE TREE TO RELEASE.
2. One commit on top of `main` with that tree, WITHOUT docs (but this page, the rulebooks and CLAUDE.md when they changed) and films, with main's `.github/ios_build.txt` one higher (`git commit-tree`).
3. Fast-forward `main`, then `ios.yml` with `upload=true` and `android.yml` by dispatch; Windows builds itself on the push.
4. Read the versions out of the job logs before telling him. A cancelled iPhone run (no Mac free) is run again.
`ios_crashes.yml` is run by hand only. TestFlight gets builds of `main` only.

## 3. What is decided for the game

- **THE PORTAL AND THE RANDOM LEVELS.** The gate in town is a portal; one goes through it into random levels, tongue in cheek; every fifth level is a harder boss. LEVEL N is one trip of five to eight minutes. The ordinary floors
  are dealt like cards (no repeat before all are seen); every fifth level a big boss: 5 Fleshmancer, 10 Drowned Eye, 15 Censor, 20 Moth, 25 the Warped Wordsmith, then round again. Later cards: 21 THE BROKEN TUSK (jungle),
  23 THE LAST MOORING (shore). 22, the Mist Wolf's frozen lake, is NOT dealt yet: his hunt has two places, its own saving and its own way home, to be made fit; he stands in FIGHT A BOSS. HOME IS ALWAYS THE FIRST TOWN (“I think we’ll stay in the first town.”); the camp in the city and the Rim are kept for later. The way through the portal is one flight seen through the
  hero's own eyes (“just have a fpv shot going through the wormhole”; his yes: “Put it in, but I might change it later to only do the wormhole thing into the level”: that is one word, `HOME_FLIES` in `portal_ahead.gd`). ONE LEVEL, ONE BOSS, no minibosses, no quests; what a quest gave drops from that level's boss the first time. From level 6 on a boss whose level has no
  stronghold leaves 3 runedust. Floors 16 to 20 borrow songs until his own are made (`music.gd` LENT).
- **ONE LIFE:** a hero who falls is gone, but once a level he stands up again with half his life. No other modes. 10% harder a level past 20.
- **EVERY HERO BEGINS IN TOWN** with the wordsmith's talk. The town's lines (`godot/assets/story/town_talk.json`) were written anew on 26 December at his word (“There’s no frame of reference for half the stuff he says.  Don’t use it or them, be specific”): full sentences, deadpan, each saying by name what it is about. The portal opens only when it is touched; the shopkeepers speak only once chosen, one small line on their own page; the first word is the wordsmith's reward for level 1 (no fallen wordsmith lies there). The wordsmith is read, not heard, and his face is never shown.
- **SWIPE is a plain roll, SWIPE AND HOLD the hero's one big move.** The roll is short, has no wait and is never faster than running; a talent turns it into something bigger with a wait of its own (Rocket Jump, Shadow Step, Warp …);
  while that is not back he just rolls. The cards: `docs/audit/2026-12-26/briefs/the_roll.md` on `claude/happy-shannon-jfjx0w`.
- **TALENT TREES ARE SHAPED LIKE THEIR HERO, vaguely**: the talents and the lines between them make the shape (`godot/scripts/tree_shapes.gd`). START stands beside the talents one can begin with, what can be taken next is in full colour, the rest dim. Every branch's title at its far end, in its own colour. The Warrior has no shield; his three weapons are three buttons that say AXE, SWORD, HAMMER, the chosen one lit.
- **LITTLE RED LIFE BARS** over every enemy from the first hit until he is dead. Every enemy can be reached by a hero with a sword.
- **NO BLACK OUTLINES** round anything, nor round its parts, BUT ON THE TWELVE HEROES: they all have the same thin dark line (his pick, 26 Dec: “Yeah A for the lining”; the Ranger and the Mage had lost theirs, `deepSeams` in their painters). Counted with `docs/audit/2026-12-26/tools/outlines.py`.
- **NO BACKGROUND UNDER A CLIFF, ON ANY LEVEL** (“Good, but I can see the background under the cliff.  Please fix that.”): the rock below a way goes on down out of the picture; land, clouds and sky stand only beside or above the
  mountain. Counted with `tools/under_cliff.py` (art/quarry-and-eyrie).
- **A new level has six kinds of monsters:** four new, two from the game; three small, two medium, one large; the small ones come as a crowd.
- **A boss fight takes about a minute** (the four big ones and the last one up to two) and is tried twice, up close and with a ranged hero. No red fields on the ground in the new fights: the sign is something that happens in
  the room. (Monsters keep theirs.)
- **One brush for all heroes:** Cannoneer, Gladiator, Cleric, Assassin, Gunslinger and the new Necromancer are the measure. **One logo:** the forged iron letters of the title screen.

## 4. The bosses

| Level | Boss | State | Head of his work |
|---|---|---|---|
| 1 | Warden | his yes, his entrance too | 205a5dd13, 4e8c34150 |
| 2 | Headsman | his yes | 3b8dd81d7, yard 879c1638f |
| 3 | Stoker (the measure of all) | his yes | e2b84b4be |
| 4 | Bone monster (Amalgamation) | his yes | 9a0230fbb |
| 5 | FLESHMANCER, big | his yes (“Yes very good.”); the death of his last hand made anew at his word: it simply dies where it is, it never comes at the hero | art/flesh-one-arm f2ef69e65 |
| 6 | Unfinished | his yes | 48b1472cd |
| 7 | Carrion Queen | his yes | 5384ac154 |
| 8 | Cantor | his yes | art/cantor-plain 85910ee29 |
| 9 | Hollow Stag | his yes | a7e6416f7 |
| 10 | DROWNED EYE, big | his yes, eleven sequences | 09a1cd99d |
| 11 | Crier | his yes | b8a2bdcca |
| 12 | Rat King | his yes | 809d3c7d5 |
| 13 | LOBSTER AND CRANE | live: a new fight from nothing, his yes to both films (“Yes, that's it (Recommended)”) | art/pair-simple 90ebe0b29, godot/scripts/act2/pair/ |
| 14 | Physician | his yes | cd35f094d |
| 15 | CENSOR, big | live: the new fight, his yes with two wishes, both in (“Yes, but I want the light and dark stuff more often and the ink bodies on the busts more often.”), and his go (“Put the Censor out when he's done”) | art/censor-busts 3cc2cbb92, godot/scripts/act2/censor_*.gd |
| 16 | Princess | his yes | 75f00a0c6 |
| 17 | Prince | his yes | 9cf0a15ae |
| 18 | Queen of glass | his yes; she says nothing as she comes | 8e0976ebf |
| 19 | King | his yes | 984110bda |
| 20 | MOTH, big | his yes | e8b9d7705 |
| 25 | WARPED WORDSMITH | his yes | 2b9fa7840 (forge 3199d3db4) |
| card 21 | Troll Chieftain, own jungle | his yes, the level with its three changes too | 80635a194, feat/jungle-three 7cc346b7f |
| FIGHT A BOSS (later card 22) | MIST WOLF, own frozen lake | his yes, the blocks and the fog made anew too | art/wolf-seen 6c1479e1c |
| card 23 | Chained One, own shore | his yes, the slam and the crossbar made anew too | art/chained-shore d4ac9e0cf |

The Turnkey rests (art/turnkey-page 5e552d047). The finished bosses from range: 9f6a75d21 and 3c93ddc82.

## 5. Heroes, places, the rest

- THE TWELVE stand side by side with his yes. THE SIX NEW: Cannoneer 5c0771eee, Assassin 24206f4fc, Gladiator 242c8edac, Cleric 24c854832, Gunslinger 0ece93fd2, NECROMANCER (dragon skull, 1e26d590c). HER DEAD ARE THE OLD KNIGHT WITH
  THE SWORD (0a0c6f6a4), all of them (“Just the sword for now.  We can revisit it later if I don’t like it”); the giant comes by a talent; claws, spear and guard rest in art/necro-dead-court.
- THE OLD SIX in new paint: Warrior d76c4dfd1, Ranger, Mage (calmer paint, art/gunslinger-paint, all their moves: 41c604d4b), Brawler 0c835f057, Demon 784a0c8d9, Tinkerer 58fc404f0. The Ranger's six animals 819a4375f.
- ALL TWENTY FLOORS, item pictures, menus, 56 kinds of monsters, 378 melds: painted anew. The giant centipede thought up anew (his yes to the picture 40cb9520f): in all its moves 4728dad71, green and orange in the jungle, BLUE AND YELLOW on the mountain, both his picks.
- WIND, FOG AND DARK are painted with real shapes (7331a9f7b); the poison fumes stay as they were.
- THE PORTAL'S LOOK 44a471bad and THE TITLE SCREEN d38e6f199 are final.

## 6. What comes next

- What he finds as he plays: that comes before everything else.
- A scene never counts on where the hero stands (“A hero has a 99% to not be standing where you think they're going to be standing.”).
- HIS LIST OF 26 DECEMBER, sent through the queue page while he played. LIVE since the fourth update: the Cleric's walk (art/cleric-run 88d11ccdc), the Guardian's swing no larger than his club (fix/guardian-swing 8fd90cb28), the moonlight
  of level 1 that comes only through openings one can see (art/warden-moonlight 00ef93387, src/art/king_vault.ts). LIVE since the fifth: THE MAP, plain and useful, and on it only what has been discovered
  (“Less than all of that.  Much more streamlined and functional”, “no boss until you’ve gotten close”; `godot/scripts/plain_map.gd`, art/map-anew 253159162); THE RUNES, all 440 on one slab, painted as well as the items,
  while the items stay as they are (“Keep the items, keep the consistent rune shape, just need the quality of the runes increased”; `src/art/runes_carved.ts`, `godot/scripts/runes_carved.gd`, art/items-runes); a swipe painted
  into a figure throws no shadow any more (`godot/assets/body_twins`, `tools/body_twins.ts` and `.py`: to be run again after any of its 34 figures is baked anew).
  LIVE since the sixth, each at his word of the evening: THE TOWN, where nothing unseen stands in the way any more (`godot/scripts/town_feet.gd`), the stone of the one level a day renamed THE TRIAL STONE and standing in the old
  wagon's alcove, lit by it alone (“B, but really get it in the alcove and adjust the lighting”); THE ATTACKS spread out in one letter size, nothing beside the inventory button; THE CULTISTS' FIRE drawn from nothing
  (“I want a circle that explodes, but I don’t want any of the old animation influenecing the new one.”; `godot/scripts/cult_burst.gd`); THE SCORPION'S POISON and every flat mark on the ground end where the ground ends
  (`godot/scripts/on_ground.gd`); A STRONGHOLD'S DOOR opens in light with its name over it, and the first one has a hint (`godot/scripts/act1/hold_gate.gd`, `hold_hint.gd`); the Android's corners and its inventory.
  LIVE since the seventh: THE CENSOR; THE TALENTS with an arrow to every one that can be taken next, inside the inventory's window (“It’s still gotta fit in the inventory window dude”; `godot/scripts/tree_shapes.gd`,
  feat/talents-spread 0df8470d5); A LIGHT OF ITS OWN in levels 2 (the cells), 9, 14, 16 and 21 (docs/audit/2026-12-26/queue/light_variety.md on the branch `claude/happy-shannon-jfjx0w` says which light belongs to which level).
- BEING BUILT: THE HEROES FIRST, his greatest wish now (“The heroes are currently not the best drawn and coolest things in the game.  That needs to change.  I don't need their styles changed, but they just need to be the most
  exciting thing in the game”): every hero drawn anew in the same style, a quarter larger, with attacks to match; branches `art/first-<hero>-figure` and `art/first-<hero>-blows`, the Warrior on `art/warrior-first`, the Necromancer
  thought up from zero on `art/queen-reimagined` and `art/queen-reimagined-two`; nothing of it is in the game yet (`heroesfirst=1`, off). Which of them have his yes stands in this page on `claude/happy-shannon-jfjx0w`.
  LEVELS 6, 7 AND 9 each a place of its own (“Check all the levels and make sure each is unique enough to stand on its own”): his yes to the quarry in hard sun, the mountain trail in snow and the autumn wood, to be built
  whole (art/quarry-and-eyrie, art/autumn-wood). THE GREAT FURNACE with a boss hall for the Stoker, his yes to the pictures (art/great-furnace). THE GOBLET KING'S LEVEL, whole walls and flat floors (“Wall sections are missing
  and the floors have weird platforms”); his fight room has his yes (art/kings-hall). Levels 5 and 17 stay as they are, at his word, and 4 and 15 with them. NO LOOK IS CHANGED THAT HE HAS NOT COMPLAINED OF OR ASKED FOR.
- To be asked: a new place for three things of the third town (the door that burns words into a level past 20, the wall of the big bosses, the stone of records); a fair on the ice as the wolf's level.
- Small things known: levels 16 to 20 have no music of their own; the Hollow Wood's small wolves read as sheep in a crowd; floor 14's gas trap and light bulb; floor 5's cult banners; monsters' own words and melds in old paint.

## 7. Size

Google takes 1,500 MB in one pack of the bundle. Before the old pictures left: 1,440 MB; now, with the old pictures out, 993 MB for Android and 1,086 MB for Windows (measured on the packed app of 26 December, 13:00). A second install-time pack is the way out if ever needed (4,000 MB for all of them together); not tried.
After every join: `python3 tools/waiting_files.py --check`, `python3 tools/raw_lists.py`, `tools/roll_order.py`, `python3 tools/pack_pictures.py --names`.

## 8. Never

- NEVER MERGE: `audit/*` branches, `scratch/level-load-timing`, `check/smoke-run`, `review/*`, `calib/*`, `fix/meld-worth`, and any helper's branch as a whole into `main`: they hold
  films and working notes in their history. Code comes by diff without docs, or by the joining's tree. `feat/rift-fair` only as the patch `6738e020..915383b86`.
- No films, no stray `.uid` files, no `package-lock.json`, no keys in `main`. The repository is public: nothing private goes into it.
- No test is skipped or loosened to get green. No picture he has picked is changed because a rule says so: his yes stands above every rule.
- Nothing that changes how the game looks comes in before he has seen it and said yes.

## 9. Not checked by anybody yet

A real phone's frame rate with the new floors, crowds and lights (the crowd's size follows the phone's own pace, `crowd_pace.gd`; the boss fights' copies of the whole screen do not); the new sounds by ear (they are measured,
nobody has listened); the feel of the new fights on glass; how easy the bosses are for a hero who keeps away.

## 10. Pieces that stand ready on branches of their own, for later lands

- DESERT: the way d8e5ad54a, the fallen stone king in the dunes aaeb02678 (his yes), the king's army 0a0984577, the salt worm's beam 90992adaf (his yes), the djinn 0fd766248
  (his OLD head, in that branch's early history, must never be shown or used), the pyramid 9303c6297 and its monsters 438d5f423. The Pharaoh was turned down.
- JUNGLE: the herd of walking beasts 787304edf and its folk 3d102b1c0, the logging camp 1c476d93b, its foreman 4dd40ae3d and 18d86077f.
- SNOW: the battle that froze b72fa9fd0, its army dcb22eecb, the drummer e0fbceed4.
- The rift 915383b86 (as a patch only), the daily level 64c94bbcf, the demon e5643d0a0, the side bosses' arrivals 9e83960f1.
