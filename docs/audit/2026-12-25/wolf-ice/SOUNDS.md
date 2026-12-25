# The frozen lake: the sounds it needs and has not got

Every piece has its place in the game already: a file `godot/assets/sound/<name>_1.mp3` (and `_2`, `_3` to take turns), imported, is heard at its moment; till then the place is silent. Both films' `sounds.json` carry a line with `"missing": true` at each moment one of them would be heard, on the film's own clock.
All of them in the same dark key as the wolf's own (`docs/audit/2026-12-24/sounds/wolf/HOW.md`): little over 3,000 Hz, no melody.

| name | the moment | how long | what one hears |
|---|---|---|---|
| `wolfn_ice` | THE HOWL: 0.35 s after he stands on the plates, as the light starts up the frozen fall; his voice comes 0.35 s later and lies over it | 3.2 s | the whole lake hums under them, very low, then two long cracks run away through it, one near, one far; the last second only the hum |
| `wolfn_slide` 1 to 3 | after the howl, the near firs first, from 0.9 s to 2 s after it; again as he dies | 1.1 s, may lie over each other | snow slides off a fir: a soft rush down, a dull heap at its foot, one bough springs back |
| `wolfn_print` 1 to 4 | he comes unseen: each paw on hard snow, every 0.10 to 0.17 s in the last second before the snap, louder as he comes nearer (the game sets that) | 0.12 s | a heavy paw breaks a crust: one short dry crunch, deep under it |
| `wolfn_claw` 1 to 4 | the same, where the ice is bare | 0.16 s | four claws catch on ice, one hard scratch, no squeal |
| `wolfn_crust` 1, 2 | THE SNAP'S SIGN: the crust round the hero breaks into shards, 0.45 to 0.6 s before the teeth shut | 0.5 s, growing | cracks that run, small, quicker and quicker, cut off where the snap begins |
| `wolfn_squall` 1, 2 | he goes into the driven snow: the white wall comes in from the edge | 0.5 s in, then 1.5 s that thin out | a gust that hisses with grains, no whistle |
| `wolfn_burst` | HIS ARRIVAL: he comes up out of the bank, 1.7 s into the scene; `wolfn_arrive_1` follows 0.35 s later | 1.0 s | a weight of snow thrown up from below, half a second of nothing, then it falls back round him in lumps |
| `wolfn_hush` | HIS END: 0.95 s after the last blow, all the snow that hangs in the air falls at once | 1.0 s, then silence | one broad soft fall on all sides, like a sheet let go; after it nothing at all for half a second |
| `wolfn_sweep` | HIS END: 1.6 s after the last blow the ice is swept bare, outward from where he stands | 1.6 s | dry snow drawn over glass, away from the ear, and gone (now `wolfn_wind_1`, 3 dB softer, stands in for it) |
| `wolfn_under` | HIS LAST PICTURE: 6.9 s after the last blow his mirror image trots away under the ice | 3.4 s | paws from below, eight or nine to the four of a trot, dull as through a wall, each a little further off; the ice hums once, last |
| `step_snow` 1 to 4 | the hero's steps where snow lies (now `step_gravel`) | 0.1 s | |
| `step_ice` 1 to 4 | the hero's steps on bare ice (now `step_stone`) | 0.1 s | |

The great wave has `wolfn_wave_1`, made for fog: on the lake it could do with more hiss and one heavy fall as it goes over him, 2.5 s, the same length.
