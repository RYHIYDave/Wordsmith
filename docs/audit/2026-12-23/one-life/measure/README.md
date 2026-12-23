# The measuring, kept where it stood (23 Dec 2026)

- `before_floors.txt`, `before_bosses.txt`: every run behind `how_deadly.md`, a line each (OLFLOOR, OLBOSS).
- `make_players.py <work tree>`: puts the two measuring players (`ol_floor`, `ol_boss`) into a work tree of its own; never into the game.
- `runs.sh`, `one_run_of_it.sh`: the same runs again with `--fair=1 --bossfallen=1`. NOT RUN YET. (Their paths are the old machine's.)
- `blows.py`: the list of blows over the line, from `--only=fairbook --floors=N` (godot/scripts/check_fair.gd), one file a floor.
- `tables.py`: the tables of `how_deadly.md`.

First weighing, floors 3, 5 to 8 and 10 to 20 (1, 2, 4 and 9 missing), 216 blows, 8 over a line. Share of the lightest hero of the
floor, without its words / with the words it had / after:

| Floor | Blow | Without | With | After |
|---|---|---|---|---|
| 13 | the Quill's ink lines | 44% | 66% | 60% |
| 6 | the Unfinished's stomp | 60% | 60% | 45% |
| 13 | the Quill's stab | 33% | 49% | 35% (its own line) |
| 6 | the foreman's prise (champion) | 48% | 48% | 45% |
| 7 | the Carrion Queen's rake | 39% | 48% | 30% (its own line) |
| 16 | the Princess's vow | 46% | 46% | 45% |
| 19 | a King's Knight champion's cleave | 35% | 35% | 25% (its own line) |
| 19 | a King's Knight's cleave | 28% | 28% | 25% (its own line) |

To be weighed again: bosses' blows in that pass often fell in the 2.5 s after a hard one, when they are softer (hero.gd `hard_until`),
so some may stand too low here. check_fair.gd now weighs each at its full weight.
