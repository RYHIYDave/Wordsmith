# THE PHYSICIAN'S PATIENTS GET OUT OF BED (floor 14)

`out_of_bed.jpg` one who wakes as the Physician's, eight pictures of the running game, twice enlarged; `cut_loose.jpg` one whose straps the hero cuts. (check_physician_fight.gd `--what=rises`,
tools/physician_rises_strip.py)

What was wrong: he was set down half a tile beside the bed's middle, and that is still the bed's own solid; from inside a solid nobody takes a step. What it is now (act2/ph_hall.gd `way_out`,
act2/patient.gd): his sheet flies off over the bed's foot; he sits up, swings his legs over the side and stands, as he has always been painted, in 1.0 s (0.7 s when cut loose); he comes to stand
beside the bed on a place looked at beforehand: a body fits there and there is a way from it to the hero. Over which side: the one from which his way leads off from the bed, not back round it.
Struck while he gets up he is not brought down before he stands (as every patient). The one cut loose no longer runs through beds and walls.

## Proved (`--what=beds`): the hero and the Physician at chance places of the hall, the hero 3.5 tiles or more from the bed; more than two tiles from it after 4 s

| hall | bed | wakes | nearest | cut loose | nearest |
|---|---|---|---|---|---|
| new (floor 14 anew) | 1 | 20 of 20 | 2.57 | 20 of 20 | 11.28 |
| | 2 | 20 of 20 | 2.40 | 20 of 20 | 11.28 |
| | 3 | 20 of 20 | 2.40 | 20 of 20 | 10.95 |
| | 4, on wheels (nobody ever lies in it) | 20 of 20 | 2.32 | 20 of 20 | 10.26 |
| today's | 1 | 20 of 20 | 2.07 | 20 of 20 | 10.59 |
| | 2 | 20 of 20 | 2.31 | 20 of 20 | 9.62 |
| | 3 | 20 of 20 | 2.50 | 20 of 20 | 10.12 |
| | 4, on wheels | 20 of 20 | 2.30 | 20 of 20 | 9.10 |

320 of 320; on free floor as they stood up 320 of 320. In whole fights besides (the far film's, run five times without a picture): each who lived for 4 s was 2.2 to 4.1 tiles from his bed.

## Other places where one called up can stand inside a solid (only named, nothing changed)

1. **THE CROWDS on floor 14 (horde.gd `_spot`, "beds", line 1108): the same fault.** They come out of the ward beds and are left where one lies, which is blocked floor. Tried at each of the 60 ward beds:
   0 of 60 had come away after 5 s, and at 58 of the 60 places the game would send one out of a bed. Half a step further on (as the floor's own patients rise) a body fits at 45 of the 60.
2. **A monster that rises again with a second beside it (foe_meldshigh.gd lines 602 and 610, `bloodharvest`, `revenants`):** the second is set 0.6 tiles to the side without a look at what is there;
   beside a wall it is in the wall. Read, not tried.
3. **The Warden's prisoners (act1/warden_anew.gd `_let_out`, line 503):** twelve places before the cell door are looked at; if none is free the last is taken all the same. Read, not tried; it needs a door
   that is blocked for three tiles.

Looked at and in order: the floor's own 11 patients in bed (11 of 11 free where they stand once risen), the Glass Queen's reflections (12 of 12 pier glasses free before them), the Foreman's golems, the Crier's
pools, what the bells call, those who split (all look first).
