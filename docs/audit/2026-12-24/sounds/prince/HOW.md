# THE PRINCE'S SOUNDS

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `prince_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero: a step | step_carpet | 108 | (the same) -3.0 dB |
| the Prince: the first cut of his three | prince_cut | 15 | prince_cut_1 at -0.10 s +0.0 dB |
| the Prince: he turns, the cloak goes round (the second cut) | prince_turn | 14 | prince_turn_1 at -0.12 s +0.0 dB (7 times); prince_turn_2 at -0.12 s +0.0 dB (7 times) |
| the hero: a dash | dodge | 12 | (the same) +0.0 dB |
| the hero: a dash | lunge | 12 | (the same) +0.0 dB |
| the Prince: his blade meets the hero's | prince_parry | 31 | prince_parry_1 +0.0 dB (11 times); prince_parry_2 +0.0 dB (10 times); prince_parry_3 +0.0 dB (10 times) |
| the Prince: the lunge lands | prince_lunge | 15 | prince_lunge_1 at -0.09 s +0.0 dB |
| the hero: the whirl comes down | slam | 12 | (the same) -4.0 dB |
| the hero: a blow lands | hit | 70 | (the same) -2.0 dB |
| the hero: a swing | swing | 62 | (the same) -2.0 dB |
| the hero: a hard blow lands | crit | 6 | (the same, low-pass 5000 Hz) -2.0 dB |
| the Prince: his line | prince_1_2 | 1 | (the same) +0.0 dB |
| the Prince: he takes the hero into the dance | prince_take | 2 | prince_turn_2 at -0.10 s +0.0 dB |
| the dance: a beat of it, their steps | prince_beat | 6 | prince_beat_1 +0.0 dB |
| the guests: five blades thrust | prince_guests | 2 | prince_guests_1 +0.0 dB |
| the dance: he is run through by his own guests | prince_stuck | 2 | (the same, low-pass 1800 Hz) -4.0 dB |
| the Prince: six of him whirl out | prince_ring | 2 | prince_ring_1 at -0.05 s +0.0 dB |
| the six: an empty suit falls | prince_puff | 2 | prince_puff_1 +0.0 dB |
| the six: one of them struck down | monster_die | 2 | OUT |
| the Prince: down on his knees | prince_down | 5 | prince_down_1 +0.0 dB |
| the clock: its hand is wound up the wall | prince_climb | 2 | prince_climb_1 +0.0 dB |
| the clock: the stroke | prince_clock | 2 | prince_clock_1 +0.0 dB |
| the clock: its hand cuts | prince_hand | 4 | prince_hand_1 at -0.36 s +0.0 dB (2 times); OUT (2 times) |
| the Prince: his line | prince_1_1 | 1 | (the same) +0.0 dB |
| the Prince: he takes his mask off | prince_mask_off | 1 | (the same, low-pass 2400 Hz) -2.0 dB |
| the Prince: his line | prince_m0_1 | 1 | (the same) +0.0 dB |
| the hero: the mask closes on the face | prince_mask_on | 1 | prince_mask_on_1 +0.0 dB |
| the mask comes off again | prince_mask_back | 1 | (the same, low-pass 2400 Hz) -2.0 dB |
| the hero: struck | hurt | 2 | (the same) +0.0 dB |
| the hero: a voice | warrior_grunt | 1 | (the same) +0.0 dB |
| midnight: the mask cracks | prince_crack | 1 | prince_crack_1 +0.0 dB |
| the way on opens | power | 1 | (the same) +0.0 dB |
| midnight: the grey goes out of him | prince_fog | 1 | prince_fog_1 +0.0 dB |
