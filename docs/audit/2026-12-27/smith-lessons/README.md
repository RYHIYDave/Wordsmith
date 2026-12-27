# The first word's lesson and the first meld's lesson, the way of the crafting lesson

`the_word_and_meld_lessons.mp4`: both to the end, 58 seconds; the tan dot is the player's finger. A Demon home from level 1 with FLAME; a Mage home with the Meldstone. Made by `tools/smith_lessons_film.sh <out.mp4>`.
`the_steps.png`: two steps a row. First the word: he asks, steps 1 to 4, and step 3 for a hero who has both slots open. Then the meld: he asks, steps 1 to 5.

What the lessons share: `godot/scripts/lesson.gd`. What a word does, said short: `lesson_words.gd`. Their own steps: `word_lesson.gd`, `meld_lesson.gd`, and the armourer's `burn_lesson.gd`.
Their check: `check_smith_lessons.gd`, `--only=smithlessons --lesson=word | meld --part=walk | more | screens | texts | steps | film` (headless with `--ptgp=1.333`, but `screens` and the pictures with a screen).
