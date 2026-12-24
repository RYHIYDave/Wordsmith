# The sounds of the six: what each moment asks for

HOW IT WORKS (heroes/six_kit.gd `snd`). Every moment below asks for a sound by A NAME OF ITS OWN. Put `godot/assets/sound/<name>_1.mp3` there (and `_2`, `_3` for more
takes, one is picked) and it is heard, at the loudness in the last column, a little up or down in pitch each time (4%). While there is no such file, what stands under
BORROWED TODAY is heard, exactly as before. "silent" is a moment that has a name and makes no sound yet. Nobody else's sounds are touched.

- MOTION BEFORE: how long his body has been moving when the sound is asked for. The sound starts at the blow, not at the press; a whoosh that should lead into it must be short, or
  be part of the sound before.
- TO ITS PEAK: from the sound's start to the strongest picture. 0 means the first moment of the file must hit: no air before it.
- LASTS: how long the picture goes on, so how long a tail has.
- The same name is never begun twice within 0.04 s. All times in seconds at his plain pace; attack speed shortens MOTION BEFORE only.
- THE FILMS: `docs/audit/2026-12-24/heroes6/seats/films/<hero>.mp4`, 20 s, 30 pictures a second, no sound in them, and `<hero>.sounds.json` beside each: every sound of that film
  (t: the film's second; name; file played; pitch; db; who). who: `hero` his own moments (with `borrowed`: what is played for it today, "" silent), `hit` what a landed blow or a word sounds
  like and his being hurt (shared by all heroes), `voice` his voice, `world` everything else. A moment that borrows two files stands there twice at one `t`.

## Necromancer (nc_)

| what happens | name | motion before | to its peak | lasts | borrowed today | dB |
|---|---|---|---|---|---|---|
| Reap, first cut: bone scythe across | nc_tap1 | 0.27 | 0 | 0.3 | swing | -1.9 |
| Reap, second cut, back | nc_tap2 | 0.30 | 0 | 0.3 | swing | -1.9 |
| Reap, third cut, the wide one | nc_tap3 | 0.30 | 0 | 0.3 | swing | -1.9 |
| one of her dead strikes | nc_dead_strike | 0.2 | 0 | 0.2 | silent | -1.9 |
| somebody she killed stands up out of the floor | nc_dead_up | 0 | 0.4 to 0.8 | 0.8 | silent | -1.9 |
| Bone Burst: her dead run at the place | nc_dead_sent | 0.30 | 0 | 0.4 | silent | -1.9 |
| each of them bursts there (up to seven, one after another) | nc_dead_burst | 0.4 | 0 to 0.07 | 0.4 | explode | -6 |
| Bone Burst with nobody to send: one rises | nc_dead_rise | 0.30 | 0.4 to 0.8 | 0.8 | slam | -8 |
| one of her dead falls apart, its time over | nc_dead_gone | 0 | 0 | 0.4 | silent | -1.9 |
| The Harvest held: the scythe up and turning over her | nc_big_in | 0 | 0.8 | 0.8 | equip | -3 |
| one of her dead climbs the scythe | nc_dead_climb | 0 | 0 | 0.2 | silent | -1.9 |
| the scythe a step bigger (at 0.8, 1.6, 2.4 held) | nc_big_step | 0 | 0 | 0.2 | hit | -10, -8, -6 |
| thrown: a wheel of bone out and back | nc_scythe_go | 0.27 | 0 | 0.7 to 1.3 | whirl | -0.9 |
| caught again | nc_scythe_back | 0 | 0 | 0.67 | equip | -1.9 |
| her roll turned (a talent): she changes places with one of her dead | nc_swap | 0 | 0 | 0.3 | silent | -1.9 |

## Assassin (as_)

| what happens | name | motion before | to its peak | lasts | borrowed today | dB |
|---|---|---|---|---|---|---|
| Stab, right hand | as_tap1 | 0.13 | 0 | 0.15 | swing | -1.9 |
| Stab, left hand | as_tap2 | 0.13 | 0 | 0.15 | swing | -1.9 |
| Stab, both | as_tap3 | 0.20 | 0 | 0.2 | swing | -1.9 |
| The Last One, on 0 to 3 marks: he is behind him and the marks pay | as_paid | 0.23 | 0 to 0.1 | 0.4 | hit | -1.9 |
| The Last One, on 4 to 8 marks: up to eight jade slashes | as_paid_all | 0.23 | 0 to 0.1 | 0.55 | power | -1.9 |
| Juggling held: the knives go up | as_big_in | 0 | 0.8 | 0.8 | equip | -3 |
| three more knives in the air (0.8, 1.6, 2.4) | as_big_step | 0 | 0 | 0.2 | hit | -10, -8, -6 |
| three, six or nine knives let go | as_knives_go | 0.13 | 0 | 0.4 | volley | -0.9 |
| each knife strikes: into a body or point down in the stone | as_knife_in | 0.4 at most | 0 | 0.6 | silent | -3.1 |
| each tears itself out, one after another, 0.045 apart | as_knife_out | 0 | 0 | 0.4 | silent | -4.4 |
| each back in his hands | as_knife_back | 0 | 0 | 0.1 | silent | -4.4 |

## Cannoneer (cn_)

| what happens | name | motion before | to its peak | lasts | borrowed today | dB |
|---|---|---|---|---|---|---|
| Cannon Shot | cn_shot | 0.23 to 0.27 | 0 to 0.07 | 0.37 | explode + shot | -6.9, -0.9 |
| the ball bursts where it lands | cn_ball_blow | up to 0.67 of flight | 0 to 0.03 | 0.23 full, 0.8 all | silent (the blow's own hit is heard) | -1.9 |
| Powder Keg set down, its fuse lit | cn_keg_down | 0.33 | 0 | 0.4, then 3.0 of fuse | trapSet | 0 |
| a keg goes up | cn_keg_blow | 0 | 0 to 0.03 | 0.23 full, 0.8 all | trapBoom | 0 |
| The Big One held: he goes down behind the gun | cn_big_in | 0 | 0.8 | 0.83 | equip | -3 |
| more powder in (0.8, 1.6, 2.4) | cn_big_step | 0 | 0 | 0.2 | hit | -10, -8, -6 |
| fired: he is thrown back 1, 2 or 3 tiles | cn_big_go | 0.10 | 0 to 0.07 | 0.45 of flight | explode + slam | -0.9, -3.1 |
| it lands: 2, 3 or 4 tiles of fire | cn_big_blow | 0.45 of flight | 0 to 0.03 | 0.27 full, 0.87 all | trapBoom + explode | 0, 0 |
| he lands from it with a crash (a talent) | cn_lands | 0 | 0 | 0.4 | slam | -0.9 |
| his roll turned (a talent): he blows himself away | cn_kick | 0 | 0 to 0.07 | 0.4 | explode | -4.4 |

## Gladiator (gl_)

| what happens | name | motion before | to its peak | lasts | borrowed today | dB |
|---|---|---|---|---|---|---|
| Thrust, first | gl_tap1 | 0.17 | 0 | 0.2 | swing | -1.9 |
| Thrust, second | gl_tap2 | 0.17 | 0 | 0.2 | swing | -1.9 |
| Thrust, third, the heavy one | gl_tap3 | 0.27 | 0 | 0.3 | swing | -1.9 |
| done in style: the crowd likes it | gl_stylish | 0 | 0 to 0.2 | 0.5 | silent | -1.9 |
| the crowd's favour is full: his crest burns | gl_favour_full | 0 | 0 to 0.2 | 0.6 | power | -4.4 |
| The Finish | gl_finish | 0.23 | 0 | 0.7 | power | -0.9 |
| The Finish with too little favour: he salutes instead | gl_salute | 0.23 | 0 to 0.2 | 0.5 | equip | -1.9 |
| The Discus held: the shield begins to turn | gl_big_in | 0 | 0.27 | 0.27 | equip | -3 |
| it turns faster (0.8, 1.6, 2.4) | gl_big_step | 0 | 0 | 0.2 | hit | -10, -8, -6 |
| thrown | gl_disc_go | 0.23 | 0 | till it strikes, 0.6 at most | whirl | -1.9 |
| it strikes one and leaps to the next (3, 5 or 8 times) | gl_disc_hit | 0 | 0 | 0.2 | hit | -3.1 |
| back on his arm | gl_disc_back | 0 | 0 | 0.47 | equip | -0.9 |

## Cleric (cl_)

| what happens | name | motion before | to its peak | lasts | borrowed today | dB |
|---|---|---|---|---|---|---|
| Flail, first swing | cl_tap1 | 0.27 | 0 | 0.3 | swing | -1.9 |
| Flail, second swing, back | cl_tap2 | 0.27 | 0 | 0.3 | swing | -1.9 |
| Flail, third, far out before her | cl_tap3 | 0.27 | 0 | 0.4 | swing | -1.9 |
| the Ward goes up | cl_ward_up | 0.10 | 0.07 | 0.07, then it stands up to 4.0 | nova | -6 |
| the Ward catches a blow | cl_ward_caught | 0 | 0 | 0.27 | silent | -1.9 |
| it has caught all it can hold and breaks | cl_ward_broken | 0 | 0 | 0.45 | silent | -1.9 |
| let go: what it caught goes back at them (only when it hits one) | cl_ward_go | 0 | 0 to 0.1 | 0.4 | power | -3.1 |
| Judgement held: the flail begins its circle | cl_big_in | 0 | 0.8 | 0.8 | equip | -3 |
| the circle wider (0.8, 1.6, 2.4) | cl_big_step | 0 | 0 | 0.2 | hit | -10, -8, -6 |
| it goes round through somebody (4 times a second) | cl_round_hit | 0 | 0 | 0.2 | hit | -10.5 |
| let go: up and over, the way to the next | cl_judge_go | 0 | 0.30 | 0.30 | whirl | -1.9 |
| it comes down, the floor breaks, a wave rolls on 4 tiles | cl_judge_down | 0.30 | 0 to 0.07 | 1.6 | slam | 0 |

## Gunslinger (ss_)

| what happens | name | motion before | to its peak | lasts | borrowed today | dB |
|---|---|---|---|---|---|---|
| Shot, right wand | ss_tap1 | 0.13 | 0 | 0.15 | shot | -1.9 |
| Shot, left wand | ss_tap2 | 0.17 | 0 | 0.15 | shot | -1.9 |
| Shot, round and out | ss_tap3 | 0.23 | 0 | 0.15 | shot | -1.9 |
| any shot of his strikes one | ss_hit | up to 0.5 of flight | 0 | 0.2 | silent (the blow's own hit is heard) | -1.9 |
| six gone: he reloads | ss_reload | 0 | 0.27 | 1.5 | equip | -1.9 |
| loaded again: the ring bursts round him | ss_ring | 0 | 0 to 0.1 | 0.38 | nova | -3.1 |
| The Fan begins | ss_fan | 0.20 | 0 | up to 0.6 | volley | -6 |
| each shot of the Fan | ss_fan_shot | 0 | 0 | 0.1 | shot | -1.9 |
| the Dance begins | ss_big_in | 0 | 0.33 | 0.33, then up to 3.0 | equip | -3 |
| every second shot of the Dance (4 a second) | ss_dance_shot | 0 | 0 | 0.1 | shot | -6.9 |
| the Dance ends, the wands spun home | ss_dance_out | 0 | 0 to 0.2 | 0.83 | equip | -1.9 |
| all he hung in the air come down together | ss_all_down | 0 | 0 | 0.4 | slam | -3.1 |

## Shared by every hero, not to be made for the six
The blow as it lands (`hit`, `fire`, `frost`, `zap` by the word on it; `power`, `crit`, the words' own `word_*`), the roll (`dodge`), being hurt, footsteps. THEIR VOICES: the game asks
for `<hero>_attack_a_1` and on (attack_a, _b, _c; hurt_a, _c; hurt_b; death), hero = necromancer, assassin, cannoneer, gladiator, cleric, spellslinger.
