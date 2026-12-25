# The Mist Wolf's fog, as its drawn page has it: the stills

The page: `docs/audit/2026-12-23/wolf-fight/`. The game: this branch, staged by `--only=wolfanew --what=page --pose=walk,sign_snap,ring,howl,deep,glade`, 1266 by 585. The sheets: `python3 tools/mist_wolf_fog_beside.py <pictures> <out>`.

- `1_it_walks.jpg` to `5_chest_high.jpg`: the page and the game side by side at one height. `all_five.jpg`: all on one sheet. `whole/`: the game's five, untouched.
- `6_the_whole_glade.png`: the glade as the phone shows it, its buttons and all, the wolf far off.
- `dot_for_dot.jpg`: a piece of the page and a piece of the game, one dot as large as the other.

## What the fog is now

| | |
|---|---|
| where it lies | whole to 10 tiles from the glade's middle, thinning from there to 18, between the trunks on every side; no outline |
| what stands in it | everything: 6 stones and thorn trees, the ruin, the trunks, ferns, the pots and the barrel; a strip of the same fog before each foot |
| a drift | about 250 dots long and more, 30 to 43 of the floor from crest to crest, up to 22 high (the hero is 66); a few broader ones lie among them, 73 apart |
| its tones | eight, #dae1fe on the crest, #a9add2 to #7e82ab, #3f3f70 in the hollow |
| a hole | bare in its middle; its rim is the drifts' own ends, in three steps of see-through; crests hang in further than hollows |
| its going | 9 dots a second to the left, a lower lot behind it at 17; 1.4 % of the picture changes from one frame to the next (at 30 a second), nothing flickers |

Lightness of the whole picture (middle; brightest tenth over), 0 to 255:

| | page | game |
|---|---|---|
| it walks | 96; 169 | 107; 155 |
| the snap's sign | 105; 180 | 108; 155 |
| the ring of eyes | 40; 91 | 39; 90 |
| the howl | 83; 164 | 76; 135 |
| chest-high | 126; 194 | 128; 176 |

## What it costs to draw, on this machine without a graphics card, ms a frame

| | the fight at c2b706119 | now |
|---|---|---|
| no fog | 31 to 36 | 36 |
| the fog whole | 47 | 61 |
| the ring | 51 | 64 |
| chest-high | 77 | 79 |
| the weak phone's way | 42 | 53 |
