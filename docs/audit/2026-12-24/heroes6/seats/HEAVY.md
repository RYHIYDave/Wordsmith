# What the heavy moments cost

`--only=heroes6 --cls=<hero> --part=heavy`, in a window, one run at a time, on a computer with no graphics card: so the milliseconds are the game's own work (from a frame's start to its
drawing), not a phone's and not the drawing's. They are to be read beside each other. Forty of the floor's plain ones stand round the hero, held still.

| who | moment | work of a frame, ms: middle (worst) | draw calls: middle (most) | pictures held, MB | other memory, MB |
|---|---|---|---|---|---|
| Warrior | alone | 10.6 (23.5) | 83 (83) | 297 | 587 |
| Warrior | forty round him | 17.8 (34.9) | 112 (114) | 297 | 589 |
| Warrior | his hold among them | 21.1 (31.6) | 116 (125) | 297 | 589 |
| Necromancer | alone | 9.7 (23.7) | 97 (97) | 275 | 582 |
| Necromancer | forty round her | 18.1 (34.6) | 133 (135) | 275 | 584 |
| Necromancer | and all her dead about her (seven) | 17.1 (31.4) | 140 (140) | 276 | 585 |
| Necromancer | her dead sent and bursting | 20.2 (31.8) | 137 (145) | 201 | 585 |
| Cannoneer | alone | 10.9 (20.6) | 98 (98) | 224 | 578 |
| Cannoneer | forty round him | 18.0 (27.2) | 134 (136) | 224 | 581 |
| Cannoneer | the Big One, third step, among them | 17.6 (35.5) | 137 (141) | 230 | 582 |

Neither costs more than the Warrior's own hold in the same crowd. It is the crowd that costs (some 8 ms), not the hero: her seven dead add 7 draw calls and 1 MB, the greatest blast 3 draw calls and 6 MB.
The pictures held go up and down with what the game lets go of (201 to 297), so only the steps within one hero's rows say something. NOT MEASURED: a phone.
