# His fight on the shore: wet sand instead of stone (made by script, no credits, 26 Dec 2026)

| file | what | when it is strongest | in place of (chained_fight.gd ON_SHORE) |
|---|---|---|---|
| `moor_furrow_1` to `_3` (1.2 s) | the whole chain ploughs round through wet sand: a rush that grows and passes, links knock dully under it, the wall slumps shut | 0.55 to 0.61 s: put that moment where the furrow passes the hero | `cf_sweep` (it was `chained_sweep`, a chain over paving) |
| `moor_thud_1` to `_3` (0.5 s) | he falls, or strikes the ground: flat and deep, water jumps and drips | at once (0.03 to 0.06 s) | `cf_thud` (it was `chained_fall`, on stone) |

Loudness as made: the loudest 50 ms at -12.5 and -10.5 dB; play them at 0 dB, pitch 0.96 to 1.04 at random. Nobody has listened to them; they are only measured.
`chained_swing`, `chained_wind`, `chained_round`, `chained_breath` stay as they are: they are air, iron and his breath, not the ground.
