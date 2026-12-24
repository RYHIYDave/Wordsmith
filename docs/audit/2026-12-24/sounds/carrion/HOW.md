# THE CARRION QUEEN'S SOUNDS

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `cq_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero's steps | step_gravel | 114 | (the same, low-pass 4000 Hz) -3.0 dB |
| her entrance: a wing beats, far off | gust | 1 | (the same, low-pass 3000 Hz) -1.0 dB |
| her entrance: her wings | gust | 3 | (the same, low-pass 3000 Hz) -1.0 dB |
| her entrance: she comes down | explode | 1 | (the same, low-pass 3000 Hz) -1.0 dB |
| her entrance: she comes down | slam | 1 | (the same, low-pass 3000 Hz) -1.0 dB |
| her entrance: the ground gives | ledge_crumble | 2 | (the same, low-pass 3000 Hz) -1.0 dB |
| her entrance: a stone falls into the drop | ledge_crumble | 1 | (the same, low-pass 3000 Hz) -1.0 dB |
| her entrance: she cries | cqueen_roar | 1 | cq_cry_1 +0.0 dB |
| she wakes, as her entrance ends: she cries once more | cqueen_roar | 1 | OUT |
| the hero's swing | swing | 23 | (the same) -2.0 dB |
| a quarter of her life gone: she cries | cqueen_hurt | 2 | cq_pain_1 +0.0 dB (1 times); cq_pain_2 +0.0 dB (1 times) |
| the hero's blow lands | hit | 24 | (the same) -2.0 dB |
| her rake: the blow | swing | 10 | cq_rake_1 at -0.14 s +0.0 dB (4 times); cq_rake_2 at -0.14 s +0.0 dB (3 times); cq_rake_3 at -0.14 s +0.0 dB (3 times) |
| her gust: the wing goes round | gust | 5 | cq_gust_1 at -0.10 s +0.0 dB |
| her glide: the one beat | gust | 2 | cq_beat_1 at -0.08 s +0.0 dB |
| her call: her flock answers | vulture_aggro | 2 | (the same, low-pass 3000 Hz) -4.0 dB |
| a bird of hers begins its dive (its kind's own attack sound) | atkVulture | 10 | (the same, low-pass 2800 Hz) -5.0 dB |
| a bird of hers: its wings, going up | gust | 10 | cq_birdup_1 +0.0 dB (5 times); cq_birdup_2 +0.0 dB (5 times) |
| a bird of hers: its dive | swing | 8 | cq_birddive_1 at -0.05 s +0.0 dB (4 times); cq_birddive_2 at -0.05 s +0.0 dB (4 times) |
| a bird of hers: its dive ends | hit | 7 | (the same, low-pass 3000 Hz) -2.0 dB |
| the hero is struck | swing | 2 | (the same) -2.0 dB |
| a bird of hers dies | vulture_death | 2 | (the same, low-pass 3200 Hz) -3.0 dB |
| her Eclipse: she cries, thrown open (the first one only) | cqueen_roar | 1 | cq_eclipse_1 +0.0 dB |
| the hero's blow lands | crit | 1 | (the same, low-pass 5000 Hz) -3.0 dB |
| a bird of hers out of the Eclipse's dark: its dive | swing | 6 | cq_birddive_2 at -0.05 s +0.0 dB (3 times); cq_birddive_1 at -0.05 s +0.0 dB (3 times) |
| a bird of hers dies | monster_die | 4 | (the same, low-pass 3200 Hz) -3.0 dB |
| the hero is struck | hurt | 3 | (the same) +0.0 dB |
| her drop: the one beat, straight up | gust | 1 | cq_greatbeat_1 at -0.08 s +0.0 dB |
| her drop: one thin cry from far up | vulture_aggro | 1 | cq_farcry_1 +0.0 dB |
| the hero throws himself aside | dodge | 1 | (the same) +0.0 dB |
| the hero throws himself aside | lunge | 1 | (the same) +0.0 dB |
| the hero throws himself aside | slam | 1 | (the same) +0.0 dB |
| her drop: the slam | slam | 1 | cq_slam_1 +0.0 dB |
| her drop: the ground breaks | ledge_crumble | 1 | (the same, low-pass 2400 Hz) -3.0 dB |
| the wind of the place | amb_f7 | 1 | (the same) +0.0 dB |
| what lies on the ground, taken or fallen | pickup | 2 | (the same) +0.0 dB |
| what lies on the ground, taken or fallen | gold | 2 | (the same) +0.0 dB |
| her drop onto her perch, at the last of her life: the one beat, straight up | gust | 1 | cq_greatbeat_1 at -0.08 s +0.0 dB |
| her drop onto her perch, at the last of her life: one thin cry from far up | vulture_aggro | 1 | cq_farcry_1 +0.0 dB |
| her drop onto her perch, at the last of her life: the slam | slam | 1 | cq_slam_1 +0.0 dB |
| her drop onto her perch, at the last of her life: the ground breaks | ledge_crumble | 1 | (the same, low-pass 2400 Hz) -3.0 dB |
| what lies on the ground, taken or fallen | rare | 1 | (the same) +0.0 dB |
| her death: she cries | cqueen_death | 1 | cq_death_1 +0.0 dB |
| the hero speaks, at the end | warrior_0 | 1 | (the same) +0.0 dB |
| the wind of the place | eyrie_wind | 1 | (the same) +0.0 dB |

She cries ONCE as she comes: strike the second cry (`she wakes, as her entrance ends`). `cq_free_1` = tearing herself out of the ground after a drop that missed (not in the film). The rake begins 0.14 s before the blow, the gust 0.10 s, a beat 0.08 s, a bird's dive 0.05 s.
