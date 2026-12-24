# The Fleshmancer's own sounds

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `flesh3_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero's steps | step_stone | 157 | (the same) -4.0 dB |
| the gate falls: his roar | boss_roar | 1 | flesh3_breath_1 +0.0 dB |
| the hero's swing | swing | 87 | (the same) -2.0 dB |
| he cries out | flesh_hurt | 4 | (the same, low-pass 2600 Hz) -1.0 dB |
| the hero's blow lands | hit | 84 | (the same) -2.0 dB |
| his arm: it goes up | step_carpet | 5 | (the same, low-pass 1500 Hz) -1.0 dB |
| his arm: the blow | slam | 5 | flesh3_arm_blow_1 +0.0 dB (2 times); flesh3_arm_blow_2 +0.0 dB (2 times); flesh3_arm_blow_3 +0.0 dB (1 times) |
| his arm is cut thinner | flesh_hurt | 6 | flesh3_cut_1 +0.0 dB (3 times); flesh3_cut_2 +0.0 dB (3 times) |
| he goes down into the floor | step_earth | 4 | flesh3_sink_1 +0.0 dB |
| a body gets up for him | reap_rise | 4 | (the same, low-pass 1800 Hz) -3.0 dB |
| he falls on his face | slam | 11 | flesh3_falls_1 +0.0 dB (6 times); flesh3_falls_2 +0.0 dB (5 times) |
| he drinks | leech | 2 | flesh3_drink_1 +0.0 dB |
| he speaks | fleshmancer_m1_1 | 2 | (the same) +0.0 dB |
| one of his raised dead strikes | punchWhoosh | 4 | (the same, low-pass 3000 Hz) -3.0 dB |
| he bursts out of a body | explode | 2 | flesh3_burst_1 +0.0 dB |
| the hero: hurt | hurt | 3 | (the same) +0.0 dB |
| one of his dead, or a thing of his, is struck or breaks | bones_hurt | 1 | (the same, low-pass 3000 Hz) -3.0 dB |
| his rib breaks off | break_bone | 2 | (the same, low-pass 2600 Hz) -2.0 dB |
| his rib is thrown | haymaker | 1 | (the same, low-pass 2600 Hz) -2.0 dB |
| his rib stands in the floor | atkSpear | 1 | (the same, low-pass 2600 Hz) -2.0 dB |
| one of his dead, or a thing of his, is struck or breaks | bones_death | 1 | (the same, low-pass 3000 Hz) -3.0 dB |
| the hero: warrior_line | warrior_line | 1 | (the same) +0.0 dB |
| one of his dead, or a thing of his, is struck or breaks | monster_die | 3 | (the same, low-pass 3000 Hz) -3.0 dB |
| the hero's great blow | crit | 7 | (the same, low-pass 5000 Hz) -3.0 dB |
| he puts the dead on | boss_roar | 1 | flesh3_breath_1 +0.0 dB |
| he speaks | fleshmancer_m0_1 | 1 | (the same) +0.0 dB |
| his great hand comes down | explode | 5 | flesh3_slap_1 +0.0 dB (3 times); flesh3_slap_2 +0.0 dB (2 times) |
| the ring is called | bones_aggro | 1 | flesh3_ring_1 +0.0 dB |
| he speaks | fleshmancer_m2_1 | 1 | (the same) +0.0 dB |
| the ring is cut | chain_snap | 1 | flesh3_ring_opens_1 +0.0 dB |
| he shakes a hand off | flesh_tear | 1 | (the same, low-pass 2600 Hz) -2.0 dB |
| the hand that walks: it claws | step_earth | 1 | (the same) +0.0 dB |
| he gives the hall his heart | flesh_tear | 1 | flesh3_heart_1 +0.0 dB |
| the ribs come up | ledge_crumble | 1 | (the same, low-pass 2600 Hz) -2.0 dB |
| the lump runs along a cord | step_earth | 10 | flesh3_runs_1 +0.0 dB (5 times); flesh3_runs_2 +0.0 dB (5 times) |
| the heart beats | slam | 7 | flesh3_beat_1 +0.0 dB |
| the hall bites | slam | 2 | flesh3_bite_1 +0.0 dB |
| his heart is struck | shock_beat | 8 | flesh3_struck_1 +0.0 dB (4 times); flesh3_struck_2 +0.0 dB (4 times) |
| he throws his fire round | fire | 3 | (the same, low-pass 3000 Hz) -3.0 dB |
| his heart stops | shock_beat | 1 | flesh3_stops_1 +0.0 dB |
| the game: rare | rare | 1 | (the same, low-pass 3500 Hz) -2.0 dB |
| the game: gate_rise | gate_rise | 1 | (the same, low-pass 3500 Hz) -2.0 dB |
| the game: thunder | thunder | 1 | (the same, low-pass 3500 Hz) -2.0 dB |
| he dies | flesh_death | 1 | (the same, low-pass 2600 Hz) -1.0 dB |
| the game: warrior_9 | warrior_9 | 1 | (the same) +0.0 dB |
| the game: word | word | 1 | (the same) +0.0 dB |

NOTES. The names are yours (`flesh3_...`); pieces ending in _1, _2, _3 take turns. New besides your twelve: `flesh3_struck_1/2` (his heart is struck, in place of `shock_beat`), `flesh3_stops_1` (his heart stops: three beats, each slower and weaker) and `flesh3_breath_1` (a deep breath of the whole hall): it takes the place of the stock roar BOTH times, as the gate falls and as he puts the dead on. No stock roar anywhere in his fight.
`flesh3_heart_1` stretches for 0.98 s and then gives way: lay it so that 0.98 s falls on the picture in which the heart comes free. `flesh3_burst_1` gives way at 0.05 s, `flesh3_falls_1/2` has its second weight at 0.19 s.
The hero lies lower while he fights: steps -4 dB, `hit` and `swing` -2 dB.
