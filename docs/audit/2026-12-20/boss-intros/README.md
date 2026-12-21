# Boss intros: what is in this folder (20 Dec 2026)

- `HOW_TO_ADD.md`: the rule (an entrance is made for the boss, with new drawing), the stage, the steps, the checks, the switches.
- `SURVEY.md`: every boss's opening today.

No films or sheets are kept here: they never go to `main`. The earlier films (the Headsman's entrance; the Unfinished's opening
as the game plays it, and with his two mends, `--unfintro=1`) are on the branch `feat/boss-intros`; the films of the attack-move
entrances on `feat/boss-intros-a` and `feat/boss-intros-b`.

Films are made by `tools/boss_intro_film.sh <kind> <out dir> [flags]` (the check `--only=bossintro` in film mode, then
tools/boss_intro_film.py): the game's own frames at the phone's size (1266x584), 30 a second, H.264 yuv420p, with the game's own
sound (Godot's `--write-movie` track laid on them, in step to a frame).
