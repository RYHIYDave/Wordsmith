# One floor is one run: the quests and scenes it touches

None is cut and none is moved. For each: what it needs today, and what happens to it with `ONE_FLOOR` on (1 or 2: the same).
Paths are under `godot/scripts/`; line numbers are of the commit this file came in with, and may have moved a little since.

## Those that change

| What | Where | Today | With the switch on |
|---|---|---|---|
| The first ride up in the town's cage | `town_cage_ride.gd:84` `arrive`, `ways.gd` `_go` ("shaft") | Taking floor 5's cage up plays its film, and the cage stands in town from then on | A: the waypoint lies in the cage and he comes up in it, its film with it. B: he comes home by the light, the film never plays and no cage stands in town. The morning after floor 5 still comes (`main.gd` `go_home`) |
| The gate dropping behind him, from floor 10 | `city_gate.gd:207` `play_drop`, `:447` `arrive` | Plays the first time he walks in from the Fen | A: the waypoint lies on the causeway and he walks in as today, the film with it. B: he comes by the light, and the gate is simply down. The Order's banner still falls (floor 11), and the spout, oven and shutters (12 to 14) still come |
| The gate down the mountain, unbarred | `town.gd` `_do("meld")` | The Meldstone handed in opens the way to floor 6 | The hand-in and its film are as they were, but the waypoint already leads to 6 once floor 5 is beaten: a hero may go down with the Meldstone still in his hand, and the gate stays barred, its scene waiting, till he hands it in |
| The Mystic's feather, then the ward-stone's three pieces | `act1/quest610.gd:228` `mystic_due`, `:376` `wants_piece` | The pieces fall on floor 9 only if the feather was handed in before | He is in town after 7 and after 8, so there are two chances. If he hands it in only after floor 9, the pieces are gone for good, for floor 9 is not come back to. The pillars on 10 can still be broken by blows |
| Floor 9's pieces still carried by a living foe | `quest_guard.gd` `refuse` | The way on is held; the waypoint home never is | The waypoint home is the way on, so it is held till the foe falls. This goes against the rule "the waypoint home is never held", in this one case only |
| The two bottled voices on floor 12 | `act2/quest1115.gd:134` `jar_due`, `act3/quest1620.gd:276` | Lying there until found, floor 12 come back to by the waypoint while it is his deepest | Once the boss is dead, whatever still lies comes to him by itself (as on floors 10 and 15 today), so neither can be missed |
| The songbird, floors 17 to 20 | `act3/quest1620.gd:183` `bird_due`, `:298` `tower_shut` | The Quiet Tower opens only to the mended bird | The same: floor 19 beaten, the way down stays at 19 until the armourer has mended the bird, then leads to 20 |
| "Take the waypoint back to town." | `guide.gd` `_speak`, `quest_text.speakBack` | Said on a floor when he carries something back | Held back, with its "Return to ..." over it, until the waypoint home is awake; then said as today |

## Those that need town between floors, and now get it by themselves

The master rune-stone (floor 1, `loot.gd` `_search_body`), the armourer's furnace (3, `loot.gd:2803` `armourer_due`), the Meldstone (5),
the Queen's feather (7), the muster roll (6 to 10, `act1/quest610.gd:248` `roll_due`), the Crier's voice and the three pages (12, then
13 to 15), the stolen clapper (11 to 15, `act2/quest1115.gd:145`), the whole court (`act3/quest1620.gd:194`). He is home after every floor.

## Those played on a floor, untouched

The Queen's eyrie (7: the light home does not take him while the scene plays), the furnace (3), the temple's keys (5), the obelisks (10),
the knight-captain (19), the song against the Moth (20), the ending's card and endless mode's opening after 20.
