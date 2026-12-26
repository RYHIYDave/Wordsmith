# The final boss calls the words he forges (25 files)

Decided by the owner on 25 Dec 2026: no lines before his moves any more. He calls the first word as he forges it, his shade answers with the second in a far deeper voice, and on the third blow both shout the meld. On the boar there is one word and one voice.
All in his own voice, already cut, levelled and with the hall behind them where it belongs. Files to `godot/assets/sound/`, volume 0 dB, NO pitch by chance (they are words).

| piece | who and when | long |
|---|---|---|
| `wsw_<word>_shout` | he alone, ON THE BOAR: the single word at the moment it is slammed out | 0.8 to 1.0 s |
| `wsw_<word>_low` | he, on foot: under his breath as his word springs up on his hand (0.00 s of the forge) | 0.9 to 1.1 s |
| `wsw_<word>_shade` | the shade, the second word, as its fist closes on it (0.25 to 0.30 s); its hall goes on under the first blow | 1.6 to 1.8 s with the hall |
| `wsw_<meld>_both` | both together, ON THE THIRD BLOW (begin it at the blow, not before) | 1.5 to 2.0 s with the hall |

words: power, flame, frost, lightning, poison
melds: eruption, hailstorm, avalanche, thunder, blight, scald, wildfire, fumes, frostbite, contagion

- Loudest 50 ms: shout -11, low -15, shade -11.5, both -10 dB; no peak over -1 dB. The shade's strength lies between 150 and 600 Hz, so that a phone still plays it.
- The first word may be cut (0.08 s fade) when the shade begins; the shade is never cut; if he is struck out of the forge, all his voices stop with a fade of 0.06 s.
- Power has only a shout and a low one that are used if a meld with POWER is forged; every pair in the fight is covered.
- While one of these sounds, no other voice of his (roar, grunt).
