# THE FIRST WORD'S LESSON AND THE FIRST MELD'S LESSON, THE WAY OF THE CRAFTING LESSON

Lane: code. Card: `make-the-word-and-meld-lessons-like-the-crafting-lesson`. For the helper who built the crafting lesson, right after "THE BURN LESSON: TO JOIN", on a branch of its own from that
commit, `feat/word-and-meld-lessons`.

His words, 27 December: “Make sure the wordsmith quest after level 1 and the melding quest works the same as the crafting quest”

THE SAME means: the one before you use it has a mark over his head; tapped, he talks and asks, SHOW ME or NOT NOW (asked again after the next level won, after the third NOT NOW never); everything stands still and is dark but
the one thing; ring, finger, the plate right beside the thing with a large line (what to do) and a small line (what happens); "2 OF 5"; SKIP always in the same place; what is tapped answers first, then a breath, then the next
ring; a choice at the end that forces nobody; and WHAT CAME OF IT, with DONE. One script for what the three share (plate, count, SKIP, breath, end), not a third copy. Once for every player, not for every hero. Whoever has had the
old lessons is asked once more, for the new ones. The wordsmith's spoken lines (`town_talk.json`) are the owner's picks: word for word as they are.

## A. THE FIRST WORD (home from level 1; `town_talk.gd` "trip", `town._do("give")`, `guide.gd` SMITH)
His talk and the ring's lighting stay as they are. When the word is given, his line "Your first power word is FLAME. ..." stands on the talk panel with SHOW ME and NOT NOW, not only over his head.
   1. the backpack: OPEN YOUR INVENTORY / "Your attacks and your words are in there."
   2. the page's button, only if the inventory opens on another page: TAP ATTACKS / "On the ATTACKS page you set words on your attacks."
   3. the rune: TAP THE FLAME RUNE / "The word FLAME is carved into the rune."
   4. the open slots of the TAP attack, both lit if both are open, the finger on the front one: SET FLAME IN FRONT OF STRIKE, OR BEHIND STRIKE. Beside each slot what comes of it, the name and the game's own line with its numbers:
      "FLAME STRIKE: ..." and "STRIKE OF FLAME: ...". Only one open: TAP THE SLOT IN FRONT OF STRIKE, and the small line says what the slot behind does and at which level the slot behind opens.
   5. WHAT CAME OF IT: the attack large with its new name lit, "STRIKE IS NOW FLAME STRIKE" / what the attack does now, in numbers, and the damage per hit before and after where it changed / "To move FLAME to another attack later, open the
      ATTACKS page and drag the rune out of the slot." / DONE. Then the inventory closes, and what the game does today to make one try the attack in the next level stays.

## B. THE FIRST MELD (home with the MELDSTONE and enough runedust; `loot.gd` first_meld_due, `inventory.gd` fm_now, `town.gd` _first_meld, `docs/story/first_meld_tutorial.md`)
   His line: one of the two "meld" lines of `town_talk.json`, with SHOW ME and NOT NOW. SHOW ME hands over the two words of `meldstone_words()` as the hand-in does today (once a save), so that nobody lacks two words that meld. Not enough runedust:
   he does not ask yet. FM_SAY and FM_DONE fall away.
   1. his page opens on MELD by itself; the first rune: TAP THE FLAME RUNE / "The FLAME rune goes into the Meldstone."
   2. the second rune: NOW TAP THE FROST RUNE / "The Meldstone can join the two words into one."
   3. the meld's card lit: FLAME AND FROST MELD INTO SCALD / what SCALD does, the game's own line, and NEXT
   4. both buttons lit: MELD THE TWO RUNES, OR TAKE BOTH BACK / "The Meldstone melts the two runes into one SCALD rune. The meld costs 3 runedust." (the true number)
   5. the meld's own scene plays as it is, then WHAT CAME OF IT: the new rune large, what SCALD does in front of an attack and behind an attack with the names it makes there ("SCALDING STRIKE", "STRIKE OF SCALD") / "To use SCALD, set the rune on an attack, on the
      ATTACKS page." / DONE. Taken back: "The FLAME rune and the FROST rune are back in your bag. To meld two words later, tap MELD at the wordsmith." / DONE.

## Both
WORD is the power (FLAME, SCALD): given, set, melded. RUNE is the stone one taps, drags, melts. No "it", "these", "this" alone, no "gone", "used up". What a word does to an attack is its EFFECT.
ONE AT A TIME IN TOWN: if two lessons are due, the first word's comes before the crafting one, the crafting one before the meld's; only one mark for a lesson stands at a time.
The old steps (guide.gd's lines for them, fm_now's lines and arrows, FM_SAY) leave the build with their pictures; the checks are brought to the new lines.

## Checks, by real touch events
both lessons with Warrior (POWER), Mage (FROST) and Demon (FLAME) to the end; the other choice of each; NOT NOW three times; SKIP at every step; the game closed and opened at every step (nothing lost, nothing given twice); a second hero of the same player (no
lesson, the word given as ever); an older hero who had the old lessons; no runedust; PROMPTS off; keys and controller; iPhone, Pixel, the smallest phone, a tablet: no text over another, none out of its box; a new hero played through levels 1 and 2: first the
wordsmith's lesson, then the Armourer's.

## Report
One film of both lessons (1266 x 585, an unhurried finger, under a minute, under 13 MB) and one landscape picture of all their steps in two rows; "THE WORD AND MELD LESSONS: TO JOIN" with the numbers, the changed files and what is weak; one message with the sha.
