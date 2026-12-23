# The pyramid's own six: what each must offer to fit its walls

Who stands in for whom today: `KINDS` in `tools/godot_pyramid_floor.ts`; change that table and bake (`WS_PYRAMID=0`, `1`, `2`, `data`). Who
waits where, and how many: `WAYS[..].packs` in `src/art/pyramid_floor.ts`. How they wait and come: `godot/scripts/pyramid_floor.gd`.

For all six: four true facings; the enemy's pink edge; no wider than 0.42 of a tile (the guardian 0.7); lanes are five tiles wide, doorways
four. The beam colours a body by its own light and dark (`BURNS`), so it needs both. Whoever falls within 3 tiles of a mirror turns it: a
heavy fall reads best. Nobody needs a picture for the traps: they hurt as any blow does.

1. SHAMBLING MUMMY (7 to 18 in a pack; every painted spearman is one).
   - Leaving the wall: 4 pictures, 0.18 s each, 0.72 s in all, for EACH of two walls: the one facing down-left (`y`) and the one facing
     down-right (`x`). Today: `src/art/wall_mummy.ts`, canvas 150 x 150, its floor point at (75, 108), which is the FOOT OF THE WALL.
   - He starts 3 dots inside the wall and 20 dots up (the painted ground is 24 up) and ends 14 dots out, standing on the floor. The leading
     foot is on the floor from the first picture. What is behind the wall's face is cut off. Bands run from his back to the plaster.
   - Then his own first standing or walking picture, turned the way that wall faces, 0.75 of a tile out: the fourth picture should be close
     to it. About 76 dots tall with his bandages; the painted man behind him is about 95 to the top of his head.
   - Flakes of his paint still on him: lapis and ochre (`PAINT`), as on `wall_mummy.ts`.
2. SCARAB (14 to 24 at once). Comes up out of the floor and from among the jars: hidden, then raised over 0.34 s from 22 dots down, cut off at
   the floor's line by the script. No picture of its own for that. It must read at 20 dots, on sand and on blue-gold floor.
3. TOMB COBRA (9 or 10 round a chest; 3 in the last corridor). Waits in sight, coiled: a still picture that is plainly awake. Reared, no
   taller than 60 dots, or ten of them hide the hero.
4. CURSED GUARD (6 to 9, with archers behind). Shield and spear, as painted on the walls: tall shield, round at the top, one round boss, no
   other mark on it (two marks read as a figure).
5. JACKAL PRIEST (1 or 2, often the leader). Curses from behind the rest: a warning pose that shows over the heads of a pack.
6. STONE GUARDIAN. A seated statue AMONG OTHERS: a row of three to five before the painted wall, one of whom wakes. 3,200 life times `TOUGH`.
   Today one stand-in waits by the gold door (pack `guardian`, `guard`: woken when passed, leaned on, or alone); it moves to a row when the
   rows are built. The rows' places are data: `WAYS[..].statues` in `src/art/pyramid_floor.ts`, and `statues` in each laying's `floor.json`:
   `name` (its room), `wall` (`y`: the wall runs along x and he faces down-left; `x`: the other), `at` (the wall's line), `from`, `to` (ten
   tiles of it), `seats` (five middles along it, two tiles apart; for three take the 1st, 3rd, 5th), `deep` 2 (the thrones' own room; no
   sleeper is put there), `free` 4 (floor before them with no jar, chest, stump, mirror, blade or plate; packs may stand on it).

   | laying | room | wall | from, to |
   |---|---|---|---|
   | first | second hall | y 46 | x 62 to 72 |
   | first | tomb | y 91 | x 21 to 31 |
   | first | last hall | x 94 | y 92 to 102 |
   | second | first hall | y 34 | x 24 to 34 |
   | second | second hall | y 63 | x 76 to 86 |
   | second | last hall | x 24 | y 111 to 121 |
   | third | first hall | y 33 | x 67 to 77 |
   | third | second hall | y 64 | x 19 to 29 |
   | third | tomb | y 13 | x 77 to 87 |

   `statues.png`: the seated figure of `art/desert-pyramid-monsters` stood five times in the first of these, its floor point on the seat,
   one tile out from the wall: five fill the ten tiles, thrones touching; three or four leave the paint showing between them.

   The wall behind is tall and painted, and nobody painted there steps down. `tests/pyramid_floor.test.ts` holds all of this. What sits there
   must also be blocked in `walk` when it is built.

THE PIT (second laying): whoever is thrown over its edge by any throw of the game's (`monster.gd` `throw_from`) is gone; it falls in the picture
it had, so none needs a new one. Never a boss, nor the guardian (`qgolem` today: `over_edge` in `pyramid_floor.gd`; give his own kind there).

THE FIRST LESSON: the pack named by `bait` waits where the first mirror's first notch throws the sun; it wakes only burning, or at 3.4 tiles.

The painted archers on the walls are not monsters: they shoot from the paint and cannot be killed.
