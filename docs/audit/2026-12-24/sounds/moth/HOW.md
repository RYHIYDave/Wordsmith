# THE MOTH'S SOUNDS

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `moth_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero and the game | step_stone | 139 | (the same) -4.0 dB |
| the Moth | gust | 11 | moth_wing_1 at -0.10 s +0.0 dB (6 times); moth_wing_2 at -0.10 s +0.0 dB (5 times) |
| the hero and the game | dodge | 5 | (the same) +0.0 dB |
| the hero and the game | lunge | 5 | (the same) +0.0 dB |
| the hero and the game | slam | 5 | (the same) +0.0 dB |
| the hero and the game | swing | 40 | (the same) -2.0 dB |
| the Moth | ledge_crumble | 2 | (the same, low-pass 2600 Hz) -1.0 dB |
| the Moth | step_stone | 21 | moth_leg_1 +0.0 dB (6 times); moth_leg_2 +0.0 dB (5 times); moth_leg_3 +0.0 dB (5 times); moth_leg_4 +0.0 dB (5 times) |
| the hero and the game | hit | 32 | (the same) -2.0 dB |
| the hero and the game | crit | 5 | (the same, low-pass 5000 Hz) -3.0 dB |
| the Moth | fire | 8 | (the same, low-pass 2600 Hz) +0.0 dB |
| the Moth | explode | 4 | moth_land_1 +0.0 dB (3 times); moth_burst_1 +0.0 dB (1 times) |
| the Moth | swing | 1 | moth_tongue_1 at -0.20 s +0.0 dB |
| the Moth | smoke_cloud | 1 | moth_shaken_1 +0.0 dB |
| the hero and the game | step_carpet | 3 | (the same) +0.0 dB |
| the Moth | step_carpet | 3 | (the same) +0.0 dB |
| the Moth | portal | 1 | moth_eyes_1 at -0.40 s +0.0 dB |
| the hero and the game | hurt | 1 | (the same) +0.0 dB |
| the Moth | moth_fall | 1 | (the same, low-pass 2600 Hz) -1.0 dB |
| the hero and the game | rare | 1 | (the same) +0.0 dB |
| the hero and the game | moth_death | 1 | OUT |
| the hero and the game | power | 1 | (the same) +0.0 dB |

`moth_death` and `boss_roar` never play for her with MOTH_ANEW on. `moth_pass_1` = the pass (the wall of wind as she goes over), begins 0.5 s before she is over him; `moth_eyes_1` begins 0.4 s before the eyes open; the tongue 0.2 s before it strikes. The two wings and the four legs in turn, never the same twice running.
