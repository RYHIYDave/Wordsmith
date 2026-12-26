# The sounds of the Queen of Glass's new fight

They are made and in the game (19 pieces, `godot/assets/sound/gqueen_*.mp3`), played at the levels their maker gave. The comb begins 0.17 s before its blow, the lash 0.16 s before the train goes. `boss_roar` is silent in her fight. His own steps, swings and hits are 2 to 3 dB back while she fights (`MIX` in `act3/gqueen_fight.gd`; `soft` in `sfx.gd`). The table is the list as it was asked for; "borrowed till then" is what is heard if a file is taken away.

| name | what it should be | how long | how often | borrowed till then |
|---|---|---|---|---|
| `gqueen_comb` | the great comb thrown down through the air with her whole weight behind it: a deep, short rush, no whistle | 0.3 s | about 20 | `swing` |
| `gqueen_furrow` | five long teeth go into stone and tear it open: a low blow, then stone ripping and small chips falling | 0.8 s | about 20 | `rake` |
| `gqueen_train` | the train is jerked taut and its end tears off: heavy cloth sewn with glass, one dull rip and a handful of shards | 0.7 s | 0 to 3 | `break_glass` |
| `gqueen_fall` | she goes over backwards, or out of her mirror onto her face: a body and much heavy glass strike the floor | 0.9 s | about 3 | `slam` |
| `gqueen_freeze` | the squares of her line freeze one after another: a low creak of ice that runs away from the ear | 0.7 s | about 5 | `frost` |
| `gqueen_flight` | she is over the squares in a blink: one deep rush that is gone at once, like a great door shutting on air | 0.4 s | about 5 | `foe_lunge` |
| `gqueen_pawn` | a glass piece as heavy as a man comes down on a square: a dull knock, the slab cracks under it | 0.4 s | about 20, up to three close together, so quiet | `shock_ground` |
| `gqueen_shatter` | a tall standing glass bursts: a low crack first, then the pieces falling on stone | 1.0 s | about 12 | `mirror_break` |
| `gqueen_glass_in` | tall glasses rise out of the floor: a low hum that swells and stops short | 0.8 s | about 10 | `mirror_rise` |
| `gqueen_beam` | daylight thrown like a spear from glass to glass: a deep roar that burns on, no whistle and no singing tone | 1.6 s | about 3 | `beam` |
| `gqueen_swing` | a standing glass, struck, swings round on its foot and throws the light back: a groan of its frame, then a dull blow | 0.6 s | 0 to 3 | `mirror_swing` |
| `gqueen_end` | the same crack runs through her and her last glass, slowly, stops, and then both fall to pieces | 2.6 s | once | `mirror_crack` |

The sounds of her signs, her windows and her sweep (`docs/audit/2026-12-25/sounds/gqueen2/HOW.md`; `take` in `act3/gqueen_fight.gd`), at the level they carry:

| name | when |
|---|---|
| `gqueen_shards_1`, `_2`, `_3` | shards rise: the comb's sign, the lash's, the way from her glass to him |
| `gqueen_square_1`, `_2` | a piece leans, the square under it breaks; one after the other |
| `gqueen_dust_1` | the sun's dust gathers, 1.13 s before the light |
| `gqueen_dark_1` to `_3` | a window goes out, a glass of the ring breaks, her great glass at her end; many at once: two |
| `gqueen_sweep_1`, `_2` | she sweeps to one who keeps away, and to her place for the sun |

Her voice (six pieces, `docs/audit/2026-12-24/sounds/voices/HOW.md`; the table is `VOICE` in `act3/gqueen_fight.gd`), rare:

| name | when | how often in a fight |
|---|---|---|
| `gqueen_roar_1` | the first window's light goes out | once |
| `gqueen_roar_2` | with her great move | at most 2, 14 s apart |
| `gqueen_hurt_1` to `_3` | she is found in her ring, her daylight is sent back at her, or she is jerked back by her own train | at most 3 |
| `gqueen_death_1` | as the crack runs through her | once |

The other sounds go 3 dB back for 0.7 s under `gqueen_roar_1` and her death. An ordinary blow on her draws no cry. She speaks no words. One empty place is kept for one line as she comes: `LINE_AS_SHE_COMES` in `act3/gqueen_fight.gd`.

Floors 16 to 20 have no song of their own, so there is no `fight_music.m4a`.
