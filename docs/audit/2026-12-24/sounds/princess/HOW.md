# The Princess's own sounds

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `pswan_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero | step_earth | 138 | (the same) -2.0 dB |
| the first neck goes up | pswan_neck | 1 | (the same, low-pass 3500 Hz) -1.0 dB |
| the largest heap opens | pswan_open | 1 | pswan_open_1 +0.0 dB |
| all eleven hiss at once | pswan_all | 1 | pswan_all_1 +0.0 dB |
| up they go | pswan_allup | 1 | pswan_allup_1 +0.0 dB |
| a wing strikes him | pswan_wing | 9 | pswan_wing_1 +0.0 dB (5 times); pswan_wing_2 +0.0 dB (4 times) |
| the hero | swing | 65 | (the same) -3.0 dB |
| the hero | crit | 9 | (the same, low-pass 5000 Hz) -3.0 dB |
| the hero | power | 115 | (the same, low-pass 3500 Hz) -7.0 dB (82 times); OUT (33 times) |
| a bird called to be her spear hisses | pswan_hiss | 4 | pswan_hiss_1 +0.0 dB |
| the spear flies | pswan_dart | 4 | (the same, low-pass 3500 Hz) -1.0 dB |
| her ring rears up round her | pswan_rear | 1 | (the same, low-pass 3500 Hz) -1.0 dB |
| her ring bursts | pswan_burst | 1 | (the same, low-pass 3500 Hz) -1.0 dB |
| the hero | whirl | 56 | (the same, low-pass 3500 Hz) -4.0 dB |
| she is struck: feathers | pswan_struck | 25 | (the same, low-pass 3500 Hz) -1.0 dB |
| the hero | hit | 56 | (the same) -1.0 dB |
| a bird goes down | pswan_down | 10 | pswan_down_1 +0.0 dB (5 times); pswan_down_2 +0.0 dB (5 times) |
| the flock runs and takes off | pswan_off | 1 | (the same, low-pass 3500 Hz) -1.0 dB |
| the wind over the grass, before the arrowhead | pswan_wind | 1 | pswan_wind_1 +0.0 dB |
| the arrowhead goes through | pswan_vee | 1 | pswan_vee_1 at -0.12 s +0.0 dB |
| the ghost horse's hooves come down | slam | 30 | pswan_hoof_1 +0.0 dB (10 times); pswan_hoof_2 +0.0 dB (10 times); pswan_hoof_3 +0.0 dB (10 times) |
| they lift her | pswan_lift | 1 | pswan_lift_1 +0.0 dB |
| she swings low | pswan_swing | 2 | (the same, low-pass 3500 Hz) -1.0 dB |
| she comes down hard | pswan_fall | 1 | (the same, low-pass 3500 Hz) -1.0 dB |
| the lamps go out | pswan_hush | 1 | (the same, low-pass 3500 Hz) -1.0 dB |
| all their heads turn | pswan_heads | 1 | (the same, low-pass 3500 Hz) -1.0 dB |
| she bursts up | pswan_rise | 1 | (the same, low-pass 3500 Hz) -1.0 dB |
| her end | pswan_mourn | 1 | pswan_mourn_1 +0.0 dB |
| the loot | rare | 1 | (the same, low-pass 3500 Hz) -2.0 dB |
| the hero | warrior_24 | 1 | (the same) +0.0 dB |
| the hero | pickup | 1 | (the same) +0.0 dB |

## Notes

Every piece is feathers, breath, grass and air. With a file of its own a name's borrowed decibels and pitch go to 0 and 1.
- `pswan_all_1` (1.1 s) swells and is cut off hard: the wings going up (`pswan_allup_1`) must start on its last hundredth.
- `pswan_wind_1` comes from one side and passes: begin it as the first grass bends; `pswan_vee_1` 0.12 s before the first bird is over him.
- `pswan_hoof_1..3` are new names for the ghost horse: soft hooves on grass, thirty of them in a fight, in place of the game's `slam`, which made him sound like stone.
- `pswan_mourn_1` is the only thing heard at her end, once; keep everything else 6 dB lower while it dies away (2 s).
- Still borrowed, and good enough: neck, dart, rear, burst, off, struck, swing, fall, hush, heads, rise. The hero's own `power` and `whirl` are heard at most every 0.45 s and softer in her fight, as in the others.
- For the eleven on the way through the garden (floor 16's own flight, now f11_pigeons and gust): use `pswan_allup_1` there too, 4 dB softer.
