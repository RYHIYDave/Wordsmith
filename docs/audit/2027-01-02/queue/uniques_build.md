# Uniques for the Assassin, the Spellslinger and the Cleric: build them (2 January 2027)
Card: make-uniques-for-the-six-new-heroes. Lane: code, with the pieces' pictures. Base: main b88f3f4e16a11d86b91d210a5d889630c773972c (all three heroes are drawn new in it).

THE OWNER'S PICKS, all of them are built: docs/audit/2027-01-02/queue/uniques_picked.md (this branch). What each does, with its numbers and the builder's notes:
docs/audit/2027-01-02/uniques/<hero>.md on design/six-uniques f484d8fc1 (`git fetch --depth=1 --filter=blob:none origin design/six-uniques`).
Not built: anything not in uniques_picked.md.

1. FIRST READ how the uniques of the first six heroes are made and shown today (loot.gd, godot/assets/loot/unique/<id>.json, the hooks in the heroes' scripts, the piece's picture in the bag and on the ground, what one sees in the hero's
   hand) and do it the SAME way. No second system.
2. THE RULE OF EACH PIECE, hero by hero: Assassin, Spellslinger, Cleric. Each weapon keeps its own weapon's moves and changes one of them in a way one can SEE. Use what the hero's new drawing has; where a move needs a picture that does not
   exist, build the rule with what is there and write it down, do not paint a new motion on your own.
   Hits do not push enemies about unless the piece's own text says so. Nothing glows but in cyan. No new ground slams or leaps.
3. WORDS work on every changed move as on the plain one; FINISHER too. Every talent of the hero still does what its card says with the piece worn, or the piece's text says what changes.
4. STRENGTH: a unique is worth wearing and never doubles a hero. Measure one enemy and a crowd for a minute, hero level 30 and 50, with the piece against a good rare of the same level: aim at 1.1 to 1.3 in what the piece is for, never under 0.95.
5. THE TEXT: names the thing and says what happens, with numbers and units, distances in metres (m), no "it" or "these" without a name. Both text checks 0 fail (`python3 tools/say_what_happens.py`, `--only=noit --part=says`).
   Names: those of uniques_picked.md; look first that nothing else in the game has the name.
6. THEIR PICTURES (bag, card, ground): each piece one clear thing of its own, at the level of the newest items, dark fantasy; no modern things, no toys, no crosses, no signs of real groups. AFTER THE FIRST HERO'S PIECES send ONE sheet of them
   (landscape, large) as a picture and go on; nothing goes live before the owner has seen the sheet.
7. They drop like the other heroes' uniques (same levels, same chance), only for a hero who can use them. An old save opens as before.
8. ONE SHORT FILM A HERO at the end (at most 25 s, close, calm light floor, buttons out): each weapon's change, one after the other, its name as caption UNDER the picture's edge, not over the fight.
Steps: push after each hero; message after each hero with the sha, the strength table and what is weak. Everything behind one switch that is off (`newuniques`).
