# Pictures cut off at their own edge: mended

Four bosses had moves painted past the edge of their canvas and sliced flat there. All four are whole now. No switch: a fault mended.

| Boss | What was cut | Frames mended | Sheet |
|---|---|---|---|
| The Guardian (`guardian4`) | the red sweep of his swing, at all four edges, up to 282 dots | 25 of 721 | `guardian.png` |
| The Unfinished (`unfinished2`) | slabs in `tearFree`; his heap as he dies; dust in his slam, stomp, throw and rockslide; up to 114 dots | 464 of 4,843 | `unfinished.png` |
| The Colossus (`colossus`, floor 10's Drowned Eye) | the tip of nearly every tentacle slam from the blow on; his eye in three eye slams; the eye's top in his bile; up to 73 dots | 770 of 10,262 | `drowned_eye.png` |
| The Troll Chieftain (`warchief8`) | his club's top in his slam; its end wherever he holds it low (walk, smash, slam, death); up to 38 dots | 160 of 2,033 | `chieftain.png` |

`python3 tools/find_cut_pictures.py` finds such cuts (about a minute, exit 1 if any). `found_before.txt` is what it found, worst first; now
it finds none in 153 files, 231,234 frames. Its own header says what it cannot see.

To mend one: more canvas, by eights; bake the frames again; `tools/mend_cut_frames.py` (the Colossus: `cutwhere`, `cutpaint`, `cutlay` in
`tools/bake_colossus.ts`, then `tools/mend_cut_colossus.py`). Both prove the old picture is still there before they change a sheet.
To picture: `--only=cutpictures --bosskind=<warchief|guardian|unfinished|eye>`, then `tools/cut_pictures_sheet.py`.
