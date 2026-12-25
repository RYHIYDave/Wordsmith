# The Rat King's own sounds (35 files, about 1 MB)

Made for the pile as it fights on `art/ratking-anew` d9fabfa80. They take the place of `ratking_roar_*`, `ratking_hurt_*` and the
stock `slam_*` wherever HE acts. `ratking_roar` and `ratking_hurt` do not sound in the new fight any more; his spoken line stays
(`ratking_m0_1`, at 6.27 s of the film, a third softer than now: 0.8 of its loudness).
Files go to `godot/assets/sound/`; volume 1.0 (0 dB) unless a number stands here: their loudness is already set against each other.
Pitch: at most 3 % by chance for the everyday ones (scurry, string, fling, lands, struck), none for the great ones.
All times are of `whole_fight.mp4` (77.2 s).

## He comes in
| file | when | what |
|---|---|---|
| rkf_pour | 0.12 | hundreds of rats run out of the four pipes (3.7 s) |
| rkf_climb | 3.28 | the ring closes, they climb over each other |
| rkf_knot | 4.96 | one jerk: the tails pull tight, the whole pack squeals once |
| rkf_kingup | 5.42 | small claws up the heap; 0.8 s in, the crown is set on (one clink) |

## He fights
| file | when | what |
|---|---|---|
| rkf_scurry (3) | while the heap walks, once every 2.5 s at most, 0.9 | crawling, fur, a few claws |
| rkf_rush | at the start of each dart, 0.9 | the small quick run |
| rkf_string_out | 0.30 s after "string" begins | six rats let out, tail in mouth |
| rkf_string (2) | 0.98 s after "string" begins (the swing itself) | a flail of rats sweeps round |
| rkf_fling (3) | each rat as it leaves the heap ("shake") | a short whistle of air and a squeak |
| rkf_lands (3) | each rat as it lands (0.42 s later in the film) | a small thud of fur |
| rkf_roll_up | 0.02 s after "roll" begins, faded out as the wheel starts | the heap winds itself into a wheel |
| rkf_roll | at each start of the wheel, cut (0.06 s fade) at the wall | thumps that come quicker and quicker |
| rkf_roll_wall | the wheel strikes the wall | in place of the stock slam |
| rkf_end_run | 0.35 s after the second wall, 0.75, faded out after 2.4 s | the rats that were knocked loose run home |
| rkf_tower_up | 0.05 s after "tower" begins | climbing, higher and tighter |
| rkf_tower_falls | the tower strikes the stones (45.15) | THE LOUDEST OF THE FIGHT: nothing else of his within 0.8 s |
| rkf_pull | 0.05 s after "star" begins, cut when he snaps back | three packs pull three ways, the tails creak |
| rkf_snapback | he snaps together again (49.08, 67.35) | in place of the stock slam |
| rkf_river | "river" begins (4.2 s; the second lap: play it again at 4.0 s) | a river of rats round the hero |
| rkf_struck (4) | he is hurt, at most one in 1.2 s, 0.9 | a short rough squeal of a few of them |

## The hall
| file | when | what |
|---|---|---|
| rkf_sluice | 0.3 s before the water comes out of the gates, 0.8 (18.00, 46.95, 61.25) | rusty gates, a clank, the water runs through and drains away (5.8 s) |

## His end
| file | when | what |
|---|---|---|
| rkf_end_pull | with the killing blow (71.42), cut when the knot tears | every rat pulls its own way |
| rkf_end_tears | the knot tears (72.84) | the tails snap one after another, the heap falls apart |
| rkf_end_run | 73.35 | they run to the walls, fewer and fewer |
| rkf_crown | the crown strikes the floor (73.38; 4.7 s) | it rolls round, wobbles, lies down, rings out |
| rkf_last | the little king runs (74.95) and again at 0.5 (75.62) | small quick claws |

Nothing rings over his end: no `pickup`, no `gold`, no word of the hero until the crown lies still.
The hero's own `slam` (his lunge) stays, 6 dB softer in this fight; steps -4, `dodge`, `lunge`, `swing`, `hit`, `crit` -3.

## Measured, not listened to
Laid under the film with its music: whole -17.0 dB; the tower's fall -6 and the end -8 in their loudest quarter second; centre
609 Hz; 55 % under 250 Hz, 2 % above 3,000; 0.99 of his own sounds a second. The great blows carry 40 % between 150 and 600 Hz, so
that a phone's small speaker plays them. Twelve effects play at once in the game: `scurry` is the first to give way.
