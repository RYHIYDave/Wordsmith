# Her dead court, ready to join (26 December 2026)

Branch `art/necro-dead-court`, the code and the pictures at **0a0c6f6a4**, on top of the join `4cf598bb69` (its newest; nothing to merge but this).
Whoever joined at 2f93b531b (the first report) lacks three mends, all in `necromancer_new_dead.gd` and in the giant's nine files of `assets/necro_new`: two who climb out are at least a sixth of a second apart; neighbours strike differently, stand at different angles and make room for the giant; the giant has legs as he runs away from us.

**What it is.** Every one of her dead is the old knight with the sword; the giant stays as her talent (`ncgiant`). Claws, spear and guard rest: painted (`src/art/necro_dead_court*.ts`), their 120 sheets out of `assets/necro_new` and out of the bake's list. To take them in again: bake them by name (`tools/necro_new_b_bake.sh <dir> claws spear guard`) and name them in `KINDS`, `necromancer_new_dead.gd`.

**To do when it is joined**
1. Open her seat: `godot/scripts/heroes/six.gd`, `SHUT` empty. It is shut here.
2. Her new look is `NECRO_NEW` (`six_art.gd`), on with the row "The new heroes" of the test page (`necronew=1`); without the row it is off.
3. Then `python3 tools/waiting_files.py`: while her seat is shut, the export filters keep her pictures and her sounds OUT of the app. After it `--check` and `tools/raw_lists.py`.
   (If her seat should stay shut after all: `sword`, `helm` and `heap` are not yet in that script's list of sounds that stay out.)

**Touched outside her own files:** `godot/scripts/hero.gd`, three lines in `_hit_tint` (only for her, only in her new look). In `necromancer.gd` only `snd`. No rule, no number of hers.

**What it weighs.** `assets/necro_new`: 126 sheets, 112 MB of dots, 10 MB on disk, as much as before her dead were painted anew. Of these the old knight has 12 MB, the giant 35. A sheet is loaded when it is needed and let go again.
