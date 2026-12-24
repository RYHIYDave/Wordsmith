# THE CENSOR'S SOUNDS

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `censor_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero | step_stone | 126 | (the same) -4.0 dB |
| the hero | swing | 40 | (the same) -1.0 dB |
| the hero | hit | 40 | (the same) -1.0 dB |
| the Censor: his stroke: the brush through the air | swing | 9 | censor_brush_1 at -0.26 s +0.0 dB |
| the Censor: his stroke: the ink lands | atkInk | 9 | censor_ink_2 +0.0 dB (3 times); censor_ink_3 +0.0 dB (3 times); censor_ink_1 +0.0 dB (3 times) |
| the Censor: the cross: the ink lands | atkInk | 3 | censor_ink_great_1 +0.0 dB |
| the hero | crit | 2 | (the same, low-pass 5000 Hz) -2.0 dB |
| the Censor: he takes the word: a line of ink | censor_line | 2 | censor_line_1 +0.0 dB |
| the Censor: he takes the word: the word struck out | censor_stamp | 2 | censor_stamp_1 +0.0 dB |
| the Censor: the Hush: the wave | gust | 1 | censor_hush_1 at -0.55 s +0.0 dB |
| the Censor: he strikes out the light: the brush through the air | swing | 3 | censor_brush_up_1 at -0.26 s +0.0 dB |
| the Censor: he strikes out the light: a line of ink | censor_line | 4 | censor_dark_1 +0.0 dB |
| the Censor: he strikes out the light: the word home, or a shaft saved | word | 2 | (the same) -2.0 dB |
| the Censor: he strikes himself out: a line of ink | censor_line | 2 | censor_line_short_1 +0.0 dB |
| the Censor: he strikes himself out: the brush through the air | swing | 1 | censor_brush_1 at -0.26 s +0.0 dB |
| the Censor: he strikes himself out: the ink lands | atkInk | 1 | censor_ink_2 +0.0 dB |
| the Censor: the cross: the word home, or a shaft saved | word | 1 | (the same) -2.0 dB |
| the Censor: blind: the light finds him | blinded | 3 | censor_blind_1 +0.0 dB |
| the Censor: he paints a face shut: the ink lands | atkInk | 2 | censor_stamp_1 +0.0 dB |
| the Censor: he paints a face shut: a face opens its eyes | beam | 2 | censor_eyes_1 +0.0 dB |
| the Censor: the flood: the wave | wave | 1 | censor_flood_1 at -2.15 s +0.0 dB |
| the Censor: blind: a face opens its eyes | beam | 1 | censor_eyes_1 +0.0 dB |
| the hero | rare | 1 | (the same) +0.0 dB |
| the game: loot.gd | gold | 1 | (the same) +0.0 dB |
| the game: loot.gd | word | 1 | (the same) +0.0 dB |
