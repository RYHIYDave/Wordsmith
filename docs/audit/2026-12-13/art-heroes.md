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
