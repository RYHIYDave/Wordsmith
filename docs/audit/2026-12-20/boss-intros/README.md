# Boss intros: what is in this folder (20 Dec 2026)

- `SURVEY.md`: every boss's opening today, and a proposed entrance for each.
- `headsman_intro.mp4`, `headsman_sheet.png`: the Headsman's entrance (round two), `--bossintros=1` (boss_cine.gd BOSS_INTROS, off).
- `unfinished_intro.mp4`, `unfinished_sheet.png`: the Unfinished's opening as the game plays it today (unchanged).
- `unfinished_mended_intro.mp4`, `unfinished_mended_sheet.png`: the same with his two mends, `--unfintro=1`
  (act1/unfinished.gd UNF_INTRO_MENDS, off): his line over his figure and above his head; his name across the screen as he roars.

Films: the game's own frames at the phone's size (1266x584), 30 a second, H.264 yuv420p, with the game's own sound (Godot's
`--write-movie` track laid on them, in step to a frame). Sheets: 12 frames evenly through the entrance, each 633x292, its time on it.
Made by `--only=bossintro [--bosskind=unfinished] [--unfintro=1]` with `WS_BOSSINTRO_FILM=1` (check_boss_intro.gd).
