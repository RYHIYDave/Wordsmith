# THE PHYSICIAN'S SOUNDS

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `ph_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| his rap: a tap of the needle on the boards | step_wood | 36 | ph_tap_1 +0.0 dB (12 times); ph_tap_2 +0.0 dB (12 times); ph_tap_3 +0.0 dB (12 times) |
| the hero: his blow | swing | 63 | (the same) -2.0 dB |
| the hero: his blow | hit | 58 | (the same) -2.0 dB |
| his rap: it comes down | break_wood | 17 | ph_rap_1 +0.0 dB (6 times); ph_rap_2 +0.0 dB (6 times); ph_rap_3 +0.0 dB (5 times) |
| he speaks | physician_m0_1 | 3 | (the same) +0.0 dB |
| the hero: his step | step_stone | 120 | (the same) -4.0 dB |
| his lens: the light goes on | gust | 3 | ph_lens_1 +0.0 dB |
| his lens: it has found the hero | bell_muffled | 3 | (the same, low-pass 2000 Hz) -2.0 dB |
| a patient's straps cut | rake | 2 | (the same, low-pass 2800 Hz) -1.0 dB |
| his needle: the glass fills | pitch_pour | 3 | ph_fills_1 +0.0 dB |
| his needle: pushed into himself | flesh_tear | 3 | ph_pushed_1 +0.0 dB |
| the hall's air | amb_f14 | 3 | (the same) +0.0 dB |
| the red arm: the blow, boards broken | explode | 5 | ph_redarm_1 +0.0 dB (3 times); ph_redarm_2 +0.0 dB (2 times) |
| he is hurt | order_hurt | 3 | (the same, low-pass 2800 Hz) -1.0 dB |
| the hero: his blow | crit | 5 | (the same, low-pass 5000 Hz) -3.0 dB |
| his needle: struck on the hand, it is the wrong one | break_glass | 1 | (the same, low-pass 4000 Hz) -2.0 dB |
| a patient rises | patient_rise | 1 | (the same, low-pass 2800 Hz) -1.0 dB |
| the ward goes dark, the lamp swings | f3_chains | 1 | (the same, low-pass 2800 Hz) -1.0 dB |
| his bed: the wheels, before it comes | crank_turn | 1 | ph_bedwheels_1 +0.0 dB |
| he speaks | physician_m1_1 | 1 | (the same) +0.0 dB |
| his bed: it runs | f4_cart | 1 | ph_bedruns_1 +0.0 dB |
| his bed: the hero falls in | stagger_hit | 1 | (the same) +0.0 dB |
| the hero rolls off the bed | roll_tumble | 1 | (the same) +0.0 dB |
| the operation: it comes down | slam | 1 | ph_operation_1 +0.0 dB |
| a patient or a guard: patient scream | patient_scream | 3 | (the same, low-pass 3400 Hz) -4.0 dB |
| on all fours: he darts | lunge | 9 | ph_dart_1 at -0.05 s +0.0 dB (5 times); ph_dart_2 at -0.05 s +0.0 dB (4 times) |
| on all fours: the peck lands | jab | 8 | ph_peck_1 +0.0 dB (4 times); ph_peck_2 +0.0 dB (4 times) |
| the hero: his blow | hushed_death | 1 | (the same, low-pass 3400 Hz) -4.0 dB |
| the hero: his blow | warrior_attack | 1 | (the same) +0.0 dB |
| the hero: his blow | hurt | 8 | (the same) +0.0 dB |
| his leeches: the jar opened | vial | 1 | (the same, low-pass 3000 Hz) -2.0 dB |
| his leeches: thrown | swing | 1 | (the same) -2.0 dB |
| a leech bites | leech | 4 | (the same, low-pass 3000 Hz) -2.0 dB |
| the hero: his blow | warrior_grunt | 1 | (the same) +0.0 dB |
| the game: potion | potion | 1 | (the same) +0.0 dB |
| a leech trodden on | colossus_bile_splash | 5 | (the same, low-pass 3000 Hz) -2.0 dB |
| he speaks | physician_m2_1 | 1 | (the same) +0.0 dB |
| the hero: his blow | rare | 1 | (the same) +0.0 dB |
| the game: gold | gold | 1 | (the same) +0.0 dB |
| the game: pickup | pickup | 1 | (the same) +0.0 dB |
| his end: they hold the needle | chain_snap | 1 | (the same, low-pass 2800 Hz) -1.0 dB |
| his end: he falls into his bed | slam | 1 | ph_fallsin_1 +0.0 dB |
| a patient or a guard: warrior 14 | warrior_14 | 1 | (the same) +0.0 dB |
| his end: the sheet over him | gust | 1 | (the same, low-pass 2800 Hz) -1.0 dB |
| his end: the lamp goes out | smoke_puff | 1 | (the same, low-pass 2800 Hz) -1.0 dB |

`ph_bedwall_1` = the bed runs into the wall (it did not happen in this film): put it where the bed stops. The two darts begin 0.05 s before he moves. The taps, raps, darts, pecks and red arms in turn, never the same twice running.
