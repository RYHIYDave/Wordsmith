# THE RANGER'S NEW MOVES, BAKED: for whoever builds them in

Files, godot/assets/heroes: `ranger_moves.json` and its sheets (his own bow); `ranger_moves-<bow>` for fledgling, longshot, poachers, rainwalker, runnersbow, threefold. The same lists, lengths and
numbers in all seven, painted as `ranger_anew` is. Read by `baked_hero.gd` like any hero in packs; `names` beside `keys` (swipe-hold/HOW.md). Keys: dungeon, all lists; town, `roll` alone.
Made by `tools/ranger_moves_bake.sh <scratch>`; read back by `tools/ranger_moves_read.gd`. All lists 30 pictures a second.

| list | number | pictures | seconds | the arrow leaves in picture | at second | next may begin at | his bow hand then, side 7 / side 0, game dots from his foot | kept |
|---|---|---|---|---|---|---|---|---|
| tap1 | 0 | 29 | 0.97 | 10 | 0.333 | 20 | 22, -21 / 16.5, -13 | held |
| tap2 | 1 | 29 | 0.97 | 10 | 0.333 | 20 | 5.5, -15 / 0, -13.5 | held |
| tap3 | 2 | 29 | 0.97 | 10 | 0.333 | 20 | 20, -21.5 / 15, -14.5 | held |
| hold | 3 | 33 | 1.10 | 12 | 0.400 |  | 13.5, -33.5 / 11.5, -28 | held |
| roll | 4 | 13 | 0.43 |  |  |  |  | held |
| struck_f | 5 | 10 | 0.33 |  |  |  |  | held |
| struck_b | 6 | 10 | 0.33 |  |  |  |  | held |
| big_in | 7 | 12 | 0.40 |  |  |  |  | big |
| big_1 | 8 | 16 | 0.53, round |  |  |  |  | big |
| big_2 | 9 | 12 | 0.40, round |  |  |  |  | big |
| big_3 | 10 | 12 | 0.40, round |  |  |  |  | big |
| big_go | 11 | 4 | 0.13 | 0 | 0.000 |  | 4, -14 / -1, -13.5 | big |
| big_end | 12 | 22 | 0.73 |  |  |  |  | big |
| bar_in | 13 | 9 | 0.30 |  |  |  |  | barrage |
| bar_on | 14 | 12 | 0.40, round | 0, 3, 6, 9 |  |  | 20.5, -17.5 / 14.5, -10 | barrage |
| bar_end | 15 | 16 | 0.53 |  |  |  |  | barrage |
| fall | 16 | 49 | 1.63 |  |  |  |  | fall |

Sides, in the keys' order: 0 front, 1 back, 2 toward, 3 frontL, 4 sideL, 5 backL, 6 away, 7 side.

- **The taps** in turn while they follow each other: tap1, tap2, tap3, tap1 ...; each begins in the pose the last one has at picture 20. After a pause: tap1 again. Pictures 21 to 28 are his way back to his
  guard: only if nothing follows. A faster bow: as today, by share of the wind-up.
- **He walks while he shoots:** there are NO new walking pictures; today's in `ranger_anew` stay. Three shots, four ways, seven
  bows would be about 10 MB more on disk (reckoned from these files, not made).
- **The Power Draw** (`heroes/big/ranger.gd` as it is would show it wrongly): set `"walk": 0.0` (he sits back on planted feet; there is no big_walk), `"go": 0.13`, no `"pics"` and no `"group"` for it, and let the
  arrow go in `go()`, at once: it leaves in the FIRST picture of big_go. big_end goes on from big_go's last picture; its feet come back to where he stood, so he must not be moved by the rules.
  The files are not `ranger_anew`'s: his art must look here first (`ranger_moves`, or `ranger_moves-<bow>` by the bow he wears).
- **The Barrage** (`bigbarrage`): bar_in, bar_on round and round, bar_end, in place of big_in, big_on, big_end. An arrow leaves in pictures 0, 3, 6 and 9 of bar_on. The rules let one go every 0.125 s: at 24 pictures a
  second the two are one.
- `lists` in ranger_moves.json: each list's `at`, `n`, `hit`, `next`, and for those that shoot `bow` and `tip`, [side][picture], game dots from his foot: his bow hand and the arrow's head.
- **On the page but not in these files:** the arrow's wake, the broken floor, the thrown foes. The wake is painted by `src/art/ranger_moves_anew_fx.ts` (`lane`, six pictures; `shot`, `snap`, `strike`), not baked.
- **The unique bows** have every picture round a release, of the roll and of the Barrage; elsewhere every second, and of what settles one in three (1264 pictures each in place of 1968).
- His cap's feather hangs on every picture (`tails`), as today.
