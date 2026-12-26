# WHERE THINGS STAND (handoff)

Written 26 December 2026 in the small hours by the main chat, in place of the old handoff of November, which described the retired web game
(now `docs/archive/handoff_web_game_nov_2026.md`). Keep this page SHORT and TRUE: change the state, do not add a diary. The diary is `docs/NEXT_VERSION.md`.

## 1. What the game is now

- **A Godot 4.7.2 game in `godot/`** for iPhone, Android and Windows. The web game (`src/`, `tests/`, `tools/`, `Play.html`) is retired: its TypeScript is
  only the ART AND DATA TOOLS now (painters, bakers, sculpting engines) and a reference. Nothing is released from it.
- A phone action RPG seen from above at a slant: tap, hold, swipe, swipe and hold. Words are found, put on skills, melded with one another.
- The owner directs and playtests; he does no coding. Every question to him is a pop-up with options to tap, the film or picture right above it.
- His three rulebooks lead: `docs/gameplay/RULEBOOK.md`, `docs/art/RULEBOOK.md` (sound: retired, being written anew). `docs/art/ATTACK_STANDARD.md` is part of them.
- What the helpers have learnt about his taste: `docs/audit/2026-12-23/HELPERS.md` on the branch `claude/happy-shannon-jfjx0w`, 18 short sections by topic (the long one beside it: HELPERS_LONG.md).
  READ IT BEFORE DRAWING ANYTHING. What he said yes to stands in `docs/mockups/*/README.md` (October, November) and in the reports named below.

## 2. What is live

- `main` = `b846db545`, the update of 26 December, sent out in the morning at his word (“Send it now”): iPhone 1.0 (85), Android 1.0.29, Windows 1.0.119. The one before it:
  `99c8508ae` (25 December, 17:00 Eastern): iPhone 1.0 (84), Android 1.0.28, Windows 1.0.118. The Android .aab is uploaded to Google by hand.
- Everything new is in it but OFF. **THE TEST PAGE:** in play PAUSE, five taps on the word Paused within three seconds, NEW THINGS: rows to switch on, START WITH
  THESE, then close the game and open it again. It plays on heroes of its own (`user://test/`); the real ones are safe. It also shows frames a second and memory.
- One update a day, 17:00 Eastern, after his yes, or when he says so.

### How a release is made
1. The joining branch (`feat/join-26-dec`, it goes on for the next update) brings the finished branches together, all switches off, and reports THE TREE TO RELEASE.
2. One commit on top of `main` with that tree, WITHOUT docs and films, with main's `.github/ios_build.txt` one higher (`git commit-tree`).
3. After his yes: fast-forward `main`, then `ios.yml` with `upload=true` and `android.yml` by dispatch; Windows builds itself on the push.
4. Read the versions out of the job logs before telling him. A cancelled iPhone run (no Mac free) is run again.
`ios_crashes.yml` is run by hand only. TestFlight gets builds of `main` only.

## 3. What is decided for the game

- **THE PORTAL AND THE RANDOM LEVELS** (25 December). The gate in town is a portal; one goes through it into random levels, tongue in cheek; every fifth level is
  a harder boss. LEVEL N is one trip of five to eight minutes. The sixteen ordinary floors are dealt like cards (no repeat before all are seen); every fifth level a big
  boss: 5 Fleshmancer, 10 Drowned Eye, 15 Censor, 20 Moth, 25 the Warped Wordsmith, then round again. HOME IS ALWAYS THE FIRST TOWN: his decision of
  26 December, “I think we’ll stay in the first town.”: the camp in the city and the Rim are kept for later. (The
  update of the 26th still moves at levels 11 and 21; the next one does not: feat/portal-run f8176feec. The Rim's door, three words burned into a level past 20, has no place now: to be asked.) ONE LEVEL, ONE BOSS, no minibosses, no quests; what a quest gave drops from that level's boss the first time. From level 6 on a boss whose level has no
  stronghold leaves 3 runedust, so that there is as much to meld with as before. Floors 16 to 20 and the Rim borrow songs until his own are made (`music.gd` LENT).
- **ONE LIFE:** a hero who falls is gone, but once a level he stands up again with half his life. No other modes. 10% harder a level past 20.
- **EVERY HERO BEGINS IN TOWN** with the wordsmith's talk. The town's lines are the owner's own picks (`godot/assets/story/town_talk.json`): full sentences, deadpan.
- **SWIPE is a plain roll for everybody, SWIPE AND HOLD the hero's one big move.** Twelve heroes; Warrior, Ranger and Mage free, the others bought.
- **THE ROLL IS SHORT, HAS NO WAIT AND IS NEVER FASTER THAN RUNNING** (26 December). A talent turns it into something bigger with a wait of its own (Rocket Jump, Shadow Step, Warp …); while that is not back he
  just rolls. The 27 cards, word for word his yes: `docs/audit/2026-12-26/briefs/the_roll.md` on `claude/happy-shannon-jfjx0w`; being built on `feat/free-roll`. (The update of the 26th still has the old roll that waits 1.5 s.)
- **NO BLACK OUTLINES** round anything, nor round its parts (26 December: “Nothing should have those black cartoony outlines.”). Counted with `docs/audit/2026-12-26/tools/outlines.py`; the old small figures that still have
  them are being painted over (art/outlines-out).
- **A new level has six kinds of monsters:** four new, two from the game; three small, two medium, one large; the small ones come as a crowd.
- **A boss fight takes about a minute** (the four big ones and the last one up to two) and is tried twice, up close and with a ranged hero.
- **No red fields on the ground in the new boss fights:** the sign is something that happens in the room. (Monsters keep theirs.)
- **One brush for all heroes:** Cannoneer, Gladiator, Cleric, Assassin, Gunslinger and the new Necromancer are the measure.
- **One logo:** the forged iron letters of the new title screen.

## 4. The bosses

| Floor | Boss | State | Head of his work | Switch |
|---|---|---|---|---|
| 1 | Warden | his yes, his new entrance too | 205a5dd13, 4e8c34150 | `--newfights=warden` |
| 2 | Headsman | his yes | 3b8dd81d7, yard 879c1638f | `headsman` |
| 3 | Stoker (the measure of all) | his yes | e2b84b4be | `stoker` |
| 4 | Bone monster (Amalgamation) | his yes | 9a0230fbb | `amalgam` |
| 5 | FLESHMANCER, big | acts one and two his yes; the act of the heart is out, a new last act is being made: one great arm, spells out of his staff; its four spells and his end stand as stills | art/flesh-one-arm 9e57c7833 | `--fleshfight=1 --onearm=1 --fleshanew=1` |
| 6 | Unfinished | his yes | 48b1472cd | `unfinished` |
| 7 | Carrion Queen | his yes | 5384ac154 | `queen` |
| 8 | CANTOR | made anew and plain, fight and place stand, four last things on his figure being mended; not seen by him yet | art/cantor-plain d533084b9 | `--cantorfight` |
| 9 | Hollow Stag | his yes | a7e6416f7 | `stag` |
| 10 | DROWNED EYE, big | his yes, eleven sequences | 09a1cd99d | `--eyefight=1 --eyeanewintro=1` |
| 11 | Crier | his yes | b8a2bdcca | `--crierfight` |
| 12 | Rat King | his yes | 809d3c7d5 | `--ratkingfight` |
| 13 | LOBSTER AND CRANE | made anew from nothing, stills passed, the fight being built | art/pair-simple f0c39dd24 | `--newfights=pair` |
| 14 | Physician | his yes | cd35f094d | `--physicianfight` |
| 15 | CENSOR, big | his four changes being built | art/censor-busts | `--newfights=censor --censorlight=1 --censorbusts=1` |
| 16 | Princess | his yes | 75f00a0c6 | `princess` |
| 17 | Prince | his yes | 9cf0a15ae | `--princefight` |
| 18 | Queen of glass | his yes; she says nothing as she comes | 8e0976ebf | `--gqueenfight=1` |
| 19 | King | his yes | 984110bda | `king` |
| 20 | MOTH, big | his yes | e8b9d7705 | `moth` |
| 25 | WARPED WORDSMITH | his yes | 2b9fa7840 (forge 3199d3db4) | `--wsbossanew=1 --lastanew=1 --wsintro=1` |
| card 21 | Troll Chieftain, own jungle | his yes | 80635a194 | `--chiefjungle=1` |
| card 22 | MIST WOLF, own frozen lake | done over, the fight built, its mist being painted once more; not seen by him yet | art/wolf-seen db76edbd9 | `--newfights=wolf --wolfice=1` |
| card 23 | Chained One, own shore | fight his yes; on the shore the anchor becomes his weapon from the first blow to the last, one chain, he dies where he is killed: stands as stills, the fight being built | feeb06c19; art/chained-shore 613008ec4 | `--chainedshore=1 --lastmooring=1` |

The Turnkey rests (art/turnkey-page 5e552d047). The finished bosses from range: 9f6a75d21 and 3c93ddc82.

## 5. Heroes, places, the rest

- NEW HEROES: Cannoneer 5c0771eee, Assassin 24206f4fc, Gladiator 242c8edac, Cleric 24c854832: his yes. GUNSLINGER 0ece93fd2: his yes, all
  his moves. NECROMANCER: his pick is the dragon skull (1e26d590c). HER DEAD he turned down (“How to the skeletons for a hero look so much worse than the skeletons
  you’ve already painted for the game?”): the new PAINT has his yes (src/art/necro_court_paint.ts, art/necro-dead-court), the figure not (how he stands, his sword, shoulder and cape): three designs, A, B and C,
  are being drawn for him to pick from. HER SEAT IS SHUT till they are in (`heroes/six.gd` SHUT). Her three scythes stand: art/necro-new-b 3769a4576.
- THE RANGER AND THE MAGE did not match the other ten when all twelve were lined up; one picture of each painted calmer 51ebf6dc6: his yes to all twelve side by side; their moves are being painted.
  THE RANGER'S SIX ANIMALS painted new 819a4375f: his yes. THE DEMON'S teeth and claws had been eaten by a step against shimmer: whole again 277b15f91, 784a0c8d9: his yes.
- OLD SIX in new paint: Warrior d76c4dfd1 and Ranger db3e9f7ff his yes; Mage 537bb492b, Brawler 0c835f057, Demon d1396494e, Tinkerer 58fc404f0 (her salvo of dragons: his yes).
- ALL TWENTY FLOORS, the three towns, item pictures, menus, 56 kinds of monsters, all 378 melds: painted anew, his yes, in the last great joining.
- THE PORTAL'S LOOK 44a471bad: final. THE TITLE SCREEN d38e6f199: his yes. THE PORTAL RUN: `feat/portal-run` 4da342265 with a35d163eb, 2d8b1e355, 61bf66c21, e57335372: HIS YES; on the test page (`--portalrun=1`).
- NEW LEVELS, dealt later as cards 21 to 23: the Broken Tusk (jungle, art/jungle-way 251e18d75: the way has his yes; the level plays, with its six kinds of monsters and the Chieftain; he has not seen it played), the Last Mooring (shore), the ice (planned). Desert, jungle and snow pieces of 22 and 23 December stand on
  branches of their own (section 10).
- WIND, FOG AND DARK painted with real shapes (Carrion Queen's eclipse, the end boss's gale, steam, avalanche): art/wind-and-fog 7331a9f7b: his yes to all four; the fumes stay as they were.
- THE WORDSMITH'S FACE IS NEVER SHOWN (his word of 26 December, to a painted portrait: “No it doesn’t show his face.”): art/talk-faces is over; the talk box keeps the small hooded figure.

## 6. What the owner is waiting for

Being made: the free roll and what talents turn it into; the Necromancer's dead (three designs to pick from); the Fleshmancer's new last act; the Chained One with his anchor; the Cantor's last touches; the lobster and the crane;
the wolf's mist; the Censor with his sculptures; the page of the jungle's four beasts; the Ranger's and the Mage's moves in the calmer paint; the small figures without black outlines; the way on from level to level without waiting.
Settled on the 26th: the wordsmith stays silent, his lines are read; new words from level 6 on, as it is; home is always the first town.
Still to be asked: sixteen plus sixteen new rules for the two rulebooks (nothing goes into a rulebook without his yes); a fair on the ice for the wolf's level; a new place for the door that burns words into a level past 20. After he has played the update of the 26th: whether everything new shall be switched on for everybody and
the old art leave the game.

## 7. Size

Google takes 1,500 MB in one pack of the bundle. The bundle of 25 December has 1,492 MB; the joining of the 26th weighs about 1,447, with the Fleshmancer about 1,491 (docs/audit/2026-12-26/join-26-dec/WEIGHT.md
there), since the pictures of unfinished fights are left out: when they are finished they bring 66 MB back. The old bosses weigh 412 MB and can go once the new ones are on for everybody.
A second install-time pack is the way out if ever needed (4,000 MB for all install-time packs together); not tried.

## 8. Never

- NEVER MERGE: `audit/*` branches, `scratch/level-load-timing`, `check/smoke-run`, `review/*`, `calib/*`, `fix/meld-worth`, and any helper's branch as a whole into `main`: they hold
  films and working notes in their history. Code comes by diff without docs, or by the joining's tree. `feat/rift-fair` only as the patch `6738e020..915383b86`.
- No films, no stray `.uid` files, no `package-lock.json`, no keys in `main`. The repository is public: nothing private goes into it.
- No test is skipped or loosened to get green. No picture of the owner's December or November picks is changed because a rule says so: his yes stands above every rule.
- Nothing that changes how the game looks is on for players before he has seen it and said yes.

## 9. Not checked by anybody yet

A real phone's frame rate with the new floors, crowds and lights; the new sounds by ear (they are measured, nobody has listened); floors 16 to 20 and the Rim have no music
(the briefs are in the owner's own page); the feel of the new fights on glass.

## 10. Pieces that stand ready on branches of their own, for later lands

- DESERT: the way d8e5ad54a, the fallen stone king in the dunes aaeb02678 (his yes), the king's army 0a0984577, the salt worm's beam 90992adaf (his yes), the djinn 0fd766248
  (his OLD head, in that branch's early history, must never be shown or used), the pyramid 9303c6297 and its monsters 438d5f423. The Pharaoh was turned down.
- JUNGLE: the herd of walking beasts 787304edf and its folk 3d102b1c0, the logging camp 1c476d93b, its foreman 4dd40ae3d and 18d86077f.
- SNOW: the battle that froze b72fa9fd0, its army dcb22eecb, the drummer e0fbceed4.
- The rift 915383b86 (as a patch only), the daily level 64c94bbcf, the demon e5643d0a0, the side bosses' arrivals 9e83960f1. Most of these are in the joining already, off.
