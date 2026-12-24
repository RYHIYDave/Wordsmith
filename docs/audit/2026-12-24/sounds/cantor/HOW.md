# The Cantor's own sounds

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `cantor_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero: his strike | swing | 36 | (the same, low-pass 4500 Hz) -3.0 dB |
| the hero: his blade lands | hit | 165 | (the same, low-pass 4500 Hz) -3.0 dB |
| steps | step_stone | 38 | (the same) -4.0 dB |
| the hero: his lunge | dodge | 12 | (the same) +0.0 dB |
| the hero: his lunge | lunge | 12 | (the same) +0.0 dB |
| his toll: the bell lands | bell_ring | 11 | cantor_bell_1 +0.0 dB |
| the hero: his lunge lands | slam | 12 | (the same) +0.0 dB |
| the hero: his whirl | whirl | 123 | (the same, low-pass 3000 Hz) -4.0 dB |
| his toll: the echo out of the ground | bell_muffled | 11 | cantor_echo_1 at -0.55 s +0.0 dB |
| his words | cantor_2_2 | 2 | (the same) +0.0 dB |
| the song: the ridges run | singing_stones | 4 | cantor_song_1 +0.0 dB |
| the song: the bare ground bursts | explode | 4 | cantor_bursts_1 +0.0 dB |
| the hero: a critical blow | crit | 7 | (the same, low-pass 5000 Hz) -3.0 dB |
| his words | cantor_0_1 | 2 | (the same) +0.0 dB |
| the shout: he breathes in | gust | 4 | cantor_breath_1 at -0.06 s +0.0 dB (2 times); cantor_shout_back_1 at -0.10 s +0.0 dB (2 times) |
| the shout | crier_shout | 2 | cantor_shout_1 +0.0 dB |
| the shout: the wall gives | ledge_crumble | 2 | (the same, low-pass 2200 Hz) -4.0 dB |
| the game: warrior_attack | warrior_attack | 1 | (the same) +0.0 dB |
| his own voice in his face | slam | 1 | cantor_fall_1 +0.0 dB |
| his words | cantor_1_2 | 1 | (the same) +0.0 dB |
| the choir climbs up | choir_rise | 1 | (the same, low-pass 2600 Hz) -1.0 dB |
| a singer struck | cult_hurt | 1 | (the same, low-pass 3000 Hz) -2.0 dB |
| a singer falls | cult_death | 2 | (the same, low-pass 3000 Hz) -2.0 dB |
| a singer struck down: his voice goes | choir_silent | 2 | (the same, low-pass 2600 Hz) -1.0 dB |
| a singer: his note rolls out | choir_copy | 4 | cantor_singer_1 at pitch 0.9 +0.0 dB (1 times); cantor_chord_1_1 +0.0 dB (1 times); cantor_chord_2_1 +0.0 dB (1 times); cantor_singer_1 at pitch 0.6 +0.0 dB (1 times) |
| a fall (a singer, or he) | monster_die | 2 | (the same, low-pass 3000 Hz) -2.0 dB |
| his words | cantor_2_1 | 1 | (the same) +0.0 dB |
| the chord: he draws the air in | eyrie_wind | 1 | (the same, low-pass 2600 Hz) -1.0 dB |
| the chord | explode | 1 | OUT |
| the game: amb_f8 | amb_f8 | 1 | (the same) +0.0 dB |
| the game: rare | rare | 1 | (the same, low-pass 3500 Hz) -2.0 dB |
| his death | boss_roar | 1 | cantor_end_1 +0.0 dB |
| the game: pickup | pickup | 1 | (the same) +0.0 dB |
| the game: gold | gold | 1 | (the same) +0.0 dB |

NOTES. The names are the twelve you wired, and two more: `cantor_breath_1` (he draws the air in before the shout, in place of the first `gust`) and `cantor_end_1` (his death, in place of the stock roar, which must go: his last note, held and shaking for 1.70 s, then his pipes come down; lay it so that the crash at 1.70 s falls on the picture in which he breaks).
`cantor_echo_1` swells for 0.55 s and then throws the sand up: start it 0.55 s BEFORE the ring breaks out of the ground, so that the thud falls on it.
`cantor_shout_back_1` rises for 0.9 s and is cut off short: it takes the place of the second, quieter `gust`, and ends where his own voice strikes him.
`cantor_song_1`: hiss of sand first, one clear tone at its end; the second verse at 1.2 of its pitch as you have it. `cantor_singer_1` is one take, at 0.6, 0.75, 0.9, 1.12 of its pitch.
The four chord stems belong to those same four pitches, low to high; the lowest carries the shaking of the gorge. If the lowest singer is down and others still sing, play `cantor_chord_1_1` at -10 dB all the same, or the ground does not shake. Stems 3 and 4 were not heard in this film (two singers were left): check their level beside 1 and 2.
The hero lies lower while he fights: `whirl` -4 dB, `hit` and `swing` -3 dB, steps -4 dB.
