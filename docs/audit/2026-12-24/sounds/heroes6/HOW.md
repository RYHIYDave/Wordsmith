# The six new heroes' own sounds: 89 files for 72 moments

Made for docs/audit/2026-12-24/heroes6/seats/SOUNDS.md (feat/heroes6-seats): every moment asks for a sound by a name of its own and plays a borrowed one until the file is there. Here are the files. No code is needed.

1. Copy every mp3 of this folder into `godot/assets/sound/`, import once (`godot --headless --path godot --import`), commit them with their .import files as the others there are.
2. Two numbers want changing in heroes/*.gd or six_kit.gd:
   - `cn_shot` is asked for at -6.9 dB because two borrowed files played together. With its own file: -3.5 dB.
   - `gl_stylish` (the arena shouts) at most once in 2.5 seconds, however often he is stylish; else it becomes a noise. `gl_favour_full` always.
3. `ss_hit` is soft on purpose: it lies under the game's own `hit`.
4. The voices (`<hero>_attack_a_1` ...) are not here.

HOW THEY WERE MADE: from takes already in the workshop (bones, chains, iron, stone, ice, a lock, a bell) and by script; nothing new was generated. NOBODY HAS LISTENED TO THEM: only measured. Loudest 50 ms, as today's: swing -13, hit -11, shot -11, explode -9.5, slam -10 to -12.

| name | takes | seconds | loudest 50 ms, dB | centre, Hz |
|---|---|---|---|---|
| **Necromancer: hollow bone and air, no steel** | | | | |
| nc_tap1 | 1 | 0.30 | -13.3 | 602 |
| nc_tap2 | 1 | 0.30 | -13.3 | 730 |
| nc_tap3 | 1 | 0.42 | -12.3 | 469 |
| nc_dead_strike | 2 | 0.48 | -17.0 | 498 |
| nc_dead_up | 2 | 0.86 | -19.0 | 453 |
| nc_dead_sent | 1 | 0.48 | -15.5 | 483 |
| nc_dead_burst | 2 | 0.42 | -10.5 | 302 |
| nc_dead_rise | 1 | 0.81 | -10.0 | 373 |
| nc_dead_gone | 1 | 0.44 | -19.0 | 542 |
| nc_big_in | 1 | 0.99 | -14.5 | 477 |
| nc_dead_climb | 1 | 0.28 | -18.0 | 554 |
| nc_big_step | 1 | 0.62 | -8.6 | 652 |
| nc_scythe_go | 1 | 1.24 | -12.5 | 538 |
| nc_scythe_back | 1 | 0.55 | -13.0 | 523 |
| nc_swap | 1 | 0.35 | -15.0 | 503 |
| **Assassin: short, close, dry; steel only as a breath** | | | | |
| as_tap1 | 1 | 0.24 | -13.6 | 589 |
| as_tap2 | 1 | 0.24 | -13.6 | 561 |
| as_tap3 | 1 | 0.54 | -12.4 | 644 |
| as_paid | 1 | 0.69 | -11.5 | 413 |
| as_paid_all | 1 | 1.06 | -10.0 | 542 |
| as_big_in | 1 | 0.84 | -16.0 | 1186 |
| as_big_step | 1 | 0.45 | -11.0 | 1027 |
| as_knives_go | 1 | 0.38 | -11.5 | 722 |
| as_knife_in | 2 | 0.17 | -14.6 | 576 |
| as_knife_out | 2 | 0.16 | -20.0 | 1272 |
| as_knife_back | 2 | 0.10 | -20.0 | 396 |
| **Cannoneer: powder, iron, wood** | | | | |
| cn_shot | 2 | 0.62 | -7.8 | 298 |
| cn_ball_blow | 2 | 0.58 | -11.5 | 314 |
| cn_keg_down | 1 | 3.30 | -14.0 | 521 |
| cn_keg_blow | 2 | 0.85 | -9.2 | 291 |
| cn_big_in | 1 | 1.46 | -14.5 | 568 |
| cn_big_step | 1 | 0.69 | -9.0 | 534 |
| cn_big_go | 1 | 1.15 | -7.8 | 269 |
| cn_big_blow | 1 | 1.50 | -7.6 | 302 |
| cn_lands | 1 | 0.89 | -11.1 | 197 |
| cn_kick | 1 | 0.45 | -9.5 | 285 |
| **Gladiator: steel and bronze, an arena behind him** | | | | |
| gl_tap1 | 1 | 0.24 | -13.4 | 608 |
| gl_tap2 | 1 | 0.24 | -13.4 | 689 |
| gl_tap3 | 1 | 0.62 | -12.0 | 506 |
| gl_stylish | 2 | 0.62 | -21.0 | 641 |
| gl_favour_full | 1 | 0.95 | -14.0 | 681 |
| gl_finish | 1 | 0.85 | -9.6 | 299 |
| gl_salute | 1 | 0.62 | -14.0 | 885 |
| gl_big_in | 1 | 0.34 | -15.5 | 652 |
| gl_big_step | 1 | 0.46 | -10.5 | 834 |
| gl_disc_go | 1 | 0.66 | -12.3 | 719 |
| gl_disc_hit | 2 | 0.30 | -12.0 | 685 |
| gl_disc_back | 1 | 0.42 | -12.5 | 524 |
| **Cleric: a block of black iron on a long chain, a ward like thick ice** | | | | |
| cl_tap1 | 1 | 0.35 | -12.8 | 370 |
| cl_tap2 | 1 | 0.35 | -12.8 | 426 |
| cl_tap3 | 1 | 0.61 | -11.6 | 335 |
| cl_ward_up | 1 | 0.62 | -13.0 | 500 |
| cl_ward_caught | 2 | 0.32 | -14.0 | 352 |
| cl_ward_broken | 1 | 0.50 | -11.5 | 646 |
| cl_ward_go | 1 | 0.42 | -10.5 | 344 |
| cl_big_in | 1 | 1.02 | -14.0 | 314 |
| cl_big_step | 1 | 0.64 | -9.5 | 428 |
| cl_round_hit | 2 | 0.71 | -6.0 | 176 |
| cl_judge_go | 1 | 0.44 | -13.0 | 358 |
| cl_judge_down | 1 | 1.55 | -7.9 | 187 |
| **Gunslinger: bone wands, dry cracks with a spark in them** | | | | |
| ss_tap1 | 1 | 0.17 | -12.4 | 464 |
| ss_tap2 | 1 | 0.17 | -12.4 | 452 |
| ss_tap3 | 1 | 0.22 | -11.4 | 406 |
| ss_hit | 2 | 0.42 | -21.0 | 843 |
| ss_reload | 1 | 1.30 | -17.0 | 520 |
| ss_ring | 1 | 0.38 | -13.0 | 547 |
| ss_fan | 1 | 0.58 | -13.0 | 528 |
| ss_fan_shot | 3 | 0.12 | -13.0 | 484 |
| ss_big_in | 1 | 0.50 | -14.5 | 537 |
| ss_dance_shot | 2 | 0.12 | -10.5 | 519 |
| ss_dance_out | 1 | 0.87 | -15.0 | 442 |
| ss_all_down | 1 | 0.45 | -10.0 | 271 |
