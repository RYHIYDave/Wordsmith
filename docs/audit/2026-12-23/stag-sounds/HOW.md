# THE HOLLOW STAG'S NEW SOUNDS: HOW THEY ARE LAID (23 Dec, 16:49: the owner heard the film with them and said yes)

`as_heard.m4a` is the whole track of his film (76 s) as the owner heard it, music and all. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out; `dt` =
seconds before or after the old one's time; `db` = louder or softer). The fifteen new pieces are the `stag_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your
list, then add the dB of the table.

What is not in the table stays as it is. Two things in the table touch the hero: his own steps are 4 dB softer while this fight runs. In the film the whole mix lies at -17 dB (it was -14.2): in the game do not turn the whole mix
down, only check that nothing of his stands above the music by more than it does in the film.

| who | was | times | now |
|---|---|---|---|
| his entrance: the tree creaks | f2_gibbet | 3 | creakA +2.3 dB (1 times); creakB +2.3 dB (2 times) |
| his entrance: the tree breaks | break_wood | 4 | tear +0.0 dB (1 times); OUT (2 times); crash -2.5 dB (1 times) |
| his entrance: the tree and the earth give | ledge_crumble | 2 | (the same) -3.0 dB |
| the hero's steps | step_earth | 97 | (the same) -4.0 dB |
| his entrance: his step | slam | 3 | thud -3.1 dB |
| his entrance: he comes down | slam | 1 | OUT |
| his gore begins (his kind's own attack sound) | atkAntler | 13 | OUT |
| his gore begins: his wood creaks | f2_gibbet | 13 | creakA -3.1 dB (7 times); OUT (6 times) |
| his gore: his hoof rakes | slam | 13 | scrape at -0.25 s -1.9 dB |
| his gore: the horns set off | swing | 13 | sweep at -0.18 s +0.0 dB |
| his gore: the blow | slam | 13 | gore +0.0 dB |
| his wood closing in begins (his kind's own attack sound) | atkAntler | 3 | OUT |
| his wood closing in begins: his wood creaks | f2_gibbet | 3 | roots +0.0 dB |
| his wood closing in: he comes down | slam | 3 | thud +0.0 dB |
| his wood closing in: he tears his crown out | break_wood | 3 | tear +0.0 dB |
| his bellow begins (his kind's own attack sound) | atkAntler | 5 | OUT |
| his bellow begins: his wood creaks | f2_gibbet | 5 | OUT |
| his bellow: the wet blink of his eye | bog_step | 5 | OUT |
| his bellow: his breath | gust | 5 | breath +0.0 dB |
| his bellow: his ribs creak | f2_gibbet | 5 | creakA at +0.10 s -3.1 dB |
| his charge begins (his kind's own attack sound) | atkAntler | 8 | OUT |
| his charge begins: his wood creaks | f2_gibbet | 8 | creakB -0.9 dB |
| his charge: his hoof rakes | slam | 32 | scrape at -0.10 s +0.0 dB + gallop at +0.32 s +0.0 dB (8 times); OUT (24 times) |
| his charge: the pine cracks | break_wood | 8 | OUT |
| his charge: the crash | slam | 8 | crash +0.0 dB |
| his charge: the crash | hit | 8 | OUT |
| his charge: the pine creaks over | f2_gibbet | 8 | OUT |
| his charge: the pine comes down | ledge_crumble | 7 | down at +0.05 s +0.0 dB |
| the hero's blow on him: the wood of him rings | break_wood | 5 | ring +0.0 dB |
| his stare begins (his kind's own attack sound) | atkAntler | 2 | OUT |
| his stare: he lands | slam | 2 | thud -1.9 dB |
| his stare: he snorts | gust | 2 | snort +0.0 dB |
| a wolf's leap | atkBite | 33 | (the same, low-pass 2600 Hz, pitch 0.9) -3.0 dB |
| a wolf's leap | gust | 32 | OUT |
| a wolf's leap | swing | 28 | OUT |
| his death: his bellow | stag_roar | 1 | (the same) + fall at +0.35 s +0.0 dB |