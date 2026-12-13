# Launch audit, 13 Dec 2026: the game in a player's hands (phone UX)

Area `phone-ux`, branch `audit/phone-ux` (a report branch, never merged into the game), base `origin/main` 88f6d436.
Everything below was checked in the Godot game (`godot/`), run as a phone shows it (`--touch=1`) at four screen sizes:
a small iPhone (1334x750, iPhone SE), a big iPhone with a notch (2532x1170, its landscape safe area 141,0,141,63 px), a tall
Android (2400x1080) and a tablet (2048x1536). Pictures are contact sheets in `phone-ux/`; every button measured is in
`phone-ux/button_sizes.txt`.

**How sizes are given.** The game draws in "game pixels" and scales them to the screen. Measured (`UXVIEW` lines): on the small
iPhone one game pixel is **1.0 point**, on the big iPhone **1.33 points**, on the Android **1.52 dp**, on the tablet **3 points**.
Apple and Google ask for buttons at least **44 points** (48 dp) each way and text no smaller than about 11 points. The game's
two letter sizes are 7 game pixels tall (its normal capitals) and 5 (its small capitals).

---

## 1. The ten worst

| # | What a player meets | Grade | Fix | Needs |
|---|---|---|---|---|
| 1 | **"End run" deletes your hero with one tap, no question.** It sits in the pause panel 2 points from "Audio". The hero's save is wiped at once (`main.gd:1997-1998` `Save.write(self, null)`, from `minimap.gd:241-243`). | BLOCKER | S | Build |
| 2 | **The pause button is the size of a fingernail**: 14 x 12 points on the small iPhone, 19 x 16 on the big one. It is the only way to the pause panel, the audio, the aim switch and "End run" in a dungeon. | BAD | S | Build |
| 3 | **Almost no button anywhere is as big as a thumb.** On the small iPhone 160 of the 166 buttons measured are under 44 points (all but the six class cards); on the big iPhone 55 of 166, on the Android 48 of 157 (every HUD, pause, death, title and gear-tab button among them). Title buttons 22 pt tall, gear tabs 26, pause buttons 18, the death screen's button 14, class-card CONFIRM/BACK 18 (small iPhone). | BAD | M | Build, his decision (a bigger look) |
| 4 | **The small letters can't be read on a phone.** The small font (stat names, the stats page, card texts, the "what you lost" line on death, vendor help) is 5 points tall on the small iPhone, 6.7 on the big one; named on 55 lines of `hud.gd`, 20 of `inventory.gd`, 20 of `title.gd`. | BAD | M | Build, Art |
| 5 | **Mouse words on a phone**: the wordsmith, the stranger, the stash, word slots, burning and melding say CLICK, RIGHT-CLICK and "hold it over" (17 lines, e.g. `inventory.gd:4080`, `4589`, `4714`, `3500`, `3958`, `1646`). A phone has no right-click and no hover. The first word's own lesson says "Drag POWER onto STRIKE, or click the word and then the slot." | BAD | S | Words, Build |
| 6 | **Android's back button closes the game** from any screen (no handler; Godot's default quit-on-back is on: `project.godot` has no `quit_on_go_back`, `main.gd:2984` only saves). Players press back to close the gear screen or a vendor. | BAD | S | Build |
| 7 | **On a 4:3 tablet the gear screen breaks**: the TALENTS tab hides under DONE, the stats overlap their numbers, the bag is cut off, the talent tree's names run into each other, the class cards' words run over the pictures (`06_tablet_4x3_layout_breaks.jpg`). Android tablets get this (`export_presets.cfg` support_xlarge=true). | BAD | M | Build |
| 8 | **The smallest phone gets the smallest game.** On the 1334x750 iPhone the game shows 667 x 375 game pixels (everything else shows about 600 x 270), so every button and letter is 25-35% smaller there than on bigger phones (`main.gd:1872-1881`: scale 3 halved to 1). | BAD | S | Build |
| 9 | **Options a phone game is expected to have are missing**: no text size, no left-handed layout, no colour-blind help (the game leans on cyan against pink), no screen-shake or flash switch, no frame-rate/battery mode, no delete-save, no privacy policy or support link, no credits, no version number shown. | BAD | M | Build, him (privacy policy, support address), his decision |
| 10 | **Everything is English, written into the code**: about 720 player sentences inside .gd scripts plus the JSON texts; no translation system (`TranslationServer`/`tr()` used nowhere). Translating later is a large job. | WEAK (launch in English) | L | Build, Words |

---

## 2. Every finding

### A. Losing progress and leaving the game

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| "End run" wipes the hero in one tap, no confirm; 2 pt from "Audio", 18 pt tall on the small iPhone. Only the Lexicon and stash survive. | `minimap.gd:777` (three buttons, 2 game px apart), `241-243`, `main.gd:1992-2003`; `05_pause_map_death.jpg` | BLOCKER | S | Build |
| Android back button quits the app from every screen (after a save) instead of closing the screen on top. | `project.godot` (no `application/config/quit_on_go_back`, Godot's default true); `main.gd:2983-2985` handles GO_BACK only to save | BAD | S | Build |
| The save is written straight over the old file (no write-to-temp-then-rename). If the phone kills the app mid-write (the game saves on losing focus, the moment iOS may suspend it) the file is cut short; `Save.read` then returns nothing and the hero is gone. | `save.gd:189-196`, `199-206` | WEAK (rare, but total) | S | Build |
| Every save carries `V := 1`; any future change of V silently treats old saves as none (no migration). | `save.gd:18`, `204` | POLISH (for updates) | S | Build |
| Putting the phone away in a dungeon pauses under the pause panel and saves; in town it saves only. | `main.gd:2983-2990` | fine | – | – |

### B. Touch targets (measured; full list in `phone-ux/button_sizes.txt`)

| Screen | Small iPhone (smallest) | Big iPhone (smallest) | Android | Grade |
|---|---|---|---|---|
| Pause button (top right, "II") | **14 x 12 pt** | 19 x 16 pt | 21 x 18 dp | BAD |
| HUD: flask 26x26, INVENTORY 65x18, LEVEL UP 96x22, attack plates 22 tall | 18 pt tall | 24 pt | 27 dp | BAD |
| Title: NEW GAME / LEXICON / OPTIONS, the options page (7 buttons) | 132 x 22 pt, 4 pt apart | 176 x 29 | 201 x 34 | WEAK |
| Class cards: the six cards are big (168 x 96 pt); CONFIRM, BACK, MODE are 18 pt tall in the corners | 43 x 18 pt | 57 x 24 | – | BAD |
| Gear screen: worn slots 40 x 40, tabs 26 tall, LEXICON 30 tall | 40 x 26 pt | 53 x 35 | – | WEAK |
| Vendors and services: shelves 40 x 40; Lexicon tabs 20 tall; stash 24 | 40 x 20 pt | 53 x 27 | – | WEAK |
| Pause panel: Resume / Audio / End run 78 x 18, two rows 238 x 18 | 18 pt tall, 2 pt apart | 24 pt | 27 dp | BAD |
| Death screen: one button, 14 game px tall whatever the input (`minimap.gd:918, 937`; pictured) | 14 pt | 19 pt | 21 dp | BAD |
| Tablet (2048x1536): everything 3 pt a game pixel | 42 x 36 pt (pause) | – | – | fine |

The flask sits bottom left, inside the left 40% where a thumb lands to move (`touch.gd:265`, `hud.gd:190` claims it at all
times): a thumb put down on it drinks instead of walking. WEAK, S, Build. The LEVEL UP button stands bottom centre, in the
right thumb's attack area, and is claimed in a fight too (`hud.gd:190`): a tap meant as an attack can open the gear screen
(read from the code, not seen happen). WEAK, S, Build.

### C. Reading on a phone

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Small font is 5 game px tall: 5 pt on the small iPhone, 6.7 pt on the big one, 7.6 dp on the Android. Used for stat names, the stats page, card descriptions and STR/DEX/INT, the death screen's "LOST:" line, vendor and stash help, the quest log, the pause table. | `assets/font/font.json` (small h 5); `hud.gd` 55 lines, `inventory.gd` 20, `title.gd` 20; `03_gear_screen_small_iphone.jpg`, `05_pause_map_death.jpg` | BAD | M | Build, Art |
| Normal font is 7 px capitals: 7 pt on the small iPhone (under the ~8 pt capitals of an 11 pt system font). | `pixel_font.gd:2` | WEAK | M | Build |
| No text-size option. | grep `text size`, `font_scale`: none | WEAK | M | Build |
| "NO WORD SLOTS UNTIL HIS RING IS LIT." on every gear screen of a new hero: speaks of the player as "his", and the ring is not explained there. | `03_gear_screen_small_iphone.jpg` | WEAK | S | Words |
| The same place has four names: "Prison Level 1" (HUD), "THE WARDEN'S TOMB" (banner), "dungeon 1" (death screen, wake line), "floor" (quests, his notes). | `05_pause_map_death.jpg`, `main.gd:10298-10318` | WEAK | S | Words, his decision |
| Lexicon on the start screen: "0 OF 33 WORDS FOUND"; tabs and close X in the small font. (Smoking and Charging have no pages: already known.) | `01_title_options_cards_small_iphone.jpg` | POLISH | S | Build |

### D. Words meant for a keyboard or mouse, shown on a phone

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| 17 mouse lines on touch screens: wordsmith ("Click one of his words to read it. Right-click buys it. … click it and press SELL"), stranger ("Click a kind of piece … Right-click throws at once."), stash ("CLICK A PIECE TO MOVE IT ACROSS."), word slots ("right-click it, to take it back", "Click to set it", "Click to choose this"), burning ("Click a piece of gear to burn it in … Hold it over a piece to see what it could become"), melding ("Click a rune of yours, then a hollow"), the hand-in ("Click a hand to hand it in"), the first word's coach ("or click the word and then the slot"), the move card ("Click to change its words."). The armourer and the muster quest do switch to TAP: these were missed. | `inventory.gd:1646, 2446, 2448, 2487, 2596, 2620, 2626, 2644, 3492, 3500, 3958, 4080, 4369, 4589, 4687, 4714`, `hud.gd:676`; pictured `04_vendors_services.jpg` | BAD | S | Words, Build |
| Key letters drawn on a phone: "M" in the small map's corner on every floor; "E: ON" under every talk box. | `minimap.gd:361-362`, `hud.gd:925`; `02_hud…jpg` (the M) | WEAK | S | Build |
| What is right: the guide's prompts ("LEFT THUMB to MOVE", "Talk to the WORDSMITH … Tap him.", TAP/HOLD/SWIPE over the plates), the pause table ("left thumb, tap, hold, swipe, tap it, tap an attack"), the map's "TAP TO CLOSE", the armourer's foot line, the muster quest's altar lines. | `guide.gd:627-655`, `minimap.gd:58, 714`, `inventory.gd:3092`, `assets/act1/muster_quest.json` | fine | – | – |

### E. Screens and layouts

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| 4:3 tablet: gear screen broken (TALENTS under DONE, stat numbers over their names, gear stats column gone, bag cut off), talent tree names overlap ("BATTLE AXGREATSWORDARHAMMER"), Lexicon foot lines overlap, class card texts over the portraits and STR/DEX/INT cut at the card's edge. The view is only 341 game px wide there. | `06_tablet_4x3_layout_breaks.jpg`; `UXVIEW` pad 341 x 256 | BAD (Android tablets) | M | Build |
| The iPhone build is iPhone-only (`targeted_device_family=0`), so an iPad runs it in an iPhone-sized window; not seen. | `export_presets.cfg:36` | could not check | – | – |
| The small iPhone shows 667 x 375 game px, the big iPhone 633 x 292, the Android 600 x 270: the smallest screen gets the smallest UI. | `UXVIEW` lines; `main.gd:1872-1884` | BAD | S | Build |
| The notch and home bar: on the big iPhone the HUD, small map, gear screen and pause stay inside the safe area (36 game px each side, 16 at the foot), the world drawn to the edges. The start screen keeps its buttons clear too. | `02_hud…jpg`, `x/` pictures, `main.gd:1892-1922` | fine | – | – |
| The "HOW TO PLAY" banner covers the top middle for the whole of the first town (till 3 tiles walked) and floor 1; it does not block touches. | `07_first_steps_small_iphone.jpg` | POLISH | – | – |
| On the hardcore death screen the guide's "Put POWER on STRIKE" banner still shows above it. | `05_pause_map_death.jpg` (middle top) | POLISH | S | Build |
| Every screen has a way out: DONE (gear, vendors), X (Lexicon), BACK (options, audio, cards), Resume, TAP TO CLOSE (map). | pictures 01-05 | fine | – | – |
| Upright play is switched off at his word (`main.gd:1835` `UPRIGHT_ON := false`); the game asks the phone for sideways-either-way (`project.godot` orientation 4). Held upright, it stays sideways. | code | fine (his choice) | – | – |

### F. The controls

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Stick on the left 40%, appears where the thumb lands, constant speed past a small middle; right side tap / hold (0.25 s) / swipe (18 px in 0.3 s). Two thumbs are tracked by finger number, so moving and attacking at once works by the code. | `touch.gd:1-20, 180-222, 265` | fine (code) | – | – |
| Auto aim: a melee quick attack goes first at the nearest awake monster within 0.9 of its reach; otherwise at the monster locked on (nearest awake in sight within 10 tiles), which is changed only for one at least 1.5 tiles nearer. For the Ranger, Mage and other ranged heroes this means a monster that walks up beside you is ignored while the locked one is under 1.5 tiles farther. His old complaint ("the auto aim is really bad, I spend most of the time attacking the wrong direction") is half answered: melee is answered, ranged may still feel it. Four aim modes are offered (AUTO, WHERE YOU TAP, THE WAY YOU FACE, ONE HAND). | `touch.gd:446-468, 540-548` | WEAK (not measured in play) | S | Build |
| No left-handed layout (the stick is always the left 40%). | `touch.gd:265`; no option | WEAK | S | Build |
| Vibration on hits, with an option to turn it off. | `hit_buzz.gd`, `title.gd:215` | fine | – | – |
| A controller is supported (`pad.gd`, HUD letters change to pad buttons); not tested here (no controller). | code | could not check | – | – |
| While a screen is up, a second finger is also forwarded as a mouse press (`touch.gd:190-202`); harmless in what was read. | code | POLISH | – | – |

### G. Options a phone game is expected to have

| Option | There? | Evidence |
|---|---|---|
| Volumes (master, music, effects, voices) | yes | `03_title_audio` in `01_…jpg`, `audio_opts.gd:24` |
| Vibration on/off | yes | `title.gd:215` |
| Aim mode | yes | title options and pause |
| Prompts on/off | yes | `title.gd:217` |
| Text size | **no** | none in code |
| Left-handed layout | **no** | none |
| Colour-blind help (cyan friend vs pink/gold enemy) | **no** | none |
| Screen shake / flashes off | **no** (shake and flashes are drawn in 44 and 94 scripts) | grep |
| Language | **no**, English only, strings in code | see #10 |
| Frame-rate or battery mode | **no**; no frame cap at all (`max_fps` set nowhere), so a 90/120 Hz Android runs the game as fast as it can | grep |
| Delete save | **no** (only "End run", see #1) | grep |
| Restore purchases | iPhone: built, off with the iPhone shop (`shop.gd:34` IOS_SHOP false); Android: none needed by Play | code |
| Privacy policy link, support link | **no** (stores need a privacy policy URL; with AdMob ads switched on later, also inside the app's consent flow) | grep `privacy`, `support`: none |
| Credits | **no** | grep |
| Version number on screen | **no** (`export_presets.cfg` says 1.0 / code 1; nothing shows it) | grep |
| The shop and the ad revive | both built and **off** in main (`shop.gd:34` IOS_SHOP false, `ad_revive.gd:28` AD_REVIVE false); on Android the hero shop opens if the Play billing plugin is in the build (`shop.gd:145-157`) | code |
| Practice room, level select | yes, from the first options page, before any play (a new player can jump to a test hero on floor 6) | `title.gd:218-219` |

Grade of the missing set: BAD together (#9); the privacy policy link is a store form item (him).

### H. Interruptions

| Event | What the game does | Evidence | Status |
|---|---|---|---|
| App put away, call, screen locked | Saves; in a dungeon also pauses under the pause panel so he returns to a held game | `main.gd:2983-2990` | fine by code; not seen on a phone |
| Window closed | Saves | same | fine |
| Android back | Saves, then quits | see A | BAD |
| Rotated | Sensor landscape: turns between the two sideways ways; never upright | `project.godot`, `main.gd:1857-1860` | fine |
| No network | Nothing needs it while the shop and ads are off | code | fine |
| Coming back after the OS killed it | Starts from the splash; CONTINUE on the title | `title.gd:224-226` | fine by code |

### I. The first hour, as a new player (walk-through)

Pictured on the small iPhone (`07_first_steps_small_iphone.jpg`, `01_…jpg`, `05_…jpg`); later steps read from the game's own
guide (`guide.gd`) and its checks. ⚑ marks a moment a new player is likely to quit.

1. **Splash and title.** The splash film, then the ring on the hill with NEW GAME / LEXICON / OPTIONS (22 pt tall). Fine to
   look at. OPTIONS offers PRACTICE ROOM and LEVEL SELECT before he has played: confusing, not harmful.
2. **Making a hero.** Six big cards; the description and STR/DEX/INT under each are 5 pt letters ⚑ (he can't read what
   he's choosing on the small iPhone). MODE: NORMAL/HARDCORE explained only by a 5 pt line ("NORMAL: A DEATH SENDS THE HERO
   BACK TO TOWN, WITHOUT WHAT WAS FOUND IN THAT DUNGEON."). CONFIRM is 18 pt tall at the foot.
3. **The first town.** "HOW TO PLAY — LEFT THUMB to MOVE", a ghost stick under the thumb: clear. After a few steps:
   "WORDSMITHING — Talk to the WORDSMITH. He stands in the ring of stones. Tap him." Clear.
4. **The first quest / floor 1.** If he walks to the gate without the wordsmith, floor 1 opens with "QUEST — Speak to the
   WORDSMITH. Take the waypoint back to town." — sent back at once. ⚑ (mild)
5. **The fight lesson.** TAP to STRIKE, TAP + HOLD, SWIPE ghosts over the plates; the flask pointed out under 40% life
   (`guide.gd:1-20`). Good. The Lunge (swipe) opens only at level 5, after floor 1 (known, his choice).
6. **The first word.** Found half way through floor 1; the coach says "Drag POWER onto STRIKE, or click the word and then the
   slot." ⚑ ("click" on a phone, 5 pt help lines on the attacks page).
7. **The first level-up.** A pink LEVEL UP button (22 pt) over the plates; a badge on INVENTORY. Clear.
8. **The gear screen.** Four tabs; 5 pt stat names; "NO WORD SLOTS UNTIL HIS RING IS LIT." ⚑ (what ring? whose?).
   Tapping a piece shows its card with EQUIP / COMPARE / DROP (his ask answered).
9. **The first death.** "YOU FELL … You wake in town." with the loss in a 5 pt line: "LOST: WHAT YOU FOUND IN DUNGEON 1 (1
   ITEM, 1 WORD, 250 GOLD), AND 250 OF YOUR OWN GOLD." ⚑ — losing his own gold too, said in letters he can't read.
10. **The first boss** (the Warden): not played here (see "could not check").
11. **The first vendor.** The armourer speaks touch ("TAP A PIECE TO READ IT…"); the wordsmith and the stranger speak mouse
    ("RIGHT-CLICK BUYS IT") ⚑.
12. **The first meld, the first stronghold.** Guided (`meld_stone.gd`, the muster quest's altar lines are touch-aware), but
    the meld hollows say "Click a rune of yours, then a hollow." ⚑.
13. **Never explained anywhere a new player is sure to see:** what "in front" and "behind" mean on a move (the attacks page
    shows the words, not why); barrier (only a number on the stats page); the Lexicon (a page with tabs, no first-time
    line); NORMAL vs HARDCORE beyond one 5 pt line; endless (no first-time line found); level select and practice room
    (no line saying what they are). Burning has a lesson (`BURN_TUT` on, `loot.gd:418`); melding has the Meldstone's;
    strongholds and altars have the muster quest's.

### J. His own phone notes

| His words | Where | Answered in the Godot game? |
|---|---|---|
| “the button to level up or select someone in town is too small to tap” (29 Nov, iPhone) | `hud.gd:96-102` | Partly: now 96 x 22 game px; measured 22 pt tall on the small iPhone, 29 on the big one — still under 44. |
| “tapping an item while in a vendor's screen instantly sells it.  i get no option to see its modifiers, just sold.  and i cant tap and drag an item into my gear slots” | `inventory.gd:3005-3011` | Yes: a tap picks and shows its card with the action under it (pictured, armourer's foot line). |
| “can we up the resolution on that?  its a full Iphone screen and i can see the pixels in the slanted roof” (the splash) | `splash.gd:7-11` | In code (drawn at the screen's resolution); not seen on a phone. |
| “Why are the walls flashing on and off like that?” (floor 4) | `look.gd:1656` | Mended in code; not checked here. |
| “and id like a quest marker and a banner when you encounter the first chained enemy…” | `chained_rare.gd:51` | Built; not pictured here. |
| “The game crashed when I died” (1 Dec) | `main.gd:2006-2021` | A likely cause mended; nobody knows on a phone (a release build was not run). |
| “Also when the cinematic played after I killed the carrion queen, I couldn't see the town behind the mountain” | `README.md:3418`, `touch.gd:148` | Mended; not checked here. |
| “There's no way to get to the high city from town after you've defeated level 15” | `ways.gd:201` | Mended in code; not checked here. |
| “and no options for targetting like auto aim” (computer) | `touch.gd:41-45` | Yes: the ATTACKS switch, on a computer too. |
| “Still a ton of lag in the town” (7 Nov, web game) | `docs/handoff.md:17` | Unknown in Godot on his phone (frame rate is another helper's area). |
| “I was having some bad crashes in the later levels.” (web game) | `README.md:1294` | Unknown in Godot on a phone. |

### Tripped over, outside this area (one line each)

- The voices check's script error and the inventory frame rate are already known; nothing new seen.
- The guide's banner shows over the Hardcore death screen (in E above, small).

---

## 3. Checked and fine

- The HUD, small map, gear screen, pause panel and start screen stay inside a notched iPhone's safe area (big iPhone pictures).
- Every screen opened has a visible way out (DONE, BACK, X, Resume, TAP TO CLOSE).
- The guide's movement, talk and fight prompts use touch words (TAP, HOLD, SWIPE, LEFT THUMB) with a ghost gesture.
- The pause panel's help table is the touch version with a finger.
- The armourer's shelf: tap to read, then buy/sell; EQUIP / COMPARE / DROP under a picked piece.
- Audio: four sliders (master, music, effects, voices); vibration switch; aim switch with four modes; prompts switch.
- Saving on losing focus or closing; pausing in a dungeon on losing focus.
- Two thumbs tracked separately; UI touches in play are clicks that are not also attacks (`touch.gd:195-198`).
- The large map: opens from the small one, "TAP TO CLOSE".
- The death screens (Normal and Hardcore) say what was lost or kept and have one button.
- The shop and the ad revive are off in main, as known; with them off every hero is free on iPhone and computer.
- Rotation stays sideways both ways; no network is needed.

What was sampled: every screen above at the small iPhone and the big iPhone, the HUD, gear screen, vendors and pause at the
Android, all of them at the tablet. Only the Warrior was played; only floor 1 and the first town were pictured.

## 4. Could not check

| What | Why |
|---|---|
| A real phone: feel of the stick, thumbs over targets, heat, battery, the home bar's swipe, the notch's true shape | No device here; everything is a desktop window the phone's size |
| Android back button live | xvfb sends no back request; finding from the code and Godot's default |
| Call / lock / app switch live | No mobile OS; finding from `main.gd`'s handler |
| Auto aim with several monsters, measured | Read from the code only; no time for a scripted fight per class |
| The first boss, the first meld, the first stronghold pictured as a new player | The audit script goes as far as floor 1 and a level-up; the rest from the guide code and earlier checks |
| The splash film | Checks skip it; seen only as code |
| An iPad (iPhone-only build in compatibility mode) | No iOS |
| A controller | None attached under xvfb |
| Haptics felt | No device |
| A level 1 hero's HUD | The checks open every move (`main.gd:1541`), so the pictures show WHIRLWIND and SWIPE that a new Warrior opens later |

## 5. How it was checked (to run again)

```
git checkout audit/phone-ux
godot --headless --path godot --import                 # once, ~40 min
# every screen at one size (WS_PT = points per game pixel for that device; WS_STAGE: "", title, play, first, death)
XDG_DATA_HOME=/tmp/x WS_PT=1.0 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- \
  --only=phoneux --shots=/ABS/dir --phone=1334x750 --touch=1
#   big iPhone:  --phone=2532x1170 --safe=141,0,141,63  WS_PT=1.3333
#   Android:     --phone=2400x1080 --safe=0,0,0,0       WS_PT=1.524
#   tablet:      --phone=2048x1536 --safe=0,0,0,40      WS_PT=3.0
# the death screens: the game's own check
xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=fall --shots=/ABS/dir --phone=1334x750 --touch=1
```

The script is `godot/scripts/audit_phone_ux.gd`, hooked into `main.gd` by `--only=phoneux` only (this branch). It opens each
screen as a press would, pictures it, and prints `UXBTN` (each button, game px and points, SMALL under 44) and `UXSUM` (per
screen: how many under 44, the smallest, pairs closer than 8 points). Contact sheets made with ImageMagick `montage`.
Searches: `grep` for click/right-click/press/key words in `godot/scripts` (checks excluded) and `godot/assets/**/*.json`;
for options (`credits`, `privacy`, `max_fps`, `TranslationServer`, `left hand`, `colour blind`, `text size`).

---

## The 20 things most likely to make a new player put the game down in the first hour (worst first)

1. Tapping "End run" in the pause panel (next to Audio) and losing the hero for good.
2. Android's back button closing the game when he meant to close a screen.
3. Not being able to hit the tiny pause button (14 x 12 pt) to find the options.
4. Not being able to read the class cards' descriptions (5 pt) before choosing a hero.
5. Not being able to read the stats, the death screen's loss line or vendor help (5 pt letters).
6. Being told to "click" and "right-click" at the wordsmith, the stranger and the stash.
7. Mis-taps everywhere: 160 of 166 buttons under 44 pt on the small iPhone; pause buttons 2 pt apart.
8. The first word's lesson saying "click the word and then the slot".
9. On the small iPhone, everything 25-35% smaller than on bigger phones.
10. "NO WORD SLOTS UNTIL HIS RING IS LIT." — what ring, whose?
11. Losing 250 of his own gold on the first death, told in a line he can't read.
12. Walking past the wordsmith and being sent straight back from floor 1.
13. A thumb landing on the flask when he meant to move, drinking a flask.
14. An Android tablet player seeing the gear screen and talent tree broken.
15. The same place called Prison Level 1, The Warden's Tomb and dungeon 1.
16. Ranged heroes' auto aim staying on a farther monster while one stands next to him.
17. "M" and "E: ON" key letters on a phone screen.
18. No text size or colour-blind option for players who need them.
19. Nothing explaining in front / behind, barrier, the Lexicon, Hardcore or endless when he first meets them.
20. LEVEL SELECT and PRACTICE ROOM offered before he has played, dropping a new player into a test hero on floor 6.
