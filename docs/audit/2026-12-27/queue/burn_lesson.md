# THE CRAFTING LESSON (burning a rune onto gear), MADE ANEW

Lane: code. Card: `make-the-crafting-lesson-easy-to-follow`. Start from `main` 80c0c903166931b49445d56e1a4abfd5682b5e01, on a branch of your own, `feat/burn-lesson`.

His words, 27 December: “The crafting quest was very abrupt and wasn't very easy to follow”
His wish of 10 December, which stands: “I don’t want to force the player to burn the word they get for completing the task, but I do want the game to show the player that you can burn a word onto an item.  So maybe give
the player a white version of their main weapon along with the word.  Go into the inventory, select a word, select a piece of gear, point out the crafting possibilities, show the burn it button, then the tutorial ends, not
forcing them to actually press the button if they don’t want to.”
And what he has said yes to today: THE POTION'S LESSON (`potion_lesson.gd`): everything stands still, everything is dark but the one thing, a ring closes on it, a finger taps it, one line stands beside it.

## What is wrong today (read `burn_tut.gd`, `guide.gd` `_burn_banner`, `loot.gd` from `armourer_hand_in` to `burn_tut_give`, `town.gd` BT_SAY and where it is used)
1. ABRUPT AT THE START: whoever taps the armourer to shop gets one passing line, a plain sword and a banner. Nothing says what burning is or what it is good for.
2. HARD TO FOLLOW: the line stands in a box in one corner, the thing to tap on the other half of the screen, the card between them. Everything is lit alike. The line speaks of "words", the button of the same page says RUNES.
3. ABRUPT AT THE END: at BURN IT the lesson is over, and nobody shows what the sword has got or that the rune is gone.

## How it goes from now on
THE ARMOURER ASKS FIRST. Tapped with the mark over his head, he opens his talk (the talk panel, his picture), three short sentences, and two buttons: SHOW ME and NOT NOW.
   Draft of his words (the hero's real weapon's name in it): "Runes are not only for your attacks. Burned into steel, a rune makes the steel better, and the rune is gone. Here, a plain greatsword. Practice on that one."
   NOT NOW opens his shop at once. He asks again only after the next level won; after the third NOT NOW never again.
   SHOW ME: he hands the plain weapon over (seen: it goes to the bag's button), and the lesson begins.
THEN ONE THING AT A TIME, the way of the potion's lesson, with the same dark, ring, finger and letters (one script for both, not a second copy): all is dark but the one thing to tap; its line of at most eight words stands RIGHT
BESIDE that thing, never in a corner, never on it; a touch elsewhere only makes the ring flare; a small SKIP always in the same place; a small "2 OF 6" by the line, so that one knows how long it takes.
   1. in town, the backpack: OPEN YOUR INVENTORY
   2. the rune: TAP THE HEAVY RUNE (its real name)
   3. the plain weapon: NOW TAP THE IRON GREATSWORD
   4. on the card, the lines of what can come of it, lit, the rest dark: THE GREATSWORD GETS ONE OF THESE, and NEXT. What is luck in it is said on the card already.
   5. both buttons lit, the finger on the first: BURN THE RUNE, OR KEEP IT FOR LATER (find the wording without "it")
   6. NEW, WHAT CAME OF IT. Burned: the rune is seen to go into the weapon (use what the game has for a burn, sound included), the weapon stands large with its new line lit, before and after in real numbers, and under it "The HEAVY
      rune is used up."; DONE. Kept: "The HEAVY rune stays in your bag. To burn a rune later, tap the rune, then the gear."; DONE. After DONE one is where one was, nothing left open that one did not open.
   Between two steps a breath: what was tapped answers first (it lifts, it lights up), then the next ring closes. No step comes up in the same frame as the last one goes.
WHICH RUNE: one he has twice, else the one of least worth among the spare ones; never one that sits in an attack, never a meld, never his hero's own word; one that can be seen on the page without scrolling or opening another.
ONE NAME: "rune" for the stone one taps, in every line of the lesson. No "it", no "the piece", no "property". The card's two buttons, in the lesson and out of it: BURN RUNE and KEEP RUNE.
Nothing else of the inventory changes its look.

## Checks, by real touch events (short ones, one after the other)
the whole lesson with Warrior, Mage and Gunslinger, once burned and once kept | NOT NOW three times | SKIP at every step | the game closed and opened again at every step (it goes on, or begins at the talk again; nothing lost,
nothing twice) | a full bag | many runes | an old save that stands in the middle of the old lesson | PROMPTS off | iPhone, Pixel, the smallest phone, a tablet: no text over another, none out of its box | the potion's lesson goes as before |
the finger test | the first burn's old checks brought to the new lines.

## Report
FIRST, as soon as it plays: commit "THE BURN LESSON: FILM", with ONE film of the whole lesson at the phone's shape (1266 x 585), as a player with an unhurried finger does it (some 30 to 40 seconds, the finger's touches visible), and one
picture of each step side by side in two rows, and one message to me with the sha. Go on with the checks meanwhile. THEN "THE BURN LESSON: TO JOIN" with the checks' numbers, the changed files and what is weak.
