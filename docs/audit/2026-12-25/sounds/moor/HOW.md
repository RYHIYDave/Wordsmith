# The Last Mooring: the sounds it lacked (made in code, no credits)

Made after docs/audit/2026-12-25/chained-shore/SOUNDS.md on art/chained-shore. Files `<piece>_<n>.mp3`; several of one piece = take them in turn.
No sound that never ends: the owner wants none but the music. So THE AIR OF THE PLACE (30 s, round) is NOT made and is not needed; the sea's wave comes about every 9 s and is quiet between.
All loudness is the loudest 50 ms. HELPERS 14 holds: a boss at most 1.2 sounds a second, helpers together 0.6, twelve effects at once.

## The four

| piece | moment | long | loudest |
|---|---|---|---|
| moor_eel_run_1, _2 | the ridge runs under the sand; swells towards its end, may be started again as long as it runs | 0.80 s | -18 dB |
| moor_eel_bite_1..3 | bursts out at 0, the jaws shut at 0.10 to 0.115 | 0.31 to 0.35 s | -12.5 dB |
| moor_eel_die_1, _2 | slaps the sand at 0 and 0.19, slides back in | 0.60 s | -15 dB |
| moor_gull_cry_1..3 | one hoarse cry, seldom: one gull at a time, never two within 3 s | 0.58 s | -19 dB |
| moor_gull_stoop_1, _2 | air, the snatch at 0.33, one coin at 0.35 | 0.51 s | -15 dB |
| moor_gull_die_1, _2 | four beats of feathers, the fall at 0.29, no scream | 0.51 s | -17 dB |
| moor_fig_drag_1..3 | one pull on its claws: oak over sand, a chain behind | 0.54 s | -17 dB |
| moor_fig_jaws_1..3 | the lunge; the jaws shut at 0.13 | 0.34 s | -11 dB |
| moor_fig_sweep_1, _2 | the beam swung, its fastest at about 0.35 | 0.62 s | -14 dB |
| moor_fig_die_1, _2 | splits along the grain from 0, falls at 0.60, two pieces after | 0.90 s | -11 dB |
| moor_hulk_step_1..3 | one step: six points in the sand from 0 to 0.35, the hull creaks over them | 0.47 s | -16.5 dB |
| moor_hulk_slam_1, _2 | the claw comes down, deep and wet; the great one of the four | 0.57 s | -7.5 dB |
| moor_hulk_duck_1 | into its cabin: the door at 0.20, the lamp goes out at 0.33 | 0.55 s | -13 dB |
| moor_hulk_die_1 | gives from 0, the cabin breaks at 0.32, glass at 0.60, coins from 0.84 | 1.50 s | -8 dB |

## His arrival

| piece | moment | long | loudest |
|---|---|---|---|
| moor_masts_bend_1 | three jerks at 0, 0.26 and 0.52 = your 0.98, 1.24 and 1.5 s: start it at 0.98 | 0.92 s | -12.5 dB |
| moor_masts_break_1 | both break, the second 0.055 s after the first | 0.39 s | -7 dB |
| moor_masts_land_1 | on wet sand at 0 and 0.17, planks from 0.36 to 0.90 | 1.06 s | -7.5 dB |
| moor_chain_taut_1 | two links catch, it is tight at 0.10 | 0.54 s | -9 dB |

## The fight

| piece | moment | long | loudest |
|---|---|---|---|
| moor_anchor_give_1, _2 | half a tile: ploughs, sucks from 0.36, a small slap at its end | 0.74 s | -11 dB |
| moor_anchor_out_1 | holds, holds, LETS GO AT 0.88, water runs into the hole after it | 1.62 s | -7 dB |
| moor_anchor_whirl_1, _2 | one round, its fastest at about 0.45 | 0.80 s | -13 dB |
| moor_anchor_land_1..3 | flat on wet sand: slap and thump in one | 0.55 s | -6.5 dB |
| moor_anchor_drag_1 | after him over the sand; ends as it begins, may go round | 1.50 s | -19 dB |
| moor_mast_chip_1..3 | one step of splintering | 0.49 s | -9.5 dB |
| moor_mast_fall_1 | the last step: it breaks at 0, falls on sand at 0.42 | 0.83 s | -8 dB |
| moor_fires_out_1 | all four driftwood fires go out under his roar: ONE file for the four | 0.68 s | -18 dB |

## His end

| piece | moment | long | loudest |
|---|---|---|---|
| moor_deep_1 | the anchor goes into the deep, bubbles go down with it | 1.26 s | -9 dB |
| moor_chain_out_1 | link by link, faster and faster; the last link leaves at about 2.2 s | 2.36 s | -10 dB |
| moor_takes_1 | three jerks at 0, 0.46 and 1.12: the last one is the strongest, a breath of quiet before it | 1.61 s | -8 dB |
| moor_under_1 | he goes under; the wave shuts over him at 0.48, draws back over the sand from 1.25 | 2.50 s | -9.5 dB |
| moor_bubble_1 | comes up, stands, breaks at 1.02 | 1.22 s | -20 dB |

## The place

| piece | moment | long | loudest |
|---|---|---|---|
| moor_wave_1..3 | the sea's wave, about every 9 s, not while a boss's word is spoken | 4.1 to 4.9 s | -27 dB |
| moor_step_1..4 | the hero's step on wet sand | 0.15 s | -23 dB |

Made with the kit's own building blocks (wood, link, blow, slap, sand, water); nobody has heard them on a phone yet.

## The way to him, room by room (added in the night of 26 December)
| name | when (shore_way.gd) | how loud |
|---|---|---|
| `moor_jerk_1`, `_2`, `_3` (0.64 s) | THE CHAIN JERKS: 1 in the first two rooms, 2 in the hold, 3 at the wreckers' fires and before his hall (they are made louder and nearer from 1 to 3: play all at 0 dB) | 0 dB |
| `moor_links_1`, `_2` (0.55 s) | the wave of it runs past his feet, 0.5 to 1.2 s after | 0 dB |
| `moor_boat_1` (0.8 s) | the ship's boat turned over | 0 dB |
| `moor_tide_in_1` (2.2 s), `moor_wade_1` to `_4` (0.3 s), `moor_tide_out_1` (3 s) | the tide comes; his steps while it stands (instead of a sound that goes round: there is none); it goes | 0 dB |
| `moor_ship_groan_1` to `_3` (1 s) | the hull leans, 1.05 s before the casks: the warning | 0 dB |
| `moor_lamp_1`, `_2` (0.4 s) | the lamp swings over, with it | as they are, very soft |
| `moor_cask_roll_1`, `_2` (1.45 s) | the casks go across; two at once at most, the second at -4 dB | 0 dB |
| `moor_cask_hit_1` to `_3` (0.33 s) | a cask against her side | 0 dB |
| `moor_capstan_1` (1.6 s) | the capstan goes round by itself, slower and slower, the stern door is up at the end | 0 dB |
| `moor_boards_1` (0.48 s) | the three boards before the captain's cabin | 0 dB |
| `moor_head_turn_1` to `_4` (0.36 s) | THE HEADS TURN behind his back; never two at once | as they are: hardly to be heard |
| `moor_head_wakes_1` (0.6 s) | one of them is alive | 0 dB |
| `moor_chain_shuts_1` (0.72 s) | the chain shuts his hall behind the hero | 0 dB |
| `moor_chain_slack_1` (1.1 s) | it falls slack when the sea has him | 0 dB |
| `moor_rats_1` to `_3` (0.78 s) | a crowd of rats comes out of the wrecks: one a surge | 0 dB |

The signal fire, the wind, the standing tide: NO sound that goes round and round. Only the music goes on without end.
