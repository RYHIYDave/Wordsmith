# The Crier's sounds, as his new fight had them (all borrowed)

SINCE 24 DEC 2026 HE HAS HIS OWN: wired by docs/audit/2026-12-24/sounds/crier/HOW.md; `his_sounds.m4a` is the whole track of the same fight as the game now plays it.
What follows is the list they were made from; `he_fights.mp4` still has the borrowed ones.

Every one plays under a name of its own (`cf_...`, the table `SOUNDS` in `godot/scripts/act2/crier_fight.gd`: the file, how loud, how deep), so each is
changed by one line. `he_fights_sounds.json`: every sound of the film `he_fights.mp4` (t, name, file, pitch, db, who). `fight_music.m4a`: the same fight's music alone.
HIS RULE: he is the boss of sound. In his silence the game's own sounds fade to nothing (the effects, the voices and the music, by the bus), so nothing
may be made to play INTO it; what ends it must be the loudest and the deepest thing of the fight.

| who | sound (name) | borrowed from | when | keep, strike, replace |
|---|---|---|---|---|
| he | his club swings (`cf_swing`) | swing, deeper | 0.1 s before each toll's stroke | keep |
| he | THE TOLL, the club on the stones (`cf_club`) | slam, deeper | each toll | REPLACE (1) |
| he | the toll comes up (`cf_toll_up`) | explode, deeper | 0.7 s after | REPLACE (2) |
| he | thrown off his own feet (`cf_tossed`) | slam, very deep | when it comes up under his boots | keep |
| he | he breathes in (`cf_breath`) | gust | each shout | REPLACE (3) |
| he | THE SILENCE ENDS (`cf_silence_ends`) | thunder, deeper | each shout | REPLACE (4) |
| he | the great bell struck, his silence torn (`cf_bell_struck`) | f2_bell | from behind, in his shout | REPLACE (5) |
| he | a plain blow on the great bell (`cf_bell_tick`) | bell_muffled | at most three a second | REPLACE (6), quiet |
| he | the trumpet dented (`cf_dent`), beaten straight (`cf_beat`) | bell_ring, bell_muffled | when it happens | REPLACE (7) |
| he | he heaves the great bell (`cf_heave`) | gust | each throw | keep |
| he | the great bell comes down (`cf_bell_down`) | explode, very deep | each throw | REPLACE (8) |
| he | struck from inside (`cf_bell_inside`), louder at each blow | bell_muffled | under it | keep |
| he | its side breaks out (`cf_bell_breaks`) | stone_death | once or twice a fight | keep |
| he | HE RINGS IT with the hero inside (`cf_rung`) | f2_bell, an octave down | when the hero is too slow | REPLACE (9) |
| he | the carpet rolls (`cf_roll`), his tread on it (`cf_tread`) | roll_tumble, slam | twice a fight | keep |
| he | the rug goes (`cf_slip`), he lands on his bell (`cf_on_bell`) | swing, f2_bell | when it is pulled | keep |
| he | the great bell hums as he sets off (`cf_hum`) | bell_muffled, an octave down, soft | at most every 5 s | keep |
| he | HIS END: it pours out (`cf_end_pours`), the bell by itself (`cf_end_bell`), his voice (`cf_end_voice`) | gust, bell_ring, crier_death | once | REPLACE the last two (10) |

## What the game has not got (ten; each line is what the sound is to be made from)

1. THE CLUB: a bronze handbell as big as a bucket, its mouth driven flat on wet cobbles by a huge man; 0.7 s; a dead iron knock with no ring at first, then the stones under it groan.
2. THE TOLL COMES UP: the same stroke heard from under a street, three tiles of cobbles lifted by it; 0.9 s; a swell from nothing over 0.15 s, one deep bronze hum bursting through stone, pebbles falling after.
3. HE BREATHES IN: a chest the size of a barrel drawing air through two metres of brass; 0.9 s, rising all the way; begins as a whisper, ends cut off dead at its fullest.
4. THE SILENCE ENDS: a whole square's held rain coming down in one blow on stone; 1.4 s; begins at once, very deep, no hiss before it, runs out in gutters.
5. HIS SILENCE TORN: a church bell as tall as a child, green bronze, struck once with a sword from outside; 2.5 s; the stroke hard, the hum long and low, wavering as it swings.
6. A TICK ON THE GREAT BELL: the same bell touched by a blade, soft, on its waist; 0.5 s; a short dull "tonk", no long ring.
7. THE TRUMPET BENT: thick brass sheet folding once; 0.6 s; a creak, then a low buckling pop. (For the beating straight: the same brass under a fist, four times, 0.3 s each.)
8. THE GREAT BELL COMES DOWN: that bell dropped mouth down on cobbles from a roof's height; 1.8 s; a thud first, under 100 Hz, then its hum shut in under it.
9. RUNG FROM OUTSIDE, HEARD FROM INSIDE: the same bell struck with a brass maul while you stand in it; 2.2 s; begins at its loudest, beats in the ears, dies slowly.
10. HIS END: the great bell sounding once with nobody near it, 3 s, a soft stroke and a long clear hum; and after it one old man's voice, small, hoarse, unused for years, saying "Ah.", 0.8 s.
