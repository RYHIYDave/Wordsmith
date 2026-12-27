# THE ATTACKS PAGE IS BARREN: THE BAG STAYS AT THE BOTTOM

Branch `feat/attacks-page`, from main 4d9ff58d0. Effort: high.
His words, 27 Dec 2026: “The attack inventory screen is barren.  You may as well just keep the bag slots at the bottom or figure something else out”

## Today (pictures: `4ab161e49:docs/audit/2026-12-26/queue/smaller_gear.jpg` and `smaller_attacks.jpg`, the lower half of each, NEW)
GEAR: above, the figure with what he wears; in the middle the strip of six runes with the button RUNES; below it the bag, three rows of eight slots.
ATTACKS: above, the three attacks with their words, their hits at the right; below them the text on the chosen attack; the strip of runes at the very bottom. With a new hero, two empty attacks and
one word, that is a few lines on an empty wall.

## Wanted: his own idea, done well
1. THE LOWER HALF OF ATTACKS IS THE LOWER HALF OF GEAR, to the dot: the strip of runes, RUNES, the bag's three rows, same place, same size, same slots, same touches. Going from GEAR to ATTACKS and back
   changes only what stands above it (the figure, or the attacks). Nothing below moves by a dot.
2. THE BAG WORKS THERE: a piece tapped is read on its card and can be worn from there as on GEAR; a weapon put on changes the HIT numbers of the three attacks before one's eyes (that is what the bag
   is good for on this page). A rune is dragged or tapped onto an attack as today.
3. THE THREE ATTACKS fill the upper half: evenly spread over its whole height, their pictures, names, gestures, word slots, hits. Bigger pictures of the attacks are welcome where there is room;
   letters keep the measures of slate.gd (S.LINE, S.LOW, S.HEAD ...): they had his yes, no letter grows or shrinks.
4. THE TEXT ON THE CHOSEN ATTACK moves onto a card at the left, the place and the make of the card a piece from the bag is read on (cards_anew.gd): its name with its words, its hit, what it does, what each word on it
   does. It is open as the page opens, on the tap's attack, so a new hero sees at once what his attack does; tapping another attack changes it; reading a piece from the bag takes its place, tapping an
   attack brings it back. With a shop open at the left it behaves as a piece's card does there.
5. THE FIRST LESSON (his first word waits for its place, inventory.gd `first_word_waits`, guide.gd, the coach's line) still leads him: the word and the attacks lit, the bag standing back as everything else does.
6. Streamlined and functional, no ornaments. No text shrunk to fit, none on another, none out of its box. No new colour. STATS and TALENTS stay as they are.

## Checks
`--only=textroom` on the four screens of its own run (iPhone, Pixel, small iPhone, tablet): 0 faults; the finger test (`tools/test_page_finger.py`) with the Warrior and the Mage: 0 WRONG; by real touch events: a rune onto
each attack, a weapon worn from the bag on this page (the hits change), a piece read, an attack tapped, the page changed twenty times. All scripts load. No long walks, no films, no whole suite.

## For the owner's eye
Two landscape pictures at his screen's true size, 2556 x 1179, straight from the game: (1) a new hero with one word and four pieces in his bag, (2) a hero of level 6 with words on all three attacks and a full bag;
and beside them in the same folder the same two as they are today. docs/audit/2026-12-27/attacks-page/.
Nothing of it goes live before he has said yes to it. Report: a commit whose message begins THE ATTACKS PAGE: DONE, the checks' numbers, what is weak; then one short message to the dispatcher.
