# App Store and Google Play screenshots (14 Dec 2026)

These are real pictures of the game as `origin/release/14-dec` (5dc6bbb6) has it. The game is driven by
`godot/checks/store_ios_check.gd`, which only drives it. Nothing is drawn over the pictures: no words, frames or borders.
`../contact_sheet.jpg` shows all of them, numbered.

## How they are made

Each picture is one run of the game, under `xvfb-run` on Linux, from the repository root.

```
xvfb-run -a -s "-screen 0 2900x1400x24" godot --path godot --rendering-driver opengl3 --fixed-fps 30 \
  -s res://checks/store_ios_check.gd -- --place=town --cls=<hero> <DEVICE> --ios_scene=<scene> \
  --store_out=<snap.png> --screen_out=<shot.png> [scene options]
```

- **iPhone** (`ios/`, 2796x1290, the 6.9-inch slot, landscape). Use
  `--asapp=iOS --phone=2796x1290 --touch=1 --touchfit=1 --safe=177,0,177,63`.
  - `--asapp=iOS` makes the hero cards look as the iPhone app shows them. The iPhone shop is off in this release, so all six
    heroes are open there.
  - `--touchfit=1` sizes the game the way a phone's touchscreen sizes it.
  - `--safe=…` sets the iPhone's safe area: 59 points left and right (the Dynamic Island) and 21 points at the bottom (the
    home bar), at 3 pixels a point. The HUD stays inside it, as on the phone. The world is still drawn to every edge.
  - The game is not told it is Android, so Android's screen fit stays off, as it is on an iPhone.
- **Google Play** (`play/`, 1920x1080). Use `--android=1 --phone=1920x1080 --touch=1 --touchfit=1`. This turns Android's
  screen fit on, as it is on Android in this release.
- **The file used is `--screen_out`**: the window as the screen shows it, so exactly 2796x1290 (or 1920x1080). At 2796x1290
  the game draws 1398x644 picture pixels, scaled 2x, so there is one row of the engine's own black above and below the
  picture. That is what the phone shows too. `--store_out` is the game's own snapshot (2796x1288), kept only to compare.
- After the run, each file has its alpha channel stripped (`convert -alpha off -strip PNG24:`), because the App Store refuses
  transparency.

The hero for every scene is made ready by `scripts/check_store.gd _ready_hero`, as for the November pictures: his level, his
talents spent, every word slot filled, no lessons, no names across the screen, his fight on.

## iPhone, 2796x1290

| file | what | hero | scene options |
|---|---|---|---|
| shot_01 | a fight on floor 11 (the Gate Ward): a pack, his Flame Wave of Lightning going off, numbers flying | mage | `--ios_scene=fight` (floor11, level 14) |
| shot_02 | wordsmithing: Flame pressed and then his greatsword; the card asks BURN IT and says what it could become | warrior | `--ios_scene=burn --floor=floor6 --page=attacks --rarity=0` |
| shot_03 | a boss mid-act: the King charges down his throne room, the warning lines on the floor | ranger | `--ios_scene=boss --boss=king` |
| shot_04 | the gear screen: a unique helmet tapped, its card and EQUIP | ranger | `--ios_scene=gear --floor=floor9` |
| shot_05 | the hero choice, all six (as the iPhone shows them: none locked) | (any) | `--ios_scene=cards` |
| shot_06 | the town by night, by the wordsmith's ring | brawler | `--ios_scene=town` |
| shot_07 | a High City floor: The Masque, floor 17, his golem and vials in a pack | tinkerer | `--ios_scene=fight --floor=floor17 --level=17` |
| shot_08 | a meld made at the wordsmith's stone: Flame and Frost, "A NEW RUNE, FOUND! SCALD" | mage | `--ios_scene=meld --after=2.2` |
| shot_09 | the talent tree (A Demon's Claw) | warlock | `--ios_scene=talents --level=40` |
| shot_10 | the Shaft's Rim, endless open | tinkerer | `--ios_scene=rim --level=20` |

The heroes in the fight pictures differ: mage (01), ranger (03), tinkerer (07).

## Google Play, 1920x1080 (remade: all six old ones were out of date)

| file | what | hero | scene options |
|---|---|---|---|
| shot_1 | Echo Canyon, floor 8: a pack of dagger cultists, his shots flying | ranger | `--ios_scene=fight --floor=floor8 --level=12 --front=poison,swift --behind=lightning,vast --away=6.5 --hits=9 --from=50` |
| shot_2 | Prison Level 3: the Chained One calls his hook as the hero whirls | warrior | `--ios_scene=boss --boss=chained --move=hold` |
| shot_3 | The Gate Ward, floor 11: a pack, his Flame Wave of Lightning | mage | `--ios_scene=fight --floor=floor11 --level=15` |
| shot_4 | the gear screen, his attacks and their words | warrior | `--ios_scene=gear --level=16 --page=attacks --tap=0` |
| shot_5 | the hero choice as sold on Android: three locked at $2.99, each with its word | warrior | `--ios_scene=cards --shop=fake` (the shop's stand-in, for its prices) |
| shot_6 | the town by night | mage | `--ios_scene=town` |

Why the old six (11 Dec 2026, from main 0e0cc437) were out of date:
- **1, 2, 3, 4 and 6:** Android's screen fit (ON 13 Dec) now keeps the HUD and the gear screen in from the screen's rounded
  corners.
- **2:** the hold's name on the HUD bar now reads WHIRL, not WHIRLWIND.
- **5:** the price is now $2.99, not $0.99 (raised 11 Dec), and each hero for sale now shows the word it brings.
The old six are still in `docs/publishing/store/shot_1.png` to `shot_6.png`.
