# THE CHAINED ONE'S NEW SOUNDS: HOW THEY ARE LAID

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `chained_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero: step | step_stone | 85 | (the same) -5.0 dB |
| HIM: the end of his chain: it snaps tight | cf_yank | 3 | chained_taut +0.0 dB |
| the hero: his moves | dodge | 12 | (the same) -1.0 dB |
| the hero: his moves | lunge | 12 | (the same) -1.0 dB |
| HIM: he falls, or strikes the floor | cf_thud | 6 | chained_fall2 +0.0 dB (1 times); chained_fall +0.0 dB (5 times) |
| the hero: his moves | slam | 12 | (the same) -3.0 dB |
| the hero: his moves | swing | 39 | (the same) -1.0 dB |
| the hero: his moves | hit | 38 | (the same) -1.0 dB |
| HIM: his loose chain: through the air | cf_swing | 17 | chained_swing1 at -0.10 s +0.0 dB (9 times); chained_swing2 at -0.10 s +0.0 dB (8 times) |
| the hero: his moves | crit | 5 | (the same) -1.0 dB |
| HIM: his great chain drawn tight | cf_taut | 1 | chained_taut -4.4 dB |
| HIM: he runs round the post | cf_round | 1 | chained_breath +0.0 dB + chained_round at +0.45 s +0.0 dB |
| HIM: he cries out, struck | cf_pain | 3 | (the same, low-pass 3200 Hz) +0.0 dB |
| the hero: his moves | warrior_attack | 1 | (the same) -1.0 dB |
| HIM: his cage bursts | cf_cage | 1 | chained_cage at -0.35 s +0.0 dB |
| HIM: his roar, the face bare | cf_roar | 1 | (the same, low-pass 3200 Hz) +0.0 dB |
| the hall: its air | amb_f3 | 3 | (the same) -1.0 dB |
| HIM: the fires go out | cf_fire_out | 1 | (the same, low-pass 2600 Hz) -1.0 dB |
| HIM: the sweep: wound over his head | cf_wind | 1 | chained_wind +0.0 dB |
| HIM: the sweep: the chain over the stones | cf_sweep | 1 | chained_sweep at -0.55 s +0.0 dB |
| HIM: the fires burn again | cf_fire_on | 1 | (the same, low-pass 2600 Hz) -1.0 dB |
| HIM: he tears at the post | cf_tear | 1 | chained_post +0.0 dB |
| HIM: the post comes out | cf_post_out | 1 | OUT |
| HIM: the stone comes down | cf_slam | 1 | chained_stone +0.0 dB |
| HIM: the stone swung round | cf_tow | 1 | chained_whirl at -0.10 s +0.0 dB |
| HIM: stone breaks off the stone | cf_chip | 1 | (the same, low-pass 1800 Hz) -4.0 dB |
| HIM: his last cry | cf_end | 1 | (the same, low-pass 3200 Hz) +0.0 dB |
| the game: loot.gd _word | rare | 1 | OUT |
| the game: doors.gd _raise | gate_rise | 1 | (the same, low-pass 1500 Hz) -6.0 dB |
| the game: ways.gd _open | thunder | 1 | OUT |
| the game: loot.gd _process | pickup | 1 | (the same) -1.0 dB |
| the game: loot.gd _process | gold | 1 | (the same) -1.0 dB |
| the game: loot.gd _process | word | 1 | (the same) -1.0 dB |
