# The Ranger's new moves, baked: what is where

All in `godot/assets/heroes/`, read by `baked_hero.gd` as it is, laid out and named as the Tinkerer's are. Keys: `dungeon` (every list), `town` (`roll` alone; the others are 0 long there).

| file | what it is | MB |
|---|---|---|
| `ranger_moves.json` and sheets | HIM WITHOUT HIS BOW: every list, eight true sides, the arrow on the string with him. `names`: name to list number; `fps`, `hit`, `next` (seconds); `points` | 3.86 |
| `ranger_moves-<bow>.json` and sheets | THE BOW ALONE, its string and its shadow on him: the same lists, sides and picture numbers. `<bow>`: plain (his own), fledgling, longshot, poachers, rainwalker, runnersbow, threefold | 0.89 to 1.21 each |
| `...-big-<side>`, `-barrage-<side>`, `-fall-<side>`, `-walk<way>-<side>` .png | packs: taken in when first wanted, let go of after 6 s | (counted above) |

**He is TWO pictures**: `ranger_moves`, and over it, at the same anchor, the same side, list and picture of `ranger_moves-<his bow>`. Together they are the picture painted with that bow (a bow never
has to rub out a dot of his: 0 in all pictures). Whatever tints or lights his figure must do both. Aura, lights and his cap's feather (`tails`) are in HIS file alone.

Sides, in the keys' order: 0 front, 1 back, 2 toward, 3 frontL, 4 sideL, 5 backL, 6 away, 7 side. Every list 30 pictures a second.

| no. | list | pictures | seconds | the arrow leaves in picture | at second | next may begin at picture | his bow hand there, side 7 / side 0, game dots from his foot | kept |
|---|---|---|---|---|---|---|---|---|
| 0 | `tap1` | 29 | 0.97 | 10 | 0.333 | 20 | 22, -21 / 16.5, -13 | held |
| 1 | `tap2` | 29 | 0.97 | 10 | 0.333 | 20 | 5.5, -15 / 0, -13.5 | held |
| 2 | `tap3` | 29 | 0.97 | 10 | 0.333 | 20 | 20, -21.5 / 15, -14.5 | held |
| 3 | `hold` | 33 | 1.10 | 12 | 0.400 |  | 13.5, -33.5 / 11.5, -28 | held |
| 4 | `roll` | 13 | 0.43 |  |  |  |  | held |
| 5 | `struck_f` | 10 | 0.33 |  |  |  |  | held |
| 6 | `struck_b` | 10 | 0.33 |  |  |  |  | held |
| 7 | `big_in` | 12 | 0.40 |  |  |  |  | pack `big` |
| 8 | `big_1` | 16 | 0.53, round |  |  |  |  | pack `big` |
| 9 | `big_2` | 12 | 0.40, round |  |  |  |  | pack `big` |
| 10 | `big_3` | 12 | 0.40, round |  |  |  |  | pack `big` |
| 11 | `big_go` | 4 | 0.13 | 0 | 0.000 |  | 4, -14 / -1, -13.5 | pack `big` |
| 12 | `big_end` | 22 | 0.73 |  |  |  |  | pack `big` |
| 13 | `bar_in` | 9 | 0.30 |  |  |  |  | pack `barrage` |
| 14 | `bar_on` | 12 | 0.40, round | 0, 3, 6, 9 |  |  | 20.5, -17.5 / 14.5, -10 | pack `barrage` |
| 15 | `bar_end` | 16 | 0.53 |  |  |  |  | pack `barrage` |
| 16 | `fall` | 49 | 1.63 |  |  |  |  | pack `fall` |
| 17 to 20 | `tap1_walk0` to `3` | 21 | 0.70 | 10 | 0.333 | 20 |  | pack `walk<way>` |
| 21 to 24 | `tap2_walk0` to `3` | 21 | 0.70 | 10 | 0.333 | 20 |  | pack `walk<way>` |
| 25 to 28 | `tap3_walk0` to `3` | 21 | 0.70 | 10 | 0.333 | 20 |  | pack `walk<way>` |
| 29 to 32 | `hold_walk0` to `3` | 25 | 0.83 | 12 | 0.400 |  |  | pack `walk<way>` |

- **The taps** in turn while they follow each other: `tap1`, `tap2`, `tap3`, `tap1` ...; each begins in the pose the last one has at picture 20. After a pause: `tap1` again. Pictures 21 to 28 are his
  way back to his guard: only if nothing follows. A faster bow: as today, by share of the wind-up (`kit.gd` attack_frame).
- **He walks as he shoots**: `<list>_walk<way>`, the way he goes as he faces his mark, as `kit.gd` `_way_of` counts it: 0 ahead, 1 to his left, 2 back, 3 to his right. In place of today's walking Shot and Volley.
  The legs are his run's own, under the new shots; `tap2` and `tap3` take up the step where the one before leaves it. They end at picture 20 (the Volley at 24): then his run, or his stand, shows again.
  THE VOLLEY WALKING WAS NOT ASKED FOR: without it the old one stays there. To leave it out: the last entry of LISTS in `tools/ranger_moves_bake.ts`.
- **The Power Draw**, in `heroes/big/ranger.gd`: `"walk": 0.0` (he sits back on planted feet; there is no big_walk), `"go": 0.13`, no `"pics"`, no `"group"`; the arrow goes in `go()`, at once: it leaves in the FIRST
  picture of `big_go`. `big_end` goes on from there; its feet come back to where he stood, so the rules must not move him.
- **The Barrage** (`bigbarrage`): `bar_in`, `bar_on` round and round, `bar_end`, in place of big_in, big_on, big_end. The rules let one arrow go every 0.125 s: play `bar_on` at 24 a second, then every arrow has its picture.
- `points.bow`: his bow hand in every picture of the lists that shoot standing; `points.tip`: the arrow's head in big_1, big_2, big_3: [side][picture], game dots from his foot.
- On the page but not in these files: the great arrow's wake, the broken floor, the thrown foes. The wake is painted by `src/art/ranger_moves_anew_fx.ts` (`lane`; `shot`, `snap`, `strike`), not baked.
- Made by `tools/ranger_moves_bake.sh <scratch>` (about ten minutes); read back by `tools/ranger_moves_read.gd`; he and a bow against the picture painted whole: `tools/ranger_moves_whole.py`.
