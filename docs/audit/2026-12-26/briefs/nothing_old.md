# NOTHING OLD IS FETCHED

One helper, effort high. Branch: `feat/nothing-old`, from `04d323840ac1a6597816189d16cb61db5ea215b4` (the joined game with the jungle in it).

## Why
This morning, in the jungle: with the Troll Chieftain's NEW fight on, the picture sheets of his OLD fight were still fetched and held, 158 MB of the level's 363. Nobody had noticed, because nothing ever drew them. The way it was mended: `perils.gd warm()`, one line (commit 691bceba4).
The same must be true in many other places. Eighteen new boss fights, twelve heroes, new small monsters, new floors, a new town, new menus and new pictures of things all lie as neighbours beside today's, and the old ones' lists still say "fetch me". On a phone that is memory, waiting and heat. The owner's question of 25 December was whether all this will run on a phone.

## What
With EVERYTHING NEW ON (all rows of the test page: `test_page.gd` ROWS, "START WITH THESE"):
1. For the town, each of the levels 1 to 25 with its boss, the jungle (card 21) and each of the twelve heroes: which pictures are FETCHED, and which of them are ever DRAWN while the playing hand walks the level and fights its boss to the end. Build the counter as a check script (it must not be in the game's own way when it is off). Sounds the same way, second in importance.
2. Everything fetched and never drawn goes on a list, largest first, with the line that fetches it.
3. Take it out, place by place, each in the smallest way ("the new one is on: do not fetch the old one's"), never by deleting a file.

## Careful
- A thing not seen in one run is not yet old: a second act, a death, a unique weapon in the hand, a level-up, a rift, the bells, a rare encounter. A sheet is dropped only if its new neighbour is there and on AND the code that would draw the old one cannot be reached any more. In doubt it stays, and stands in your list as "in doubt".
- WITH THE NEW THINGS OFF NOTHING CHANGES: that is what players have today. Prove it: with every row off the lists of what is fetched on five levels are the same as at main b846db545179c1e17c4f93818a367c27b9019408.
- Row by row too: only the fights on, only the paint on. No grey, missing or old picture may appear (a picture asked for and not there is an error in the log: look for it).
- `godot/assets/portal/ahead.json` says what is fetched ahead in town: make it anew by its tool at the end (`tools/portal_ahead_list.py`).
- Other helpers are at work on: the free roll (roll.gd, hero.gd, trees), the Fleshmancer, the Mist Wolf, the pair, the Censor, the Cantor, the shore, the Ranger's and Mage's paint, the portal's light (portal*.gd). Do not tidy up in their files; keep each change a line or two, so that it can be joined.

## What it is worth, measured
A table: place, MB held before, MB after, seconds from the wheel to the first step before and after, what went. Then the list that matters for a later day: WHICH OLD FILES ARE STILL ASKED FOR with everything new on, and by whom, so that the day the old art leaves the build nothing is missing.

## Reports
"NOTHING OLD IS FETCHED: THE LIST" (point 1 and 2, with the ten largest), then straight on; then "NOTHING OLD IS FETCHED" with the table, the proof that nothing changed with the new things off, and what you left alone and why. Then you end your turn.
No film is needed. One sheet of pictures at the end: ten levels with their bosses before and after, side by side, to show that nothing is missing.
