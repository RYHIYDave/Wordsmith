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
- `main` = 9f51fe8c56096ba0f98e361ef02693893c93e8e1 (26 December, 18:00 Eastern, the fifth update of the day: the plain map that shows only what has been discovered, every rune painted anew, no shadow from a swipe). Read out of the build logs: iPhone 1.0 (90), Android 1.0.32, Windows 1.0.124. Under it `f58444cd1` (16:37, the fourth, three fixes off his list: iPhone 1.0 (89), Android 1.0.31, Windows 1.0.123), `d0597c0a3` (the third, by another chat) and `9066c21db` (the second, everything new: iPhone 1.0 (87), Android 1.0.30, Windows 1.0.121). The last state with the old game in it: `5c946cb5c` (26 December, noon: a mend of the test page by another chat): iPhone 1.0 (86), Windows 1.0.120; for Android `b846db545`, 1.0.29. The Android .aab
  is uploaded to Google by hand.
- Behind five taps on the word Paused (PAUSE first) stands a page with FIGHT A BOSS, frames a second and memory. Every new row can still be turned off by `--name=0` on a machine, to find a fault by halves.
- ALL TWELVE HEROES CAN BE PLAYED: `ALL_HEROES_OPEN` in `godot/scripts/shop.gd`. The shop's code stands behind it as it was, for the day the game goes on sale.
- THE FINGER TEST BEFORE EVERY UPDATE: `tools/test_page_finger.py`, a new game from the start screen to walking in town with nothing but touches. On the morning of the 26th no phone got past the first talk in town
  (“I can’t advance the dialogue to get into the game”): the panel swallowed every touch, and every check of ours had pressed with a mouse. Whatever has a new panel is tried with real touch events.
- The heroes' names stand in the colour of their attributes, each kind in a column of its own (`heroes/mixes.gd`; his words: “Str/Dex orange, Dex/int yellow, Str/int purple”).
- One update a day, in the evening, after his yes, or when he says so.

### How a release is made
1. The joining branch (now `feat/join-26-dec-evening`) brings the finished branches together and reports THE TREE TO RELEASE.
2. One commit on top of `main` with that tree, WITHOUT docs (but this page, the rulebooks and CLAUDE.md when they changed) and films, with main's `.github/ios_build.txt` one higher (`git commit-tree`).
3. After his yes: fast-forward `main`, then `ios.yml` with `upload=true` and `android.yml` by dispatch; Windows builds itself on the push.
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
- **NO BLACK OUTLINES** round anything, nor round its parts. Counted with `docs/audit/2026-12-26/tools/outlines.py`.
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
| 15 | CENSOR, big | his yes with two wishes (light and dark more often, the busts on ink bodies more often); “Put the Censor out when he's done”; the older fight is live until then | art/censor-busts |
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
- THE EVENING'S LIST, each on a branch of its own, the orders in `docs/audit/2026-12-26/queue/` on `claude/happy-shannon-jfjx0w`; they come together on `feat/join-26-dec-evening`:
  - EVERYTHING HITS HARDER (feat/hits-harder): “The bosses, and probably everything should do significantly more damage.  I should not be able to do this”: his Cleric stood before the boss of level 3 for a minute behind her
    ward and lost no life. The measure is a hero as a real player has him at that door, and a hand that stands still must fall.
  - THE TOWN (feat/join-26-dec-evening f25431ca7): no closed ground without something one sees on it. The stone of the day is called TRIAL STONE. Its place, his pick of two pictures: “B, but really get it in the alcove and adjust the
    lighting”: deep in the alcove where the wagon stood, lit by its own light; nothing beside the portal, nothing in the middle of the floor.
  - THE ATTACKS SPREAD OUT, his yes (art/items-runes 856b406c3): one letter size, nothing beside the inventory button. Then every menu: “Disagree if you want, but I feel the font and the buttons could be at least 30% smaller”:
    letters and buttons about a third smaller, the finger's place as large as it was; he sees a picture first (smaller_menus.md).
  - THE TALENTS SPREAD OUT: “Spread out the talent points enough so I can see all the arrows showing the possible branch connections to the next available nodes” (feat/talents-spread, talents_spread.md).
  - THE SCORPION'S POOL that never lies on a wall, and THE CULTISTS' CIRCLE THAT EXPLODES, drawn from nothing: his yes to both (art/poison-and-cult-fire 1af499213). THE STRONGHOLD'S DOOR that swings open with a pink light, the label, a
    tool tip the first time: his yes (feat/stronghold-door e4d24d76c). THE KING'S KNIGHTS: the low sweep, his pick (art/knights-sweep), being made.
  - THE KING'S LEVEL: “The king's hall doesn't have any character and needs work.  The fight room looks good tho”: the new fight room has his yes, the other rooms become a castle by the sea, each with a character and a light of its own
    (art/kings-hall).
  - THE LIGHT IN EVERY LEVEL: a beam or a patch of light comes from something one can see, and EVERY LEVEL HAS A LIGHT OF ITS OWN (“Yes they look good, but I don’t want every level to look the same with the same light coming through all the
    windows.  We want variety in these levels”): the list is `light_variety.md` (art/light-palace-city, art/light-deep-open).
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
