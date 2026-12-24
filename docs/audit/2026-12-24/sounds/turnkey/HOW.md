# THE TURNKEY'S SOUNDS

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `turnkey_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| hero and game | step_stone | 100 | (the same) -4.0 dB |
| helpers | bones_aggro | 1 | (the same, low-pass 3600 Hz) -3.0 dB |
| turnkey | hushed_aggro | 1 | turnkey_cry_1 +0.0 dB |
| turnkey | f3_ball | 4 | (the same, low-pass 2000 Hz) -2.0 dB (3 times); turnkey_keysdown_1 +0.0 dB (1 times) |
| hero and game | swing | 39 | (the same) -2.0 dB |
| helpers | bones_hurt | 1 | (the same, low-pass 3600 Hz) -3.0 dB |
| hero and game | hit | 35 | (the same) -2.0 dB |
| helpers | atkBones | 3 | (the same, low-pass 3600 Hz) -3.0 dB |
| turnkey | whirl | 4 | turnkey_swing_1 at -0.12 s +0.0 dB |
| turnkey | gate_fall | 2 | (the same, low-pass 2000 Hz) -2.0 dB |
| helpers | bones_death | 1 | (the same, low-pass 3600 Hz) -3.0 dB |
| hero and game | pickup | 1 | (the same) +0.0 dB |
| turnkey | golem_hammer | 3 | turnkey_keyblow_1 +0.0 dB (2 times); turnkey_keyblow_2 +0.0 dB (1 times) |
| helpers | monster_die | 1 | (the same) +0.0 dB |
| hero and game | gold | 3 | (the same) +0.0 dB |
| turnkey | ledge_crumble | 2 | (the same, low-pass 2000 Hz) -2.0 dB |
| turnkey | foe_lunge | 18 | turnkey_lunge_1 at -0.05 s +0.0 dB (9 times); turnkey_lunge_2 at -0.05 s +0.0 dB (9 times) |
| turnkey | explode | 3 | turnkey_deepturn_1 +0.0 dB |
| turnkey | sealed_door | 3 | turnkey_lockturn_1 +0.0 dB |
| turnkey | portcullis | 4 | turnkey_bars_1 +0.0 dB |
| turnkey | atkSteel | 2 | (the same, low-pass 2000 Hz) -2.0 dB |
| turnkey | hushed_hurt | 1 | turnkey_hurt_1 +0.0 dB |
| hero and game | amb_f2 | 2 | (the same) +0.0 dB |
| hero and game | crit | 1 | (the same, low-pass 5000 Hz) -3.0 dB |
| hero and game | hurt | 3 | (the same) +0.0 dB |
| turnkey | hushed_death | 1 | turnkey_end_1 +0.0 dB |
| turnkey | bell_muffled | 1 | (the same) +0.0 dB |

THE NAMES THE CODE ALREADY ASKS FOR (turnkey_keysdown, _lockturn, _bars, _cry, _end, _snap, _open) are those of these files. New beside them: `turnkey_deepturn_1` (the great key turned in the floor, in place of `explode`), `turnkey_keyblow_1/2` (his key comes down, in place of `golem_hammer`), `turnkey_swing_1` (the key goes round, in place of `whirl`; it begins 0.12 s earlier), `turnkey_lunge_1/2` (in place of `foe_lunge`), `turnkey_hurt_1` (in place of `hushed_hurt`). `turnkey_snap_1` and `turnkey_open_1` are the padlock closing on the hero and springing open: they are in the padlock's film, not in this one.
