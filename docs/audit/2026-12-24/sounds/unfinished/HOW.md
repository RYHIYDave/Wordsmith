# The Unfinished: his stone sounds

The owner has heard and approved them (24 Dec 2026). The game takes them by name without a line of code: copy every `unfinished_*.mp3` of this folder into `godot/assets/sound/`, import, and his stand-ins fall silent. Four names more than the table: `dig` (his fingers under the paving), `knee`, `stomp`, `hop`; they carry their level too. His VOICE (roar, pain, end, his lines) stays the game's own, at the levels of the table. What has no file stays silent: plough, struck, stuck, caught, take, set.

In his hall the hero's steps lie 7 dB lower and the place 2 dB lower, as the table says; do that only if it takes one line in his fight's script, and only while he is awake.

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `unfinished_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| he: his eyes open in the wall (no sound yet) | unfinished_wake | 1 | unfinished_wake_1 +0.0 dB |
| he: the wall cracks round him (no sound yet) | unfinished_crack | 4 | unfinished_crack_1 +0.0 dB (1 times); unfinished_crack_2 +0.0 dB (1 times); unfinished_crack_3 +0.0 dB (1 times); unfinished_crack_4 +0.0 dB (1 times) |
| he (unfinished_m2_1) | unfinished_m2_1 | 1 | (the same) +1.0 dB |
| he: he bursts out of the wall | unfinished_burst | 1 | unfinished_burst_1 +0.0 dB |
| he: his step (no sound yet) | unfinished_step | 17 | unfinished_step_1 +0.0 dB (5 times); unfinished_step_2 +0.0 dB (4 times); unfinished_step_3 +0.0 dB (4 times); unfinished_step_4 +0.0 dB (4 times) |
| he: his fist comes down before the hole | unfinished_land | 1 | unfinished_land_1 +0.0 dB |
| he: he roars | unfinished_roar | 4 | (the same, low-pass 3000 Hz) -1.0 dB |
| the hero's steps | step_gravel | 127 | (the same, low-pass 3500 Hz) -7.0 dB |
| he (unfinished_2_2) | unfinished_2_2 | 1 | (the same) +1.0 dB |
| he: both hands go up (no sound yet) | unfinished_hands_up | 2 | unfinished_hands_up_1 at +0.05 s +0.0 dB |
| the hero, his blows and what they do | dodge | 11 | (the same, low-pass 4500 Hz) -2.0 dB |
| the hero, his blows and what they do | lunge | 11 | (the same, low-pass 4200 Hz) -3.0 dB |
| he: both hands come down | unfinished_hands | 2 | unfinished_hands_1 +0.0 dB (1 times); unfinished_hands_2 +0.0 dB (1 times) |
| he: the lines of rock come (no sound yet) | unfinished_rocks | 2 | unfinished_rocks_1 at +0.35 s +0.0 dB |
| the hero, his blows and what they do | slam | 10 | (the same, low-pass 2200 Hz) -4.0 dB |
| he: a rock breaks | unfinished_rock | 15 | unfinished_rock_1 +0.0 dB (5 times); unfinished_rock_2 +0.0 dB (5 times); unfinished_rock_3 +0.0 dB (5 times) |
| he: the backhand drawn back (no sound yet) | unfinished_back_up | 8 | unfinished_back_up_1 at +0.05 s +0.0 dB |
| he: the backhand goes | unfinished_back | 8 | unfinished_back_1 +0.0 dB (3 times); unfinished_back_2 +0.0 dB (3 times); unfinished_back_3 +0.0 dB (2 times) |
| the hero, his blows and what they do | swing | 45 | (the same, low-pass 4200 Hz) -3.0 dB |
| the place | amb_f6 | 3 | (the same) -2.0 dB |
| he: the block torn out | unfinished_rip | 4 | unfinished_rip_1 at -0.02 s +0.0 dB |
| the hero, his blows and what they do | hit | 42 | (the same, low-pass 4500 Hz) -2.0 dB |
| he: the block thrown | unfinished_throw | 3 | unfinished_throw_1 at -0.25 s +0.0 dB |
| he: the block comes down | unfinished_block | 2 | unfinished_block_1 +0.0 dB (1 times); unfinished_block_2 +0.0 dB (1 times) |
| he: he pushes it (no sound yet) | unfinished_shove | 1 | unfinished_shove_1 at -0.02 s +0.0 dB |
| he: into the cliff | unfinished_crash | 1 | unfinished_crash_1 +0.0 dB |
| he: he sits there (no sound yet) | unfinished_dazed | 1 | unfinished_dazed_1 at +1.30 s +0.0 dB |
| he: rock breaks off him | unfinished_breaks | 3 | unfinished_breaks_1 +0.0 dB (2 times); unfinished_breaks_2 +0.0 dB (1 times) |
| the hero, his blows and what they do | crit | 2 | (the same, low-pass 4500 Hz) -2.0 dB |
| he (unfinished_2_1) | unfinished_2_1 | 1 | (the same) +1.0 dB |
| he: he cries out | unfinished_pain | 3 | (the same, low-pass 2800 Hz) -3.0 dB |
| he: a rock breaks (its stand-in was not heard) | unfinished_rock | 1 | unfinished_rock_1 +0.0 dB |
| he (swing) | swing | 2 | (the same, low-pass 4200 Hz) -3.0 dB |
| he (unfinished_0_2) | unfinished_0_2 | 2 | (the same) +1.0 dB |
| he: his fingers go under the paving | unfinished_dig | 1 | unfinished_crack_1 -4.4 dB |
| he: the slab tips up (no sound yet) | unfinished_heave | 1 | unfinished_heave_1 at -0.15 s +0.0 dB |
| he: it falls back | unfinished_slab | 1 | unfinished_slab_1 +0.0 dB |
| he: he pulls his hand free (no sound yet) | unfinished_free | 4 | unfinished_free_1 +0.0 dB (2 times); unfinished_free_2 +0.0 dB (2 times) |
| he (unfinished_1_1) | unfinished_1_1 | 1 | (the same) +1.0 dB |
| he: his knee goes up (no sound yet) | unfinished_knee | 1 | unfinished_back_up_1 -3.1 dB |
| he: he stamps | unfinished_stomp | 1 | unfinished_land_1 +0.0 dB |
| he: a block comes down again | unfinished_hop | 1 | unfinished_block_1 -4.4 dB |
| he: a block comes down again (its stand-in was not heard) | unfinished_hop | 1 | OUT |
| he: he lifts it (no sound yet) | unfinished_lift | 1 | unfinished_lift_1 at -0.10 s +0.0 dB |
| he: he sets it down | unfinished_set_down | 1 | unfinished_set_down_1 +0.0 dB |
| he: the straight hand goes in | unfinished_hand | 9 | unfinished_hand_1 +0.0 dB (3 times); unfinished_hand_2 +0.0 dB (3 times); unfinished_hand_3 +0.0 dB (3 times) |
| he (unfinished_0_1) | unfinished_0_1 | 1 | (the same) +1.0 dB |
| he: the block comes down (its stand-in was not heard) | unfinished_block | 1 | unfinished_block_2 +0.0 dB |
| he: his end: the last blow | unfinished_end | 1 | (the same, low-pass 3000 Hz) -1.0 dB |
| the hero, his blows and what they do | rare | 1 | (the same, low-pass 4500 Hz) -2.0 dB |
| he: his end: he turns away (no sound yet) | unfinished_turns | 1 | unfinished_turns_1 +0.0 dB |
| he: his end: he climbs into his hole (no sound yet) | unfinished_climb | 2 | unfinished_climb_1 +0.0 dB (1 times); unfinished_climb_1 -1.9 dB (1 times) |
| he: his end: he stands in his hole (no sound yet) | unfinished_goes | 1 | unfinished_goes_1 at +0.20 s +0.0 dB |
| he: his end: his eyes go out (no sound yet) | unfinished_eyes_out | 1 | unfinished_eyes_out_1 +0.0 dB |
