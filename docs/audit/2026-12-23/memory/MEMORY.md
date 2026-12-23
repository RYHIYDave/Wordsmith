# Where the pictures' memory goes (step 1: measured, nothing changed)

All megabytes are TRUE bytes (width x height x bytes a dot of every picture file the engine has in hand); "engine" is Godot's own counter.

## The short of it

1. **The engine's 4/3 is bookkeeping, not memory.** 640 MB of pictures: the engine says 853, the process grew by 672. At one byte: 160 true, 213
   said, 168 grown. So floor 3's 2,293 is about 1,720 in truth. (Software drawing, where pictures lie in the process's own memory.)
2. **One byte a dot fits.** All 1,641 hero sheets and 1,988 of 2,007 monster sheets have at most 256 colours, clearness included; most have
   20 to 90. The worst place falls from 1,677 MB to about 420 (reckoned, not yet run).
3. **Two mends need no new format** and should come first: the Chained One's old forms let go (floor 3's worst: 1,677 to about 1,340), and the
   Censor's 663 MB, which stays held for good when his floor is left while he stands.
4. **It can be the same to the last dot**: 20 sheets, each drawn six ways (tinted past white, faint, mirrored, scaled): 0 bytes differ.
   But only if **no sheet changes size**: one row more on a sheet, with today's own drawing, moved dots on 19 of the 20.
5. **On disk** a quarter less, not three quarters: today's files are already squeezed. Taking a sheet in is about five times quicker.

## a. Place by place

The Warrior, today's switches, 1266 x 585. "On the way": up to 45 s through the rooms at twice his pace. The fight: 20 s for all; 60 s, the
boss's life brought down so that every form is met, for floors 3, 6, 7, 10, 15, 19, 20 and the final arena; the higher number is given.
"At one byte": the place's worst, reckoned (a quarter; half for what needs two bytes).

| place | at the start | the worst on the way | in the boss's fight | the worst at one byte |
|---|---|---|---|---|
| town | 124 (engine 214) | 124 (engine 214) | - | 37 |
| rim | 154 (engine 219) | 154 (engine 219) | - | 49 |
| endless | 160 (engine 252) | 160 (engine 252) | - | 40 |
| floor1 | 107 (engine 218) | 107 (engine 218) | warden 138 (engine 262) | 34 |
| floor2 | 258 (engine 392) | 272 (engine 411) | headsman 533 (engine 759) | 150 |
| floor3 | 307 (engine 493) | 356 (engine 558) | chained 1677 (engine 2281) | 419 |
| floor4 | 223 (engine 339) | 294 (engine 433) | amalgam 811 (engine 1124) | 209 |
| floor5 | 170 (engine 269) | 268 (engine 400) | fleshmancer 329 (engine 483) | 82 |
| floor6 | 222 (engine 349) | 241 (engine 375) | unfinished 720 (engine 979) | 186 |
| floor7 | 264 (engine 366) | 320 (engine 440) | queen 1414 (engine 1898) | 367 |
| floor8 | 281 (engine 396) | 871 (engine 1183) | cantor 817 (engine 1111) | 227 |
| floor9 | 506 (engine 728) | 591 (engine 841) | stag 1094 (engine 1510); warchief 556 (engine 793); mistwolf 1018 (engine 1409) | 291 |
| floor10 | 223 (engine 328) | 374 (engine 530) | eye 392 (engine 551) | 147 |
| floor11 | 206 (engine 291) | 537 (engine 733) | crier 524 (engine 715) | 144 |
| floor12 | 192 (engine 307) | 200 (engine 318) | ratking 520 (engine 745) | 139 |
| floor13 | 196 (engine 278) | 210 (engine 297) | scraper 874 (engine 1181); quill 871 (engine 1177) | 231 |
| floor14 | 130 (engine 190) | 133 (engine 194) | physician 263 (engine 368) | 73 |
| floor15 | 180 (engine 293) | 180 (engine 293) | censor 842 (engine 1175) | 221 |
| floor16 | 203 (engine 287) | 246 (engine 344) | princess 320 (engine 443) | 84 |
| floor17 | 410 (engine 563) | 414 (engine 569) | prince 581 (engine 790) | 171 |
| floor18 | 218 (engine 344) | 230 (engine 360) | gqueen 275 (engine 420) | 74 |
| floor19 | 306 (engine 424) | 746 (engine 1011) | gking 831 (engine 1124) | 227 |
| floor20 | 244 (engine 341) | 255 (engine 355) | moth 1302 (engine 1751) | 330 |
| final | - | - | wsboss 177 (engine 250) | 45 |

- The gear screen adds nothing (it draws what he wears from sheets already held). The class cards add 21 MB.
- Floors 1 and 18 ran after the Censor's leak: his 663 MB is taken out of their rows.
- Floor 9's and floor 19's walks can meet a boss's figure before his fight; floor 8's walk already holds the Cantor.
- The process itself is about 1,300 MB before any floor on this machine (the editor's build, software drawing, sound): not a phone's number.
- Not in "files": pictures made as the game runs (light, fog, and the wall sheets of floors 1 to 5 that FULL_WALLS repaints): engine x 3/4 less
  files, 30 to 70 MB on most floors.

**The biggest behind it** (held at once): the Queen 1,166 (83 of 182 sheets); the Moth 1,175 (106 of 667); the Chained One 566 + 544 + 352; the
Censor 663; the King 288 + 224 + 80; the Unfinished 559 (60 of 173); the Cantor 532; the Stag 511; the Amalgam 491; the Mist Wolf 456; the Scraper and
the Quill 430 + 262; the Rat King 328; the Crier 314; **the effects, `assets/fx`: 298 on floor 9, 152 on floor 3** (not in the brief's four
folders; 70 to 96% empty, nearly all under 60 colours); the hero 46.
Other heroes' own sheets: Ranger 118, Warrior with the axe 91, Mage 77, Warlock 7 + his demon 44 + packs, Tinkerer 28 + her golem 171.

## b. The sheets (every figure: `sheets_by_figure.csv`)

| folder | sheets | now, MB if all held | at 1 byte, 2 where needed | up to 256 colours | empty |
|---|---|---|---|---|---|
| monsters | 2,007 | 23,634 | 5,968 | 1,988 | 68% |
| looks | 5,053 | 8,662 | 3,002 | 4,195 | 42% |
| heroes | 1,641 | 7,146 | 1,786 | 1,641 | 68% |
| colossus | 121 | 801 | 413 | 0 | 58% |
| fx, foreman and the rest | 566 | - | - | nearly all | - |

- Over 256 on a sheet, monsters: nine of the Warped Wordsmith's 77 (up to 1,733), centipede, wolf4, the rshadows. Looks: each place's main sheet
  (2,000 to 6,000) and some ground pieces (up to 471). Colossus: 5,000 and more; two sheets over 65,536, which stay as they are.
- One list for a whole figure is enough for 146 of 153 monsters and all 244 hero groups.
- Frames fill 88% of the sheets and are cut tight already; the same frame twice within a figure: 0.3%. Nothing to win there.

## c. The format

21 sheets, KB in all / ms to read and hand to the engine (middle of five each):

| today's imported file | PNG with a list | PNG in grey | deflated | zstd, quick | zstd, hardest |
|---|---|---|---|---|---|
| 6,314 / 441 | 5,810 / 454 | 7,588 / 426 | 5,782 / 162 | 6,771 / 80 | **4,762** / not timed |

A PNG with a list comes out of Godot at four bytes a dot again: no use. **Pick: zstd at its hardest (level 19).** Its speed is taken from the quick
one's (unpacking does not depend on how hard it was squeezed, but it has not been timed). The imported pictures are about 1.1 GB with
the sounds; expect roughly 200 to 250 MB off the app, to be measured in step 3.

## d. What draws them, and the one place to teach

**The way:** the sheet as `FORMAT_L8`, its list as a 256 x 1 picture, one small shader: `texelFetch(pal, index) * own`, `own` the colour as the
corner of the picture has it. The list in the sheet's own last row would let every figure share one material, but it changes the
sheet's size and so moves dots (tried). So one material a figure; two bytes (`LA8`) and a list of 256 x n where needed.

**The one place:** a new `scripts/ink.gd`: `sheet(path)`, `fetch(path)`, `drop(path)`, `wear(node, frame)`, `image(tex)`. `baked_figure.gd` (`_sheet`, `fetch`,
`want`, `collect`, `whole`, `ready`, `let_go`, `_trim`, `_notification`: all lean on ResourceLoader's threads) and `baked_hero.gd` ask it for sheets and put
the material in the frame they hand back. A path with no packed file is loaded as today.

| who | what it must learn |
|---|---|
| monster.gd `_show`, hero.gd (4 places), companions, diggers_breach, cell_row, bells_any, altar_rooms, boss_cine and its three scenes, act1/marks, cantor_marks, foreman_marks, gk_marks, marks18, quest1620, warlock_look 193, warlock 805, fx_figures 431 | `sprite.texture = f.tex` becomes `Ink.wear(sprite, f)` |
| the flash, the red as he is struck, the chill, the rise | nothing: they are self_modulate, and the shader multiplies by it (tried at 2.4) |
| shaders that read the figure: fx_words7 TINT, fx_words10 tint, fx_figures flat, warlock_look dissolve and rim, brawler_look ghost, queen_marks 154, quest1620, fx_uniques risen, hide_clip | the same shader with the list's lines put in; `brawler_look` and `warlock_look` read clearness, so it must come from the list |
| hide_clip.gd with `use_parent_material` (the hero on raised ground: his scarf and his sprite share the parent's material) | the sprite needs a cut material of its own; the scarf keeps the parent's. The likeliest place to go wrong |
| drawn by hand among other things: hero.gd `_slices`, class_cards 856, inventory `_clip_blit`, holds 628, brawler_look 268, queen_marks 348 | a material is the whole node's: each needs a node of its own for the figure |
| read back dot by dot: fx_words7 `_image_of` (Culling's halves, the glass), boss_cines/queen 541, ghost runs in fx_m52p_last and fx_m52p_high | `Ink.image(tex)`: the colours given back |
| chained.gd `_want` / `_read_ahead` | asks for `<figure>-N.png` by name: must ask Ink |
| colossus_art.gd | two bytes, by hand on a shared canvas: last, or never (163 MB at most) |
| shadows.gd, the reflection's floor, the bars | nothing: they never read a figure's sheet |
| perils.gd `_sheet` (the effects) | the same Ink; drawn by hand on shared canvases, so step 3 |

Cost: a material a figure can split what is now drawn together, and each dot takes one more read. NOT measured yet: step 2's first number.

## e. Held and needed by nobody

1. **The Chained One's old forms.** `chained.gd:639 _become` makes the next form with `near` false: taken in whole at once, never let go; the form left
   behind waits 10 s. All three were in hand together: 1,462 MB. Let go of each as the next is put on: about
   570 in his last form, but his first form with the second read ahead beside it is still 1,338 (seen in the 20 s fight). To go lower the second would have to
   be read later, at the risk of a hitch as his chain breaks; at one byte the same moment is about 335.
2. **The Censor for ever.** `act1.gd:483` puts his figure (`fig`) on every mark; `censor.gd:60 pool` is a static list that keeps his ink marks after the
   floor. Left while he still stands (the hero falls), 663 MB stays, on every floor after. Shown without a fight too: 16 s beside him, then town: 3 marks,
   787 MB in town in place of 124. Beaten, he is let go of.
3. **The Drowned Eye:** 52 MB (5 sheets) stayed after floor 10, though his floor's end calls `let_go_all`. The cause not looked for.
4. **Whole figures for one move:** the Censor, Cantor, Stag, Stoker, Amalgam, Mist Wolf, Scraper, Rat King, Crier, King are taken in whole, eight sides
   and all moves. The Queen, the Moth and the Unfinished go a move at a time (`groups`); a move from one side lies on about two sheets. After one byte a
   dot this may not be worth its risk.
5. **Backs never shown:** figures with a true back still carry the old mirrored one (side 1): the Censor 60 MB, Stag 56, Scraper 48, Amalgam 47, but
   mixed onto sheets with others: 1 or 2 whole sheets each. Not worth it.
6. **The effects of kinds on the floor** are all taken in as it begins: 298 MB on floor 9.
7. On disk only: 212 pictures lie twice (mostly in looks).

**Mended since (commit 9be2e687, "THE LEAK"):** 1, 2 and 3. The cause of 3: sheets asked for and let go of before they came were never taken, and Godot's loader
holds what is asked for and not taken. The same habit found and mended: the Unfinished's sheet of pieces (23 MB) and the Warped Wordsmith's (22 MB), each in a static
var. Left as it is: the King's three forms, all held to the end of his fight (592 MB), gone with his floor.

## Step 3: all of it (23 Dec 2026, PICTURE_LISTS on)

Every monster's, boss's and hero's sheets, the class cards, the companions, the Foreman, the Golem and the effects are one byte a dot (two for
19 sheets with more colours). Measured as in step 1, true megabytes, the Warrior; walks 30 s, fights 20 or 45 s; which laying a floor has
is chance, so a few MB up or down mean nothing (and the endless level was another one: that is why it is higher). "Before" is step 1's worst,
taken before the two leaks were mended (floor 3 was about 1,050 after them).

| place | at the start | the worst on the way | in the boss's fight | the worst before | the worst now |
|---|---|---|---|---|---|
| town | 88 | 88 | - | 124 | 88 |
| rim | 119 | 119 | - | 154 | 119 |
| endless | 182 | 212 | - | 160 | 212 |
| floor1 | 28 | 28 | warden 35 | 138 | 35 |
| floor2 | 123 | 125 | headsman 200 | 533 | 200 |
| floor3 | 83 | 84 | chained 344 | 1677 | 344 |
| floor4 | 92 | 96 | amalgam 220 | 811 | 220 |
| floor5 | 61 | 128 | fleshmancer 99 | 329 | 128 |
| floor6 | 99 | 118 | unfinished 252 | 720 | 252 |
| floor7 | 156 | 177 | queen 437 | 1414 | 437 |
| floor8 | 96 | 139 | cantor 231 | 871 | 231 |
| floor9 | 202 | 212 | stag 331; warchief 238; mistwolf 304 | 1094 | 331 |
| floor10 | 156 | 173 | eye 225 | 392 | 225 |
| floor11 | 92 | 182 | crier 175 | 537 | 182 |
| floor12 | 81 | 94 | ratking 160 | 520 | 160 |
| floor13 | 100 | 110 | scraper 278; quill 281 | 874 | 281 |
| floor14 | 66 | 69 | physician 105 | 263 | 105 |
| floor15 | 78 | 78 | censor 248 | 842 | 248 |
| floor16 | 80 | 93 | princess 109 | 320 | 109 |
| floor17 | 150 | 154 | prince 183 | 581 | 183 |
| floor18 | 78 | 90 | gqueen 102 | 275 | 102 |
| floor19 | 100 | 242 | gking 234 | 831 | 242 |
| floor20 | 125 | 136 | moth 382 | 1302 | 382 |
| final | - | - | wsboss 61 | 177 | 61 |

**What is still at four bytes, and why.** The places (their main sheet 15 to 37 MB, their ground 10 to 23 MB in hand at a time): their colours are too
many for one byte, so it would be half and not a quarter, 15 to 30 MB on a floor; and their sheets are drawn by hand and read back by about a
dozen scripts (the cutaway round the hero, the full walls, the night's glass, the traps). Much risk for little. The Colossus (over 5,000
colours a sheet, two over 65,536). Four effect sheets with over 256 colours (36 MB together, seldom in hand at once). The people of the town (30 MB).

**What bit.** Godot's import gives any dot fainter than 20 of 255 the colour of its nearest neighbour: what the game shows is not quite what the PNG
says. The packing does the same (17 sheets have such dots; 0 differ from Godot's own import).

**For whoever adds a figure:** go on writing PNGs. To show a figure's picture write `Ink.wear(sprite, tex)` and not `sprite.texture = tex`; drawn by
hand, say `Ink.among(node, tex)` first; after giving its sprite a material, `Ink.dress(sprite, sprite.texture)`. The head of `scripts/ink.gd` says it in
a line each. `--inkwatch=1` beside any check names every sprite that forgot; `--only=inksame` holds the screen against the PNGs.

**How a figure that is one byte a dot from birth joins this road** (the bosses painted anew: `<figure>-N.png` in grey, its colours in `<figure>_ink.png`). It is
already met: `baked_figure.gd` looks for `<figure>_ink.png` beside the figure (`Ink.list_beside`), tells each sheet of its list as it is taken in
(`_own`, `Ink.told`), and from there `Ink.wear`, `dress`, `among`, `over`, `taught` and `image` treat it as any packed sheet; the packing tool leaves it
alone. What the figure must do: call its list that and nothing else (the Cantor's is `cantor_anew_inks.png`: rename it), be made by `BakedFigure.new`,
and be shown with `Ink.wear`. What can then go, all together and in the same commit (one left standing would look a colour up twice): the figure's own
`ink()`, `flat()`, `coloured()` and the material half of its `dress()` (its other half, the height of his bar, stays) with the call in `monster.gd _show`; the
`clips` lines in `hide_clip.gd apply`, for a taught shader cuts and looks up in one; the `listed` lines in `fx_figures.gd follow`; the `clips` lines in
`fx_words7.gd _cut_show`. Pictures that no `BakedFigure` holds (an entrance's, a boss's effects, `*_fx_ink.png`) join by hand: `Ink.told(sheet, Ink.list_beside(path))`
once, then `wear` or `among`. A figure whose colours are moved while it is shown (the salt worm) keeps its own way. Then `--only=inkfights`
with his name must say 0 unread. Tried on a trial pair only (a bat made so by hand), not on any of the branches.

## The plan for step 2

1. (done) The two leaks (e1, e2), in a commit of their own.
2. `ink.gd`, the packing tool, the switch `PICTURE_LISTS` (`--picturelists=1`), the Chained One's figures and the Warrior with one look.
3. Dot for dot: every sheet offline, then whole frames of the running game, the same seed, on and off: struck, chilled, burning, cut in two, reflected,
   behind raised ground, warped in, on the cards, on the gear screen.
4. Time of a frame and of a load, before and after. If a frame is slower, stop and say so.

## How it was measured, and what is not certain

- `tools/sheet_colours.py`, `tools/sheet_formats.py`; `godot/scripts/check_memory.gd` (`--only=memheld`, `memformats`; `memtruth` not yet run: the 4/3 was settled in the trial); the drawing trial:
  `proto_same_dots.gd.txt` (a tiny project of its own, not the game).
- The machine runs slower than the game's time, and figures held a move at a time let go by the real clock. In the 60 s fights that wait was
  lengthened to match, so the Queen, the Moth and the Unfinished are close to a phone's, not exact.
- Not measured: a real phone; the other five heroes walking a floor (their sheets are counted); every laying of a floor (one was met each run).
- The profile run's player threw an old script error of its own nine times in the floors' runs (`check_boss_profile.gd:2659`, no `len`), left alone.
  A fight in which it did may have shown less than a whole one.
