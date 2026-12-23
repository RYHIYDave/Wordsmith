# The measuring behind `how_deadly.md` (23 Dec 2026)

- `before_floors.txt`, `before_bosses.txt`: every run, a line each (OLFLOOR, OLBOSS). `tables.py`: its tables.
- `make_players.py <work tree>`: puts the two measuring players (`ol_floor`, `ol_boss`) into a work tree of its own; never into the game.
- `bossfallen_off.txt`: the bosses' deaths with BOSS_FALLEN off. The check itself set the hero burning and poisoned, so most of the
  life lost in it is that, not put out as the boss fell.
- `blows_before.txt`: every blow seen on floors 1 to 20 (287), at the top of its roll, as a share of the life and Barrier of the
  floor's lightest hero: `base` without its words, `total` with those it had. Its `after` is of the rule below: nothing in the game.

The blows that take more than 45% of a hero. **They are left as they are: the hard places stay hard.** A rule that held them down was
begun and taken out again, and the tool that weighed them with it (both are in commit b37c8da4).

| Floor | Blow | Without its words | With them |
|---|---|---|---|
| 6 | the Unfinished's stomp | 61% | 85% |
| 6 | the foreman's plug | 61% | 61% |
| 4 | the Ossuary Amalgamation's devour | 30% | 59% |
| 9 | the Mist Wolf's lunge | 59% | 59% |
| 9 | the Troll Chieftain's slam | 58% | 58% |
| 13 | the Quill's ink lines | 57% | 57% |
| 9 | the Troll Chieftain's rush | 57% | 57% |
| 6 | unfinished:rockslide | 40% | 56% |
| 6 | unfinished:block | 40% | 56% |
| 2 | headsman:vault | 27% | 51% |
| 6 | unfinished:lane | 36% | 51% |
| 9 | the Troll Chieftain's smash | 51% | 51% |
| 6 | the foreman's prise | 48% | 48% |
| 16 | the Princess's vow | 46% | 46% |
| 9 | the Hollow Stag's charge | 48% | 46% |
