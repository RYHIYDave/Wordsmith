# The Lexicon keeps every meld ever made (lane: code, with a look)

THE OWNER'S WORDS: “Yes that should’ve been in the game all along.  Maybe not empty slots for every single meld but whenever one is made it should always be in the lexicon for reference”.

WHAT: the Lexicon (the book of words in the bag) gets a second page, MELDS: every meld any hero of this player has ever made, each with its rune, its name, the two words it is made of, and what it does in front of an attack, behind an attack and in gear, in the card's own words and numbers. It stays when a hero dies: it belongs to the player, as the Lexicon's words do. One count at the top, MELDS FOUND: 14. No empty places, no total, no silhouettes. Newest first, or by name: two ways to sort, no more; a tap on one of the two words shows that word's page.
Melds made before the update stand in it too, as far as the save knows them (look at loot.gd `known` and every hero's runes, gear and attacks at the first start).
In the shops' version (class_words.gd `withheld`, hero_melds.gd) a meld one has really made stays in the book.

HOW: 1. First the look: real screenshots at the phone's size (1266x585, and 852 wide) with 0, 3, 14 and 200 melds in the book, the game's own slate look (slate.gd), letters of one size side by side, no text shrunk, cut or lying on another; runes at 48 dots at least. Push, message, WAIT for the dispatcher: the owner says yes to a new look. 2. Then the rest: saving, old saves, scrolling with a real finger (tools/test_page_finger.py), speed of opening with 560 melds (their pictures are read as they come into sight).
Until his yes it is behind a switch that is off. Another session paints new pictures for 210 melds (art/meld-pictures): do not touch the files of the runes' pictures; the page simply shows each meld's rune.
CHECKS: a new game, his own kind of save with many heroes, a hero who dies with a meld nobody else has; `--only=noit --part=says` and `python3 tools/say_what_happens.py` 0 fail; memory in the bag before and after.
TEXTS name the thing and say what happens, with numbers, never "it" without a name.
