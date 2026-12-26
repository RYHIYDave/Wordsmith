# The Mist Wolf on his lake: the sounds he lacks

Seven. Until they are made, something the lake already has is heard at each of these moments (last column); as soon as a file of the name lies in `godot/assets/sound/`, it is heard instead, without a change of the code (`godot/scripts/snow/wolf_lake.gd`, `sound`). In both films' `sounds.json` each of them stands with `"missing": true` at its second; only `wolfn_lands` does not, it is asked for since the films were made: the Warrior's at 35.7, 36.2, 73.2 and 73.7 s, the Ranger's at 33.4, 33.9, 75.5 and 76.0 s.
Level as his other pieces: each carries its own, 0 dB on the scale of `docs/audit/2026-12-24/sounds/wolf/`.

| piece | the moment | what one should hear | how long | heard now in its place |
|---|---|---|---|---|
| `wolfn_skid` | THE SKID: his four paws are down and he cannot stop. Begins with the landing, in every skid but one against ice; nine or ten times a fight. One sound for the whole of it | four sets of claws dragged over ice: loud and rough at once, lower and slower as he does (0 to 0.62 s); then five or six quick uneven scratches as his hind feet seek hold, the last one holds | 1.05 s | `wolfn_sweep`, 2 dB louder |
| `wolfn_slam` | he slides into a block of ice or a stone with his shoulder, 0.24 s after the landing (in place of `wolfn_skid`) | a heavy soft body against ice, the ice answers with one dull knock; no voice | 0.45 s | `wolfn_tumble`, lower |
| `wolfn_tears` | THE HOWL: a piece of the fall comes loose, 0.5 s before it strikes; heard of the two that are meant for the hero, the first and the fourth, 1.26 s apart | a creak that tears, quicker and quicker, its END on the blow | 0.50 s | `wolfn_crust`, 3 dB softer |
| `wolfn_strikes` | that piece strikes the lake and stays standing in it; of the five, 0.42 s apart, the first, the third and the fourth are heard | ice as large as a cart on ice a yard thick: deep, short, most of it under 250 Hz, a few splinters after it | 0.8 s | `wolfn_burst`, a third lower |
| `wolfn_lands` | HE COMES DOWN OVER THE ICE: from the ledge onto a standing block, from there onto a second, half a second apart; other pieces still strike round him | a heavy soft body on ice, four sets of claws bite at once, the block gives one short crack and holds; no voice | 0.35 s | nothing |
| `wolfn_smash` | he leaps THROUGH a standing block, at the hero behind it; once a howl | the same ice bursting from the side: brighter, wider, the pieces skitter away over the lake | 1.0 s | `wolfn_burst` |
| `wolfn_falls_in` | a block has stood its time (11 to 14 s) and sinks in on itself; of several that go together one is heard | soft: wet snow and small ice settling | 0.8 s | `wolfn_slide`, lower |

## What of the lake's sounds stayed, and what went

| piece | its moment now |
|---|---|
| `wolfn_ice` | the howl goes into the fall: 1.0 s after he stands on the plates, as the white cracks run up it |
| `wolfn_howl` | 0.25 s before that |
| `wolfn_slide` 1 to 3 | the firs shed their snow as the first piece strikes and the lake shakes: one is heard for all |
| `wolfn_print` | his first steps out of the mist as he arrives; in the fight one sees him run, and hears `wolfn_come` |
| `wolfn_claw` | his slash comes down; and he lands on the lake after the howl |
| `wolfn_crust` | nothing of its own any more; it stands in for `wolfn_tears` |
| `wolfn_burst` | nothing of its own any more; it stands in for `wolfn_strikes` and `wolfn_smash` |
| `wolfn_sweep` | nothing of its own any more; it stands in for `wolfn_skid` |
| `step_snow`, `step_ice` | the hero's steps, as before |
| out: `wolfn_squall` 1 and 2, `wolfn_hush`, `wolfn_wave_ice`, `wolfn_under` | the driven snow, the wave and the wolf under the ice are gone, and these with them (they still lie in `docs/audit/2026-12-25/sounds/wolf_ice/`) |

His voice is what it was: `wolfn_come` before a leap and as he cuts in, `wolfn_leap` as he goes up on the plates, `wolfn_snap` as his jaws shut, `wolfn_near`, `wolfn_slip`, `wolfn_eye`, `wolfn_breath`, `wolfn_wall`, `wolfn_tumble`, `wolfn_grip`, `wolfn_drag`, `wolfn_hurt`, and at his end `wolfn_death`, `wolfn_wind`, `wolfn_shred`.
