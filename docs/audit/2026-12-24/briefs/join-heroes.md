# ALL TWELVE HEROES IN ONE BUILD

On SATURDAY 26 DECEMBER, evening, the owner wants twelve heroes on his phone: the six of today in their new paint with new blows, the six new ones, every one with the same five gestures ("I'd like swipe and hold to be in for all characters as well.  With the swipe being a generic roll"), and the new fire, ice, lightning, poison and words on all of them. The pieces are made by many helpers; you make them ONE game. Two others do the same with the floors (feat/places-join) and the bosses (feat/fights-join); after that the three become one. Be done by Friday 25 December 16:00 UTC with what is final by then.

START: a13742beccaac07bae6b83a2e84447e43c0c95b1 = Friday's release (d1e193b28) with swipe and hold for the six heroes of today (docs/audit/2026-12-24/swipe-hold/HOW.md). Branch feat/heroes-join. HELPERS.md first (my branch, docs/audit/2026-12-23/).

## What comes in, in this order (plain merges with films are allowed here: this branch is never merged whole into main)
1. Friday's crowds: the difference d1e193b288e0d11ffa263c152729aa1288c41acf..0bc12f4b93473955a69f5d8f76214bcd6a6fcaec (one tree each: apply it as a patch).
2. ATTACKS: art/attacks-anew-2 99462f460b01d53d6479df1dd232704cba959bf4 (SWIPE_TRUE, FIRE_ANEW; KIT.md, MATERIALS.md; the Warrior's new sword blows, WARRIOR_MOVES, are in it). Built on an older main (72fd99b79). Its attack_*.gd are newer than the copies in your start: take its. The big moves then hand their fire, ice and stone over to its kit (big_kit.gd says how). Its melds follow in two more reports.
3. BRAWLER art/brawler-anew a09f110f3c712e909602691a93bfe37ae8556f67 (BRAWLER_ANEW) and TINKERER art/tinkerer-anew 1982c6bf8dd8ebd66c34908efbc4e4935bf74e82 (TINKERER_ANEW; her three turrets: TINK_TURRETS is in your start).
4. THE SIX NEW ONES: feat/heroes6-seats: 8ba7da859cbf2965ac1125843c9d0fc795b72506 now (rules and trees, bodies as stand-ins), and again when it reports "HEROES6: WITH THEIR OWN BODIES". It is told to take your start in too: then it merges cleanly.
5. NEW BLOWS, ROLLS AND BIG MOVES PAINTED for the six of today, each when its branch reports BAKED: art/warrior-big, art/ranger-moves, art/mage-moves, art/brawler-moves, art/tinkerer-moves, art/demon-moves: their lists carry `names` and take the stand-ins' places; new taps and holds come with a table of when each blow lands: the game's times stay, the pictures follow.

## Where they meet
hero.gd, touch.gd, pad.gd, guide.gd, hud.gd, main.gd (switches, `--only=` blocks), talents.gd, loot.gd, cards_true.gd, class_cards.gd, baked_hero.gd (named lists; one byte a dot through ink.gd: a sprite handed a picture past it is GREY: `--inkwatch=1` names it), fx.gd, fx_wild*.gd, fx_words*.gd, test_page.gd. KEEP BOTH; read each branch's last reports for traps before you merge it.

## What it must be in the end
1. THREE ROWS on the test page (test_page.gd ROWS, one line each), all off for a player: "New paint and new blows" (the six of today with everything that is new on them), "The six new heroes", "Swipe rolls, hold it for more". Any row alone, any two, all three.
2. ALL OFF: the same game as 0bc12f4b9: its own comparing of 228 pictures (docs/audit/2026-12-25/friday/), saves, the choice of heroes.
3. ALL ON, for each of the twelve: chosen on the start screen (the choice must hold twelve: two rows of six or a strip that slides, today's look, readable at 1266 x 585; the paid ones as today with their price, ALL OPEN to the owner while the row is on), a new game, town, the bag with his figure, his weapons, his tree, a floor, the roll and the big move aimed by thumb, his three ways of the tree bought once, a boss to the end, his fall, saving and loading. A table: hero | what was seen to work | what is still a stand-in | memory held | worst frame.
4. SOUND of a crowd: many blows landing in one instant ring out too bright (the swipe-and-hold film: centre 2,059 Hz, 26% above 3,000): at most three "hit" within 60 ms, the rest struck out, each further one 3 dB lower; the aim of HELPERS 14.
5. In a thick crowd the hero must stay visible (he was half hidden in the film): his cyan edge drawn over whoever stands before him is enough.
6. Films for the owner, each under 12 MB, no captions, no pink INVENTORY, no NEW TALENT button, on a bright floor, a crowd that stands apart enough to be seen: (a) the six of today, 10 s each: three taps, hold, roll, the big move; (b) the six new ones the same way.
Reports: "HEROES: THE OLD SIX" (1 to 3 in, film a as far as the pictures are there), "HEROES: ALL TWELVE". End your turn after each; the next commits come as a message.
Work alone: no helper agents, no workflows. Push only to your branch. No paid generation. A commit after every merge.
