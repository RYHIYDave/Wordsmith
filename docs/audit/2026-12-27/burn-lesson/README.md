# The burn lesson, made anew

`the_burn_lesson.mp4`: the whole of it, 34 seconds, a Warrior, the rune burned; the tan dot is the player's finger. THE WORDS IN IT ARE THE OLD ONES; how it goes is as it is. Made by `tools/burn_lesson_film.sh <out.mp4>`.
`the_steps.png`, with the new words: he asks, steps 1 to 3; steps 4 to 6, and the end with the rune kept.

The lesson: `godot/scripts/burn_lesson.gd`; the dark, the ring and the finger it shares with the potion's lesson: `lesson_light.gd`.
Its check: `check_burn_tut.gd`, `--only=burntut --part=walk | more | screens | steps | film` (headless with `--ptgp=1.333`, but `screens` and the pictures with a screen).
