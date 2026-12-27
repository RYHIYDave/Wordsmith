# HURT: THE GAME STOPS AND SHOWS THE POTION

Branch `feat/potion-lesson`, from main 4d9ff58d0. Effort: high.
His words, 27 Dec 2026: “I'd like the game to pause when you drop below 50% HP and show you where the health potion is on the screen so new players know and can tap it to heal”

Today (guide.gd, the FIGHT lesson, LOW_LIFE 40%): a line "TAP THE FLASK to HEAL" and a lit edge while the fight goes on. Nobody reads that in a fight.

## Wanted
1. The first time a hero's LIFE falls below half of its whole (life alone, not the barrier) with a potion in hand, the game stops at once: monsters, shots, fire on the ground, his own moves, the clock. The screen
   grows dark but for the potion's button and the red orb beside it, both lit. A cyan ring closes on the potion again and again, the finger's ghost (touch.gd) taps it, and one line stands beside it in the HUD's own
   letters: TAP THE POTION TO HEAL. Nothing else on the screen, nothing decorated.
2. Only the potion goes on. He taps it, drinks (one potion less, as ever), the orb fills before his eyes while the dark thins out, half a second, and the fight goes on; for one more second nothing can hurt him, so that his
   thumbs find their places. The touch that counts is a thumb's width round the button; a tap anywhere else only makes the ring pulse. Keyboard and pad: their own button does the same and the line names it (PRESS Q TO HEAL).
3. Fingers that lay on the screen as it stopped (joystick, a held attack, half a swipe) are let go: nothing of his fires as it goes on, and the joystick takes the thumb again as soon as it is put down.
4. ONCE for every player, not for every hero: kept with the account's things, not in a hero's save. Whoever plays already sees it once too. The old line on the flask in the FIGHT lesson goes.
5. It waits for a better moment, and comes the next time, when: he is in town; a scene, a boss's entrance or a boss's end plays; a menu, a talk or another lesson is open; he has no potion; the same blow has killed him.
   A test hero has no lessons, as today.
6. With the sides swapped, with one hand, on all four screens (iPhone, Pixel, small iPhone, tablet) and beside the iPhone's notch the ring lies on the potion and the line is whole and beside it.
7. Letters by slate.gd's measures; cyan is the friend's colour.

Where: guide.gd (`low`, `flask`, LOW_LIFE, point_edge, point_arrow), hud_anew.gd (life and flask, from line 151), touch.gd (`_on_flask`, the ghost), loot.gd `drink`, main.gd (how the pause menu stops the game). A script of its own for the lesson.

## Checks, by real touch events
A thumb on the joystick and one holding an attack as the blow falls: it stops within the same moment, both are let go, ten seconds pass and nothing has moved and no life is lost; a tap beside it: nothing; the tap on the potion: one
potion less, life up, on it goes; a blow that was already swinging does not hurt him in the second after. A second time below half: nothing. The game closed and opened, another hero: nothing. The cases of 5, each once. The finger test
once (`tools/test_page_finger.py`). All scripts load.

## For the owner's eye
One picture, landscape, 2556 x 1179, straight from the game: the moment it stops, in a real fight with a crowd of skeletons round him on level 1. docs/audit/2026-12-27/potion-lesson/. Nothing of it goes live before he has said yes to it.
Report: a commit whose message begins THE POTION'S LESSON: DONE, the checks' numbers, what is weak; then one short message to the dispatcher.
