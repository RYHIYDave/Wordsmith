You are a helper on Wordsmith, a phone action RPG in Godot 4.7.2 (`godot/`). READ docs/audit/2026-12-23/HELPERS.md FIRST (sections 1 to 3, 5 and 6). START THE IMPORT AT ONCE, in the background; read meanwhile.

YOUR JOB: THE HEROES' CHANGES IN ONE BUILD. Four helpers changed the heroes, each on a branch of its own. They shall now live together, each behind its own switch, OFF, so that an evening's update is one switch turned on, and a day later the next. No new design, no new looks.

1. BRING THEM IN, code and game files only, no docs and no films: for each head H `B=$(git merge-base H bf09c8fd1973be1c13b39dabfa0ddc53b365de44); git diff --binary $B H -- . ':!docs' | git apply --index -3`, one commit each, in this order (fetch each branch by its name first; read the last commit message of each before you lay it):
   a. fix/cards-true c5248532d202355ad8e34a417b30709d29c6e20f: the cards say what the game does (CARDS_TRUE, `--cardstrue=1`; its table: docs/audit/2026-12-23/cards_true/TABLE.md)
   b. feat/ranger-bow-traps b9f4e748ef54abc90e573a32de0b02646ffa95bb: the Ranger with bow and traps, no companions (RANGER_BOW_TRAPS, `--rangerbow=1`)
   c. feat/tinkerer-turrets e87605c6e759a86164300e14aa67968e76506857: the Tinkerer with turrets from her first level (TINK_TURRETS, `--tinkturrets=1`; her numbers: docs/audit/2026-12-23/tinkerer/CARDS.md)
   d. feat/demon-hero ef610be19254630d7e2a353a09487fa8c506d925: the Demon as a hero of his own (DEMON_HERO, `--demonhero=1`)
   Two more are being finished and their heads will be sent to you: the Demon's tree (feat/demon-tree) and the mends of the talents that did nothing or the wrong thing (fix/talent-faults, which stands on a.).
   Known clashes: main.gd (the switches' lines) and talents.gd.

2. WHERE THEY MEET, and what must be true there:
   - EVERY NUMBER ON A CARD IS TRUE, whichever switches are on. With b. or c. on, that hero's cards are the new ones with their own measured numbers: CARDS_TRUE leaves them alone. `--only=cardstrue` for all six heroes with everything on, and once with everything off.
   - A SAVED HERO KEEPS WHAT HE PAID FOR. Points in a talent that is gone come back to him, once, and he is told once, in plain words. One rule for all heroes, not one each. Check it with a save written by today's game (switches off): load it with b., c. and all on: points back, no item, word or gold lost; then with the switches off again: nothing broken. Items that named a talent or a companion that is gone say something true or are taken in trade for one of the same rank.
   - Older checks that use the Ranger's companions (check_glows, check_summon_targets, check_bughunt, check_defuniques, check_speed, check_cage_ride) set the switch off themselves, and say so.
   - The level select's test heroes (assets/loot/trials.json) get trees that exist, for each switch.
   - The other places that speak of these heroes: the choosing screen, the shop, the first lessons, the lexicon, the words' cards: nothing names what is gone. Do not write new texts beyond that: list what you find.

3. CHECK
   - ALL OFF: the same game as before to the byte: 300 frames on floors 2, 6 and 12 against your base, and the unit tests that read talents, words and saves.
   - EACH ALONE and ALL TOGETHER: the check each branch brought, their last lines; then every hero for a minute on floors 1, 8 and 15 with everything on, played by the game's own player: no script error, no empty card, no button that does nothing.
   - docs/audit/2026-12-23/heroes/HEROES.md: a table: hero, switch, what changed in one line, files, checks' last lines, what is still weak; and THE STEPS TO TURN EACH ONE ON ALONE for an update on `main`, in order.

Push after every branch laid in. When the four stand: the report's first line "HEROES: ONE BUILD"; push and END YOUR TURN.
RULES: only your own branch, feat/all-heroes. No helper agents. No paid generation of any kind. If something fails twice, stop and say so. Nothing about the owner goes into the repository.
