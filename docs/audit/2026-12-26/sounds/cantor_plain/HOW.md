# The Cantor: the five sounds he still borrowed, 26 December

Made by script, no paid service, nobody has heard them yet (measured only). Put them into `godot/assets/sound/`; play them at 0 dB. Three names are
in the table OWN of `act1/cantor_fight.gd` already and play by themselves once the files are there; `wall` and `voice_gone` have to be added to it.

| name | when | seconds | takes |
|---|---|---|---|
| cantor_whirl | ONE turn of the bell round him: loudest in its middle, a hum of bronze in the air; one a turn, the pitch may climb by up to 1.15 with the turns | 0.80 | 3 |
| cantor_ram | the staff rammed into the sand before the rings | 0.53 | 2 |
| cantor_fills | THE LAST NOTE: eight pipes fill one after the other, low to high, and hold; starts with the move, ends just before the note bursts at 2.40 | 2.36 | 1 |
| cantor_wall | his voice meets the canyon's wall and stones break off it (was ledge_crumble) | 0.85 | 2 |
| cantor_voice_gone | one of the four singers is silenced, two pipes go dark (was choir_silent; the four pitches of NOTES may stay) | 0.85 | 2 |

HELPERS 14: at most 1.2 sounds a second in the mean; where two fall together the deeper one plays.

- `cantor_ridge_1`, `_2` (1.25 s): a ridge of sand runs out over the floor, leaves with a push, thins and lies down. One for each ring of his, at -4 dB beside the bell; not for the singers' rings if three are out at once. Low and soft (centre about 500 Hz).
