# The Queen of Glass's own sounds

`as_heard.m4a` is the whole track of her film (floor 18 has no music yet), as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `gqueen_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| his | spirit_aggro | 1 | OUT |
| his | atkSpirit | 1 | (the same) -1.0 dB |
| his | power | 2 | (the same) -1.0 dB |
| hers | boss_roar | 2 | OUT |
| his | step_carpet | 151 | (the same) -3.0 dB |
| his | swing | 42 | (the same) -3.0 dB |
| his | hit | 33 | (the same) -2.0 dB |
| hers | gqueen_comb | 23 | gqueen_comb_1 at -0.17 s +0.0 dB |
| hers | gqueen_furrow | 23 | gqueen_furrow_1 +0.0 dB (8 times); gqueen_furrow_2 +0.0 dB (8 times); gqueen_furrow_3 +0.0 dB (7 times) |
| hers | gqueen_freeze | 5 | gqueen_freeze_1 +0.0 dB |
| hers | gqueen_flight | 5 | gqueen_flight_1 +0.0 dB |
| hers | gqueen_glass_in | 10 | gqueen_glass_in_1 -4.4 dB (3 times); gqueen_glass_in_1 +0.0 dB (7 times) |
| hers | gqueen_pawn | 18 | gqueen_pawn_1 +0.0 dB (6 times); gqueen_pawn_2 +0.0 dB (6 times); gqueen_pawn_3 +0.0 dB (6 times) |
| his | crit | 1 | (the same, low-pass 5000 Hz) -3.0 dB |
| hers | gqueen_shatter | 12 | gqueen_shatter_1 -4.2 dB (2 times); gqueen_shatter_2 -4.2 dB (3 times); gqueen_shatter_3 -4.2 dB (3 times); gqueen_shatter_1 +0.0 dB (2 times); gqueen_shatter_2 +0.0 dB (1 times); OUT (1 times) |
| his | hurt | 5 | (the same) -1.0 dB |
| hers | gqueen_beam | 3 | gqueen_beam_1 +0.0 dB |
| hers | gqueen_fall | 2 | gqueen_fall_1 +0.0 dB |
| his | hex_flare | 6 | (the same) -1.0 dB |
| hers | gqueen_swing | 2 | gqueen_swing_1 +0.0 dB (1 times); OUT (1 times) |
| his | rare | 1 | OUT |
| his | pickup | 1 | OUT |
| his | gold | 1 | OUT |
| hers | gqueen_end | 1 | gqueen_end_1 +0.0 dB |

## Notes

- `gqueen_comb_1`: a deep rush whose height lies at 0.23 s: start it 0.17 s BEFORE the place where it plays today, so that it runs into the furrow.
- `gqueen_glass_in_1` stops short at 0.80 s with a dull stone: the glass stands. `gqueen_flight_1`: the door shuts at 0.22 s. `gqueen_swing_1`: the blow at 0.44 s.
- `gqueen_end_1` (4.1 s): the crack runs to 1.7 s, silence, both fall to pieces at 2.12 s, single pieces till 4 s. No second shatter on top of it.
- `gqueen_train_1` (her train torn off) and `gqueen_lash_1` (new: the train sweeps round her like a tail, the blow at 0.34 s) are not heard in this film.
- `boss_roar` goes out at both places: she is glass, not a beast. The empty place for her line stays silent.
- The hero in her fight: steps 3 dB softer, swing 3, hit 2.
- Measured as laid: centre 524 Hz, 1.5 in a hundred over 3000 Hz, 48 in a hundred under 250 Hz, -17.3 dB.
