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
- `main` = 80c0c903166931b49445d56e1a4abfd5682b5e01 (27 December, 12:00 Eastern, the fifth update of the day: NOVA in the Mage's second Beam's place, SHOTS OVER WHAT LIES LOW, the Gunslinger's Dance without knockback, eight melds' names, potion for flask; from feat/one-in-each-hand 120680d45; its builds, read out of the logs: iPhone 1.0 (99), Android 1.0.39, Windows 1.0.132), on top of 5d0168e7c59b45b2102bdf350f349d48935d3cea (27 December, 11:46 Eastern, the fourth update of the day: GATE LEVERS on both maps and named, CHEST over every closed chest that has been seen, THE POTION'S LESSON, the yard's view straight down, every description without "it" and in metres, A BOSS CARRIES WHAT HIS NAME SAYS; from feat/one-in-each-hand d1140a400; its iPhone build 98 never ran: GitHub had no Mac machine for it (“The job was not acquired by Runner”), 99 carries all of it; Android 52139679488, Windows 52139666778, expected 38, 131), on top of 2fa641c117e4011657ffcd51930f209e08c8de29 (27 December, 10:47 Eastern, the third update of the day: one weapon in each hand; the Demon by Strength and Intelligence; Flame, Frost and Lightning by Intelligence on every hero; every attack its own name; the bag on the ATTACKS page; hero level and gold off the play screen; the yard's new ground; labels that say what they are; its builds, read out of the logs: iPhone 1.0 (97), Android 1.0.37, Windows 1.0.130), on top of 930f13d1633aaa366b4066df73b02cd71d28f121 (09:38, iPhone 1.0 (96), Android 1.0.36, Windows 1.0.129, the second update of the day: real numbers on the level-up screen for every hero; the portal home only after a boss's death has played; every hero's own first word; levels 1 to 5 drop only damage words; the life number a third smaller; builds asked for, their numbers follow), on top of 4d9ff58d0ff1b1eefdf74f425a378ebd148b2779 (06:43, the first update: everything hits harder; a low sweep for the King's knights; the Mirror Hall; letters and buttons a third
  smaller; the Fleshmancer's split; level 7's rock goes all the way down). Its builds, read out of the logs: iPhone 1.0 (95), Android 1.0.35, Windows 1.0.128. Under it:
- `main` = c84cbf25caf5790020a030e653c94d6c7ad2fce7 (26 December, 21:35 Eastern, the eighth update of the day, sent by the chat that takes his fixes: the twelve heroes with one thin dark line; the Cleric walks under her flying flail; the Warden's lock, shots and chains; the King's Knights' overhead blow strikes up close too; the wordsmith's drier talk; the stranger says nothing until there is a line he likes; a freeze on the way out of town mended). Its builds: iPhone 1.0 (94), read out of the log, Windows run 52045171468; none for Android. Under it `cc085e8d8` (20:56, the seventh: THE CENSOR's new fight; the talents inside the inventory's window; levels 2, 9, 14, 16 and 21 each in a light of its own): iPhone 1.0 (92), Android 1.0.34, Windows 1.0.126, read out of the logs. Then `57f3c9f4a` (20:00, the sixth: the town and THE TRIAL STONE, the lobster and the crane, the attacks spread out, the cultists' circle, the scorpion's poison, the stronghold's door: iPhone 1.0 (91), Android 1.0.33, Windows 1.0.125), `9f51fe8c5` (18:00, the fifth: the plain map, the runes, no shadow from a swipe: iPhone 1.0 (90), Android 1.0.32, Windows 1.0.124), `f58444cd1` (16:37, the fourth: iPhone 1.0 (89), Android 1.0.31, Windows 1.0.123), `d0597c0a3` (the third, by another chat) and `9066c21db` (the second, everything new: iPhone 1.0 (87), Android 1.0.30, Windows 1.0.121). The last state with the old game in it: `5c946cb5c` (noon, a mend of the test page by another chat): iPhone 1.0 (86), Windows 1.0.120; for Android `b846db545`, 1.0.29. The Android .aab
  is uploaded to Google by hand.
- Behind five taps on the word Paused (PAUSE first) stands a page with FIGHT A BOSS, frames a second and memory. Every new row can still be turned off by `--name=0` on a machine, to find a fault by halves.
- ALL TWELVE HEROES CAN BE PLAYED: `ALL_HEROES_OPEN` in `godot/scripts/shop.gd`. The shop's code stands behind it as it was, for the day the game goes on sale.
- THE FINGER TEST BEFORE EVERY UPDATE: `tools/test_page_finger.py`, a new game from the start screen to walking in town with nothing but touches. On the morning of the 26th no phone got past the first talk in town
  (“I can’t advance the dialogue to get into the game”): the panel swallowed every touch, and every check of ours had pressed with a mouse. Whatever has a new panel is tried with real touch events.
- The heroes' names stand in the colour of their attributes, each kind in a column of its own (`heroes/mixes.gd`; his words: “Str/Dex orange, Dex/int yellow, Str/int purple”).
- UPDATES GO OUT AS SOON AS THEY ARE DONE AND CHECKED, WITHOUT ASKING, for as long as this phase lasts: “Don’t ask for updates at this phase, these things need to go out” (27 December). A new LOOK still needs his yes to its picture first.

### How a release is made
1. The joining branch (now `feat/join-26-dec-evening`) brings the finished branches together and reports THE TREE TO RELEASE.
2. One commit on top of `main` with that tree, WITHOUT docs (but this page, the rulebooks and CLAUDE.md when they changed) and films, with main's `.github/ios_build.txt` one higher (`git commit-tree`).
3. As soon as it is checked (no question to him): fast-forward `main`, then `ios.yml` with `upload=true` and `android.yml` by dispatch; Windows builds itself on the push.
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
- **NO BLACK OUTLINES** round anything, nor round its parts, BUT ON THE TWELVE HEROES: these have one thin dark line, one dot, inside the cyan light and where one part ends before another (his pick of 26 December: “Yeah A for the lining”). Counted with
  `docs/audit/2026-12-26/tools/outlines.py` (for a hero leave `line` out).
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
| 13 | LOBSTER AND CRANE | his yes to both films, 26 December; goes into the next update or the one after it (the older fight is live until then) | art/pair-simple 90ebe0b29 |
| 14 | Physician | his yes | cd35f094d |
| 15 | CENSOR, big | live since the seventh update: his yes with two wishes, both in, and his go (“Put the Censor out when he's done”) | art/censor-busts 3cc2cbb92 |
| 16 | Princess | his yes | 75f00a0c6 |
| 17 | Prince | his yes | 9cf0a15ae |
| 18 | Queen of glass | his yes; she says nothing as she comes | 8e0976ebf |
| 19 | King | his yes; his new throne hall too (“The fight room looks good tho”), not live yet | 984110bda, hall art/kings-hall 1deb92017 |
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
- HIS LIST OF 26 DECEMBER. LIVE since the fourth and fifth update: the Cleric's walk, the Guardian's swing no larger than his club, the moonlight of level 1 that comes only through openings one can see, the plain map
  with only what has been discovered, the runes painted anew (“Keep the items, keep the consistent rune shape, just need the quality of the runes increased”), no shadow from painted swipes (body_twins).
- **THE HEROES FIRST, his newest and greatest wish** (evening of 26 December): “The heroes are currently not the best drawn and coolest things in the game.  That needs to change.  I don't need their styles changed, but they just need to be the
  most exciting thing in the game”. The brief: `docs/audit/2026-12-26/queue/heroes_first.md` on `claude/happy-shannon-jfjx0w`: a quarter larger (72 dots for 58), drawn anew on bones of their own at the Demon's level, cloth that lives, the body
  does the hitting, the world answers a blow. NO burning words on the weapons (“Not the words.”). Two helpers draw each hero (“Put two helpers on each hero”): one the figure, one its blows (`heroes_pairs.md`; art/first-<hero>-figure and -blows;
  the shared loader on art/first-warrior-blows, switch `heroesfirst=1`). FIRST A NOW AND NEW PICTURE OF EVERY HERO; the blows of all but the Warrior from 1 January on. HIS YES, each to its page now and new: Assassin 275be4854, Cannoneer
  45a4d2aa4, Gladiator deacde16e, Mage adc62a596, Brawler b0b866000 (owed: facing straight down his band stands up like a feather, let it wave there), Gunslinger 56467e9dc, Ranger e165ac370 (art/first-<hero>-figure).
  THE CLERIC 7540d8734: “Good but becareful with the shield that it’s pushed out where she wants it and not to the side for no reason”: her shield always stands ahead, where she looks; mended from all eight sides (ee7bd73aa, cloth 9a4ac7433). THE TINKERER: “The wrench is a little big and looks more
  THE TINKERER: HIS YES, 27 Dec, by pop-up (“Yes, that's her (Recommended)”), to 6251f9238febf12047bb0dd18edb473d47563e67 (art/first-tinkerer-figure): the wrench on her right shoulder in her right hand, elbow out, left fist on the hip, smaller gloves; the smoke streams behind her as she runs and is let go by the game, never painted in. Her blows take this figure (from Friday).
  FIRST WORDS, his picks of 27 Dec, by pop-up: Warrior power, Ranger poison, Mage frost, Brawler power, Tinkerer lightning, Demon fire, Necromancer fire, Assassin poison, Cannoneer fire, Gladiator power, Cleric frost, Gunslinger lightning. LIVE since 930f13d16.
  WHERE HIS NOTES OF THE MORNING STAND, 12:03 Eastern: all in `main` with the fifth update (NOVA, his yes to picture and film: “Yes, that's it (Recommended)”; the eight melds: “Yes, all eight (Recommended)”; shots over what lies low; the Dance). In work since 12:09, one card each on the
    queue page: feat/burn-lesson (“The crafting quest was very abrupt and wasn't very easy to follow”: docs/audit/2026-12-27/queue/burn_lesson.md; he sees a film before it goes in) and fix/no-fire-wall (“Also, there's still a fire wall in the
    stokers level”: the leftover of the old furnace errand becomes plain wall) and feat/range-rings (“I'd like a radius indicator on the ground for the explosion range of a cannoneer's barrel and the range of the tinkerer's
    turrets.  And some sort of a time indicator before the barrel is going to explode”: docs/audit/2026-12-27/queue/range_rings.md; he sees a film before it goes in) and fix/names-of-keepers (“I don't think there should be a single enemy named
    guardian.  Maybe 1 somewhere”: every keeper of a treasure was named Guardian; his picks: the red troll is the TROLL ENFORCER on floors 1 to 5 and the TROLL BERSERKER on 7 to 10 (“Troll enforcer, troll berserker, something like that”); from 11 on
    Watch Captain, Master Dredger, Wagon Master, Head Orderly, High Keeper, Palace Marshal, First Footman, Queen's Champion, Knight Commander, Crowned Shadow: “Yes, all ten (Recommended)”) and fix/say-what-happens
    (docs/audit/2026-12-27/queue/say_what_happens.md: every text in the game by the wider rule). THE BURN LESSON HAS HIS YES to the way it goes (“It’s good but …”); its words are being written anew.
    SINCE THEN (12:40 to 12:53, all for the helper of feat/burn-lesson): THE ARMOURER BRINGS THE RUNE TOO, the damage word the hero got from the wordsmith (“Damage words.  They have the words from the wordsmith and will probably be benefitting from a weapon with
    extra damage if the same word”; what is inside a rune is its ENERGY, since three heroes' rune is called POWER); it is offered HOME FROM LEVEL 2 (“Let's have the armorer give you quest when you get back from level 2”; BURN_FROM 2); whoever had the old lesson is asked once more.
    After it, by the same helper on feat/word-and-meld-lessons: “Make sure the wordsmith quest after level 1 and the melding quest works the same as the crafting quest” (docs/audit/2026-12-27/queue/word_and_meld_lessons.md; one film of both).
    THE KEEPERS' NAMES ARE DONE, TO JOIN: ca979f35133bb318c80ef877f152f56cf0a7e5d9 on feat/attacks-page (288 keepers renamed, no Guardian; names on levels 1 to 5 with damage words only; the runes page without words out of their slabs).
    THE RINGS HAVE HIS YES (film 2 of 41ae0d790, 13:18), with one change: “Yes, but I’d like each turret to have its own circle so you can see the overlaps when you can kite a boss into so multiple turrets will hit them at the same time.  I don’t need another video, just change it and put it in”: no joined outline any more, a whole circle for every turret; the barrel's ring stays (feat/range-rings, next TO JOIN).
    THE TEXTS: table 101f0a206 read whole (472 rows); WORD STAYS WORD (what is found, set, melded), RUNE is the stone that is dragged and burned.
    THE FIRE WALL IS OUT, TO JOIN: 16a17c7ba581df0db768f646e33599403574154b on fix/no-fire-wall (the .solid, layout and flat.json of the four floor3v4 layings belong together). THE CRAFTING LESSON, TO JOIN: f8793cafd7cacdb4c57944e8ad27c75ee9fa6498 on feat/burn-lesson, still without his “Let's have the armorer give you quest when you get back from level 2” (BURN_FROM 2: a third TO JOIN follows).
    THE ROYAL CARDS (“The Royal cards don't trigger any quest to bring them back to the gambler when you interact with them for the first time”): docs/audit/2026-12-27/queue/royal_cards.md. PART 1, TO JOIN: dbf86afc532470cdb52120837370ccc2c443d8c9 on feat/attacks-page (has the keepers' names in it; the large card is being made finer: “TO JOIN 2”). PART 2, a lesson at the stranger, later. The four royal cards all show the same swan in 46 x 34 dots: they want real pictures one day.
    THE SIXTH UPDATE OF 27 DECEMBER IS LIVE: main = 8cf364f961bdf739e5d2dddf2ecb6d749da0abca (13:59 Eastern; game files = feat/one-in-each-hand 3cd9bebf3715d84824e623c0c51d52d3a394af8c): fire wall out, crafting lesson, keepers' names, royal cards' quest, rings, all texts. Expected iPhone 1.0 (100), Android 1.0.40, Windows 1.0.133.
    THE BARREL (“I want the barrel for the cannoneer to have a larger radius to start with and I want it to be set down at his feet instead of sliding to a target.  Have a talent add the kick if you want but I'd like the radius increased and the talent point for increasing the radius increased to reflect that”): LIVE as THE SEVENTH UPDATE OF 27 DECEMBER, main = 8c3412baf6540708e8e924f95c65bd99c870b984 (14:09 Eastern; game files = feat/range-rings 7c298eb6b3103607bdddbe6a5fd87b08b3b98d59; expected iPhone 1.0 (101), Android 1.0.41, Windows 1.0.134): 2.5m for 1.6m, Double Filled 3.5m for 2.2m, the kick = a new talent Hard Boot. “I'm pretty sure I've shot barrels and they didn't go off”: right, a ball's burst never asked for barrels; from now on touch and burst set a barrel off, but not the one he stands beside as he fires. FOR THE CANNONEER'S NEW BLOWS (from Friday): HOLD is a setting down at his feet, the kick a motion of its own.
    THE PICTURES HAVE GONE OUT UNPACKED SINCE 57f3c9f4a (26 December, 20:00 Eastern; last good 9f51fe8c5): an empty name in godot/assets/fx/fx.json stops tools/pack_pictures.py, the build says so only in a warning; the app is some 150 MB bigger and takes four times the memory for its figures. In work on feat/one-in-each-hand; goes out at once. READ THE BUILDS' WARNINGS each time, not only success. iPhone 1.0 (100) failed at its last step ("Error Downloading App Information", Apple's side); (101) has everything of it.
    THE EIGHTH UPDATE OF 27 DECEMBER IS ON MAIN: e8050c65c5d5b09b1f0705c37ebf0c9b7e2e120a (15:45 Eastern; game files = feat/one-in-each-hand c4391891536e1deeb40b7a89721de0fadcfb9454): THE PICTURES PACKED AGAIN (`python3 tools/pack_pictures.py --names` before every update; after every build
    no “not packed” among its warnings, and “PICTURES CHECKED: ... 0 wrong” in the iPhone and Android logs) and THE WORDSMITH'S TWO LESSONS (lesson.gd, word_lesson.gd, meld_lesson.gd, lesson_words.gd; film shown as news). UP: iPhone 1.0 (102), Android 1.0.42, Windows 1.0.135, all three “PICTURES CHECKED: 7316 right, 0 wrong”. The seventh is up: iPhone 1.0 (101), Android
    1.0.41, Windows 1.0.134. IN WORK: the stranger's lesson (royal_cards.md, part 2; feat/burn-lesson), and on fix/say-what-happens the melds' cards whose number is not what the game deals (Needle says 19%, deals 64%), the Brawler's aimed big move and line 3 of the Demon's rules, whose checks fail.
    THE FIRST MELD'S TWO WORDS, HERO BY HERO, HIS PICKS (“Meld quest needs the combos for the two different words.  What are the two words given to each hero from the wordsmith for the first meld?”; until then eight heroes got Flame and Frost, four of them without their own first word):
    Warrior Power + Swift = Onrush | Ranger Poison + Precise = Needle | Mage Frost + Flame = Scald | Brawler Power + Twin = Onslaught | Tinkerer Lightning + Volatile = Chain Reaction | Demon Flame + Frenzied = Fervor | Necromancer Flame + Reaping = Cinderbrood |
    Assassin Poison + Culling = Nightshade | Cannoneer Flame + Volatile = Powderkeg | Gladiator Power + Precise = Duelist | Cleric Frost + Power = Avalanche | Gunslinger Lightning + Twin = Forking. In work on feat/burn-lesson, on top of 6ae4c6bb7472f89bce74e10e39a9851a2015d8a4
    (THE STRANGER'S LESSON, seen, to join); both go into the ninth update, which fix/say-what-happens puts together with the mended cards of the melds.
    THE NINTH UPDATE OF 27 DECEMBER IS ON MAIN: 478145707c0f9d69851069255dd855c694d75d75 (17:39 Eastern; game files = fix/say-what-happens 2bf42e414b76aa8ff7786e206c1c1261c4da5cb9): the twelve first melds, the stranger's lesson, the meld cards true, Adder and Chokedamp poison, Duelist and Ambush behind
    as their cards promise, the MELD page to the edges. UP: iPhone 1.0 (103), Android 1.0.43, Windows 1.0.136; the owner sends this one to the testers. IN WORK on fix/say-what-happens for the next one, texts only: named effects a meld gives at three quarters (Might 6% on the card, 4.5% true), and Vendetta's card.
    THE TENTH UPDATE OF 27 DECEMBER IS ON MAIN: c344e4749abb9b89cd1c543b07ca5201d074a04e (18:34 Eastern; game files = fix/say-what-happens 4ff7e907a68aa1019f6af57e34f7662c9565e91d): both grounds behind Scald, Hailstorm, Wildfire; the effects' own numbers on the melds' cards. UP: iPhone 1.0 (104), Android 1.0.44, Windows 1.0.137.
    THE ELEVENTH UPDATE OF 27 DECEMBER IS ON MAIN: 23571ac044997ab643eb81e4ba6ca9b40ded2f35 (23:53 Eastern; game files = feat/burn-lesson e83be59d8d3d504c4f9487f8a4c0aeffffea6b7d): the town lessons calm (half as dark, one still ring, no finger, no flashes: his “The crafting quest is a bit much.”, pick “Too dark and flashy”; film shown as news); every hero stands at one pace on every page (his “The cannoneer's animation seems sped up in the inventory screen”). UP: iPhone 1.0 (105), Android 1.0.45, Windows 1.0.138, pictures 7316 right, 0 wrong in all three (runs 52227466601, 52227468914, 52227466464).
    THE FIRST UPDATE OF 28 DECEMBER IS ON MAIN: 7196e9f9fbe82357a15336a6a0b5829a67d76329 (10:25 Eastern; game files = feat/burn-lesson 6305ced4987dd11c489a66ff93bfcbd3ebd735b5; expected 1.0 (106) / 1.0.46 / 1.0.139; runs 52325562142 [iPhone 106: no machine at GitHub, never begun, cancelled for 107], 52325565966, 52325562785): NO WORDS AT THE START (every new game was given Hexing, Smoking and Finisher, because all heroes are open): nobody holds a word before the wordsmith gives the first one after level 1; unlocking a hero only adds that hero's word to the pool, from level 6 (“All it does is it takes that word and adds it to the pool.”); with it the Warrior's calm breath in town (his yes: “Slower warrior is better as well”). THE THIRD UPDATE OF 28 DECEMBER IS ON MAIN: 146cfacf58a267f2013deadf8bf23f154b737258 (21:16 Eastern; game files = fix/no-fire-wall e389d05afbb5e47b625ab2b7c56a2c95e1e72931, which holds fix/say-what-happens 90f824f9a; UP: iPhone 1.0 (108), Android 1.0.48, Windows 1.0.141; runs 52431736309, 52431738932, 52431731204): THE CRIER'S FIGHT (“Yes, put it in” to the film: he stays in the picture at any distance, the horn blast with its crescents, every blow helps out of the bell, nothing silences the sound any more, his line is HROOOOOOOM!), THE CRIER'S SQUARE (a rift's stones lie still), THE MUFFLED BELL (his word on the toll, message, arrow and two-line label: “No, that’s too much.  It needs to be on the map, and just have it labeled “Strike the bell”.”: a mark on the maps and STRIKE THE BELL, nothing else), the number over the Demon in his roar. THE SECOND UPDATE OF 28 DECEMBER IS ON MAIN: b15f3bfe18b41b72cc15ca0f8df72a1b0ae08f3e (10:44 Eastern; game files = feat/burn-lesson d867a0ba2000887d254981ff843340aed5f0dd51; UP: iPhone 1.0 (107), Android 1.0.47, Windows 1.0.140; runs 52328995455, 52328998470, 52328997751): the first word and the first meld START LIKE THE CRAFTING QUEST (mark over the wordsmith, walk up, talk, SHOW ME or NOT NOW, handed over, steps, what came of it; his pick “How they start”; not “every new hero gets them”). THE TINKERER'S DRAGONS MEASURED (`--only=bigshare`, `--only=realquick` on fix/say-what-happens, checks only), nothing changed, for HARDER on Friday: on one middle-sized enemy 1.7 / 1.6 / 2.9 of her taps at levels 5, 10, 20 where the other heroes' big moves deal 6.8 / 7.2 / 7.1 (measured anew, 437c5fdef; the first table had eight measures inside rock), because such an enemy takes 2 of 8 locks; six together level with the others; a boss takes all eight; if raised, `bites` 1.5 → at most 3.5 (tinkerer_dragons.gd).
    The Cannoneer's Broadside turned to a foe behind him: right in the game, the check was old (`bigthumb` mended, 9a7835b8b on fix/say-what-happens, checks only: with the next update). FRIDAY, NEW: UNIQUES FOR THE SIX NEW HEROES (“Oh Friday we need uniques for the new heroes”; card make-uniques-for-the-six-new-heroes: three weapons and two pieces each, lists to tap first, then pictures, then built). HE HAS THE STEPS FOR UPLOADING AN ANDROID BUILD TO GOOGLE PLAY.
    FOR LATER, his plan of 27 December, on the queue page on hold (plan-a-pinnacle-boss-for-each-mechanic): “I'd like some pinnacle bosses for each of the mechanics we add per the 5 levels.” (strongholds, royal cards, muffled bells).
    THE RULE FOR EVERY TEXT, his: “don’t just say “these” say modifiers.  Describe what is happening.  The word is not just “gone”.  Its power is used to imbue the item or it transfers its energy to the item. … please don’t be vague, be more
    descriptive”: name the thing, say what happens to it, with numbers and units; MODIFIER is what gear carries, a rune IMBUES gear. THE GREAT FURNACE, from Friday, must have no fire wall either. A place painted anew needs `npx tsx tools/flat_ground.ts <place>` and, after a new layout, `tools/lever_seen.ts`.
  - FROM FRIDAY, hero_words.md: A WORD OF THEIR OWN FOR SIX HEROES, his picks: Lurking / of the Lurker, Defiant / of Defiance, Dueling / of High Noon, Ruthless / of Ruthlessness, Vengeful / of Vengeance, Unholy / of the Unholy; usable by every
    hero, melding with every word; Finisher gets its melds too. Tinkerer Smoking, Brawler Finisher, Necromancer Reaping stand. The behind keeps the front's word where it can and does something like the front.
  - ASKED WITH THE NUMBERS BEFORE HIM whether Flame, Frost and Lightning should start stronger on heroes without Intelligence: “Leave it”.
  like tuning fork” (mended, 40778756e), then “I don’t like her hold it looks too much like the mage staff or cannoneer”: three holds were drawn (78d10c8f4, holds/three_holds.jpg); HIS PICK, 27 December: “B but over the same shoulder as the arm that’s holding?  No one in history has held something over their opposite shoulder”: right hand, RIGHT shoulder, and “If you're going to put smoke coming out of her backpack and she's running it needs to stream out behind her, not to the side.” Shown to him in 08ff968e4 (docs/audit/2026-12-26/heroes-first/tinkerer/right_shoulder/): “Much better.  She’s not perfect but much better overall”; asked what keeps her from perfect: her arms and hands (being drawn: a clear grip, the left fist on the hip bone, smaller gloves). All else of her stays as in that picture.
  THE WARRIOR: “Sure, show me what you would do with the warrior”: figure e7cecf976 (art/warrior-first), blade cyan and gloves brown as today: HIS YES, 27 December (“Yes, that's him (Recommended)”). His three new blows in the game, film c44e03ae0
  (art/first-warrior-blows): “The warriors third swing doesn't scream overhead chop.  It doesn't need a massive wind up or a big slam into the ground, but it just needs a little more oomph”: mended in a535871d1e507d146873758465f7c89b1ef91622 (the blade straight up over the helm, leaning back once, down before him, held there eight pictures; its force card passes on every line; 10_the_chop.mp4): HIS YES, 27 December (“Yes, that's it (Recommended)”). So his figure and his three blows are settled; what is left of him is drawn from 1 January. His plain blow then reaches 2.17 tiles for 1.67, because the drawn blade is that long. Whirl, lunge, roll, being struck and falling: from 1 January (the last three are drawn on art/warrior-first). THE NECROMANCER IS TO BE REIMAGINED (“And the necro needs a reimagining.  She doesn’t look as good as you think she does.”): four finished
  designs on one page. HIS PICK, 27 December: THE RAVEN QUEEN (the letter C he saw; helpers' B, 03852489d, art/queen-reimagined): “C but she her arms look like limp spaghetti”: her arms are drawn anew (debafa2aa: shoulder, elbow and wrist as hard corners, a steel bracer, closed fists; shown to him the same morning); from 1 January her
  eight sides and all her moves. The other three (dragon's queen, the one they carry, the buried queen; art/queen-reimagined-two bd932f047) are not used.
- THE EVENING'S LIST OF THE 26TH, each on a branch of its own, the orders in `docs/audit/2026-12-26/queue/` on `claude/happy-shannon-jfjx0w`; they came together on `feat/join-26-dec-evening`. LIVE SINCE THE FIRST UPDATE OF 27 DECEMBER:
  - THE KING'S KNIGHTS, the low sweep, his pick and his yes, with NO KNOCKBACK of the hero (art/knights-sweep ed035b358). No blow of any enemy throws or pushes the hero.
  - THE MIRROR HALL: no window anywhere, SHE STARES INTO HER MIRRORS, his own idea and his yes (art/light-palace-city 83dbe6ab7, the same as 2b1a880c5 with `main` in it).
  - EVERYTHING HITS HARDER, all levels (feat/hits-harder 76ea3d899): “The bosses, and probably everything should do significantly more damage.  I should not be able to do this”: one rule in portal_run.gd, HOW HARD IT HITS, measured with
    heroes as a real player has them; who stands still before a boss is dead in some ten to twenty seconds; fights of 45 to 95 seconds. Not measured: level 22, 26 and deeper, and most heroes past level 4. Ordinary foes past level 13 still fall too fast.
  - LETTERS AND BUTTONS A THIRD SMALLER on every page, his yes (“Yes, this size (Recommended)”; art/items-runes 4ab161e49, report a10a4bd0e). A capital is 14 dots high where it was 21, buttons 46 where they were 62 to 66, the finger's place stays 66.
  - THE FLESHMANCER'S SPLIT FLOOR never strikes without its sign any more (on the joining branch).
  - LEVEL 7'S CLIFF: the rock under the road goes down out of the picture in all four layings of the live level (art/quarry-and-eyrie 4e057d3b7, five .solid files; `tools/under_cliff.py` counts 0 dots of background under it). The lookouts
    no longer look down on the valley: that was the background under the cliff.
  - ALL OF THESE STAND TOGETHER IN 98a449b09e115a4ad3c9027bc23e034b779672a3 (feat/join-26-dec-evening, on `main` c84cbf25c), the commit it was made from, with a rare crash at the change of levels mended (a floor waits for its own unpacking,
    solid_place.gd): scripts load, the finger 0 wrong with two heroes, the chain twice clean, level 7 walked in all four layings. RELEASED on 27 December as `main` 4d9ff58d0.
- STILL BEING MADE:
  - LEVEL 3, THE GREAT FURNACE (art/great-furnace, great_furnace.md): “The stoker needs a proper boss room and I liked when the furnace had the light coming out of it and not from the bottom.  Needs to look more like hot coals throughout the level”:
    his yes to the pictures of 444fb1e8c (“Yes, build it (Recommended)”); the whole level is being built; it rests until January.
  - THE KING'S LEVEL (art/kings-hall): “The king's hall doesn't have any character and needs work.  The fight room looks good tho”: the new fight room has his yes (1deb92017). Of the other rooms, a castle by the sea, each with a character of
    its own: “Yeah but they don’t really look that good?  Wall sections are missing and the floors have weird platforms”: they are rebuilt with whole walls and flat floors; he sees two of them first (January).
  - LEVELS 6, 7 AND 9 each a place of its own (“Check all the levels and make sure each is unique enough to stand on its own”; levels_6_7_9.md; his yes to the ideas, “Yes, draw all three (Recommended)”, after “Tone the ideas down, they
    don’t need to be that extreme.”): a working quarry in great steps (6), snow and a low sun on the eyrie (7), an autumn wood (9). THE AUTUMN WOOD HAS HIS YES (“Yes, like this (Recommended)”, the picture 9_wood.jpg of d8be3f431): the whole level
    is to be built so, red leaves only at the edges, the small wolves painted anew. THE QUARRY HAS HIS YES TOO (“Yes, like this (Recommended)”, 6_quarry.jpg of 5a1b5a803). THE SNOWY EYRIE,
    7_eyrie.jpg of 5b7adb584: “Good, but I can see the background under the cliff.  Please fix that.” NO BACKGROUND IS EVER SEEN UNDER A CLIFF, ON ANY LEVEL: the rock below a path goes on down out of the picture. The live level 7 had the fault
    too: mended in both (4e057d3b7). All three are built whole after the heroes, in January (art/quarry-and-eyrie, art/autumn-wood).
  - THE LIGHT IN EVERY LEVEL: EVERY LEVEL HAS A LIGHT OF ITS OWN (“I don’t want every level to look the same with the same light coming through all the windows.  We want variety in these levels”; “Not every level has to have these grand window
    lighting.”): the list is `light_variety.md`. LEVELS 4, 5, 15 AND 17 STAY AS THEY ARE (of the lair's new light: “Why do we need to change the fleshmacners lair?”; of the
    masked ball's: “What is wrong with the prince’s level??”). NO LOOK IS CHANGED THAT HE HAS NOT COMPLAINED OF OR ASKED FOR. With the Mirror Hall in, this list is finished.
- To be asked: a new place for three things of the third town (the door that burns words into a level past 20, the wall of the big bosses, the stone of records); a fair on the ice as the wolf's level.
- Small things known: levels 16 to 20 have no music of their own; the Hollow Wood's small wolves read as sheep in a crowd; floor 14's gas trap and light bulb; floor 5's cult banners; monsters' own words and melds in old paint.

## 7. Size

Google takes 1,500 MB in one pack of the bundle. Before the old pictures left: 1,440 MB; now, with the old pictures out, 993 MB for Android and 1,086 MB for Windows (measured on the packed app of 26 December, 13:00). A second install-time pack is the way out if ever needed (4,000 MB for all of them together); not tried.
After every join: `python3 tools/waiting_files.py --check`, `python3 tools/raw_lists.py`, `tools/roll_order.py`.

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
