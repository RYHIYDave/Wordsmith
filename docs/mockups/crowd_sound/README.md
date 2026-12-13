# Crowded fights' sound, mended (branch fix/crowd-sound)

From the launch audit's sound part (docs/audit/2026-12-13/sound-music.md on audit/sound-music, its ten worst's 4): a crowded fight
clipped and cut its own sounds off. The guards the web game had (src/engine/audio.ts), put into godot/scripts/sfx.gd:

1. LIVE: a hard limiter on the Master bus (ceiling -0.3 dB, no gain before it): nothing below the ceiling is touched.
2. LIVE: the same sound is not started again inside 40 ms (by the game's clock).
3. LIVE: spoken lines (a boss's, the hero's, the town's: play_path) and the hero's shouts, grunts and death cry (voice) have 4
   players of their own, which no effect takes.
4. SWITCH, OFF: SFX_PITCH_SPREAD, each effect 4% higher or lower at random; `--sfx_pitch_spread=1` to hear it.

## The films (Godot's movie writer, the game's own mix; tools/crowd_sound_films.sh; measures in `measures/`)

A crowd (22 to 25 monsters) is woken round a Warrior who cannot be hurt, who strikes and whirls at the nearest, for 22 s. Before =
the same check on tonight's update without the mend; after = with it. The crowds are placed at random, so the two runs are not the
same fight sound for sound.

| Run | Sounds started | Busiest second | Cut off (a player taken while its sound had more than 50 ms to play) | Samples at full scale | Peak | Whole RMS |
|---|---|---|---|---|---|---|
| Floor 12 (rats), before | 360 | 27 | 88 | 597 | 0.00 dBFS | -14.3 dB |
| Floor 12, after | 222 | 29 | 30 | 0 | -0.30 dBFS | -16.5 dB |
| Floor 12, after, pitch spread on | 185 | 26 | 30 | 0 | -0.30 dBFS | -16.3 dB |
| Floor 2 (skeletons, bats, shades), before | 210 | 53 | 51 | 2,160 | 0.00 dBFS | -14.7 dB |
| Floor 2, after | 121 | 27 | 14 | 0 | -0.30 dBFS | -17.4 dB |

The cuts left after the mend are effects taking effects (12 players); no spoken line or cry is among them (check 07, 08).

**Quiet play is unchanged.** The town, 12 s, nothing fighting: each second's RMS and peak before and after are the same to 0.1 dB
for the first 10 s (music only: -34.1, -30.3, -30.0, -30.3/-30.2, -30.8, -31.7, -29.8, -29.7, -31.5, -31.4 dB); the last 3 s differ
by a brazier's pop that comes at random. One skeleton on floor 1: -21.7 dB before, -21.1 after (its blows come at random times).

## For his ear (each 20 s, from 2 s into the floor 12 film)

- `floor12_crowd_before.mp3`: as tonight's update plays it.
- `floor12_crowd_after.mp3`: with the three LIVE guards.
- `floor12_crowd_after_pitch_spread_on.mp3`: with the pitch spread on too (the switch, off until his yes).

Measured before he hears them: before RMS -14.5 dB, peak +0.1 dB (the wav had 597 clipped samples); after -16.4 dB, peak -0.6 dB,
none clipped; pitch on -16.3 dB, peak -0.5 dB, none clipped.

## The checks

- `--only=crowdsound --part=check` (check_crowd_sound.gd), 10 checks: before the mend 6 WRONG (no limiter twice; five `hit`s in one
  frame all started; the Warden's line and the death cry cut off by 30 blows; the pitch spread could not be turned on), 0 script
  errors; after, 10 OK, 0 script errors.
- `--only=audiooptions`: 24 checks, 0 wrong (its reading of the last player used now knows the lines' own players).
- `--only=newsounds --newsounds=1 --place=floor1`: 39 checks, 0 wrong (its two store moments now pressed 60 ms apart, as a player's
  would be; one earlier run had 2 wrong: that press inside 40 ms, and Smoking's miss, which is a dice roll (class_words.gd
  `misses`) and passed on the next run and before the mend).
