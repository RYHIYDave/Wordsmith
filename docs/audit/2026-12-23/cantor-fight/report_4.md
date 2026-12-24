CANTOR ANEW: HE FIGHTS (4)

HIS OWN SOUNDS ARE IN (no new film). All fourteen pieces of docs/audit/2026-12-24/sounds/cantor lie in godot/assets/sound and play at 0 dB by the table of HOW.md, only while his new fight is on.
- The bell, the song (its second verse at 1.2), the bursts, the shout, his own voice in his face: each on its blow. A singer's note: one take at 0.6, 0.75, 0.9, 1.12.
- The echo begins 0.55 s before the sand is thrown up. The breath begins with the move, 0.06 s into its piece (0.06 s before the move cannot be known).
- The shout coming back begins 0.10 s before the wall gives it back; from a near wall it is begun so far into the piece that its end falls on the moment it strikes him.
- THE CHORD: a voice for each singer still up. The lowest struck down is played at -10 dB all the same; I kept that also when all four are down (yours to say: the note speaks only of others still singing). Today's burst under it is gone.
- HIS DEATH: the stock roar is gone. He breaks 1.35 s after the last blow, and the note is held 1.70 s, so the piece is begun 0.35 s in. Measured in a run: the crash rises at 1.34 to 1.36 s, the picture in which he breaks is at 1.33 s.
- What stays borrowed, and the hero, lie lower and duller as in the table (whirl -4, blade and strike -3, steps -4 dB and the rest) while his sand is there, and are themselves again after his death. For it sfx.gd has a small table that is empty in every other fight.

MEASURED with film_sound.py, a run of this fight on today's floor (67.1 s) beside as_heard:
film         sec onsets/s centroid  >3kHz <250Hz  quiet  rms dB
as_heard    72.7     1.73      583  0.034  0.494   0.00   -17.1
now         67.1     2.55      619  0.038  0.488   0.00   -16.0
the old mix 72.7     1.61      779  0.046  0.435   0.00   -14.9
It is another run than the film's, so it is no like for like: more onsets a second than as_heard (2.55 to 1.73); I did not look for the cause. The game's mix lies 1.1 dB above as_heard as a whole, its quietest parts 1.7 dB. His own pieces, at the moments they are heard, lie 0.8 to 2.2 dB above as_heard, so they stand above the music by about what they do there; HIS OWN VOICE IN HIS FACE by 3.7 dB, that is about 2 more than it should, on two cases, where the wall and the shout's return sound with it. I turned nothing down.
Stems 3 and 4, not heard in your film: by their files their means are -23.0 and -25.0 dB, beside -15.5 and -21.2 of 1 and 2: each a little softer than the one below it. In no played fight heard by itself.
His sounds in that run 0.76 a second, his singers' 0.09.

CHECKS: that run to its end, without a script error. The chord with the lowest singer down: cantor_chord_1 to 4 all played; after his death the hero lies low still: false. tests/cantor.test.ts: tests 5, pass 5, fail 0.
Not checked: a phone; by ear (I measure, I do not hear); floor 8 anew with these sounds; the entrance, which still has its own old bells. With the switch off no line of this is reached, by reading; not run.
FILES: godot/assets/sound/cantor_*_1.mp3 (14) and README.md, godot/scripts/act1/cantor_fight.gd, cantor_fight_fx.gd, sfx.gd (the table, a bus that dulls), monster.gd (one condition), check_cantor_fight.gd, tools/cantor_fight_sounds.py. SWITCH as before: CANTOR_FIGHT, off.

