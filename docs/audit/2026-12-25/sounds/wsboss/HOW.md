# The final boss: sounds of his own for what still borrowed another's (45 files)

His hammer was the golem's, his gore the Brawler's haymaker, his stomp and burning rocks the game's `explode`, his fire a furnace, his
hail and gale a surge of floor 12, his bolt the game's thunder, his gas the Drowned Eye's bile. These take their place, and they are made
for the attacks AS THE NOVEMBER FILMS SHOW THEM. The sixteen `wsn_*` of 24 December stay (calls, meet, break, boar_rush, boar_gallop,
boar_slides, turned, ice, avalanche, shade, falls_in, fire_up, pods, thorns_shut, ball, ball_strikes, ball_bursts).
Files to `godot/assets/sound/`; volume 0 dB: they carry their level. Pitch by chance 3 % at most, none on the great ones.
Seconds in brackets are those of `he_fights_2.mp4` (44c6665ad), where they were laid to try them.

## The entrance (in place of anvil, atkSteel, swing, rune_write, slam, seal_burn, smoke_puff, explode, ledge_crumble)
| file | when |
|---|---|
| wse_tear | your word is pulled off you (0.70), ends as he catches it; 1.24 s |
| wse_catch | his hand shuts round it (1.93) |
| wse_stroke_1, _2, _3 | the three strokes (2.60, 3.70, 4.80): the word cries clear, then bent, then broken |
| wse_brand | the sign is pressed in and burns (5.77); smoke is in it |
| wse_stone_down | the boar's forefeet come down and the floor jumps (7.53); wave and rubble are in it |
`wsn_boar_rush` with `wsboss_roar_1` (6.73) and `word` (8.0) stay.

## On the boar
| file | in place of | when |
|---|---|---|
| wsn_hammer_hangs | new | the hammer hangs trembling over the hero, cut (0.05 s fade) as it falls; 1.1 s |
| wsn_hammer_1, _2 | wsn_hammer (golem_hammer) | first and second blow |
| wsn_hammer_great | the same | third blow; the wave through the paving is in it |
| wsn_boar_gore | haymaker | 0.09 s before the tusks strike |
| wsn_boar_stomp | explode | the forefeet strike; the wave is in it |
| wsn_stone_lands_1 to _3 | explode | each burning rock, in turn |
| wsn_boar_falls | golem_boulder | the boar breaks down; its body strikes 0.36 s after the beginning; one last breath |
| wsn_lands | explode | he comes down on his feet, the flags jump |
| wsn_ash | new | the boar goes to ash and the wind takes it (44.9); 2.8 s, very soft |

## On foot, two words
| file | in place of | when |
|---|---|---|
| wsn_meld_down_1, _2 | explode | the two words have met and go into the ground; take turns, never the same twice running |
| wsn_eruption_1, _2 | furnace_out | a fissure tears and fire stands up; take turns |
| wsn_hailstorm | f12_surge | the hail falls: single lumps, dense, thinning; 6 s, fade it out (0.6 s) with the last stones |
| wsn_steam | furnace_out (scald) | the cloud bursts out |
| wsn_beam_fire, wsn_beam_frost | new | each from its beam's first picture to its last; 5 s, cut with a fade of 0.35 s; both together |
| wsn_thunder_rolls | new | under the first sign of the storm, once (about 1.6 s before the first bolt); once more at the end if the storm lasts over 7 s |
| wsn_bolt_1, _2 | thunder | the bolts in turn |
| wsn_bolt_3 | thunder | the LAST and greatest bolt only |
| wsn_snow_comes | new | from the red warning until the front comes in: lay it so that its END (2.4 s) meets the front; then wsn_avalanche |
| wsn_sick_floor | ledge_crumble | the flags fall sick, outward from the middle; 2.9 s |
| wsn_arc_1 to _3 | new | lightning jumps from flag to flag: at most four in one casting |
| wsn_fumes | colossus_bile_splash | the gas wells up; 2.9 s |
| wsn_fumes_burn_1 to _4 | explode | the clouds go up in the order they came: 1, 2, 3, 4 grow; with five to seven clouds: 1, 1, 2, 2, 3, 3, 4 |
| wsn_frostbite | f12_surge | the gale; 6.4 s, cut with a fade of 0.6 s as it dies |

## His end
| file | when |
|---|---|
| wsn_falls_in (stays) | the light is drawn into him; its blow lies at 1.68 s |
| wsn_end_ring | the instant the light runs out through the floor's joints as a ring |
| wsn_runes_out | 0.5 s later: the small runes blink out one by one; 3.1 s, hardly to be heard |
| wsn_staff_falls | the staff strikes the floor; three bounces, it rolls and lies still; 2.2 s |
Nothing else sounds from `wsn_end_ring` to the last picture: no pickup, no gold, no word of the hero.

The hero's `slam` (his lunge's landing) 6 dB softer in this fight, steps -5, `swing` `hit` `dodge` `lunge` `hurt` -3, `ph_crit` -4.

## Measured, not listened to
Laid under he_fights_2.mp4: whole -17.0 dB; loudest quarter seconds: the hammer's third blow -8, the stomp -9, the bolts -10, the
avalanche -9, the clouds -8, his end -7; centre 642 Hz, 49 % under 250 Hz, 3 % above 3,000. The great blows carry 40 to 65 % between 150
and 600 Hz, so that a phone's speaker plays them.
