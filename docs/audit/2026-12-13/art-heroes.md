# Launch audit, 13 Dec 2026: the heroes, the people, the effects and the screens' art

Area `art-heroes`, one of ten. Base: `origin/main` at 88f6d436. Report branch `audit/art-heroes` (never merged). Pictures in
`docs/audit/2026-12-13/art-heroes/` (6.8 MB). Nothing in the game was changed; the branch adds only measuring scripts
(`tools/audit/*`, `godot/scripts/check_auditdoll.gd`, `godot/scripts/check_auditfx.gd`, and two `--only=` lines in `main.gd`
that are reached only by those switches).

Grades: BLOCKER / BAD / WEAK / POLISH. Size: S (under an hour) / M (a few hours) / L (a day or more).

## 1. The ten worst

1. **The Tinkerer moves three times too fast on the gear screen** (known; confirmed and measured). In the world she stands at 10
   pictures a second, one 6-second loop; on the gear screen the same 60 pictures play at 30 a second, so her wrench swing and
   goggles gesture runs in 2 seconds. Cause: `godot/scripts/inventory.gd:1739` plays every hero's standing loop at a fixed 30
   (`int(_t * 30.0) % n`), while the world plays each hero at his own rate from `assets/heroes/clips.json` (`idleFps`, kit.gd:907);
   the Tinkerer's is 10, every other hero's 30. Only she is off. BAD, S, Build. Picture: `gear_screen_idle.png`.
2. **With the Rusty Wrench or the Gold-Plated Wrench, the Tinkerer stands in slow motion in the world** (new; the same cause the
   other way round). Those two looks hold the same 6-second gesture painted at 30 a second (180 pictures, every one different),
   but the world plays them at the Tinkerer's 10 a second: an 18-second loop, a third of its speed. (On the gear screen they are
   right, at 30.) The other four wrenches hold 60 pictures, as her plain look does. BAD, S, Build (or Art to re-bake two looks at 60).
3. **The Warrior's standing loop in town flickers at two and a half loops a second** (new). His town look (arms crossed, no sword)
   has only 12 pictures, played at 30 a second by `hero.gd:3403` (`IDLE_FPS` 30; he has no kit with a rate of his own): one loop
   every 0.4 s, in town and on the gear screen in town (filmed: 30 picture changes a second, 12 different pictures). His class
   card plays the same 12 at 10 a second. In a dungeon he has a 60-picture loop. The same for the War Axe and the Warhammer and
   every Warrior unique look (`warrior-*.json`, their `*Town` keys: 12). BAD, S (play it at 10) or M (Art: a 60-picture town loop).
4. **Most words show nothing of their own on the hit.** Filmed (`--only=auditfx`, 19 words, the Strike into the floor-2 pack, 24
   frames after each blow, against the same blow with no word): in front, 13 of 19 add less than half a hero figure of bright
   pixels to the plain sword arc — Crown, Greed, Siege, Culling, Surging, Toll, Poison, Chains, Plundering, Reaping, Bleeding,
   Heavy, Swift. Greed, Crown and Toll look exactly like the plain strike (picture). The biggest, Lightning, adds 2.6 hero figures:
   a thin bolt and sparks no wider than the pack. Against Animations 1 and 2 (as big and wild as the Wave), these are the
   effects as small as the first class melds were (`classmelds_first_look_reference.jpg`). BAD, L, Art. Pictures:
   `effects_weakest20.jpg`; numbers `effects_size.tsv`.
5. **The Warrior is drawn to an older, plainer standard than the other five.** His legs end in points with no feet, his hands are
   round knobs on the hilt, his body is flat-lit blocks (`heroes_closeup.png`, `moves_warrior.jpg`), beside the Brawler (the
   measure, How art is made 10) with real feet, wrapped fists and shaded muscle. Against Movement 8 (feet grip the floor), Movement
   10 (real fists and wrists) and How art is made 9 (not circles and squares). BAD, L, Art (and his decision: the first hero a
   player sees).
6. **Being hit barely shows on four heroes.** How much each move changes the figure (the most of its pixels changed from its
   first picture, `hero_motion.tsv`): the Warrior's reel 0.64 (less than his standing loop, 0.67), the Tinkerer's 0.69 (her
   standing loop 0.64), the Mage's 0.74, the Ranger's 0.85; the Brawler's 1.15, his arms thrown back (`moves_brawler.jpg`). The
   Tinkerer's attack (a vial throw) is 0.70, hardly more than her standing loop: no wind-up, no follow-through (Movement 3 and 9).
   WEAK, M each, Art.
7. **The friendly knight-captain on floor 19 wears the enemy's pink edge.** He is the Keep's knight monster's figure re-used
   (`act3/quest1620.gd:343`, `kknight`), and his pictures carry 681 hot-pink (255,79,139) edge pixels in the first frame alone. A
   friend glowing pink breaks Pillar 4. WEAK, S (Build: tint) or M (Art: a cyan-edged bake).
8. **The Warrior's War Axe and Warhammer moves show other moves' icons.** `assets/hud/hud.json` `skillsOf`: the axe's Cleave
   shows the Strike's sword icon, Axe Throw the `slam` icon, Leaping Chop the Lunge's; the hammer's Smash and Quake both show
   `slam`, Charge the Lunge's. Six moves, three borrowed pictures. WEAK, S to M, Art.
9. **The Tinkerer's and the Brawler's class cards do less than the others'.** Their cards hold only standing and running
   (`cards.json`: 2 lists each, against the Ranger's 25 and the Mage's 23): no making-ready move when picked and no gestures left
   standing (`clips.json` `card.ready`, `idleA`, `idleB` are null for both; the Warlock has a making-ready but no gestures). WEAK,
   M, Art.
10. **Battle axe and war hammer items show one picture for all three tiers.** `assets/loot/icons.json`: `battleaxe:0/1/2` are the
    same pixels, as are `warhammer:0/1/2`; every other item kind has three. POLISH, S, Art.

## 2. Every finding

### A. The heroes

| # | Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|---|
| A1 | Tinkerer 3x too fast on the gear screen (worst 1) | inventory.gd:1739 against kit.gd:907 and clips.json `tinkerer.idleFps` 10; film: world 10.1 changes/s, gear 29 (`gear_screen_films.json`) | BAD | S | Build |
| A2 | Rusty and Gold-Plated wrench looks stand at a third of their speed in the world (worst 2) | `tinkerer-rustywrench.json`, `tinkerer-goldplatedwrench.json`: 180 distinct standing pictures, one gesture; played at 10/s | BAD | S | Build or Art |
| A3 | Warrior's town loop 12 pictures at 30/s, 0.4 s a loop, town and gear screen (worst 3) | `warrior.json` town key list 0 = 12; hero.gd:103, 3403; film 30 changes/s, 12 pictures (`warrior_idles.png`) | BAD | S/M | Build or Art |
| A4 | Warrior figure plainer than the others: pointed legs, knob hands (worst 5) | `heroes_closeup.png`, `moves_warrior.jpg` | BAD | L | Art, his decision |
| A5 | Reels barely move: Warrior 0.64, Tinkerer 0.69, Mage 0.74, Ranger 0.85 against the Brawler 1.15 (worst 6) | `hero_motion.tsv`, `moves_*.jpg` | WEAK | M | Art |
| A6 | Tinkerer's attack (vial throw) has no wind-up or follow-through to speak of: 0.70 against her stand 0.64 | `hero_motion.tsv`, `moves_tinkerer.jpg` row 3 | WEAK | M | Art |
| A7 | Tinkerer runs with her wrench held straight up and still in all 24 run pictures (Movement 4, loose things follow) | `moves_tinkerer.jpg` row 2 | WEAK | M | Art |
| A8 | Warrior's run plays by the clock (15 pictures at 30/s), not by the ground covered as the other five do (`walkStride`), so his feet slide at any speed but the one drawn for (Movement 8) | hero.gd:3403; clips.json `warrior.walkStride` null, the others 1.76 to 2.45 | WEAK | S | Build |
| A9 | Warlock's dodge (smoke step) from the back and the away side is one picture held for 10 frames | `hero_lists_table.md` / hero_frames: warlock list 39, sides back and away, 1 distinct of 10 | POLISH | S | Art |
| A10 | Rates off the rulebook's 30 for moves: Tinkerer's blast jump 20/s, Warrior's lunge 32, Ranger's roll 35, Warlock's change 30.3 | clips.json `lists` 39/40/56 | POLISH | S | his decision (likely meant) |
| A11 | The rulebook's numbers say standing 10 a second; five heroes stand at 30 (painted so: 60 to 198 pictures each). The rulebook is behind the game, not the other way | docs/art/RULEBOOK.md:253; clips.json idleFps | POLISH | S | Words, his decision |
| A12 | Tinkerer's and Brawler's cards: no making-ready, no gestures (worst 9) | cards.json lens; clips.json `card` | WEAK | M | Art |
| A13 | Warrior's card shows his town stance (12 pictures, arms crossed) where the other cards show their dungeon stance | cards.json shares all 12 card pictures with `warrior.json` town | POLISH | S | his decision |
| A14 | The swipe roll (the TRY: SWIPE+HOLD option, off by default, a player can turn it on) is each hero's run squashed, not a roll; the Tinkerer's Parting Gift bomb is three plain circles and a bar (`draw_circle`), Blink's rings smooth arcs | roll.gd:9-10, 437-454; swipe_hold.gd:24, 45-48 | WEAK | M | Art |

### B. The people

| # | Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|---|
| B1 | The knight-captain (a friend, floor 19) wears the enemy's pink edge (worst 7) | quest1620.gd:343-352; `kknight-0.png` 681 px of (255,79,139) | WEAK | S/M | Build or Art |
| B2 | The same four people in every town: armourer, mystic, wordsmith, stranger, in the castle hall and in the Vellum camp alike; nobody else lives in either | `assets/town/layout.json` and `assets/camp/layout.json` stations; `townsfolk.json` lists | WEAK | L | his decision, Art |
| B3 | The stranger turns only two ways (se, sw); the others three | `townsfolk.json` lists `stranger:se`, `stranger:sw` | POLISH | M | Art |

### C. The effects

| # | Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|---|
| C1 | 13 of 19 words show almost nothing on the hit; Greed, Crown, Toll nothing at all (worst 4) | `effects_size.tsv`, `effects_weakest20.jpg` | BAD | L | Art |
| C2 | The biggest word looks on the hit (Lightning 2.6, Mirroring 2.3, Power 1.6, Fire 1.5, Piercing 1.1, Frost 1.0 hero figures of bright pixels) stay within the pack's width, far under the Wave | the same | WEAK | L | Art |
| C3 | Soft smooth radial glows (Godot `GradientTexture2D`) behind the quest items' light and the meld stone, against Animations 8 and Pixels 1 (no smooth gradients) | quest610.gd:1300-1309, meld_stone.gd:80-90 | POLISH | S | Art |

### D. The screens' art

| # | Finding | Evidence | Grade | Size | Needs |
|---|---|---|---|---|---|
| D1 | Warrior's axe and hammer moves borrow three icons for six moves (worst 8) | hud.json `skillsOf` `warrior:battleaxe`, `warrior:warhammer` | WEAK | S/M | Art |
| D2 | Battle axe and war hammer items: one picture for three tiers (worst 10) | icons.json, pixel hashes | POLISH | S | Art |

Outside my area, one line each: the gear screen says "NO WORD SLOTS UNTIL HIS RING IS LIT" to the Tinkerer, a woman (seen on the
film still, Words); the floor-2 filming showed the HOW TO PLAY panel over the top middle of the screen on a level-1 hero on floor 2.

## 3. Checked and fine

- Every hero, every list, all eight sides: 62 hero groups, 8,523 lists; no list missing a side, no missing frames (`hero_frames.py`).
- Every frame's picture matches its size data (all 6 heroes and cards, packs included), so no frame is stretched on any screen.
- The heroes' standing and running in the world, filmed: Warrior (dungeon), Ranger, Mage, Warlock, Brawler at 30 changes a second,
  each a whole loop of different pictures (2.0 to 6.6 s); the Tinkerer at her own 10.
- The gear screen costs no more than the world to draw: median frame time world against gear, the same within 8 ms for all six
  (software renderer; a phone not measured).
- The other screens that show a hero: only the class cards (class_cards.gd plays each hero at his card's own rate, line 281) and the
  gear screen. The title, the shop, the death and level-up screens draw no hero figure of their own (grep of title.gd, shop.gd,
  play_shop.gd, apple_shop.gd, hud.gd, splash.gd).
- The weapon and unique looks: all six Brawler wraps, six Mage staffs, six Ranger bows, six Tinkerer wrenches, six Warlock tomes
  and 15 Warrior looks (45 looks, the demon apart) hold every move their hero's plain look has in the dungeon, but for the
  Whirlwind on the ten axe and hammer looks, whose weapons have no Whirlwind (their hold is the Axe Throw or the Quake).
- Hot pink on heroes: only the Mage's hair and the Ranger's clothing (not glows); Warrior, Warlock, Tinkerer and Brawler have none.
- Every one of the 130 uniques has a picture of its own; no picture empty; no unused unique picture; the item sheet has no
  half-clear pixels (alpha 0 or 255 only: crisp).
- Every hero's three moves, and the demon's, have an icon (hud.json); every icon present.
- The townsfolk: all five figures redrawn (108 to 150-picture loops, a work move each but the dark wordsmith), turning to the hero;
  no stand-ins (`townsfolk.jpg`).
- The game's texture filter is nearest (project.godot:35); linear filtering only on the dark's grade, the fog, the splash video and
  two glows (look.gd, bells.gd, city_gate.gd, splash.gd).

## 4. Could not check

- The real frame rate on a phone: no phone here; frame times are from a software renderer.
- Films of hits, blood, deaths, loot beams, level-up, quest marks and the HUD's motion: not filmed for want of time. Only the 19
  words' looks on the Strike were measured.
- Word looks that come later than 0.8 s after the blow (on a kill, over time) and the melds (pairs of words) were not measured;
  so a word counted small in C1 may have a look elsewhere.
- The 53 class melds: seen only in the films already shown to him (branch build/class-melds).
- The talent pages, the fonts, the splash and the title screen: not looked at frame by frame.
- The Vellum camp's and the city town's people were not seen on screen (only their layouts read).
- The Warrior's town loop and the two wrench looks were measured from the files and the code; the two wrench looks were not filmed.

## 5. How it was checked

    git checkout audit/art-heroes
    godot --headless --path godot --import                       # once, about 80 minutes here
    python3 tools/audit/hero_frames.py > hf_all.tsv              # every group, list, side: frames, distinct, holds
    python3 tools/audit/hero_table.py hf_all.tsv > hero_lists_table.md
    python3 tools/audit/hero_motion.py warrior ranger mage warlock tinkerer brawler > hero_motion.tsv
    CW=60 CH=90 MAXF=14 K=2 python3 tools/audit/hero_strips.py tinkerer moves_tinkerer.png   # each hero
    python3 tools/audit/icon_sheet.py godot/assets/loot/icons.png godot/assets/loot/icons.json icons_items.png 2 16
    # the gear screen against the world, each class:
    cd godot && XDG_DATA_HOME=<own dir> xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 -- \
        --only=auditdoll --cls=tinkerer --shots=<abs dir> --phone=1266x585 --touch=1
    # the words' looks:
    XDG_DATA_HOME=<own dir> xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 -- \
        --only=auditfx --shots=<abs dir> --phone=1266x585 --touch=1
    HERO_PX=700 python3 tools/audit/fx_size.py <abs dir> > effects_size.tsv

The effect measure: in the box round the hero and the pack (screen 300..1000 by 150..500 at 1266x585), pixels whose brightest
channel is over 150 and coloured, or near white; the most in any of the 24 frames, less the plain strike's most (4,347); a hero
figure is about 700 such screen pixels. The noise between two plain strikes is about ±300, so under 300 counts as nothing.

---

# Second pass

Asked for by the dispatcher the same evening: the words measured fairly, the moments not filmed, the two wrench looks and the
Warrior's town loop on screen, every look and every rate in one table, the screens not looked at, and the people on screen. Same
rules: nothing in the game changed; each measuring script in a file of its own (`check_auditfx2.gd`, `check_auditmoments.gd`,
`check_auditpeople.gd`, `check_auditdoll.gd` given `--unique=` and `--at=`; `tools/audit/fx2_*.py`, `moment_strips.py`,
`people_sheet.py`, `rates_table.py`, `run_checks.sh`). All films at the phone size the checks use (`--phone=1266x585`), 30 frames a
second.

## The worst of the second pass, worst first

| # | Finding | Grade | Size | Needs |
|---|---|---|---|---|
| S1 | **Five words show nothing a player can see on a floor-2 pack, in front or behind, hit or kill, over 4 s: Chains, Crown, Greed, Siege, Toll.** Each adds only a small dotted ring round the struck skeleton, the size of the noise between two plain films (0.5 to 0.8 hero figures, never above three times the noise). Plundering and Reaping show nothing but a single frame on a kill. (Some of these may act only on other monsters or later than 4 s; on this pack they are invisible.) Replaces first-pass worst 4. | BAD | L | Art |
| S2 | **The hero shows almost nothing when hit.** All six, front and side: a red flash of 2 frames (0.13 s) and two or three red drops; no hero's pose changes, not even the Brawler's (his reel list is not played by an ordinary hit). Against Hits, blood and deaths 3 (flashes and is knocked back a little). | BAD | M | Build (play the reel lists) and Art |
| S3 | **Loot has no beam or mark of its rarity.** A plain, a magic, a rare and a unique piece laid side by side differ only in the colour of their name tags; a unique lies exactly as a rare does. Only words and quest things stand in a shaft of light (loot.gd:26, quest_look.gd). | BAD | M | Art, his decision |
| S4 | **Level-up and the flask have no look on the hero.** Filmed: a level gained, nothing round him (the HUD's LEVEL UP button and a line of text only); a flask drunk at half life, nothing but the life bar. | WEAK | M | Art |
| S5 | **In the Vellum camp and the Shaft's Rim the keepers never turn to the hero.** Seen from eight sides each: the castle hall's armourer, mystic and wordsmith turn to face him; the camp's and the Rim's (eight people) hold the same pose from every side: they are part of a look recorded whole (town.gd:160-164, 247: the camp and the Rim return before the people are laid). The stranger turns only two ways anywhere. | WEAK | M | Build and Art |
| S6 | **The knight-captain is drawn as one of the enemy knights around him.** On floor 19 he stands in the knights' lair among three enemy knights of the same figure, all with the pink edge; only his name tag (KNIGHT-CAPTAIN) tells him from them (`captain_vs_knight.png`). | WEAK | M | Art |
| S7 | **The class cards cut off feet.** On the choose-your-hero screen the Mage's soles and the Warrior's feet are under the card's foot edge; the others' feet touch it (`screen_class_cards.jpg`; class_cards.gd places the figure 4 pixels above the card's foot). The Warrior's card is his town stance (arms crossed, no sword in hand) where the others hold their weapons. | WEAK | S | Build |
| S8 | **The smallest letters are about 6.7 pt tall on a 6.1-inch iPhone.** The small font's capitals are 10 screen pixels at 1266x585 (measured: LIFE, BAG, LEVEL 1, NO WORD SLOTS on the gear screen); on an iPhone 12 to 15's 2532x1170 (844 x 390 points) that is 6.7 pt of capital height, about a 9.5 pt font, under Apple's 11 pt guidance for body text. Used for every stat name on the gear screen and the card texts. | WEAK | M | Build, his decision |
| S9 | **The words' rings under monsters are dotted arcs, not the word written.** At phone size each ring is a dotted line in the words' colours; no letter can be read (`word_rings_on_monsters.png`; Words in the world 1: "the ring on the floor is the word itself"). | WEAK | M | Art |
| S10 | **Talent nodes have no pictures of their own.** Every talent on a path shows the same small mark (the axe's, the sword's, the shield's), about 8 pixels; which is which is learnt only by tapping (`screen_talents_warrior.jpg`). | WEAK | M | Art |
| S11 | **The game's own foe-words check no longer runs**: `--only=foewords` stops at once, "floor 2 lacks one of the monsters the check wants". | POLISH | S | Build |
| S12 | **The splash is pillarboxed** on a wide phone (black bars left and right, `screen_title_splash.jpg`); its own check says one thing WRONG (the window size it expects is 960x540). | POLISH | S | Build |

### Corrections to the first pass

- **Worst 4 is revised** (S1 and the table below). The first measure took 0.8 s and a crude count; measured fairly, eight words have
  a look a player sees (Fire, Lightning, Power, Frost in front, Mirroring in front, Surging in front, Bleeding and Poison behind),
  mostly 3 to 6 hero figures; five show nothing (S1). "13 of 19" is withdrawn.
- **Worst 3 is regraded WEAK.** Filmed on screen, the Warrior's 12-picture town loop at 30 a second barely moves his body (his
  scarf moves on its own); it reads as a small fast tremble, not a flicker (`warrior_town_onscreen.png`).
- **B2 is corrected.** The Vellum camp has three more people, sitting on logs by its cooking fire, moving gently (the picture
  changes every frame); the castle hall and the Rim have only the four keepers.
- **Worst 2 is confirmed on screen**: with the Rusty or the Gold-Plated Wrench, 10 picture changes a second in the world, an 18 s
  loop; the gear screen 30, 6 s. With the Sticky Wrench: world 6 s, gear screen 2 s (as her plain look).

## 1. The words' looks, measured fairly

How: floor 2, the pack of six held still, the hero's Strike into skeleton A; for each word in front and behind, two films of 4 s
from the blow: HIT (A at full life) and KILL (A at 1 life). Before each: the pack set back, A brought back, the dice seeded the same
(seed 4242). Each word in a Godot run of its own with its own plain films (the same blow with no word) at the start and the end;
the two plain films against each other give the noise (378 to 982 pixels). A pixel counts if it is bright (over 130) and differs by
more than 90 from every pixel within 2 of its place in the plain film of the same frame (so a camera a pixel or two off counts
nothing). "Figures" = pixels / 700 (a hero figure's pixels at this size). "Seen" = seconds over three times the noise.

| word | in front, hit | in front, kill | behind, hit | behind, kill | where it shows |
|---|---|---|---|---|---|
| bleeding | 1.4 figures, seen 0.00 s | 0.5 figures, seen 0.00 s | 3.5 figures, seen 0.60 s | 3.6 figures, seen 1.13 s | behind: blood bursts on the struck ones, up to 3 s |
| chains | 0.6 figures, seen 0.00 s | 0.6 figures, seen 0.00 s | 0.6 figures, seen 0.00 s | 0.6 figures, seen 0.00 s | nothing: a small dotted ring, at the noise |
| crown | 0.6 figures, seen 0.00 s | 0.5 figures, seen 0.00 s | 0.8 figures, seen 0.00 s | 0.5 figures, seen 0.00 s | nothing: a small dotted ring, at the noise |
| culling | 0.6 figures, seen 0.00 s | 0.4 figures, seen 0.00 s | 1.7 figures, seen 0.00 s | 4.9 figures, seen 0.27 s | behind, kill: white bone shards, 0.3 s; otherwise nothing |
| fire | 4.6 figures, seen 3.13 s | 4.6 figures, seen 2.93 s | 4.7 figures, seen 3.87 s | 4.4 figures, seen 3.87 s | hit and over time: flames on the struck ones, 3 to 4 s |
| frost | 3.9 figures, seen 0.27 s | 4.2 figures, seen 0.60 s | 1.9 figures, seen 0.00 s | 2.1 figures, seen 0.00 s | hit, in front: a pale flat oval on the floor and ice, 0.3 to 0.6 s |
| greed | 0.8 figures, seen 0.00 s | 0.6 figures, seen 0.00 s | 0.7 figures, seen 0.00 s | 0.5 figures, seen 0.00 s | nothing: a small dotted ring, at the noise |
| heavy | 2.0 figures, seen 0.07 s | 3.2 figures, seen 0.33 s | 1.9 figures, seen 0.07 s | 1.5 figures, seen 0.00 s | hit: a little dust, 0.1 to 0.3 s |
| lightning | 6.1 figures, seen 1.60 s | 6.2 figures, seen 1.07 s | 3.8 figures, seen 2.20 s | 3.1 figures, seen 1.60 s | hit: a bolt from above and a flash; sparks over time (up to 4 s) |
| mirroring | 4.6 figures, seen 0.13 s | 4.7 figures, seen 0.53 s | 1.4 figures, seen 0.00 s | 1.2 figures, seen 0.00 s | hit, in front: a ghost of him swings again |
| piercing | 2.1 figures, seen 0.20 s | 4.7 figures, seen 0.20 s | 2.9 figures, seen 0.13 s | 2.1 figures, seen 0.07 s | hit: a little more at the blow, 0.2 s |
| plundering | 0.5 figures, seen 0.00 s | 1.3 figures, seen 0.00 s | 1.5 figures, seen 0.00 s | 2.5 figures, seen 0.07 s | nothing (one frame on a kill behind) |
| poison | 1.8 figures, seen 0.00 s | 0.9 figures, seen 0.00 s | 3.7 figures, seen 3.80 s | 2.9 figures, seen 3.80 s | behind: a green cloud on the floor, 4 s; in front: nothing to see |
| power | 3.4 figures, seen 0.33 s | 3.4 figures, seen 0.53 s | 4.2 figures, seen 0.27 s | 3.1 figures, seen 0.47 s | hit: a red ring round him (Might) behind; a bigger blow in front |
| reaping | 0.7 figures, seen 0.00 s | 2.7 figures, seen 0.07 s | 1.6 figures, seen 0.00 s | 1.5 figures, seen 0.00 s | kill, in front: one frame; otherwise nothing |
| siege | 0.5 figures, seen 0.00 s | 0.5 figures, seen 0.00 s | 0.6 figures, seen 0.00 s | 0.6 figures, seen 0.00 s | nothing: a small dotted ring, at the noise |
| surging | 11.2 figures, seen 0.53 s | 0.6 figures, seen 0.00 s | 0.6 figures, seen 0.00 s | 1.8 figures, seen 0.07 s | hit, in front: a big cyan ring and disk, 0.5 s (the biggest of all, 11 figures) |
| toll | 0.7 figures, seen 0.00 s | 0.6 figures, seen 0.00 s | 0.7 figures, seen 0.00 s | 0.6 figures, seen 0.00 s | nothing: a small dotted ring, at the noise |
| swift | 2.5 figures, seen 0.07 s | 1.4 figures, seen 0.00 s | 2.1 figures, seen 0.00 s | 1.8 figures, seen 0.07 s | in front: a faint green after-image of him, 0.07 s; behind nothing (Swift's kill films are from a third run: the first two landed on a floor-2 layout with no pack in reach) |

**Which words a player could not tell from a plain strike by eye, on this pack:** Chains, Crown, Greed, Siege and Toll in every case;
Plundering and Reaping but for a single frame on a kill; Swift and Heavy hardly (a faint after-image, a little dust). On one side
only: Poison and Bleeding in front, Culling in front, Frost, Mirroring and Surging behind. **Seen clearly:** Fire (3 to 4 s of
flame), Lightning (a bolt, sparks up to 4 s), Poison and Bleeding behind (a cloud, blood, up to 4 s), Power, Frost in front,
Mirroring in front, and Surging in front, the biggest (11 figures, half a second). Even these stay within the pack's width: 3 to 6
hero figures for all but Surging.

Pictures: `words_peak_1.jpg` to `words_peak_3.jpg`, each word's biggest film at its peak beside the plain strike's same frame, the
word's name on it (weakest first); every number in `words_measures/<word>.tsv` and `words_table.md`.

The look on a monster that carries a word: the game's own check for it (`--only=foewords`) does not run (S11). Seen in the films on
floors 2 and 19: a dotted ring under the monster in the word's colour and the word in its name tag (SWIFT SKELETON, PIERCING FLAME
GUARDIAN); the ring is not the word written (S9, `word_rings_on_monsters.png`).

## 2. Films of what was not filmed

All with the Warrior unless named (`moment_*.jpg`, frame strips, every 2nd frame unless said).

| moment | what is seen | against the rulebook |
|---|---|---|
| a hero hit, all six, front and side (`moment_hero_hit.jpg`) | a red flash, 2 frames; 2 or 3 red drops; the pose unchanged | WEAK to BAD (S2): Hits 3 wants a knock |
| blood | the drops above, a few pixels each; on monsters, Bleeding's bursts (words_peak_2) | fine in kind, small |
| a common monster's death: a skeleton (`moment_death.jpg`) | falls apart into a heap of bones that stays | fine (Hits 2: skeletons crumble, no blood) |
| a boss's death: floor 2's Headsman (`moment_boss_death.jpg`) | he collapses with a flick of his cape and is gone in about a second; his drops' name tags lie over him as he falls; his name banner crossed the screen in the same moment (it shows when a boss is first seen; here the two fell together because the test set the hero beside him) | WEAK: the tags cover the death (Animations 4 asks the hero and warnings stay seen; a boss's end deserves the same) |
| loot of each rarity (`moment_loot.jpg`) | plain, magic, rare, unique: the same picture lying flat, tags white, blue, yellow, orange; no beam | BAD (S3) |
| level-up (`moment_level_flask.jpg`) | nothing on the hero; the HUD's LEVEL UP button and "Level 2!" | WEAK (S4) |
| the flask (`moment_level_flask.jpg`) | nothing on the hero; the life bar | WEAK (S4) |
| a chest opening (`moment_chest_quest.jpg`) | the lid opens, gold and two pieces pop out to either side, tags appear | fine |
| a quest mark: the mystic with her task (`moment_chest_quest.jpg`) | a cyan rune over her head, a burst as it appears, then steady | fine (cyan on a friend) |

## 3. The two wrench looks and the Warrior's town loop, on screen

| look | where | world: changes a second, loop | gear screen: changes a second, loop |
|---|---|---|---|
| Tinkerer, Rusty Wrench | town | 10.1, 18.0 s | 29.0, 6.0 s |
| Tinkerer, Gold-Plated Wrench | town | 10.1, 18.0 s | 29.0, 6.0 s |
| Tinkerer, Sticky Wrench (as her other four) | town | 10.1, 6.0 s | 29.0, 2.0 s |
| Warrior | town | 30.0, 0.4 s (12 pictures) | 29.0, 0.4 s |
| Warrior | floor 1 | 30.0, 2.0 s (60 pictures) | 29.0, 2.0 s |

(Films: `check_auditdoll.gd --unique=<id> --at=<place>`; numbers in `gear_screen_films.json` for the first pass; strip of the
Warrior in town: `warrior_town_onscreen.png`.)

## 4. Every look on the gear screen against the world

`rates_table.md`, second table: all 52 looks (45 weapon and unique looks, the six plain heroes, the demon). The gear screen plays
whatever look he wears at 30 a second; the world at one rate a class. So the only looks that differ are the Tinkerer's seven (her
plain look and four wrenches 3x fast on the gear screen; the Rusty and Gold-Plated Wrenches right on the gear screen and 3x slow in
the world); and every Warrior look stands in town in a 12-picture loop (0.4 s) in both. Every other hero's look plays the same on
both. The axe and hammer looks have no Whirlwind list, as their weapons have none.

## 5. The rates, one table

`rates_table.md`, first table: for each hero, standing, running and every attack and move: pictures, the world's rate and what steps
it (the clock, the ground covered, or the attack's pace), loop length, the gear screen's and the card's rate, the town's pictures.
In short:

- **Standing**: five heroes at 30 (60 to 198 pictures, 2.0 to 6.6 s loops), the Tinkerer at 10 (60 pictures, 6 s). The rulebook's
  "standing 10" (RULEBOOK.md:253) is behind the game for the five (they were painted for 30), not broken.
- **Running**: Ranger, Mage, Warlock, Tinkerer, Brawler by ground covered (feet grip); the Warrior by the clock, 15 pictures at 30
  (A8: feet slide at any other pace).
- **Attacks**: every tap, combo and heavy at its attack's pace (30 a second at a speed of 1, faster or slower with attack speed),
  the same for every hero.
- **Moves off 30**: Tinkerer's blast jump 20, Warrior's lunge 32 (and stepped by how far through the leap), Ranger's roll 35,
  Warlock's change 30.3.
- **Class cards**: Warrior stands at 10 (12 pictures, his town stance), Tinkerer 10, the rest 30; runs on the spot at 30 or 60.
- **Side by side**: two heroes standing together move at different rates only when one is the Tinkerer (10 against 30); that is
  her design (her loop was painted for 10). The Warrior in town beside another hero trembles in a 0.4 s loop.

## 6. The screens not looked at

- **Class cards** (`screen_class_cards.jpg`, 2532x1168): six cards, 3 by 2, all moving; feet cut at the cards' foot (S7); the
  Tinkerer's and Brawler's cards have no gestures and no making-ready (first pass A12); no card sits still.
- **Talent pages** (`screen_talents_warrior.jpg`, all six trees filmed by `--only=talents`): drawn as constellations over the
  weapon's outline; nodes without pictures of their own (S10); readable, in the menus' style.
- **Title** (`screen_title_splash.jpg`): the ring of stones under the aurora, the column of light, the pink WORDSMITH title, three
  buttons: fine. **Splash**: the studio card, pillarboxed (S12).
- **Fonts**: smallest letters 6.7 pt on a 6.1-inch iPhone (S8); the normal letters 16 pixels, 10.7 pt of capital height: fine.

## 7. The people on screen

`people_sides.jpg`: every keeper of the castle hall, the Vellum camp and the Shaft's Rim with the hero on each of eight sides;
`people_motion.tsv`: their films (every one moves, 30 picture changes a second). The castle hall's keepers turn (S5 for the others);
the camp's three by the fire sit and move. `captain_vs_knight.png`: the knight-captain (left) and the nearest enemy knight (right),
the same figure and pink edge, in the same pack (S6).

Outside my area, one line each: in the camp the hero can stand on the logs and over a seated person by the cooking fire, and the
cooking fire shows no flame, only a glow (Places); the knights' lair on floor 19 stacks four monsters' name tags over one another
until none can be read (HUD); the Camp check says three things WRONG when run at phone size (Build).

## Second pass: could not check

- The looks of words on monsters of every kind: the game's foe-words check does not run (S11); only what floors 2 and 19 showed.
- Words whose look comes only on other monsters (elites, bosses) or after 4 s: filmed only on floor 2's skeletons for 4 s.
- A boss's death at full size: filmed only the floor-2 Headsman, with his banner in the way.
- Fonts on a real phone: measured on the picture at the checks' phone size, not on a device.

## Second pass: how it was checked

    cd godot
    xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 -- --only=auditfx2 --cases=<word> --shots=<dir> --phone=1266x585 --touch=1
    python3 ../tools/audit/fx2_measure.py <dir> <dir>/fx2.tsv ; python3 ../tools/audit/fx2_stills.py <dirs> <out>
    ... --only=auditmoments --cls=<class> [--parts=hit] ...      ; python3 ../tools/audit/moment_strips.py <dir> <out>
    ... --only=auditpeople ...                                    ; python3 ../tools/audit/people_sheet.py <dir> <out.jpg>
    ... --only=auditdoll --cls=tinkerer --unique=rustywrench ...  (and --at=floor1)
    ... --only=cards / title / splash / talents / camp / rim / foewords   (the game's own checks, for their pictures)
    python3 ../tools/audit/rates_table.py > rates_table.md
    tools/audit/run_checks.sh <out> <parallel> <only[:args]>...   runs any of these, each with its own save folder
