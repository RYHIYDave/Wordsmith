# The Gunslinger, baked: what is where

Files, all in `godot/assets/heroes/`:

| file | what it is |
|---|---|
| `spellslinger_anew.json` and `spellslinger_anew-<pack>-<side>.png` (89) | all his lists, eight true sides, one byte a dot, in packs; keys `dungeon`, `town`, `card`; `lists` by name; `inks` |
| `spellslinger_anew_fx.png`, `.json` | what he throws: `shot_<angle>_<0-2>`, `flash_<angle>_<0-2>` (every 15 degrees), `strike_<angle>_<0-4>` (every 30), `streak_<angle>_<0-2>` (every 15; the Dance's long shot, 150 dots, told from the wand's light: whole, tearing, shreds), `path_<angle>_<0-5>` (every 30; a shred of light on the floor where he went by, going out), `sparks_<0-8>` (the ring, 2.2 tiles), `smoke_<0-1>_<0-7>`; `at`: [x, y, w, h, and the point it is told from], picture dots; angle 0 to the right, 90 up; a shot is told from near its head |
| `spellslinger_anew_wands.png` | four pairs of wands for the finds, 32 dots, 33 apart: bleached, horn, spine, fork |
| `spellslinger_anew_wands_large.png` | the same at 64 dots, 66 apart |

Sides, in the keys' order: 0 front, 1 back, 2 toward, 3 frontL, 4 sideL, 5 backL, 6 away, 7 side.

| list | pictures | a second | seconds | the blow in picture | at second | next may begin at picture | wand | its light then, side 7, game dots from his foot |
|---|---|---|---|---|---|---|---|---|
| stand | 24 | 10 | 2.40, round |  |  |  | r |  |
| stand2 | 18 | 12 | 1.50 |  |  |  | r |  |
| stand3 | 25 | 24 | 1.04 |  |  |  | r |  |
| run | 14 | 30 | 0.47, round |  |  |  | r |  |
| town_stand | 24 | 9 | 2.67, round |  |  |  | r |  |
| town_walk | 16 | 30 | 0.53, round |  |  |  | r |  |
| tap1 | 23 | 30 | 0.77 | 4 | 0.133 | 15 | l | 26.5, -22.1 |
| tap2 | 24 | 30 | 0.80 | 5 | 0.167 | 16 | r | 35.7, -20.9 |
| tap3 | 23 | 30 | 0.77 | 7 | 0.233 | 15 | l | 36, -16.7 |
| reload | 21 | 30 | 0.70 | 8 | 0.267 |  | both | 9.8, -30.5 |
| hold | 6 | 30 | 0.20 |  |  |  | r |  |
| hold_on | 3 | 30 | 0.10, round | 1 | 0.033 |  | r | 11.6, -20.6 |
| hold_end | 14 | 30 | 0.47 |  |  |  | r |  |
| roll | 13 | 30 | 0.43 |  |  |  | r |  |
| big_in | 10 | 30 | 0.33 |  |  |  | both |  |
| big_on | 24 | 24 | 1.00, round |  |  |  | both | see below |
| big_end | 25 | 30 | 0.83 |  |  |  | both |  |
| struck_f | 12 | 30 | 0.40 |  |  |  | r |  |
| struck_b | 12 | 30 | 0.40 |  |  |  | r |  |
| fall | 35 | 18 | 1.94 |  |  |  | r |  |

THE DANCE (big_on), the picture each shot leaves in, by side: side 0 (front): 3 (right), 7 (left), 11 (both), 15 (both), 19 (right), 23 (left); side 1 (back): 21 (right), 1 (left), 5 (both), 9 (both), 13 (right), 17 (left); side 2 (toward): 6 (right), 10 (left), 14 (both), 18 (both), 22 (right), 2 (left); side 3 (frontL): 9 (right), 13 (left), 17 (both), 21 (both), 1 (right), 5 (left); side 4 (sideL): 12 (right), 16 (left), 20 (both), 0 (both), 4 (right), 8 (left); side 5 (backL): 15 (right), 19 (left), 23 (both), 3 (both), 7 (right), 11 (left); side 6 (away): 18 (right), 22 (left), 2 (both), 6 (both), 10 (right), 14 (left); side 7 (side): 0 (right), 4 (left), 8 (both), 12 (both), 16 (right), 20 (left).

- `tip` in every list: where the light of the wand that shoots is, [side][picture], game dots from his foot; `tip2`: the left wand's where both shoot.
- `hit`, `next` in the lists are seconds. The pictures after `next` are his way back to his stance: play them only if no tap follows.
- `reload` is a list of his own, not among six_art.gd's NAMES yet: it has to be added there. Its ring goes out at picture 8.
- `names` beside `keys`: name to the list's number, as swipe-hold/HOW.md asks. `big_on` is meant for 24 a second (`"pics": {"big_on": {"fps": 24}}`), then he turns once a second and shoots eight times; every other `big_` list is 30.
- `hold_on` is one beat, one shot: play it once for every shot left. `stand2`, `stand3`: now and then (the hat pushed back; a wand turned round the fingers).
- The Dance is one set of pictures for all eight sides, each side beginning where he already faces that way.
- WHAT THE PAGE PROMISES AND THE RULES MUST DO: whom the Dance hits flies up and hangs; all come down on picture 2 of `big_end`, as his arms cross. A streak stands about 6 pictures, two for each of its three.
- HIS HAT'S LIGHTS: `lamps.inks[light]` are four numbers of the list of colours; give them `lamps.on` or `lamps.out`. No new picture is needed.
- HIS WANDS IN HIS HANDS: `wands.bone` and `wands.light` are the numbers, `wands.looks` the four pairs' colours. Only the colour changes in his hand, not the form.
- The card is his standing from the front; the bag's figure is his dungeon standing, as for the others.
