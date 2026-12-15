# Three hero lines replaced (fix/quips-three; his pick, 15 Dec 2026: “Yes, those three (Recommended)”)

| Old line | New line | Where (voices.json `quips`, the same place) | Voice files |
|---|---|---|---|
| “Get over here.” | “Reeled in.” | word.pulling[1] | 6: warrior_64, ranger_64, mage_66, warlock_64, tinkerer_64, brawler_64 |
| “Ice to meet you.” | “A cold reception.” | word.rimeward[1] | 6: warrior_172, ranger_172, mage_174, warlock_172, tinkerer_172, brawler_172 |
| “Hammer time.” | “The hammer falls.” | skill.smash[1] | 1: warrior_207 (the Warrior's move only) |

13 files, as the dispatcher read main. Each said afresh by the game's own voice tool (tools/godot_voices.mjs, `WS_VOICE_LINES` for
these three lines only; the lines changed at their source, src/game/defs.ts QUIPS, which the tool reads, so a later run says the new
words), then brought to its hero's loudness by that hero's own gain (tools/voices_level.py: warrior +7.3, ranger -2.7, mage -0.1,
warlock +0.1, tinkerer +7.2, brawler +5.8 dB), applied once. Nothing paid, no service. Every other voice file byte for byte as it
was (`hashes_before.txt`, `hashes_after.txt`: the 13 files and voices.json differ, nothing else).

## Each new file beside the one it replaces (EBU R128 loudness; sample peak)

| File | Old: length, loudness, peak | New: length, loudness, peak | That hero's lines (median of 40) |
|---|---|---|---|
| warrior_64 | 1.00 s, -21.2 LUFS, -2.1 dB | 0.61 s, -22.5 LUFS, -5.4 dB | -21.2 |
| warrior_172 | 1.07 s, -22.0, -5.6 | 1.18 s, -21.3, -3.1 | -21.2 |
| warrior_207 | 0.76 s, -21.8, -3.0 | 1.00 s, -20.9, -3.1 | -21.2 |
| ranger_64 | 0.81 s, -20.8, -5.7 | 0.47 s, -21.1, -5.0 | -20.9 |
| ranger_172 | 0.83 s, -21.9, -5.7 | 0.94 s, -20.2, -5.6 | -20.9 |
| mage_66 | 0.82 s, -20.8, -10.1 | 0.52 s, -21.8, -10.8 | -21.1 |
| mage_174 | 0.89 s, -21.0, -10.1 | 0.95 s, -20.5, -10.7 | -21.1 |
| warlock_64 | 1.08 s, -21.2, -5.0 | 0.65 s, -21.3, -4.6 | -21.4 |
| warlock_172 | 1.15 s, -21.1, -4.5 | 1.27 s, -21.2, -6.4 | -21.4 |
| tinkerer_64 | 0.65 s, -20.3, -9.9 | 0.39 s, (too short for the measure), -8.5 | -20.6 |
| tinkerer_172 | 0.69 s, -20.6, -8.2 | 0.78 s, -20.4, -10.1 | -20.6 |
| brawler_64 | 0.81 s, -21.3, -5.5 | 0.48 s, -20.4, -5.8 | -21.0 |
| brawler_172 | 0.88 s, -21.3, -5.9 | 0.98 s, -20.9, -6.1 | -21.0 |

Every new file within 1.3 LU of its hero's lines (the Warrior's “Reeled in.” the farthest, 1.3 LU under), and no peak over
-3.1 dB. “Reeled in.” is two words, so it is shorter than the line it replaces; the other two a little longer.

## To hear and to see

- `warrior_reeled_in.mp3`, `warrior_a_cold_reception.mp3`, `warrior_the_hammer_falls.mp3`: the Warrior's old line, half a second,
  his new one.
- `quip_1.png` to `quip_3.png`: each new line over the Warrior's head at the phone's size (1266x585, the picture at twice that),
  from the game (`--only=quipsthree`). All three fit on one line over him.
