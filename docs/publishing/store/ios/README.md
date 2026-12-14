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

| shot_02b | wordsmithing on the GEAR page: Flame and then a plain greatsword in the bag, BURN IT, the hero beside his stats | warrior | `--ios_scene=burn --floor=floor6 --page=gear --rarity=0` |
| shot_04b | the gear screen with the hero dressed in every slot (pieces of his floor, plain, better and hoard finds), a unique amulet tapped | ranger | `--ios_scene=gear --floor=floor9 --dress=1` |
| shot_11 | a fight in a bright place: Echo Canyon by day, floor 8, the Warrior's Flame Strike of Power in a pack | warrior | `--ios_scene=fight --floor=floor8 --level=12 --front=fire,swift --behind=power,vast --from=50 --away=4.5 --hits=12` |
| shot_12 | the ATTACKS page, his strike read out with what its words do (Play 4 as the iPhone) | warrior | `--ios_scene=gear --level=16 --page=attacks --tap=0` |
| shot_13 | the Chained One, "Mine! MINE!", the hero whirling (Play 2 as the iPhone) | warrior | `--ios_scene=boss --boss=chained --move=hold` |

| shot_11b | Echo Canyon by day, the Warrior holding WHIRL in a pack, his ring of blades marking him (the first of two tries) | warrior | `--ios_scene=fight --floor=floor8 --level=12 --front=fire,swift --behind=power,vast --from=50 --away=3.5 --move=hold --hits=10` |
| shot_14 | Play 1's scene as the iPhone: the Ranger in Echo Canyon, his shot flying | ranger | `--ios_scene=fight --floor=floor8 --level=12 --front=poison,swift --behind=lightning,vast --away=6.5 --hits=9 --from=50` |

The heroes in the fight pictures differ: mage (01), ranger (03, 14), tinkerer (07), warrior (11, 11b).

Not made:
- **01 and Play 3 without a name cut off.** With two tries each (`--away=6.5`, and `--away=4.5 --settle=0.3`), a monster's name
  still sat under the flask button or ran off the bottom edge.
- **The hero choice without a price.** The game has no such state. Before the shop answers, or with no shop at all, a locked
  card shows the game's own price ($2.99, shop.gd `price`). The padlock shows alone only on a card too narrow for the price,
  and even held upright (1080x1920) the cards are wide enough to show it.

## Google Play, 1920x1080 (remade: all six old ones were out of date)

| file | what | hero | scene options |
|---|---|---|---|
| shot_1 | Echo Canyon, floor 8: a pack of dagger cultists, his shots flying | ranger | `--ios_scene=fight --floor=floor8 --level=12 --front=poison,swift --behind=lightning,vast --away=6.5 --hits=9 --from=50` |
| shot_2 | Prison Level 3: the Chained One calls his hook as the hero whirls | warrior | `--ios_scene=boss --boss=chained --move=hold` |
| shot_3 | The Gate Ward, floor 11: a pack, his Flame Wave of Lightning | mage | `--ios_scene=fight --floor=floor11 --level=15` |
| shot_4 | the gear screen, his attacks and their words | warrior | `--ios_scene=gear --level=16 --page=attacks --tap=0` |
| shot_5 | the hero choice as sold on Android: three locked at $2.99, each with its word | warrior | `--ios_scene=cards --shop=fake` (the shop's stand-in, for its prices) |
| shot_6 | the town by night | mage | `--ios_scene=town` |

More for Google Play (1920x1080, as Android), in place of the hero choice (the game has no state of it without a price):

| file | what | hero | scene options |
|---|---|---|---|
| shot_7 | the King charging, his warning lines on the floor (iOS 03's scene) | ranger | `--ios_scene=boss --boss=king` |
| shot_8 | The Masque, floor 17, a pack (iOS 07's scene) | tinkerer | `--ios_scene=fight --floor=floor17 --level=17` |
| shot_9 | the hero dressed in every slot, a fine find tapped (iOS 04b's scene; the find is rolled, this time rare boots) | ranger | `--ios_scene=gear --floor=floor9 --dress=1` |

Why the old six (11 Dec 2026, from main 0e0cc437) were out of date:
- **1, 2, 3, 4 and 6:** Android's screen fit (ON 13 Dec) now keeps the HUD and the gear screen in from the screen's rounded
  corners.
- **2:** the hold's name on the HUD bar now reads WHIRL, not WHIRLWIND.
- **5:** the price is now $2.99, not $0.99 (raised 11 Dec), and each hero for sale now shows the word it brings.
The old six are still in `docs/publishing/store/shot_1.png` to `shot_6.png`.
