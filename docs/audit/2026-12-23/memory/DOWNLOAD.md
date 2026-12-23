# What the phone downloads, and what it could come to without losing a dot

Measured 23 Dec 2026 with `tools/app_weight.py` (after an import): every file the export takes, at the size it has in the app, zipped as
the stores send it. **Today 1,076 MB** (MB = a million bytes; the earlier 1,064 is this without tonight's update; Godot itself is some 30 to
60 more). **With the packed figures 922 MB: 154 less**, the same pictures to the last dot. The exported pack itself: 1,278 MB before, 1,123 after.
With the places squeezed harder as well (point 1 below) the pack is 1,099 MB, and the download about 896 (reckoned: 922 less 26).

## The twenty largest

"At its best": the figures packed (done, measured); the places' and the Colossus's pictures squeezed as hard as WebP goes (reckoned from 12 of
them). Nothing here loses a dot.

| | today, MB | at its best | how |
|---|---|---|---|
| the Moth | 140 | 117 | packed |
| the Swamp Colossus | 110 | 95 | squeezed harder |
| the music | 59 | 59 | only by sounding worse |
| the Warlock, all his looks | 48 | 37 | packed |
| the Brawler, all his looks | 44 | 34 | packed |
| the Carrion Queen | 36 | 31 | packed |
| floor 9's place, all its layings | 33 | 28 | squeezed harder |
| the Warrior, all his looks | 32 | 25 | packed |
| the Ranger, all his looks | 29 | 20 | packed |
| the Unfinished | 29 | 23 | packed |
| floor 10's place | 25 | 21 | squeezed harder |
| floor 7's place | 24 | 20 | squeezed harder |
| the Amalgamation | 23 | 19 | packed; 9 of it is a list of 333,614 small lights written out to 14 figures, gone when it is painted anew |
| the sounds | 20 | 20 | only by sounding worse |
| the Mage, all her looks | 16 | 12 | packed |
| floor 2's place | 15 | 12 | squeezed harder |
| the Chained One, first form | 14 | 11 | packed |
| the effects | 13 | 8 | packed |
| the Chained One, second form | 13 | 10 | packed |
| the Warped Wordsmith | 12 | 9 | packed |

## What else could go

1. **Squeezing the places and the Colossus harder: 26 MB, done** (two lines in `project.godot`: WebP's `compression_method` 4, `lossless_compression_factor`
   90). All 5,633 pictures the same to the last dot. A whole import takes 4 min 2 s here in place of 2 min 49. The hardest there is (6 and 100) would give
   some 20 to 60 MB more, but was at a third after 15 minutes: left alone. The column "at its best" above is reckoned with that hardest squeeze: for the places
   and the Colossus about half of it is had.
2. **Figures nobody can see any more: about 15 MB** (about 12 packed). The old Unfinished (7.1), the old Troll Chieftain (3.8), the Golem on legs
   (1.3), and the old bat, brute, guardian, chieftain, devil, spawn, golem, leech, inkling, rubbling and wolf (2.8): each has a redrawn one that is
   switched on. They are kept only so that a switch can be turned back; their lists of moves may still be read, so each is to be tried before it goes. Not done.
3. **The bosses painted anew** take their old sheets with them when they come in: not counted here.
4. **The same file twice: 2 MB.** Not worth it.
5. **Empty rims:** the frames are cut tight already. Nothing there.
6. **A download of their own.** The places and floors are 176 MB (96 of them the other layings of floors); floors 11 to 20 with their
   bosses could come after the first evening's play. Android can do this through Google Play, the iPhone through Apple's on-demand files. It is
   real work, and it needs a screen that waits, so it is a decision and not a mend. The heroes for sale could go the same way: 48 and 44 MB.
