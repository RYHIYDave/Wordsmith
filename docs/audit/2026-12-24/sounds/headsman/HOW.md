# THE HEADSMAN'S NEW SOUNDS: HOW THEY ARE LAID

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `headsman_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero's step | step_stone | 87 | (the same) -5.0 dB |
| his line | headsman_0_1 | 2 | (the same) +0.0 dB |
| the hero: land strike | swing | 43 | (the same) -1.0 dB |
| the hero: strike | hit | 42 | (the same) -1.0 dB |
| the hero: begin lunge | dodge | 9 | (the same) -1.0 dB |
| the hero: begin lunge | lunge | 9 | (the same) -1.0 dB |
| his stroke: the blade goes through the air | atkSteel | 15 | headsman_swing1 at -0.06 s +0.0 dB (8 times); headsman_swing2 at -0.06 s +0.0 dB (7 times) |
| the hero: fly | slam | 9 | (the same) -3.0 dB |
| the hero: blast | hit | 9 | (the same) -1.0 dB |
| he springs up on the wall | lunge | 3 | (the same, low-pass 2400 Hz) -1.0 dB |
| he leaps from the wall | gust | 3 | (the same, low-pass 2400 Hz) -1.0 dB |
| his leap: the blow | explode | 3 | headsman_stone +0.0 dB |
| his line | headsman_1_2 | 1 | (the same) +0.0 dB |
| he kicks the basket over | break_wood | 2 | headsman_basket +0.0 dB |
| a head: it bites | atkBite | 10 | headsman_teeth +0.0 dB |
| his dart to the side | lunge | 3 | (the same, low-pass 2400 Hz) -1.0 dB |
| the hero: hit monster | crit | 2 | (the same) -1.0 dB |
| the hero: hurt by | hurt | 2 | (the same) -1.0 dB |
| the hero: hurt by | swing | 3 | (the same) -1.0 dB |
| his line | headsman_2_1 | 1 | (the same) +0.0 dB |
| his edge breaks on the stone | shatter | 1 | headsman_chip at +0.05 s +0.0 dB |
| he springs to his block | lunge | 1 | (the same, low-pass 2400 Hz) -1.0 dB |
| he hones | headsman_hone | 4 | (the same, low-pass 3000 Hz) -2.0 dB |
| (-) | amb_f2 | 2 | (the same) -1.0 dB |
| his edge is white again | notch | 1 | (the same, low-pass 3000 Hz) -3.0 dB |
| his line | headsman_1_1 | 1 | (the same) +0.0 dB |
| his axe goes into wood | break_wood | 1 | headsman_beam +0.0 dB |
| at the height of your neck: the stroke goes round | gust | 1 | headsman_neck at -0.42 s +0.0 dB + headsman_cry at -0.55 s -1.9 dB |
| the great gallows comes down | slab_quake | 1 | headsman_gallows at -0.40 s +0.0 dB + headsman_pain at +0.35 s +0.0 dB |
| he takes up his axe from under the beam | atkShield | 1 | (the same, low-pass 1600 Hz) -6.0 dB |
| he throws his axe | whirl | 1 | headsman_round at -0.05 s +0.0 dB |
| his bare hand strikes | punchWhoosh | 1 | (the same, low-pass 2400 Hz) -1.0 dB |
| he misses his axe | punchWhoosh | 1 | (the same, low-pass 2400 Hz) -1.0 dB + headsman_spit at +0.35 s +0.0 dB |
| his axe goes into the gallows post | atkShield | 1 | headsman_beam +0.0 dB |
| he tears his axe out of the post | break_wood | 1 | headsman_tear at -0.20 s +0.0 dB |
| he falls | monster_die | 1 | headsman_death at -0.10 s +0.0 dB + headsman_coat at +1.15 s +0.0 dB |
| the hero: word | rare | 1 | OUT |
| (doors.gd:_raise) | gate_rise | 1 | (the same, low-pass 1500 Hz) -6.0 dB |
| (solid_place.gd:_step_stair) | slam | 8 | (the same, low-pass 900 Hz) -10.0 dB (1 times); OUT (7 times) |
| (loot.gd:_process) | pickup | 1 | (the same) -1.0 dB |
| (loot.gd:_process) | gold | 1 | (the same) -1.0 dB |
