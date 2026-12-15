# The town after floor 20: the four new passing lines, for the dispatcher's ear (fix/town-lines-20)

His yes, 15 Dec 2026, by pop-up, the lines shown to him: “Yes, all 17 (Recommended)”. The four said by the game's own voice tool
(tools/godot_voices.mjs, its new table TOWN_AFTER_20; each townsperson in their own TOWN_VOICE, at the town's 0.55), only those four
made afresh (`WS_VOICE_LINES`), then each brought to its speaker's loudness by that speaker's own gain from tools/voices_level.py,
applied once (armourer +12.5, mystic +4.2, stranger +2.7, wordsmith +4.8 dB; Vorbis q2, 24 kHz, mono, as the others).

Every other file under godot/assets/voices is byte for byte as it was: their SHA-256 hashes before and after are the same
(`hashes_before.txt`, `hashes_after.txt`; the only differences are the four new files and voices.json).

## The files to hear: one a speaker, its old line, half a second, its new line

| File | Old line (its file) | New line (its file) |
|---|---|---|
| `wordsmith.mp3` | “Every rune remembers.” (town/wordsmith_3.ogg) | “The words are home. Well done.” (town/wordsmith_6.ogg) |
| `armourer.mp3` | “Bring it back dented.” (town/armourer_4.ogg) | “Heard the bells? Fine work.” (town/armourer_6.ogg) |
| `mystic.mp3` | “A ring for every finger.” (town/mystic_3.ogg) | “The stars are loud tonight.” (town/mystic_6.ogg) |
| `stranger.mp3` | “You never saw me.” (town/stranger_3.ogg) | “Quiet's bad for business.” (town/stranger_6.ogg) |

## The four new files, measured

| Speaker | Length | Loudness (EBU R128) | Peak | Their six old lines: loudness, lengths |
|---|---|---|---|---|
| wordsmith | 1.35 s | -21.9 LUFS | -10.7 dB | -20.6 to -22.2 LUFS; 0.70 to 1.22 s |
| armourer | 1.47 s | -22.3 LUFS | -3.7 dB | -21.2 to -22.8 LUFS; 0.82 to 1.22 s |
| mystic | 1.18 s | -21.7 LUFS | -11.3 dB | -21.2 to -22.0 LUFS; 0.82 to 1.44 s |
| stranger | 1.12 s | -21.4 LUFS | -3.7 dB | -20.8 to -21.5 LUFS; 0.28 to 1.00 s (“Psst.”, 0.28 s, too short for the measure) |

No peak over -1 dBFS (the highest -3.7 dB). The speakers as a whole sit at -22.5 LUFS (voices_level.py); a single line's loudness
moves round that, and each new one lies inside its speaker's own six.

**How they sound beside the old ones** (measured, not heard: nobody here can listen): the same voice in each pair, for they are made
by the same recipe in code (TOWN_VOICE: the armourer in the Warrior's voice, the mystic and the wordsmith in the Mage's, the stranger
in the Ranger's), a mumble with the line's words over the head, as the six before. Their pitch matches their old lines' (the
armourer about 73 Hz against 68; the mystic 364 against 333; the wordsmith 375 against 336; the stranger, a breathy voice, no clear
pitch in either) and so does their brightness (spectral centre within 10 to 35 Hz of the old, the stranger's 2,257 against 2,316).
They are as clear as the old: the same level, no clipping, no silence at their heads. Each new line is a little longer than most of
its speaker's old ones, being longer lines (five or six words against two to four).

**The 3.0 s a line stays up** (speech.gd TAG_TIME): the longest new line is 1.47 s (the armourer's), well within it. Nothing done.
