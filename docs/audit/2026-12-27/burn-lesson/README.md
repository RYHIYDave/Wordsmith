# The burn lesson, made anew

`the_burn_lesson.mp4`: the whole of it, 34 seconds, a Warrior, the rune burned; the tan dot is the player's finger. THE WORDS IN IT ARE THE OLD ONES; how it goes is as it is. Made by `tools/burn_lesson_film.sh <out.mp4>`.
In the film he shows it with a rune of the player's own; since then the armourer gives the rune.
`the_steps.png`, as it is now, read along the rows. A Warrior with POWER: he asks, the sword and the rune handed over, steps 1 to 6, and the end with the rune kept. The last row a Mage with FROST: he asks, step 4, step 6.

The lesson: `godot/scripts/burn_lesson.gd`; the dark, the ring and the finger it shares with the potion's lesson: `lesson_light.gd`.
Its check: `check_burn_tut.gd`, `--only=burntut --part=walk | more | all | words | screens | steps | film` (headless with `--ptgp=1.333`, but `screens` and the pictures with a screen).
