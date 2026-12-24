# The bone monster's sounds (he_fights_3.mp4, 67.1 s; every one in sounds.json, the music alone in fight_music.m4a)

446 sounds, 6.6 a second. HIS: 63, 0.94 a second, in the fight alone 0.94 too (at most 1.2 wanted). His small ones': 9, 0.13 a second (at most 0.6). The hero's, the gate and the place: 374.
The film's track by film_sound.py: centre 970 Hz (wanted at most about 1,000), 49.7% under 250 Hz (at least 40), 8.3% over 3,000 Hz (at most 10), -17.9 dB (-16 to -18.5).

His own sounds are wired as docs/audit/2026-12-24/sounds/bones/HOW.md says (branch claude/happy-shannon-jfjx0w). `boss_roar` is heard nowhere in his scene or his fight.

| what he does | sound | how often |
|---|---|---|
| entrance: the skull rolls to the boot, knocks, rocks | amg_skull | 1 |
| entrance: the bones pour | amg_pour | 1 |
| entrance: a hand set down | amg_hand | 5 |
| entrance: he draws himself up | amg_rise | 1 |
| entrance: his roar | amalgam_roar | 1 |
| entrance: he comes down on the floor, the bones after him | amg_fall, amg_rain | 1, 1 |
| his walk: a hand set down | amg_hand | 8 |
| his fan, his rain, his floor arms: the blow | amg_fall | 1, 1, 3 |
| his floor arms: the ring comes up, shuts | amg_arms, amg_shut | 3, 1 |
| his devour: the rake, the bite | amg_rake, amg_bite | 2, 2 |
| his rain: his roar as he flings them, a skull bursts | amalgam_roar, amg_burst | 1, 4 |
| a beast kicks inside him, breaks out | amg_kick, amg_ribs | 4, 4 |
| he speaks | amalgam_* | 7 |
| his end: he comes down, the last bones, seven skulls knock on the heap, the last rolls to the boot | amg_fall, amg_rain, amg_burst, amg_skull | 1, 1, 7, 1 |
| a mite's or a beast's bite | amg_teeth | 9 |

Made here from the game's own files, for "the same, low-pass" in HOW.md: amg_teeth (atkBones, 2,400 Hz), amg_chip (bones_death, 2,800), amg_tap (bones_hurt, 2,800), amg_kick (slam, 800).

Not as HOW.md has it:
- The low-pass on the hero's and the hall's own sounds (whirl, power, crit, his landing, the gates, the cave) is not made; only their dB, while he is fought (`softer` in sfx.gd).
- The Ranger is not in HOW.md. His bow is softened here by the measure of this film: bowDraw -12 dB (92% of it lies over 3,000 Hz), arrowHit -7, shot -1.
- A skull knocking on the heap at his end is amg_burst at -7 dB.
