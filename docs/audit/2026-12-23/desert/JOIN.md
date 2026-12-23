# The joined desert: what is in it, and how the next commit of a branch comes in

One switch: `desert.gd DESERT`, off. `--desert=1 --place=dunes|canyon|town|pyramid|salt`; a laying by name: `--place=dunes_n2` (or
`WS_LAYING=dunes_n2 --newfloor=1`). In play: the practice room's desert door, or the level select's fifth row (21 to 25).

## What is in

| floor | place, layings | its monsters | its boss (kind) | his entrance | to the boss, s | he lives, s |
| --- | --- | --- | --- | --- | --- | --- |
| 21 | the open dunes: `dunes`, `_n1`, `_n2`; the fallen giant in them (`src/art/dunes_giant.ts`) | its own six (`dunefolk/`; how they wait: `waiting.gd`) | The Buried Crown (`sandking`) | in | 281 | 65 |
| 22 | the slot canyon: `canyon`, `_n1`, `_n2` | its own four and three of the dunes' (`canyonfolk/`) | The Drowned Drover (`flood`) | in | 236 | 114 to 116 |
| 23 | the oasis town: `oasis_town`, `_n1`, `_n2` | its own four, a rider, two of the canyon's (`townfolk/`) | The Fire Djinn (`djinn`) | in | 292 | 119 to 129 |
| 24 | the pyramid: `pyramid_floor`, `_n1`, `_n2` | its own five (`tombfolk/`: mummies, scarabs, cobras, priests, the guardian), the town's guards dead longer; its ground a painted river (`pyramid_river.gd`) | The Pharaoh (`pharaoh2`) | in (`pharaoh2intro`) | 257, 258, 222 (its three layings), no flask | 98 to 104 |
| 25 | the salt flat: `salt`, one | its own three (`saltfolk/`), the dunes' giant, the pyramid's scarabs and jackal priests with salt on them | The Thirst (`saltworm`) | in | he comes as the hero walks in | 73 to 116; the hero won three fights of four when last weighed |

"To the boss" is the first laying walked and fought by the level select's Warrior of that floor on the autopilot; "he lives" a careful Warrior.

| | pictures in memory as he comes in, MB | on disk, MB |
| --- | --- | --- |
| 21 dunes | 156 | 13.0, the king 47.6, his entrance 2.8 |
| 22 canyon | 153 | 28.0, the flood spirit 1.6 |
| 23 town | 134 | 19.2, the djinn 7.0 |
| 24 pyramid | 156 | 16.2, the pharaoh 14.7 |
| 25 salt flat | 150 | 10.7, the worm in it |

(From the practice room's door, the check's own print. A boss's pictures come in as he is met: the king at most 46 MB, the worm 41, the djinn 43.)

## Switches, all hanging on DESERT (`HANGS`); each turned off alone

| `--ownfolk=0` every floor's own monsters (the stand-ins) | `--sandking=0` `--flood=0` `--djinn=0` `--pharaoh2=0` `--saltfight=0` the bosses |
| --- | --- |
| `--sandkingintro=0` `--floodintro=0` `--djinnintro=0` `--pharaoh2intro=0` `--saltintro=0` their entrances | `--oasis=0` `--saltflat=0` the two places themselves |

Not the desert's: HERO_BAR_OFF is on, LINE_ONE_SIZE and every other boss's
entrance but the Headsman's and the Chained One's are off (`boss_cine.gd`, `boss_cines/`).

## How the next commit of a branch comes in

1. One table: `desert.gd PLACES` (folder, number, monsters, boss, song, corners). `FIRST_FLOOR` is the only place the number 21 stands.
2. A new part's switch gets one line in `HANGS`; its file is held there (`_held`), or its switch is let go of with it.
3. Merge the branch, leaving its films and pictures under `docs/` out. A place's own files come in as they are.
4. In `main.gd` always keep this branch's side: it knows no place by name. What a branch did there goes in its row of `PLACES`, or in `put`,
   `before`, `begun`, `check`. In `boss_cine.gd`, `check_boss_intro.gd`, `doors.gd` too: the one stage's side.
5. A place's script has `_init(dir)`, `lay(ground, map)`; if it needs them `begin()`, `chart()`, `var monsters`, `again()` (the hero has fallen
   to its boss and wakes: everything as before the fight). Its check gets a line in `CHECKS`.
6. A boss: `boss` in `PLACES`, `BOSS_AI`, `HANGS`, his line in `begun`, `BOSS_NAMES` (`desert_list.gd`), his check in `check_desert.gd _floor` (it
   has `var boss`), `RETRY_KINDS` in `main.gd` and `boss_recs` if he is fought again after a fall. His numbers are his own; no blow of his
   takes more than `BOSS_MOST` (45%) of a whole hero, whatever he carries (`hero.gd _hurt_by`).
7. His entrance: the stage's keys, not a branch's own: `looks` (a point, not a way), `no_roar`, `no_line`, `switch`. His kind in the three
   lists of `check_boss_intro.gd`.
8. Monsters of a place's own: `dunefolk/folk.gd dress` by the stand-in's kind, or dealt anew (`townfolk/deal.gd`); `own: true` in the row. How
   strong they are is reckoned as the floor is laid (`how_strong`): bake them as they stand to each other. Where more than half are its
   smallest, name the plain one (`plain`), or the whole floor is set by those.
9. The canyon's hall is one rock in all layings; the cleft on its right is where the floods leave. `tools/godot_canyon.ts --ground --hall` bakes only
   the blocks about it. Its rock's red number is the row times 20 and four for each fall below it: `wall_hole.gd _row_of`.
10. `layouts.json`: keep every place's layings. `export_presets.cfg`: keep every `*.bin`. `monster.gd BOSS_AI`: keep both sides.
11. A boss whose entrance is on begins his fight out of it: a check that begins the fight by hand as well has two fights at once on one body.
12. Then: `--headless --import`, the place's own check (`rules`), its boss's, `--only=desert --which=door --floors=<its number>`; with the switch
    off, `--only=desert --which=off`. A film of any check: `--keep=<dir>` for its pictures at the phone's size, `--write-movie` for its sound.

## Not in yet

- THE FIRST PHARAOH (art/desert-pharaoh) IS TURNED DOWN AND OUT: nothing of him comes back in. The one that stands there is art/desert-pharaoh-2
  953a326b ("PHARAOH 2: DONE"). Tuned there for floor 13's hero (`pharaoh2.gd` HARD 1.35, LIFE 13,600); here 1.4 and 34,000: to be set again if
  floor 24's hero changes. After a fall he and his hall are laid anew (`pyramid_floor.gd again`; checked by `--only=pyramidfloor --pyramid=again`).
- Songs of the desert's own: borrowed from floors 7, 8, 11, 13, 15.

## The painted river (floor 24)

- `src/art/pyramid_river.ts` paints it for every dot of open ground; `pyramid_floor.ts` STUFF, TONES hold its colours (the half light is blue and violet;
  what the sun lies on turns gold). Bake: `WS_PYRAMID=0|1|2 npx tsx tools/godot_pyramid_floor.ts ground 0 1`, and `things`, `data` (a minute for all).
- The light before the beam (shafts, bowls of fire) is IN the ground's picture; what stands and hangs of it is `pyramid_river.gd`'s. The beam is the
  shader's (`pyramid_floor.gd` LIGHT), in hard steps.
- The fish keep to `water.bin.gz`; the crocodile's stretch is `croc` in `floor.json`, never one with a trap in it.
- The guards' colours: `tools/tomb_guard_pal.py`, again whenever the town's guard is baked anew.
- `--pyramid=places`: eight places, always the same, to lay beside another day's. The walk fought without pictures, many times faster: `--headless`.

## If a phone is slow

The pyramid is the heaviest: `tombfolk/in_pyramid.gd` AWAKE (58, the most of its dead up at once) and CALLS_TILL (16, none is called while more than
these are up) are the numbers to lower.
