# The Mist Wolf's own sounds

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `wolfn_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero and the game | step_earth | 31 | (the same) +0.0 dB (28 times); (the same, low-pass 1700 Hz) -6.0 dB (3 times) |
| the wolf | gust | 17 | wolfn_wave_1 -5.2 dB (1 times); OUT (5 times); wolfn_come_1 at -1.00 s +0.0 dB (6 times); wolfn_leap_1 +0.0 dB (2 times); wolfn_breath_1 +0.0 dB (2 times); wolfn_wind_1 +0.0 dB (1 times) |
| the wolf | surge_wave | 7 | OUT (1 times); wolfn_come_1 at -0.75 s +0.8 dB (1 times); wolfn_wall_1 +0.0 dB (2 times); wolfn_wall_1 +0.8 dB (1 times); wolfn_wave_1 +0.0 dB (2 times) |
| the wolf | wolf_hurt | 11 | wolfn_near_1 at -0.10 s +0.0 dB (1 times); wolfn_tumble_1 +0.0 dB (3 times); wolfn_hurt_1 +0.0 dB (1 times); OUT (4 times); wolfn_hurt_2 +0.0 dB (1 times); wolfn_hurt_3 +0.0 dB (1 times) |
| the wolf | smoke_puff | 28 | OUT (16 times); wolfn_eye_1 +0.0 dB (2 times); wolfn_eye_2 +0.0 dB (1 times); wolfn_slip_1 +0.0 dB (4 times); wolfn_slip_2 +0.0 dB (3 times); wolfn_eye_3 +0.0 dB (1 times); wolfn_shred_1 +0.0 dB (1 times) |
| the wolf | slam | 1 | wolfn_arrive_1 at -0.07 s +0.0 dB |
| the wolf | atkBite | 5 | OUT (1 times); wolfn_snap_1 +0.0 dB (1 times); wolfn_grip_1 +0.0 dB + wolfn_? at +0.12 s +0.0 dB (1 times); wolfn_snap_2 +0.0 dB (1 times); wolfn_snap_3 +0.0 dB (1 times) |
| the hero and the game | whirl | 53 | (the same, low-pass 6000 Hz) -4.0 dB |
| the hero and the game | hit | 68 | (the same) -1.0 dB |
| the hero and the game | swing | 19 | (the same) -3.0 dB (15 times); (the same, low-pass 1700 Hz) -6.0 dB (4 times) |
| the hero and the game | crit | 7 | (the same) -3.0 dB |
| the wolf | wolf_aggro | 2 | wolfn_howl_1 at -0.05 s +0.0 dB |
| the hero and the game | hurt | 1 | (the same) +0.0 dB |
| the wolf | wolf_death | 1 | wolfn_death_1 at +0.15 s +0.0 dB |
| the hero and the game | gold | 1 | (the same) -10.0 dB |

## Which sound belongs to what (the table above only knows "the wolf": go by this list)

| What happens | the piece | when it begins | level |
|---|---|---|---|
| Its arrival: fog rolls in, nothing to be seen | `wolfn_wave_1` | as the scene begins | -5 dB |
| something breathes in there | `wolfn_near_1` | 0.6 s later | 0 |
| it breaks out of the fog, jaws open, and stands growling under its name | `wolfn_arrive_1` (3.6 s: bark and landing first, jaws at 0.13 s, the growl from 0.3 s) | 0.07 s before the landing; `wolfn_come_1` 1.15 s before that | 0 |
| THE SNAP | `wolfn_snap_1` to `_3` in turn | as the teeth meet; `wolfn_come_1` (1.5 s, ends where the teeth shut) 1.25 s before, as soon as it sets off | 0 |
| THE FOG STANDS UP ROUND HIM | `wolfn_wall_1` (2.3 s: a breath drawn in from all sides, shut at 1.36 s) | as the wall begins to rise | 0 |
| while it stands: every other sound 6 dB down and dull (low-pass 1700 Hz) | | till it falls | |
| an eye opens | `wolfn_eye_1` to `_3` in turn | as it opens | 0 |
| THE TRUE ONE BREATHES (one must find it by ear too) | `wolfn_breath_1` | with the two wisps over its eyes, from its side of the picture | 0 |
| struck there, it falls out of its wall | `wolfn_tumble_1` | as it is struck; also when it lets go of the leg | 0 |
| BY THE LEG | `wolfn_grip_1`, then `wolfn_drag_1` 0.12 s later (2.3 s, rising; cut it off within 0.05 s when he is free) | as it takes hold | 0 |
| INTO THE DARK with him | `wolfn_dark_1` (jaws at 0.10, 0.27, 0.40 s) | as he is gone among the trees | 0 |
| it leaps up on its rock | `wolfn_leap_1` | as it leaves the ground, the paws at 0.42 s | 0 |
| THE HOWL | `wolfn_howl_1` (2.7 s; at 2.75 s the wood answers, very faint) | 0.05 s before its head goes up | 0 |
| THE WAVE | `wolfn_wave_1` (it goes over him at 1.3 s) | as the wave breaks loose, 1.3 s before it reaches the middle | 0 |
| it slips into its fog | `wolfn_slip_1`, `_2` in turn | as it dissolves; not at every small puff | 0 |
| it is struck | `wolfn_hurt_1` to `_3` in turn, at most once in six seconds | | 0 |
| half its life gone, the fog grows chest-high | `wolfn_wall_1` | | +1 dB |
| ITS END | `wolfn_wind_1` (7.2 s: far off, at 1 s through every tree, then a little left) as the wind comes; `wolfn_death_1` 0.15 s after it dies; `wolfn_shred_1` with its last shred | | 0 |

- `wolf_hurt`, `wolf_aggro`, `wolf_death`, `atkBite`, `gust`, `surge_wave`, `slam` and the small `smoke_puff`s are heard nowhere in this scene and fight any more. The other wolves of the floor keep theirs.
- The hero in this fight: `whirl` 4 dB softer (low-pass 6000 Hz), `swing` and `crit` 3 dB, `hit` 1 dB, `gold` 10 dB.
- Measured: centre 435 Hz, 1.6% over 3,000 Hz, 51% under 250 Hz, -17.1 dB. It is a dark fight on purpose; nobody has listened to it yet.
