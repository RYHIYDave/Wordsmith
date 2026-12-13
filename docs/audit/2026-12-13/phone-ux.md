# Launch audit, 13 Dec 2026: the game in a player's hands (phone UX)

Area `phone-ux`, branch `audit/phone-ux` (a report branch, never merged into the game), base `origin/main` 88f6d436.
Everything below was checked in the Godot game (`godot/`), run as a phone shows it (`--touch=1`) at four screen sizes:
a small iPhone (1334x750, iPhone SE), a big iPhone with a notch (2532x1170, its landscape safe area 141,0,141,63 px), a tall
Android (2400x1080) and a tablet (2048x1536); in the second pass (the dispatcher's, same day) also an unfolded foldable
(2208x1840) and a cheap Android (1600x720), a true new Warrior and a true new Ranger made on the title and played through floors
1 and 2, auto aim measured for all six heroes in all four aim modes, the mis-taps sent as fingers, and the screens not yet
pictured. Pictures are contact sheets in `phone-ux/` (01-07 first pass, 08-16 second); every button measured is in
`phone-ux/button_sizes.txt`. The branch carries origin/release/13-dec (tonight's 53 class melds) merged in, so they are in.

**How sizes are given.** The game draws in "game pixels" and scales them to the screen. Measured (`UXVIEW` lines): on the small
iPhone one game pixel is **1.0 point**, on the big iPhone **1.33 points**, on the Android **1.52 dp**, on the tablet **3 points**,
on the foldable **2.56 dp** (368 x 306 game px shown) and on the cheap Android **1.14 dp** (800 x 360 game px shown).
Apple and Google ask for buttons at least **44 points** (48 dp) each way and text no smaller than about 11 points. The game's
two letter sizes are 7 game pixels tall (its normal capitals) and 5 (its small capitals).

---

## 1. The ten worst

| # | What a player meets | Grade | Fix | Needs |
|---|---|---|---|---|
| 1 | **"End run" deletes your hero with one tap, no question.** It sits in the pause panel 2 to 3 points from "Audio" (measured: 2.0 pt small iPhone, 2.7 big iPhone, 3.0 dp Android, 2.3 dp cheap Android). PROVED: a finger's press 1 game pixel past the gap ended the run and the game began again (`UXMIS endrun`). The hero's save is wiped (`main.gd:1997-1998` `Save.write(self, null)`, from `minimap.gd:241-243`). | BLOCKER | S | Build |
| 2 | **The pause button is the size of a fingernail**: 14 x 12 points on the small iPhone, 19 x 16 on the big one, 16 x 14 dp on the cheap Android. It is the only way to the pause panel, the audio, the aim switch and "End run" in a dungeon. | BAD | S | Build |
| 3 | **Almost no button anywhere is as big as a thumb.** On the small iPhone 160 of the 166 buttons measured are under 44 points (all but the six class cards); on the big iPhone 55 of 166, on the Android 48 of 157. Title 22 pt tall, gear tabs 13 (corrected: 26 was twice too big), gear slots 20, pause 18, death 14, CONFIRM / BUY $2.99 18, talent stones 11 (`talents_page.gd:19`), level-select floors 18 tall (small iPhone). | BAD | M | Build, his decision (a bigger look) |
| 4 | **The small letters can't be read on a phone.** The small font is 5 points tall on the small iPhone, 6.7 on the big one, 5.7 dp on the cheap Android: stat names, the stats page, the level-up choice, the class cards' texts and their "+ THE WORD HEXING" / price lines, the death screen's "LOST:" line, vendor help, the quest log, the altar's rules, and the whole of the Rim gate's explanation of endless (about 15 lines of it). | BAD | M | Build, Art |
| 5 | **Mouse words on a phone**: the wordsmith, the stranger, the stash, word slots, burning and melding say CLICK, RIGHT-CLICK and "hold it over" (17 lines). SEEN IN PLAY with a new Warrior: his very first word opens the gear screen with "Drag POWER onto STRIKE, or click the word and then the slot." (`09_…part2.jpg`). | BAD | S | Words, Build |
| 6 | **Android's back button closes the game** from any screen (no handler; Godot's default quit-on-back is on: `project.godot` has no `quit_on_go_back`, `main.gd:2984` only saves). | BAD | S | Build |
| 7 | **On a 4:3 tablet and on an unfolded foldable the gear screen breaks**: the TALENTS tab hides under DONE, the stats overlap their numbers, on the foldable the gear page's stat column is gone altogether, the bag is cut off, the talent tree's names run into each other, the Lexicon's foot lines overlap (`06_…`, `14_…`). Android tablets and foldables get this (`export_presets.cfg` support_xlarge=true). | BAD | M | Build |
| 8 | **The smallest screens get the smallest game.** The 1334x750 iPhone shows 667 x 375 game px and a 1600x720 Android 800 x 360, where the others show about 600 x 270; every button and letter is 25-45% smaller there (`main.gd:1872-1881`: scale 3 halved to 1). | BAD | S | Build |
| 9 | **The first hour keeps the game's own idea late.** A new Warrior played straight on got his first word at 657 s (11 minutes, after floor 2), his second move at 155 s, the evade at 530 s; the first talent point waits for level 10 (he was level 5 after floor 2). Nothing in the Warden's fight explains anything (no prompt from 155 s to 268 s, the fight in between). The game does say to go back after the stone (87 s on), but as one line that keeps swapping with the fight lesson. | BAD | M | his decision, Words, Build |
| 10 | **Options a phone game is expected to have are missing**: no text size, no left-handed layout, no colour-blind help (the game leans on cyan against pink), no screen-shake or flash switch, no frame-rate/battery mode, no delete-save, no privacy policy or support link, no credits, no version number. | BAD | M | Build, him (privacy policy, support address), his decision |

---

## 2. Every finding

### A. Losing progress and leaving the game

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| "End run" wipes the hero in one tap, no confirm; 2 pt from "Audio", 18 pt tall on the small iPhone. Only the Lexicon and stash survive. | `minimap.gd:777` (three buttons, 2 game px apart), `241-243`, `main.gd:1992-2003`; `05_pause_map_death.jpg` | BLOCKER | S | Build |
| PROVED, not read: a finger's press 1 game px inside End run, sent through `touch.gd` like a real touch, ended the run (the game began again); on all four phones measured (small iPhone, big iPhone, Android, cheap Android). The gap from Audio: 2.0 / 2.7 / 3.0 / 2.3 points. | `UXMIS endrun` in `mis_*.log` (run with WS_STAGE=mistap); `16_mistaps.jpg` | BLOCKER | S | Build |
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
| Gear screen (CORRECTED 13 Dec evening: its rectangles are in screen pixels, two to a game pixel, so the first figures here were twice too big): worn slots 20 x 20, tabs 33-51 x 13, LEXICON about 64 x 15 | 20 x 13 pt | 27 x 17 | – | BAD |
| Vendors and services (CORRECTED as above): shelves 20 x 20; Lexicon tabs 10 tall; stash cells 12 tall | 20 x 10 pt | 27 x 13 | – | BAD |
| Pause panel: Resume / Audio / End run 78 x 18, two rows 238 x 18 | 18 pt tall, 2 pt apart | 24 pt | 27 dp | BAD |
| Death screen: one button, 14 game px tall whatever the input (`minimap.gd:918, 937`; pictured) | 14 pt | 19 pt | 21 dp | BAD |
| Tablet (2048x1536): everything 3 pt a game pixel | 42 x 36 pt (pause) | – | – | fine |

| Talent stones (to spend a talent point) | 11 x 11 pt (big stones 15) | 15 x 15 pt | – | BAD |
| Level select's 20 floor buttons; BACK | about 50 x 18 pt (from the picture) | – | – | WEAK |
| Paid hero cards (`--paid=1 --shop=fake`): BUY $2.99 | 75 x 18 pt | 100 x 24 pt | – | BAD |
| The rune bag's "your words" tiles on the attacks page (late game, 244 runes) | about 12 x 12 pt (from the picture) | – | – | BAD |
| The Meldstone's MELD tab, pointed at by "PRESS MELD AT THE TOP" | 29 x 11 pt (measured on fix/touch-targets; the earlier 14 x 7 was read off a picture) | 39 x 15 pt | – | BAD |
| Cheap Android 1600x720 (1.14 dp a game px): pause 16 x 14 dp, title 150 x 25, pause buttons 89 x 21, death 89 x 21 (`small.log`) | – | – | 16 x 14 dp | BAD |
| Foldable 2208x1840 (2.56 dp): every button over 44 except the HUD's pause (36 x 31 dp) | – | – | fine | fine |

Mis-taps were sent as fingers (F3, below): the flask and LEVEL UP are proved, not only read.

### C. Reading on a phone

| Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|
| Small font is 5 game px tall: 5 pt on the small iPhone, 6.7 pt on the big one, 7.6 dp on the Android. Used for stat names, the stats page, card descriptions and STR/DEX/INT, the death screen's "LOST:" line, vendor and stash help, the quest log, the pause table. | `assets/font/font.json` (small h 5); `hud.gd` 55 lines, `inventory.gd` 20, `title.gd` 20; `03_gear_screen_small_iphone.jpg`, `05_pause_map_death.jpg` | BAD | M | Build, Art |
| Normal font is 7 px capitals: 7 pt on the small iPhone (under the ~8 pt capitals of an 11 pt system font). | `pixel_font.gd:2` | WEAK | M | Build |
| No text-size option. | grep `text size`, `font_scale`: none | WEAK | M | Build |
| "NO WORD SLOTS UNTIL HIS RING IS LIT." on every gear screen of a new hero: speaks of the player as "his", and the ring is not explained there. | `03_gear_screen_small_iphone.jpg` | WEAK | S | Words |
| The same place has four names: "Prison Level 1" (HUD), "THE WARDEN'S TOMB" (banner), "dungeon 1" (death screen, wake line), "floor" (quests, his notes). | `05_pause_map_death.jpg`, `main.gd:10298-10318` | WEAK | S | Words, his decision |
| The Rim's gate page (endless explained) is about 15 lines of the small font, with GOT IT under it; the delve gate's two pink buttons (DELVE DEEPER, ENTER ENDLESS 12) under a page of small text. | `11_…jpg` (rim_02_gate, delve_1_gate) | BAD | M | Build, Words |
| Coming into the first endless level, the lines on the left ("Endless mode is open, the waypoint leads on to harder levels…") run under the floor's big name banner: text over text. | `11_…jpg` (en_01_card) | WEAK | S | Build |
| On the big iPhone the level-up choice's header reads "LEVEL UP: CHOOSE ONE1 POINT" (the two run together); its lines wrap into each other. | `16_mistaps.jpg` (bottom left) | WEAK | S | Build |
| The altar's OPEN THE DOOR, before a word is laid, is drawn in the faint colour on its dark box: a blank bar to the eye. | `12_…jpg` (m_10, m_13); `inventory.gd:3470-3475` | WEAK | S | Build |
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
| Unfolded foldable (2208x1840, 368 x 306 game px): the gear screen as on the tablet, and worse: the GEAR page has no stat column at all, TALENTS hidden under DONE, the stats page's numbers over their names, the talent names run together, the bag cut off, the Lexicon's foot lines over each other. The class cards and HUD fit. | `14_foldable_and_small_android.jpg`; `fold.log` | BAD | M | Build |
| Cheap Android (1600x720, 800 x 360 game px): nothing breaks, everything fits, but all of it is drawn at 1.14 dp a game pixel: small font 5.7 dp, normal 8 dp, pause 16 x 14 dp. | `14_…jpg` (bottom row); `small.log` | BAD | S | Build |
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
| Auto aim: measured for all six heroes and all four modes, below (F2). | `aim.log` | see F2 | – | – |
| No left-handed layout (the stick is always the left 40%). | `touch.gd:265`; no option | WEAK | S | Build |
| Vibration on hits, with an option to turn it off. | `hit_buzz.gd`, `title.gd:215` | fine | – | – |
| A controller is supported (`pad.gd`, HUD letters change to pad buttons); not tested here (no controller). | code | could not check | – | – |
| While a screen is up, a second finger is also forwarded as a mouse press (`touch.gd:190-202`); harmless in what was read. | code | POLISH | – | – |

### F2. Auto aim, measured (WS_STAGE=aim, small iPhone, floor 1)

The scene, for each hero: three monsters held still, awake and in sight, at about 3 (A), 5.5 (B) and 8 tiles (C), and a fourth
(W) walking up from about 7 tiles at 1.4 tiles a second to stand 1 tile beside him, reached after about 4 s. Sixteen quick
attacks, one each half second (a tap on the right of the screen; WHERE YOU TAP: the tap on W as drawn; ONE HAND: no tap, the
attack it makes by itself). Where each attack went is the monster nearest the point the game aimed at (`touch.gd` `asked`); x is
none. "Late" counts attacks that went at A after W was within 2.5 tiles (WHERE YOU TAP: attacks not at the one tapped).

| Hero | AUTO AIM | WHERE YOU TAP | THE WAY YOU FACE | ONE HAND |
|---|---|---|---|---|
| Warrior | AWWWWWWWWWWWWWWW: 0 late | all at W, as tapped | all at W | all at W |
| Ranger | AAAAAAAWWWWWWWWW: 1 late | all at W, as tapped | 1 late | 1 late |
| Mage | AAWWWWWWWWWWWWWW: 1 late | all at W | 0 late | 1 late |
| Warlock | AAAAAAAWWWWWWWWW: 2 late | all at W | 2 late | 2 late |
| Tinkerer | xWWWWWWWWWWWWWWW: first throw at no one | all at W | first at no one | first two at no one |
| Brawler | AAWWWWWWWWWWWWWW: 1 late | all at W | 1 late | **AAAAAAAAAAAAAAAA: 14 of 16 at the farther monster while W stood beside him** |

What this says: AUTO AIM turns to the monster walking up beside him within 0 to 2 attacks (up to about 1 s) for every hero; the
ranged ones (Ranger, Warlock) keep shooting the farther one for 1 to 2 shots after the newcomer is beside them, because the lock
changes only for one 1.5 tiles nearer (`touch.gd:465`). His old complaint (“the auto aim is really bad, I spend most of the time
attacking the wrong direction”) is answered for AUTO AIM in this scene. **ONE HAND with the Brawler is broken**: it never turned
to the monster beside him (BAD, S, Build). The Tinkerer's first throw at range lands on no monster (WEAK, S, Build). Not
measured: packs moving about him, many at once, monsters behind walls.

### F3. Mis-taps, sent as fingers (WS_STAGE=mistap; four phones)

| Mis-tap | What the game did | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| A thumb put down on the flask (bottom left, in the stick's area) and pushed right 30 game px, meaning to walk | Nothing: no stick, he did not move, no flask drunk. The touch is lost. The screen's own buttons take 1.6 to 2.9% of the stick's area, so it is rare. | `UXMIS flask`, `UXMIS zones` | WEAK | S | Build |
| A tap meant as an attack landing on LEVEL UP (96 x 22 game px, bottom middle) in a fight | **The gear screen opens and the game is held**, mid-fight. LEVEL UP covers 3.1 to 5.5% of the attack side in a fight. | `UXMIS levelup`; `16_mistaps.jpg` | WEAK (held, not hurt) | S | Build |
| A tap near Audio in the pause panel | 2 to 3 points of error lands on End run, and the run is ended (#1). From Audio's middle it is 41 game px: 41 pt small iPhone, 55 big iPhone, 62 dp Android, 47 dp cheap Android. | `UXMIS endrun` | BLOCKER (with #1) | S | Build |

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
| Language | **no**, English only: about 720 player sentences written inside .gd scripts plus the JSON texts; no translation system (`TranslationServer`/`tr()` used nowhere) | WEAK for an English launch; L to translate later (Build, Words) |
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

### I. The first hour, as a true new player (walk-through)

A Warrior and a Ranger made on the title's cards, as the game makes them (level 1, the first levels' locks on: a level 1 Warrior
has STRIKE alone), at the small iPhone size with touch on. The town's people used as a tap on them uses them; floors 1 and 2
played by the game's own autopilot (`check_autorun.gd` `_play`: monsters at full life, the hero kept alive, a 300 s cap a
floor); every prompt, talk box and line logged with **seconds since the game began** (`np_*.log`, `UXT` lines). The autopilot
plays faster than a person and never reads: the seconds are a floor, a person takes longer. ⚑ marks a moment a new player is
likely to quit. Pictures: `08_new_warrior_first_hour_part1.jpg`, `09_…part2.jpg`, `10_new_ranger_first_hour.jpg`; for the steps
past floor 2, the game's own checks run as a phone shows them: `11_…jpg`, `12_…jpg`, `13_…jpg`.

| s (Warrior) | What happens | Words on screen | What he could not know |
|---|---|---|---|
| 0 | The title (splash skipped in a check) | NEW GAME / LEXICON / OPTIONS | – |
| 3 | The cards; Warrior picked, CONFIRM | card texts in 5 pt; "NORMAL: A DEATH SENDS THE HERO BACK TO TOWN, WITHOUT WHAT WAS FOUND IN THAT DUNGEON." in 5 pt ⚑ | what the six heroes play like; what Hardcore costs |
| 5 | In town, level 1: HUD with STRIKE alone and the flask | HOW TO PLAY: "LEFT THUMB to MOVE — Put your thumb down anywhere on the left and push." | – |
| 10 | After a few steps | WORDSMITHING: "Talk to the WORDSMITH — He stands in the ring of stones. Tap him." | – |
| 14 | Tapped: his words over his head (big, readable) | "The ring is dark. Another of my craft took the MASTER RUNE-STONE down into the crypt, and never came back. Find him. Bring me the stone." Then: "Take the STAIRS down — Find the fallen wordsmith, and bring back the stone." On the left, the quest log, 5 pt. | – |
| 18-31 | The armourer, the mystic, the stash, the stranger: each opens straight onto its shelf, no first words; at 0 gold. The Lexicon has no station of its own in this town (`town.gd:207`), only the stash's LEXICON button. | the armourer's foot: "TAP A PIECE TO READ IT…" (touch); the stranger's: "CLICK A KIND OF PIECE TO THROW FOR IT. RIGHT-CLICK THROWS AT ONCE." ⚑ | what the stranger is for |
| 34 | Floor 1, the Warden's Tomb | – | – |
| 38 | **First fight** | "TAP to STRIKE" | – |
| 74 | The fallen wordsmith | "Examine the fallen Wordsmith." | – |
| 81 | The stone taken | "You carry the MASTER RUNE-STONE — Take it to the wordsmith in town." | – |
| 87 | | QUEST: "Return to the WORDSMITH. — Take the waypoint back to town." | that he may finish the floor first |
| 155 | Level 2; a card: WHIRLWIND, "TAP + HOLD to WHIRL"; the pink LEVEL UP button appears and stays | "Level 2! A new move: WHIRLWIND." | that LEVEL UP's points make him stronger; the autopilot never spent them and nothing pushed it (4 unspent by level 5) |
| ~155-224 | **The Warden** fought and beaten ("A stairwell opens in the floor. The way down." at 224) | **no prompt, no line, in the whole fight** ⚑ | what the red marks on the floor mean; what the gate falling means |
| 268 | Level 3 | "Level 3!" | – |
| 334 | Floor 1 cleared (294 s of play, 97 of 97 monsters) | | |
| 338-644 | Floor 2 (300 s cap, 226 of 261 monsters, boss beaten) | the fight lesson and "Return to the WORDSMITH" swap back and forth at the top: 12 changes between 535 s and 632 s ⚑ (a flicker) | – |
| 530 | Level 5: LUNGE | "A new move: LUNGE." "SWIPE to LUNGE" | – |
| 649 | Back in town | "Bring the MASTER RUNE-STONE to the wordsmith." | – |
| 652 | Stone given | "The ring is lit." | what the ring is |
| **657** | **The first word, POWER**; the gear screen opens on ATTACKS by itself | "Put POWER on STRIKE — Tap to use POWER STRIKE." and in the gear screen "Drag POWER onto STRIKE, or click the word and then the slot." ⚑ (click; 5 pt help) | wordsmithing itself (in front / behind) — the core of the game reaches him after 11 minutes on this route ⚑ |
| 660 | The armourer's task | "The prison's furnace roars again, and its fires block the way through. Find the source and shut the furnace down." | – |
| 678 | The first sale and purchase at the armourer | "Bought Iron Greatsword" (18 gold) | – |
| – | First talent point | the talents page: "NEXT POINT AT LEVEL 10" | he was level 5 after floor 2 |

**The Ranger**, the same way: level 2 at 214 s ("A new move: VOLLEY", "TAP + HOLD to RAIN ARROWS"); floor 1 not cleared in the
300 s cap (64 of 100); the autopilot, which keeps a Ranger at range, never walked onto the fallen wordsmith, and "Examine the
fallen Wordsmith." came back four times (90, 131, 336, 422 s): a person taps him, so this is the autopilot's limit, not a
finding. Level 4 after floor 2. Its first level-up opened the gear screen on "LEVEL UP: CHOOSE ONE" (+5 STRENGTH / DEXTERITY /
INTELLIGENCE, each with its lines in 5 pt, "NO BARRIER YET: NEEDS BARRIER ON YOUR GEAR"). (One line outside this area: the
armourer's shelf and floor 1's drops offered the Ranger greatswords.)

**Past floor 2** (the game's own checks run as a phone shows them, not timed as play):
- **The armourer's burn lesson** (`--only=burntut`, `12_…jpg`): step by step, "WORDSMITHING STEP 2 OF 5 — PRESS SWIFT IN YOUR
  WORDS", a SKIP on each; the card "IT COULD BECOME ONE OF THESE. WHICH ONE, AND HOW STRONG, IS ROLLED." with BURN IT /
  CANCEL. Clear, touch-worded; the card's lines are 5 pt.
- **The first meld at the Meldstone** (`--only=firstmeld`, `13_…jpg`): guided to "PRESS MELD AT THE TOP" — at a MELD tab 29 x 11
  points ⚑; the bench says "PRESS MELD. A MELD TAKES 1 RUNEDUST." (touch-worded) but the wordsmith's first page still says
  "CLICK … RIGHT-CLICK".
- **The first stronghold and altar** (`--only=musterquest`, `12_…jpg`): "Give the ALTAR a word. — Tap the altar." with a tap
  ghost; the altar's page in 5 pt ("THE DOOR OPENS ONLY TO WORDS GIVEN TO IT. LAY UP TO THREE SPARE WORDS…"); OPEN THE DOOR a
  blank-looking bar until a word is laid.
- **His first death at the Warden**: not played (the autopilot keeps him alive); the death screen itself is pictured in
  `05_…jpg` (Normal: "Back to town", the loss in 5 pt, 250 of his own gold lost too ⚑).

Never explained anywhere a new player is sure to see: what "in front" and "behind" mean (the attacks page shows the words, not
why); barrier (a number; "NO BARRIER YET: NEEDS BARRIER ON YOUR GEAR"); the Lexicon (a page with tabs); Hardcore beyond one 5 pt
line; the Warden's marks; level select and practice room (no line saying what they are). Endless is explained, but as about 15
lines of 5 pt text on the Rim's gate page (`11_…jpg`) ⚑.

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

### K. The screens pictured in the second pass (small iPhone and big iPhone)

Run through the game's own checks at both sizes with touch on (`ck_<size>_<check>`; pictures `11_…` to `13_…`, `15_…`,
`17_…`). Measurements from the code where it gives a size, else from the picture (said so).

| Screen | What is wrong on a phone | Grade |
|---|---|---|
| Hero cards as Android sells them (`--paid=1 --shop=fake`) | The padlock and "$2.99" tags and "+ THE WORD HEXING / SMOKING / CHARGING" in 5 pt; the line "UNLOCK THE BRAWLER AND THE WORD CHARGING. YOURS TO KEEP, ON EVERY SAVE." in 5 pt; BUY $2.99 18 pt tall. The purchase sheet itself is Google's, not the game's (not drawn here). No RESTORE on Android (Play restores by itself). | WEAK |
| The Lexicon with words found (`gear_lexicon`, rune bag `13_…`) | Its tabs and the word tiles' names in 5 pt; late game the "your words" tiles are about 12 pt (picture); the rune card ("FROST … IN FRONT OF A MOVE … BEHIND A MOVE … ON A MONSTER") is readable, normal font; "HOLD A RUNE TO READ IT" is touch-worded. | BAD (tiles) |
| The talent tree with points to spend (`talents`) | Stones 11 pt (15 for big ones) on the small iPhone; the card on a stone is readable with a clear "TAKE (1 POINT)" / "SWAP TO IT (NO POINT)". | BAD (stones) |
| The quest log (`questtalk`) | On the left under INVENTORY, in 5 pt, up to three quests at once; the giver's words over his head are big and readable. | WEAK |
| The Meldstone's bench (`firstmeld`) | "PRESS MELD AT THE TOP" points at a MELD tab 29 x 11 pt (measured); the bench's own "MELD: 1 RUNEDUST" is a fair size. | BAD |
| An altar (`musterquest`) | Its rules in 5 pt; OPEN THE DOOR looks blank till a word is laid; "Tap the altar." with a ghost: good. | WEAK |
| The stash, the stranger | As in the first pass: "CLICK A PIECE TO MOVE IT ACROSS.", "RIGHT-CLICK THROWS AT ONCE." | BAD (D) |
| The Rim and its gate page (`rim`) | The gate's explanation of endless is about 15 lines of 5 pt in the wordsmith's quotes; GOT IT. | BAD |
| The delve gate and the record stone (`delve`) | Dense 5 pt pages; the record stone's table in 5 pt; DELVE DEEPER / ENTER ENDLESS 12 small pink buttons at the foot. | WEAK |
| Practice room (`practice`) | "Practice room. Every word is yours: open the INVENTORY." readable; NEW TALENT button. Fine. | fine |
| Level select (`trial`) | 20 floor buttons about 50 x 18 pt (picture), BACK in the corner; "A TEST HERO, LEVELLED AND GEARED FOR THE FLOOR. NOT SAVED." in 5 pt. | WEAK |
| The Boss Door (`bossdoor`) | 24 boss buttons in 5 pt names under ("FLOOR 1"); readable names; on the big iPhone it keeps inside the safe area. The check: 107 lines, 0 wrong. | WEAK |
| A class meld's card | Not pictured: `--only=classmelds` checks the 53 melds' rules (170 checks, all OK) but takes no pictures; the rune bag's card shows a meld the same way (`13_…`, r05). | could not check |
| Endless's first level (`endless`) | The left-hand lines run under the floor's big name banner. | WEAK |

### Tripped over, outside this area (one line each)

- The voices check's script error and the inventory frame rate are already known; nothing new seen.
- The guide's banner shows over the Hardcore death screen (in E above, small).
- `--only=endless` and `--only=delve` report WRONG lines on this base at a phone size (GLOWS 05, 07, 08; 02, 09: the monsters' strength and the way on in endless), the endless area's to look at.
- A new Ranger was offered greatswords on floor 1 and at the armourer (`np_ranger.log`), the loot area's to look at.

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
- (second pass) The new player's first steps are told in touch words in play: LEFT THUMB to MOVE, Talk to the WORDSMITH … Tap him,
  TAP to STRIKE, TAP + HOLD to WHIRL, SWIPE to LUNGE, Tap the altar; the new-move cards; the wordsmith's words over his head.
- (second pass) The armourer's burn lesson: five steps, each skippable, touch-worded, BURN IT / CANCEL.
- (second pass) Auto aim (AUTO, WHERE YOU TAP, THE WAY YOU FACE) turns to a monster walking up within 0-2 attacks for all six
  heroes; WHERE YOU TAP went where tapped every time.
- (second pass) The foldable's class cards, HUD and vendors fit; the cheap Android fits (only small).
- (second pass) The practice room's lines; the Boss Door's list (107 checks, 0 wrong); the 53 class melds' rules (170 checks OK).

What was sampled: every screen above at the small iPhone and the big iPhone, the HUD, gear screen, vendors and pause at the
Android, all of them at the tablet. Only the Warrior was played; only floor 1 and the first town were pictured.

## 4. Could not check

| What | Why |
|---|---|
| A real phone: feel of the stick, thumbs over targets, heat, battery, the home bar's swipe, the notch's true shape | No device here; everything is a desktop window the phone's size |
| Android back button live | xvfb sends no back request; finding from the code and Godot's default |
| Call / lock / app switch live | No mobile OS; finding from `main.gd`'s handler |
| Auto aim among packs on the move | The measured scene (F2) holds three monsters still and walks one up; packs, many at once and walls not measured |
| The first meld, the burn lesson and the first stronghold timed as a new player's | Past floor 2 they need floors 3 to 6; pictured through the game's own checks instead (K) |
| His first death at the Warden as a new player | The autopilot keeps him alive; the death screen is pictured by `--only=fall` |
| A class meld's card | `--only=classmelds` takes no pictures |
| The splash film | Checks skip it; seen only as code |
| An iPad (iPhone-only build in compatibility mode) | No iOS |
| A controller | None attached under xvfb |
| Haptics felt | No device |
| A level 1 hero's HUD in the first-pass pictures | Those runs open every move (`main.gd:1541`); the second pass's new players show the true one (STRIKE alone) |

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
# second pass: WS_STAGE=newplayer WS_CLS=warrior|ranger (a true new hero, floors 1-2), WS_STAGE=aim (all six heroes, four modes),
#   WS_STAGE=mistap (flask, LEVEL UP in a fight, End run): same command; the foldable --phone=2208x1840 WS_PT=2.56,
#   the cheap Android --phone=1600x720 WS_PT=1.14; the paid cards: WS_STAGE=title plus --paid=1 --shop=fake
# the game's own checks at a phone size: --only=questtalk|trial|practice|endless|rim|delve|musterquest|burntut|firstmeld|
#   classmelds|talents|bossdoor|runebag with the same --shots --phone --touch=1 --safe
# the death screens: the game's own check
xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=fall --shots=/ABS/dir --phone=1334x750 --touch=1
```

The script is `godot/scripts/audit_phone_ux.gd`, hooked into `main.gd` by `--only=phoneux` only (this branch). For the new
player stage only, on this branch: `main.gd` gives the hero the first levels' locks and lets him stay down as in play
(`WS_STAGE=newplayer`), and `touch.gd` has `audit_steer` so the autopilot can steer while the screen stays in touch mode
(set by the script alone, off otherwise). The `UXT` log repeats some lines (a logging slip of the script's, not the game's). It opens each
screen as a press would, pictures it, and prints `UXBTN` (each button, game px and points, SMALL under 44) and `UXSUM` (per
screen: how many under 44, the smallest, pairs closer than 8 points). Contact sheets made with ImageMagick `montage`.
Searches: `grep` for click/right-click/press/key words in `godot/scripts` (checks excluded) and `godot/assets/**/*.json`;
for options (`credits`, `privacy`, `max_fps`, `TranslationServer`, `left hand`, `colour blind`, `text size`).

---

## The 20 things most likely to make a new player put the game down in the first hour (worst first)

1. Tapping "End run" in the pause panel (2-3 pt from Audio) and losing the hero for good — proved with a finger's press.
2. Android's back button closing the game when he meant to close a screen.
3. Eleven minutes (on the autopilot's route) before the first word: the game's own idea, wordsmithing, comes late.
4. Not being able to hit the tiny pause button (14 x 12 pt) to find the options.
5. Not being able to read the class cards' descriptions (5 pt) before choosing a hero.
6. The first word's lesson saying "Drag POWER onto STRIKE, or click the word and then the slot." — seen in play.
7. Not being able to read the stats, the level-up choice, the death screen's loss line or vendor help (5 pt letters).
8. Being told to "click" and "right-click" at the wordsmith, the stranger and the stash.
9. Mis-taps everywhere: 160 of 166 buttons under 44 pt on the small iPhone.
10. The Warden's fight with nothing said about his red marks or what the falling gate means.
11. On the small iPhone and cheap Androids, everything 25-45% smaller than on bigger phones.
12. A foldable or tablet player seeing the gear screen, stats and talent tree broken.
13. "NO WORD SLOTS UNTIL HIS RING IS LIT." — what ring, whose?
14. Losing 250 of his own gold on the first death, told in a line he can't read.
15. A tap meant as an attack opening the gear screen mid-fight when LEVEL UP is showing.
16. LEVEL UP's points left unspent (4 by level 5 on the autopilot) because nothing says what they do for him.
17. The top line flickering between the fight lesson and "Return to the WORDSMITH" all through floor 2.
18. The same place called Prison Level 1, The Warden's Tomb and dungeon 1.
19. No text size or colour-blind option for players who need them.
20. Brawler players on ONE HAND aim swinging at a farther monster while one stands beside them.
