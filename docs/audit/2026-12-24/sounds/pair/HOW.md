# SCRAPER AND QUILL'S SOUNDS

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `pair_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the cloth | gust | 7 | (the same) +0.0 dB (1 times); pair_taut_1 -3.0 dB (2 times); pair_taut_1 +3.0 dB (3 times); pair_taut_1 +0.0 dB (1 times) |
| the game | step_stone | 106 | (the same) -4.0 dB |
| the hero | hit | 39 | (the same) -2.0 dB |
| the hero | swing | 46 | (the same) -2.0 dB |
| the ground | slam | 18 | pair_shell_1 +0.0 dB (17 times); (the same) +0.0 dB (1 times) |
| the Scraper | scraper_claw | 22 | pair_snip_2 +0.0 dB (11 times); pair_line_1 +0.0 dB (1 times); pair_snip_1 +0.0 dB (10 times) |
| the Scraper's shell | atkShield | 18 | pair_needle_1 +0.0 dB (4 times); pair_needle_1 -5.0 dB (11 times); pair_needle_1 +3.0 dB (2 times); pair_stuck_1 +0.0 dB (1 times) |
| the Scraper | scraper_roar | 1 | (the same, low-pass 3600 Hz) -2.0 dB |
| the game | crit | 7 | (the same, low-pass 5000 Hz) -3.0 dB |
| the cloth | owl_ruffle | 1 | pair_sheet_1 at -0.10 s +0.0 dB |
| the cloth tearing | flesh_tear | 4 | pair_tear_1 -2.0 dB (3 times); pair_tear_1 +2.0 dB (1 times) |
| the game | hurt | 12 | (the same) +0.0 dB |
| the Scraper | scraper_hurt | 3 | (the same, low-pass 3600 Hz) -2.0 dB |
| the game | ledge_crumble | 1 | pair_rip_1 +0.0 dB |
| the Scraper | scraper_death | 1 | (the same, low-pass 3600 Hz) -2.0 dB |
| the game | rare | 2 | (the same) +0.0 dB |
| the Quill | quill_roar | 1 | (the same, low-pass 3600 Hz) -2.0 dB |
| the Quill | quill_death | 1 | (the same, low-pass 3600 Hz) -2.0 dB |

`pair_under_1.mp3` and `pair_roll_1.mp3` did not sound in this film; they are for the same names in duet.gd.
