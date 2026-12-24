# The Troll Chieftain: his own sounds

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `chief_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero's steps | step_earth | 77 | (the same) -3.0 dB |
| his entrance (step_earth) | step_earth | 1 | chief_curls_1 -0.9 dB |
| his entrance (ledge_crumble) | ledge_crumble | 1 | OUT |
| his entrance (shock_ground) | shock_ground | 1 | OUT |
| his voice (troll_aggro) | troll_aggro | 1 | (the same, low-pass 2600 Hz) -1.0 dB |
| his entrance (slam) | slam | 1 | chief_slam_1 -0.4 dB |
| his entrance (slab_quake) | slab_quake | 1 | OUT |
| the hero, his blows and what they do (swing) | swing | 55 | (the same) -4.0 dB |
| the hero, his blows and what they do (power) | power | 55 | (the same, low-pass 3500 Hz) -7.0 dB |
| his swipe: the tree goes round | chief_swipe | 10 | chief_swipe_1 +0.0 dB (4 times); chief_swipe_2 +0.0 dB (3 times); chief_swipe_3 +0.0 dB (3 times) |
| his voice (troll_hurt) | troll_hurt | 5 | (the same, low-pass 2600 Hz) -3.0 dB (4 times); OUT (1 times) |
| the hero, his blows and what they do (crit) | crit | 5 | (the same, low-pass 5000 Hz) -3.0 dB |
| his somersault: he comes down | chief_slam | 4 | chief_slam_1 +0.0 dB |
| his palisade or a hide goes down | chief_wood_breaks | 4 | chief_wood_breaks_1 +0.0 dB (2 times); chief_wood_breaks_2 +0.0 dB (1 times); chief_wood_breaks_3 +0.0 dB (1 times) |
| the hero, his blows and what they do (break_wood) | break_wood | 1 | (the same) -1.0 dB |
| the uprooting: his own tree driven in | chief_plants | 2 | chief_plants_1 +0.0 dB |
| the uprooting: the roots give | chief_uproots | 2 | chief_uproots_1 +0.0 dB |
| the uprooting: he throws | chief_throws | 2 | chief_throws_1 +0.0 dB |
| the uprooting: the tree comes down | chief_tree_lands | 2 | chief_tree_lands_1 +0.0 dB |
| the hill: he draws himself in | chief_curls | 2 | chief_curls_1 +0.0 dB |
| the hill: he rolls | chief_rolls | 2 | chief_rolls_1 +0.0 dB |
| the hero's voice, struck or speaking (warrior_attack) | warrior_attack | 1 | (the same) -1.0 dB |
| the meal: a bite | chief_bites | 2 | chief_bites_1 +0.0 dB (1 times); chief_bites_2 +0.0 dB (1 times) |
| the meal: it is struck out of his hand | chief_meat_gone | 1 | chief_meat_gone_1 +0.0 dB |
| the fury: his roar | chief_roars | 1 | chief_roars_1 +0.0 dB |
| he, else (swing) | swing | 1 | (the same) -4.0 dB |
| the hero's voice, struck or speaking (hurt) | hurt | 3 | (the same) -1.0 dB |
| the hero's voice, struck or speaking (warrior_line) | warrior_line | 1 | (the same) -1.0 dB |
| his rush: he sets off | chief_rush | 1 | chief_rush_1 +0.0 dB |
| he strikes what does not give | chief_crash | 1 | chief_crash_1 +0.0 dB |
| his voice (troll_death) | troll_death | 1 | (the same, low-pass 3000 Hz) +1.0 dB |
| the hero, his blows and what they do (gold) | gold | 1 | (the same, low-pass 3000 Hz) -4.0 dB |
| the hero's voice, struck or speaking (warrior_21) | warrior_21 | 1 | (the same) -1.0 dB |

## NOTES

The pieces carry the names your SOUNDS table has already (chief_anew_fight.gd): give each its own files in place of the borrowed ones, pitch 1, 0 dB, and let the game's own small change of pitch (up to 4%) stay.
- One act, one sound. `chief_roars` is his OWN voice, twice over, with his mouth still full: it takes the place of `boss_roar`, which must not be heard from him any more.
- `chief_furrow_1` was not in the film I had (it came before your last work): it is for the ground torn open behind his tree. Not more often than once in two seconds.
- `chief_rolls_1` lasts 2.5 s and grows quicker. If he meets something earlier, fade it in 0.08 s under `chief_crash_1`; if he rolls longer, begin it again from 1.2 s on.
- `chief_uproots_1`: the earth lets go at 1.06 s: that is the picture in which the tree is out.
- `chief_tree_lands_1`: it springs once at 0.36 s. `chief_meat_gone_1`: struck at 0, in the grass at 0.26 s.
- As he comes in: `chief_curls_1` for his first stir, `chief_slam_1` alone for his landing (ledge_crumble, shock_ground and slab_quake beside it go).
- `troll_hurt` at most once in nine seconds and 3 dB lower. The hero's steps, swings and power as the other fights have them (sfx.gd: one way for all).
- Nobody has listened to it: measured only. Before: centre 434 Hz, 2% over 3,000 Hz, 67% under 250 Hz, -17.0 dB. Now: 474 Hz, 2%, 56%, -17.2 dB. A phone's speaker plays hardly anything under 150 Hz: his weight has been laid at 150 to 500 Hz.
