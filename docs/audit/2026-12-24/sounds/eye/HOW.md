# The Drowned Eye's own sounds: he eats the floor

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `eyf_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| hero | step_stone | 175 | eyf_glide_1 at +0.20 s +0.0 dB + eyf_glide_1 at +8.00 s +0.0 dB + eyf_glide_1 at +15.10 s +0.0 dB + eyf_glide_1 at +26.00 s +0.0 dB + eyf_glide_1 at +44.00 s +0.0 dB + eyf_glide_1 at +48.30 s +0.0 dB + eyf_glide_1 at +54.80 s +0.0 dB + eyf_glide_1 at +59.20 s +0.0 dB + eyf_glide_1 at +62.60 s +0.0 dB + eyf_glide_1 at +66.60 s +0.0 dB + eyf_timber_1 at +8.60 s +0.0 dB + eyf_timber_2 at +15.60 s +0.0 dB + eyf_timber_1 at +26.60 s +0.0 dB + eyf_timber_2 at +48.90 s +0.0 dB + eyf_timber_1 at +59.80 s +0.0 dB + eyf_stomach_1 at +74.30 s +0.0 dB + eyf_stomach_1 at +80.30 s +0.0 dB + eyf_? at +86.30 s +0.0 dB + eyf_? at +39.75 s +0.0 dB + eyf_jamloop_1 at +18.65 s +0.0 dB + eyf_jamloop_1 at +20.60 s +0.0 dB + eyf_clench_1 at +78.00 s +0.0 dB + eyf_clench_1 at +86.90 s +0.0 dB + eyf_stoneup_1 at +94.90 s +0.0 dB + (the same) -4.0 dB (1 times); (the same) -4.0 dB (174 times) |
| he | colossus_rise | 7 | eyf_armup_1 +0.0 dB |
| hero | dodge | 12 | (the same) -3.0 dB |
| hero | lunge | 12 | (the same) -3.0 dB |
| he | colossus_tentacle_slam | 11 | eyf_armfall_2 +0.0 dB (4 times); eyf_armfall_1 +0.0 dB (3 times); eyf_aim_1 at -0.44 s +0.0 dB + eyf_strike_2 +0.0 dB (2 times); eyf_aim_1 at -0.44 s +0.0 dB + eyf_strike_1 +0.0 dB (2 times) |
| hero | slam | 12 | (the same, low-pass 1600 Hz) -6.0 dB |
| hero | bleed_open | 2 | (the same) -1.0 dB |
| hero | crit | 3 | (the same, low-pass 5000 Hz) -3.0 dB |
| hero | hit | 38 | (the same) -2.0 dB |
| hero | swing | 38 | (the same) -3.0 dB |
| place | amb_f10 | 8 | (the same) -5.0 dB |
| he | colossus_tentacle_scrape | 1 | eyf_chew_1 +0.0 dB |
| he | colossus_retch | 1 | eyf_spit_1 +0.0 dB |
| he | colossus_lunge_only1 | 2 | eyf_wreck_1 +0.0 dB (1 times); OUT (1 times) |
| he | colossus_boil | 3 | eyf_knock_1 +0.0 dB |
| place | amb_f10_bog | 4 | (the same) -5.0 dB |
| he | colossus_growl_only2 | 1 | eyf_bite_1 -4.2 dB + eyf_jam_1 at +0.12 s +0.0 dB |
| he | colossus_snap_only1 | 4 | eyf_snap_1 at -0.72 s +0.0 dB (1 times); eyf_bite_1 at -0.05 s +0.0 dB (1 times); eyf_bite_1 at -0.05 s -2.5 dB (1 times); eyf_shut_1 at -0.98 s +0.0 dB (1 times) |
| he | colossus_water_slam | 2 | eyf_fallback_1 +0.0 dB |
| he | colossus_pour | 1 | eyf_drink_1 +0.0 dB |
| he | colossus_wave | 1 | eyf_wavelow_1 at -0.55 s +0.0 dB + eyf_wave_1 at -0.10 s +0.0 dB |
| he | colossus_wave_crash | 1 | OUT |
| he | slam | 2 | OUT |
| he | hurt | 2 | (the same) -2.0 dB |
| he | warrior_grunt | 1 | (the same) -2.0 dB |
| he | colossus_slide | 3 | eyf_drag_1 +0.0 dB (2 times); eyf_rake_1 at -0.90 s +0.0 dB (1 times) |
| he | colossus_burst | 1 | eyf_breakup_1 +0.0 dB |
| he | colossus_entrance | 1 | eyf_loom_1 at -0.20 s +0.0 dB |
| he | colossus_death_sink | 1 | OUT |
| helper | monster_die | 2 | (the same, low-pass 2200 Hz) -5.0 dB |
| he | colossus_death | 1 | eyf_burst_1 at -0.20 s +0.0 dB + eyf_melt_1 at +0.55 s +0.0 dB |

## Notes

- LOOPS: `eyf_glide_1` (4 s, swells in and thins out by itself: start one as his light sets off, at most one at a time), `eyf_jamloop_1` (2 s, seamless, while his jaws are jammed), `eyf_stomach_1` (6 s, seamless, four double beats 1.5 s apart: let the light in the stomach beat with it: beats at 0, 1.5, 3.0, 4.5 s).
- WHERE A BLOW LIES IN A LONGER PIECE: `eyf_snap_1` the beam gives at 0.72 s; `eyf_shut_1` his jaws meet at 0.98 s and all sound is gone; `eyf_rake_1` ends as the arms reach his mouth; `eyf_knock_1` is cut off at 1.06 s: the bite begins there; `eyf_burst_1` bursts at 0.20 s; `eyf_wave_1` breaks over the stone at 1.55 s, `eyf_wavelow_1` (the first, lower wave) at about 1.05 s; `eyf_stoneup_1` settles at 1.30 s; `eyf_drink_1` ends in a hollow gurgle at 3.6 to 4.1 s.
- `eyf_clench_1` (new, for the stomach that clenches): six ribs, 0.16 s apart, from 0.
- `eyf_timber_1`, `_2` (new, very quiet): the drowned army rocks as he glides past beneath it; at most one every six seconds.
- `eyf_loom_1` as he comes up all round the last island; `eyf_dry_1` while the swamp is empty.
- The jammed bite plays `eyf_bite_1` at -4 dB with `eyf_jam_1` 0.12 s after it.
- The hero's steps 4 dB softer in this fight, dodge 3, swing 3, slam 6. The hall's own air 5 dB softer.
- His voice comes later from another hand; its places in VOICE stay silent.
