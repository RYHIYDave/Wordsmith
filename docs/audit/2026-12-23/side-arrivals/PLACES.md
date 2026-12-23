# The four side bosses: where they are, what starts them, what they have

1. STOKER (`stoker.gd`), floor 3, in his own arena of 11 x 11 off a hall three wide (`map.arena`: room, hall, furnace, crank, keeper).
2. He has no opening: he wakes as any monster does, the hero within 9 tiles and seen (`monster.gd` AGGRO). Pictures: `stoker`, 35 sheets.
3. THE FURNACE STANDS IN THE RIGHT FAR WALL in floor3v4_n1, _n2 and _n3, and in the LEFT one in floor3v4 (`alongX` false). In _n1 and _n3
   his hall comes in through the left far wall, where the shadow falls.
4. KEYBEARERS (`keybearers.gd`), floor 5, before the temple's door (`key_gate.gd`; `map.key_gate`: knife, flame, face, mid).
5. They have a meeting already: within 9 tiles both wake together, wait 3.2 s, a line each, "The Keybearers" across the screen; had
   again after a fall while both stand. An arrival has to take that meeting's place, not come on top of it.
6. The door lies to +x in floor5v4, _n2 and _n3, and to +y in _n1 (`face` 0, -1). Pictures: `keyblade`, `keyflame`, 3 sheets each.
7. TROLL CHIEFTAIN (`act1/warchief.gd`), floor 9, in his camp (`map.area("lair")`), a pack of six brutes beside him (floor9_n1). No
   opening: AGGRO. Pictures: `warchief8`, 41 sheets, eight sides, taken in a move at a time.
8. His own spot is close under the camp's near trees in floor9_n1: he and the hero are half behind them. The still finds him a seat further up.
9. MIST WOLF (`act1/mistwolf.gd`), floor 9, in its glade (24 or so tiles across in floor9_n1). No opening: AGGRO. Pictures: `mistwolf`, 30 sheets.
10. None of the four has a gate, so each arrival begins by distance (the stage's `meet`), and none has a file in `boss_cines/` yet.
