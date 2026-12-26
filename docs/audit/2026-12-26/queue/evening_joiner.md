# THE EVENING'S JOINER, 26 December (branch feat/join-26-dec-evening)

You bring finished pieces together on top of the live game and check the joined game. Nothing else: no new work, no polish, no films, no whole test suite.
The owner is there and waits for this build, so the straight way; but what you say is checked must have been checked. The live game = main f58444cd1beabbf14838fa066f0c38bd4ebca7a2.

Set the machine up as docs/audit/2026-12-23/HELPERS.md says (on origin/claude/happy-shannon-jfjx0w). Fetch branches one at a time, by name. `git ls-tree -l` hangs in this clone.

## Part one: the map and the shadows (now)
1. Merge art/map-anew at 253159162b84bec0896b452bcbec3996f0b26cc9 (the new plain map, a chest moved in the jungle).
2. Merge fix/guardian-swing at 840c32ef00aae30abacf2ce122f5e02be80ce7a6 (a swipe painted into a figure throws no shadow any more: godot/assets/body_twins).
   The clashes git names are false ones: it takes some `.import` files for renamed. Every file of body_twins and hud/map_marks stays, monsters/guardian4-4, -5, -6 stay gone; of check_guardian_swing.gd take the branch's, its .uid from main.
3. Push at once: "in work: joined, map and shadows". Import.
4. Checks: every script loads; tools/held_files.py, waiting_files.py, old_files.py, each with --check, and raw_lists.py; --only=guardianswing --twins=fit; --only=guardian2; --only=plainmap with the parts rules, town and, on two levels, touch.
   THE THREE PLACES NOBODY PLAYED: solid places other than level 1's use the same changed line (iron_anew.gd, lair_anew.gd, undercity_anew.gd). Find out which levels those are, fight there for half a minute each, look at eight pictures of each: every figure has its shadow and its mirror image, none is doubled, none is missing, no script error.
   The finger test tools/test_page_finger.py through a new game, once with the Warrior, once with the Mage, 0 wrong.
5. Report as a commit, first line "THE EVENING'S JOINING: MAP AND SHADOWS".

## Part two: the runes (when I send you the sha)
art/items-runes. Then --only=runescarved, the lists again, the finger test once more; and by eye, at the phone's size, out of the running game: bag, RUNES panel with its card, ATTACKS, play bar, wordsmith's shelf, meld bench, a rune on the ground, one over a marked monster, the choice of heroes. No old stone anywhere, nothing cut off, nothing blurred, no empty slot.
Then level 1 by the way a new player goes: portal, five crowds, Warden, the first word from the wordsmith, laid on a skill by finger. Report "THE EVENING'S JOINING: WITH THE RUNES".

## Part three, only when I say so: the two new boss fights
art/censor-busts and art/pair-simple. Both change everything_on.gd, anew.gd (DONE) and the export filters: keep both sides, then waiting_files.py and old_files.py until --check agrees.

## Reports
A commit message, first line in capitals as above, eight lines or more: the shas that are in, each check with its numbers, what is wrong, what nobody checked, and THE COMMIT TO RELEASE. Something that is plainly wrong on main already: say so in a line and go on. Something new: mend it if it is small, else a message to me at once.
Push only to your own branch. Never to main. No paid generation. No model names and nothing about the owner's person in commits.
