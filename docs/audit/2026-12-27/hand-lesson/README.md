# The stranger's lesson, the first hand, the way of the crafting lesson

`the_first_hand.mp4`: a Warrior home from level 4 with one Queen's card, to the end, 29 seconds; the light dot is the player's finger. Made by `tools/hand_lesson_film.sh <out.mp4>`.
`the_steps.png`: two steps a row. The question, steps 1 to 4 with the pair traded, and step 4 with KEEP COLLECTING.

Its steps: `godot/scripts/hand_lesson.gd`; what it shares with the other lessons: `lesson.gd`; the first card, large, and the way to the stranger: `royal_lesson.gd`.
Its check: `check_hand_lesson.gd`, `--only=handlesson --royallesson=1 --part=walk | more | texts | screens | steps | film` (headless with `--ptgp=1.333`, but `screens`, `steps` and `film` with a screen).
