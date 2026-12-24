# THE CRIER'S SOUNDS

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `cf_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero and the rest | step_stone | 102 | (the same) -4.0 dB |
| the Crier | cf_breath | 4 | cf_breath_1 +0.0 dB (1 times); cf_breath_cut_1 +0.0 dB (3 times) |
| the hero and the rest | swing | 71 | (the same) -2.0 dB |
| the Crier | cf_bell_tick | 16 | cf_bell_tick_1 +0.0 dB (6 times); cf_bell_tick_2 +0.0 dB (5 times); cf_bell_tick_3 +0.0 dB (5 times) |
| the Crier | cf_bell_struck | 1 | cf_bell_struck_1 +0.0 dB |
| the hero and the rest | hit | 69 | (the same) -2.0 dB |
| the Crier | cf_swing | 9 | cf_swing_1 at -0.12 s +0.0 dB |
| the Crier | cf_club | 9 | cf_club_1 +0.0 dB |
| the Crier | cf_toll_up | 9 | cf_toll_up_1 +0.0 dB |
| the Crier | cf_heave | 3 | cf_heave_1 +0.0 dB |
| the Crier | cf_bell_down | 3 | cf_bell_down_1 +0.0 dB |
| the Crier | cf_bell_inside | 5 | cf_bell_inside_1 +0.0 dB |
| the Crier | cf_bell_breaks | 1 | cf_bell_breaks_1 +0.0 dB |
| the Crier | cf_dent | 3 | cf_dent_1 +0.0 dB |
| the Crier | cf_silence_ends | 3 | cf_silence_ends_1 +0.0 dB |
| the Crier | cf_hum | 1 | cf_hum_1 +0.0 dB |
| the Crier | cf_tossed | 4 | cf_tossed_1 +0.0 dB |
| the Crier | cf_roll | 2 | cf_roll_1 +0.0 dB |
| the Crier | cf_tread | 4 | cf_tread_1 +0.0 dB |
| the Crier | cf_slip | 2 | cf_slip_1 +0.0 dB |
| the Crier | cf_on_bell | 2 | cf_on_bell_1 +0.0 dB |
| the hero and the rest | dodge | 2 | (the same) +0.0 dB |
| the hero and the rest | lunge | 2 | (the same) +0.0 dB |
| the hero and the rest | slam | 2 | (the same) +0.0 dB |
| the Crier | cf_beat | 4 | cf_beat_1 +0.0 dB (2 times); cf_beat_2 +0.0 dB (2 times) |
| the hero and the rest | crit | 1 | (the same, low-pass 5000 Hz) -3.0 dB |
| the hero and the rest | rare | 1 | (the same) +0.0 dB |
| the Crier | cf_end_pours | 1 | cf_end_pours_1 +0.0 dB |
| the hero and the rest | pickup | 1 | (the same) +0.0 dB |
| the Crier | cf_end_bell | 1 | cf_end_bell_1 +0.0 dB |
| the Crier | cf_end_voice | 1 | (the same, low-pass 3200 Hz) -1.0 dB |
| the hero and the rest | word | 1 | (the same) +0.0 dB |

`cf_breath_cut_1.mp3` is the same breath broken off after 0.56 s: when his trumpet is dented while he breathes in, the breath must STOP at that moment (stop the player with a fade of 0.02 s, then the cut one is not needed). `cf_swing` begins 0.12 s before its old time. `cf_toll_under` and `cf_rung` did not sound in the film: use `cf_hum_1` at +4 dB for the first and `cf_bell_struck_1` for the second. While his silence holds nothing of the fight may sound, as you have it.
