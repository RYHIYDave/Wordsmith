NATURAL PEOPLE: 21 figures looked at; 19 follow the rule; 2 break it (0 plain at a glance); 0 doubtful

# The natural check, part "people" (18 Dec 2026)

This checks the game's people against the art rulebook's **Movement 11**, "Held the natural way" (docs/art/RULEBOOK.md on
claude/happy-shannon-jfjx0w, 263129811).

It was a look by eye, at the game as it is on main (0a446b77f). Nothing in the game was changed.

## How it was looked at

- **Contact sheets:** one per figure, cut from the baked sheets in `godot/assets` the way the game reads them
  (`godot/scripts/baked_hero.gd`). The scripts are in `tools/audit/natural_*.py`.
- **Layout:** one row per painted side. Across the row: the standing frame at the game's own size, then every move's first,
  middle and last frame at 3 times the game's size.
- **Every sheet was opened and looked at.** For the two breaks, a 4× crop is in `people/`, with the game's own size inset.
- **The sheets are committed** for every figure that holds or carries something, followers too, for spot-checks:
  `people/sheets/`. None is wider than 1556 pixels, so none is cut in halves.
  - The six heroes, each in several sheets of three moves: `warrior_0` to `_2`, `ranger_0` to `_5`, `mage_0` and `_1`,
    `warlock_0` to `_2`, `brawler_0` to `_6`, `tinkerer_0` to `_2`.
  - The townsfolk: `townsfolk_0` to `_2`.
  - The Foreman: `foreman_0` to `_11`.
  - The move names on the hero sheets after the main lists (`vet-…`, `lurch`, numbered `#N`) are the bake's list numbers, named
    from the code's order. Some of those names may be off by a list, but the frames are as baked.
- **Side names, as the game numbers them:**

| Side | Facing |
| --- | --- |
| front | down-right |
| back | up-right |
| toward | down |
| front-left | down-left |
| side-left | left |
| back-left | up-left |
| away | up |
| side | right |

## The figures

| Figure | Holds or carries | Moves and sides looked at | Verdict | Fault and frames | How plain |
| --- | --- | --- | --- | --- | --- |
| Warrior | a two-handed sword | stand, walk, attack, attack2, heavy, change, fall, kneel; all 8 sides | FOLLOWS | none. The sword is held low with its point trailing behind him (a real low guard), the same way in every side, and hidden where his body hides it (facing down-left). | |
| Ranger | a bow, an arrow nocked | stand, walk, attack, heavy, hold, holdStart, release, whirl, reel, lurch, change, fall and the rest of her lists; all 8 sides | **BREAKS** | (a) The bow is turned flat to show its curve. See break 1. | SEEN IF YOU LOOK |
| Mage | a staff with a crystal head | stand, walk, attack, heavy, lurch and her spell lists; all 8 sides | FOLLOWS | none. The staff is held level across her, its head the way she faces, in every side. Facing straight down or up it is foreshortened, not turned to show. Raised upright to cast, it is planted beside her. | |
| Warlock | a burning left hand | stand, walk, attack, heavy, change, fall, the demon change; all 8 sides | FOLLOWS | none. The burning hand is held raised beside his left shoulder from every side, so it shows at his side from behind as it would. The bolt is thrown the way he faces. | |
| The Warlock's demon (summoned) | claws, wings | stand, walk, attack, attack2, heavy and the rest; all 8 sides | FOLLOWS | none. A winged beast standing, walking and slashing the way it faces. | |
| Brawler (the veteran, his only bake) | fists | stand, walk, attack, heavy, reel, fall and all 13 veteran blows (jab, cross, hook, roundkick, dodge, push, elbow, uppercut, knee, spinkick, spinkickClose, hammerfist, flyknee); all 8 sides | FOLLOWS | none. The guard is the same in every side, and every blow and kick goes the way he faces. | |
| Tinkerer | a wrench | stand, walk, attack, heavy, change, fall, the seated rest; all 8 sides | FOLLOWS | none. The wrench is held raised at his right shoulder and is hidden behind his head from behind. Swings go the way he faces. | |
| Golem (the Tinkerer's) | a cannon arm, a great fist | idle, punch, pound, shot, rocket, run, down; front and back | FOLLOWS | none. A gorilla-like machine leaning on its fist. | |
| Wheel golem | a cannon arm, a wheel | idle, stand, run, stop, shot, rocket, down; front and back | FOLLOWS | none. A machine on a wheel. | |
| Armourer (town) | a hammer | idle, act; his facings se, ne, nw | FOLLOWS | none. Hammer raised at rest (front), across his chest (se), on his shoulder (nw): each a hold a body can keep. His strike swings down the way he faces. | |
| Mystic (town) | a glowing orb | idle, act; se, ne, nw | FOLLOWS | none. The orb is held out before her, the way she faces, in each facing. | |
| Wordsmith (town) | none (writes in the air) | idle, act; se, ne, nw | FOLLOWS | none. | |
| Wordsmith, dark (town) | none | idle; se, ne, nw | FOLLOWS | none. | |
| Stranger (town) | a coin | idle, act; se, sw | FOLLOWS | none. He leans on a post with his arms folded, and flicks the coin before him. | |
| Fox (companion) | animal | idle, walk, attack; front and back | FOLLOWS | none | |
| Wolf (companion) | animal | idle, walk, attack; front and back | FOLLOWS | none | |
| Hawk (companion) | bird | idle, walk, attack; front and back | FOLLOWS | none. It flies with spread wings and dives. | |
| Snake (companion) | animal | idle, walk, attack; front and back | FOLLOWS | none | |
| Bat (companion) | animal | idle, walk, attack; front and back | FOLLOWS | none | |
| Tortoise (companion) | animal | idle, walk, attack; front and back | FOLLOWS | none | |
| Foreman | a stone mallet | all 35 lists (idle, walk, die, reel, halt, point, prise, plug, rough, count, carve, work, the slab and block moves); all 8 sides | **BREAKS** | (f) Facing left, the mallet is held out level. See break 2. | SEEN IF YOU LOOK |

## The breaks, worst first

### 1. Ranger: the bow turned flat to show (a)

- **The move and sides:** standing, walking and her shots (stand, walk, attack, the release and vet lists). Facing down (toward)
  and down-left (front-left), and nearly so facing down-right (front). Every frame of those lists, e.g. stand 0, 36 and 71.
- **What is unnatural:** facing down, the bow is held flat across her waist, a wide horizontal curve with the arrow pointing at
  the eye. Facing down-left and down-right it is tipped most of the way flat. Facing left and right (side-left, side) the same
  bow is upright. So the bow is rolled flat in the sides that face the player, which shows its curve.
- **How a real body does it:** an archer holds the bow upright, or canted a little, in the hand before her. Facing down, it would
  read as a near-upright line before her body, with the arrow foreshortened toward the eye. Most of its curve would be hidden.
- **How plain:** SEEN IF YOU LOOK. At the game's size the flat bow is a light line across her waist; one notices it once told.
- **Pictures:** `people/ranger_crop_bow_flat.png` (4×, the game's size inset); `people/ranger.png` (the sheet: stand, walk,
  attack).
- **Flip or its own painting:** no side is a flip.
  - Each side is a painting of its own. Measured (`tools/audit/natural_flips.py`): mirrored, no side's first standing frame
    matches another's on more than 18% of its pixels.
  - The bow does not change hands. Judged by eye: in every side the bow is in her left hand, arm out toward the way she faces,
    and her right hand draws the string.
  - The fault is the bow's roll in that left hand, not a change of hand.

### 2. Foreman: the mallet held out level, facing left (f)

- **The move and side:** standing, walking and coming to a halt (idle, walk, halt2) facing left (side-left). Every frame, e.g.
  idle 0, 12 and 23; halt2 0 to 5.
- **What is unnatural:** the mallet is held out before him level at the waist, its head forward. In every other side the same
  mallet hangs head-down from his hand by his leg.
- **How a real body does it:** a heavy mallet at rest hangs from the hand, head down. Facing left, it would hang by his far leg,
  mostly hidden behind his body.
- **How plain:** SEEN IF YOU LOOK.
- **Pictures:** `people/foreman_crop_mallet_level.png` (4×, the game's size inset); `people/foreman.png` (the sheet: idle,
  walk, die).
- **Flip or its own painting:** no side is a flip.
  - Each side is a painting of its own. Measured: mirrored, no side matches another on more than 21% of its pixels. The 32% of
    "away" against itself is the figure's own rough symmetry.
  - The mallet does not change hands. Judged by eye: it is in his right hand in every side.
  - Facing left (side-left), his right is his far side. That right hand holds the mallet out level across the front of his body,
    where it shows. Facing right (side), the same hand is the near one and the mallet hangs.

## Not looked at

- **The heroes' other skins:** the Warrior's axes and hammers, the Ranger's other bows, the Mage's other staves, the Tinkerer's
  other wrenches, the Warlock's other books, the Brawler's wraps. These use the same moves with a different held thing, but
  were not each looked at.
  - The Ranger's other bows likely share break 1. Not checked.
- **Heroes in town:** each hero was looked at as baked for the dungeon only.
- **The class-card "making ready" list:** not looked at.
- **The story:** `godot/assets/story` holds only its lines, no pictures, so it has no painted people.

## One line on something else

The Foreman's actions (point, prise, carve, work and the rest) are painted from only four of his eight sides: facing down
repeats down-right, left repeats down-left, up repeats up-left and right repeats up-right. That is a painted-sides matter, not
this rule.
