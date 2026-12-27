# The second round: the five floors to scale, the Chained One and the giant Amalgamation

For whoever brings them into this build (branch `feat/prison-whole`). What the build is: the message of its last report ("THE PRISON: ONE BUILD"), HOW.md, COST.md.

**A floor laid again to scale** (it touches its own painter, `src/art/<place>.ts`, and `godot/assets/<place>_anew/`, laid from 3bbe17c42):
1. `git diff --binary 3bbe17c42 <sha> -- . ':!docs' | git apply -3 --index`. It should not clash; if its script `<place>_anew.gd` changed too, look at each hunk.
2. `python3 tools/solid_same.py` is of no use here (all is new). Look instead: `--only=prison|iron|chapelanew|lair --prisonanew=1` (floor 2: `--only=prison --floor=2`), and `--at=x,y` by a pit
   of floors 3, 4 and 5: sunk ground must be sunk.
3. What leans on the painters' sizes, and must be looked at again: the Warden's cell doors lie on the built arches (`king_tomb.ts` cellsIn against
   `act1/warden2_hall.gd` Door: half an opening 16 dots, foot 12, spring 42, arch 14); a cell behind something is found by itself (`solid_place.gd` hides); the hanging
   chain (`prison_anew.gd` HOOK, HUNG); the climbers (`more.over` in the head of floor 2's files); floor 3's gateway fire and the light on the wall
   behind a grate (`iron_anew.gd` FIRE_OUT, FIRE_DEEP); the lanterns' rims (`lair_anew.gd` POOL must be `lair_mine.ts` POOL).

**A boss painted anew:** the same patch from his own merge base; in the clashes keep both sides, but in `fx_figures.gd` and `fx_words7.gd` keep `numbered.gd`
(it does for everybody what each brings for himself), and in `monsters.gd` redrawn put his `figure_of` round the row. Then one line in `prison_whole.gd` ALONG.
His entrance's own switch stays his.

**Then** (each a run of its own; `--prisonanew=1`, `xvfb-run`, HELPERS.md 3): `--only=bossintro --bosskind=<kind> --bossintros=1 <his intro's flag>` in each laying (`WS_LAYING=`; `WS_BOSSINTRO_PICS=1` gives a picture a second);
`--only=boss --floor=N` in each laying; `--only=waysopen --floor=N` (headless); `--only=newfloor --newfloor=1 --nffloors=N`; floor 3 `--only=furnacesteps`;
`--only=prisonwhole --floor=N --part=burn` and `--part=cost` (cost alone on the machine). Switch off: seven pictures against the base, 0 dots.
Known and not ours: floor3v4_n1 "3 wrong" in the Chained One's entrance and newfloor's line 24 for floor 3 (that laying is held back).

**The film:** for each floor `--only=prisonwhole --floor=N --prisonanew=1 --bossintros=1 --wardenintro=1 --amalgamintro=1 --fleshintro=1 --shots=<dir>/filmN` with `--write-movie <dir>/filmN/s.avi`
before the `--` and the run's own words kept in `<dir>/filmN/log.txt`; then `python3 tools/prison_whole_film.py <dir> whole.mp4`.

**The machine:** one bake (four hands) and one game run at a time beside it. More, and it runs out of memory and kills one.
