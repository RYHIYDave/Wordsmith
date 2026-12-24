# THE WARDEN'S NEW SOUNDS: HOW THEY ARE LAID (the owner heard the film with them on 23 Dec and said yes)

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `warden_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hall: its own gate | gate_fall | 1 | (the same, low-pass 2200 Hz) -4.0 dB |
| the Warden: his line | warden_m1_1 | 1 | (the same) -1.0 dB |
| the hero: step_stone | step_stone | 108 | (the same) -5.0 dB |
| the hero: swing | swing | 29 | (the same) -1.0 dB |
| the hero: hit | hit | 47 | (the same) -1.0 dB |
| the Warden: the slam | heavyKick | 11 | warden_stoneA +0.0 dB (6 times); warden_stoneB +0.0 dB (5 times) |
| the hero: hurt | hurt | 6 | (the same) -1.0 dB |
| the hero: whirl | whirl | 18 | (the same) -1.0 dB |
| the hero: dodge | dodge | 5 | (the same) -1.0 dB |
| the hero: lunge | lunge | 5 | (the same) -1.0 dB |
| the hero: slam | slam | 5 | (the same) -3.0 dB |
| the Warden: the flat blow | swing | 7 | warden_sweep at -0.10 s +0.0 dB |
| the hero: crit | crit | 4 | (the same) -1.0 dB |
| the Warden: he drives the stone in for the gate | heavyKick | 2 | warden_stoneB +0.0 dB |
| the Warden: the chains scream | f3_chains | 2 | warden_chains +0.0 dB + warden_roar at -0.45 s +0.0 dB (1 times); warden_chains +0.0 dB (1 times) |
| the Warden: the gate lands | gate_fall | 2 | warden_gate +0.0 dB |
| the hall: amb_f1 | amb_f1 | 3 | (the same) -1.0 dB |
| the hero: warrior_grunt | warrior_grunt | 1 | (the same) -1.0 dB |
| the Warden: the wall of spikes | colossus_tentacle_slam | 2 | warden_spikes +0.0 dB + warden_pain at +0.10 s +0.0 dB (1 times); warden_spikes +0.0 dB + warden_grunt at +0.10 s +0.0 dB (1 times) |
| the Warden: the gate hauled up | f5_winch | 2 | warden_haul +0.0 dB + warden_haul at +1.35 s -4.4 dB |
| the Warden: the cells spring open | portcullis | 2 | warden_key at -1.00 s +0.0 dB + (the same, low-pass 2400 Hz) -3.0 dB |
| a prisoner: bones_hurt | bones_hurt | 1 | (the same, low-pass 2600 Hz) -3.0 dB |
| a prisoner: bones_death | bones_death | 3 | (the same, low-pass 2600 Hz) -3.0 dB |
| a prisoner: monster_die | monster_die | 4 | (the same) -1.0 dB |
| the Warden: the shackle flung | swing | 1 | warden_sweep at -0.05 s -4.4 dB |
| the Warden: the shackle shuts | chain_snap | 1 | warden_shackle +0.0 dB |
| the Warden: the block lands | atkStone | 1 | warden_stoneB +0.8 dB |
| the Warden: the block broken | atkStone | 1 | warden_stoneB +0.8 dB |
| the hall: rare | rare | 1 | OUT |
| the hall: its own gate | gate_rise | 1 | (the same) -1.0 dB |
| the hall: the stairs open | slam | 8 | (the same, low-pass 900 Hz) -14.0 dB (2 times); OUT (6 times) |
| the Warden: his hammer falls from his hand | atkStone | 1 | warden_stoneA -0.9 dB |
| the Warden: hauled off | f3_chains | 1 | warden_haul +0.0 dB + warden_haul at +1.05 s -1.4 dB + warden_haul at +2.10 s -3.1 dB |
| the Warden: his cry as they take him | boss_roar | 1 | warden_death +0.0 dB |
| the Warden: the cell door shuts | gate_fall | 1 | warden_gate -4.2 dB |
| the Warden: the key turns | chain_snap | 1 | warden_lastkey at -0.55 s +0.0 dB |
