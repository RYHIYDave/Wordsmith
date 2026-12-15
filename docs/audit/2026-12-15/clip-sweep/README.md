# Clip sweep: what passes through what

His art rulebook, rule 7: every boss, in every frame of every move, from in front and from behind, "nothing passes through
his body or what he wears". The tests measure arms and weapons only, so this sweep looked at the figures' own baked pictures.
It looked for:
- anything that passes through anything (a limb through cloth, a weapon through a body, a cape or tail through legs);
- anything that floats off the body it should sit on;
- a part drawn in the wrong order;
- a part that jumps between frames.

How: every figure's baked frames (main 6fc1ba2e, `godot/assets/monsters`), cut out and laid on contact sheets:
- each painted side, front, back and the turned sides;
- for each move its start, a third in, two thirds in and its end; the stand, the walk and the reel two frames each; the death three;
- the front and back at their baked size, twice the game's; the turned sides one frame a move, a little smaller.

Each sheet was looked at, and frames that looked wrong were cut out and enlarged. The tools: `tools/audit/clip_sheets.py` and
`tools/audit/clip_frame.py`.

The figure looked at is the one the game really draws: the Troll Chieftain is `warchief8`, the brute `brute4`, floor 7's
crawler the `centipede`, floor 6's boss `unfinished2`, and so on (the `*_REDRAW` switches and `figure_of` in the scripts).

**How plain** means at the phone's size: *plain*, *only close up*, or *one frame only*.

**A note on scope.** The message trimming this sweep to group 1 only (the bosses and champions) arrived after all four groups
had already been looked at and pushed. Groups 2 to 4 (the other monsters, the heroes, the companions) are therefore in the
report below as done, not as "not looked at". Nothing more was spent after the trim arrived.

## What is wrong, worst first

| # | Who | Where in the game | Side / move / frames | What is wrong | How plain | Picture |
|---|-----|-------------------|----------------------|---------------|-----------|---------|
| 0 | Troll Chieftain (`warchief8`) | floor 9, side boss | back and front, every move | Known: his kilt is a stiff hoop off his hips, and his legs pass through it. Being mended on fix/chieftain-kilt, so nothing more here. | plain | 00_chieftain_kilt_known.png |
| 1 | The Princess (`princess`) | floor 16, boss | front and back sides; rideForm, rideLeap, rideEnd (e.g. front/rideLeap/0, front/rideForm/28, back/rideLeap/20, front/rideEnd/14) | On her horse from in front or behind, her gown hangs straight down through the horse's body to the floor: she is drawn standing in the horse, not sitting on it. From the left and right sides (sideL, side) she sits properly. | plain | 01_princess_gown_through_horse.png |
| 3 | The brutes' pack leader (`chief4`, the redrawn "chieftain") | floors 3 and 4, elite leading a pack | back, every move (e.g. back/walk/0, back/walk/8, back/swing/21) | The same stiff kilt of wooden strips as the Troll Chieftain's: from behind, a rigid block that stands out from one hip, with his leg passing behind and through it, instead of hanging round his waist. | plain from behind | 03_chief4_strip_kilt.png |
| 4 | The brute (`brute4`, redrawn) | floors 1 and 10, champion; floors 3 and 4, in packs | back, every move (e.g. back/idle/0, back/walk/6, back/charge/2) | The same stiff strip kilt, smaller: from behind it sticks out from one hip as a block, his legs passing behind it. Probably the same make as #0 and #3, so likely mended the same way. | only close up (he is small) | 04_brute4_strip_kilt.png |
| 2 | The Chained One (`chained`) | floor 3, boss | front/ball/40 to 50 | As he swings his ball over his head, the ball is drawn over his head and face, as if through them. | only close up | 02_chained_ball_over_head.png |

## Looked at and found clean

**Bosses and side bosses:**
- the Warden (`warden`, floor 1): front and back;
- the Headsman (`headsman`, floor 2): all sides;
- the Chained One's other two phases (`chained1`, `chained2`, floor 3): front and back;
- the Stoker (`stoker`, floor 3): front and back;
- the Ossuary Amalgamation (`amalgam`, floor 4): front and back;
- the Fleshmancer (`fleshmancer`, floor 5): front and back;
- the key bearer (`keyblade`, floor 5): back;
- floor 6's boss made again (`unfinished2`): front and back;
- the Carrion Queen (`queen`, floor 7): front and true back;
- the Cantor (`cantor`, floor 8): front and back;
- the Hollow Stag (`stag`, floor 9): back, true back and all turned sides;
- the Mist Wolf (`mistwolf`, floor 9): back;
- the Crier (`crier`, floor 11): front and back;
- the Rat King (`ratking`, floor 12): front and true back;
- the Quill (`quill`, floor 13): front;
- the Scraper (`scraper`, floor 13): front;
- the Physician (`physician`, floor 14): front and back;
- the Censor (`censor`, floor 15): front;
- the Prince (`prince`, floor 17): front and back;
- the Glass Queen (`gqueen`, floor 18): front and back;
- the King (`gking`, floor 19): front and all turned sides;
- the Moth (`moth`, floor 20): front;
- the last boss on his beast (`wsboss`): front and back.

The Princess's turned sides were looked at too, and are clean but for #1.

**Champions, elites, and monsters that wear or carry something loose** (front and back, start, middle and end of each move),
by file name (`godot/assets/monsters/<name>.json`):
- `kknight`, `footman`, `qguard`, `orderly`, `carter`, `dredger`, `watch`, `bookwarden`, `pguard`, `qgolem4`;
- `rshadow`, `priest`, `marksman`, `champion`, `minifm`, `keyflame`, `chieftain` (today drawn as `chief4`);
- `cultist`, `archer`, `shade`, `dancer`, `lady`, `order`, `reflection`, `rshade`, `hushed`, `scribe`;
- `patient`, `fieldhand`, `gardener`, `groom`, `xbow`, `devil4`, `wolf4`, `centipede`, `vulture`, `scorpion`;
- `chanter`, `dagger`, `drowned`, `firepot`, `boneward`, `skeleton`.

**The rest of the monsters** (front and back):
- `bat4`, `golem`, `deer`, `hound`, `rat`, `swan`, `spawn4`, `leech4`, `inkling4`, `rubbling4`, `mite`;
- `hshape`, `palimpsest`, `beast`;
- `climber8`, `turnkey8`, `irons8`, `breachfm`, `breachdead`, `breachgolem`;
- `guardian`, which is in no floor's list.

**The heroes** (`godot/assets/heroes`, front and back, start, middle and end of each move):
- `warrior` and `warrior-axe`;
- `ranger` and `ranger-fledgling`;
- `mage` and `mage-rod`;
- `tinkerer` and `tinkerer-rustywrench`;
- `warlock-hornbook`, its moves and the change into the demon;
- `brawler-tapedknuckles`, its moves.

Only one weapon each was looked at.

**The companions** (`godot/assets/companions`: bat, fox, hawk, snake, tortoise, wolf): front and back, clean.

## Not reached (in this order of worth)

- The sides of the bosses above not named: the sheets are made (`clip_sheets.py`), but not looked at.
- The turned sides (all but front and back) of every figure but the Headsman, the Chained One, the Hollow Stag, the King and
  the Princess.
- The heroes' other weapons: each weapon is its own baked set.
- `gking_1`, `gking_2`: the King's other two looks.
- Frames between the ones sampled: a part that jumps for a single frame between them would not show.
