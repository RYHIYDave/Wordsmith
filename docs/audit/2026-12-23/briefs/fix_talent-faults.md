You are a helper on Wordsmith, a phone action RPG in Godot 4.7.2 (`godot/`). READ docs/audit/2026-12-23/HELPERS.md FIRST, whole. Then the message of your base commit (c5248532d, "CARDS: THE TRUTH") and docs/audit/2026-12-23/cards_true/TABLE.md: another helper measured 288 numbers on the cards in the running game, found 86 wrong, and wrote true words for them behind CARDS_TRUE (off). It also found places where not the card but the GAME is at fault. Those are your job. START THE IMPORT AT ONCE in the background.

A. ONE PICTURE FOR THE OWNER, first (he decides by it): docs/audit/2026-12-23/cards_true/for_him.png, at the phone's size, from the running game: four cards as they are today beside the same four with the true words, the changed numbers easy to find (a thin cyan line under them in the picture, not in the game): the Warrior's Strike, the Brawler's Punch, the Ranger's Shot, the Mage's Charged. Labels "Today" and "True". Push it with a first short report, "TALENTS: THE PICTURE", and go on.

B. MEND THE FAULTS, each behind one switch, TALENTS_TRUE, off (--talentstrue=1), the cards' words following it:
1. Damned Souls (Warlock, heroes/warlock.gd _step_tree): the soul reaches its enemy and never hits it. It is promised a hit of 150% of a Claw Rake. Make it hit.
2. Pyre (_pyre): it strikes as his HOLD, so for 30% as a man; the comment beside it says "as hard as the hit", the card says 100%. Make it 100% of a hit in both shapes.
3. The Mage's seven (Charged, Storm Warp, Stormcaller, Overload, Aura, Kindling, Flame Warp): they take her weapon's damage alone, without her Intelligence; at level 20 about 36% of what the same share of her TAP is. Make them of attack damage as the cards say.
4. Shoulder Charge (heroes/warrior_arms.gd _through and _land) hits an enemy twice where he stops: once.
5. Lightning Stance with Thunder Knee: five jumps by the code, four on the card: four.
6. The talents check prints WRONG for Bound Demon in every run, on old commits too: find out whether the check or the game is at fault, and mend that one.
Look at each in the running game as well as measuring it: a soul that hits should be SEEN to hit (its burst, the number, the enemy's flinch, as the game's other blows).

C. WHAT IT DOES TO THE HEROES. With the same test heroes and the same rooms as the strength checks (check_heroes_strength or what HELPERS.md names; one enemy, six enemies, a boss; levels 10, 20, 50), before and after, for the Mage and the Warlock with these talents taken and without. If one of them ends far above the other heroes (over 1.15 of the Warrior on a boss or 1.3 on a crowd), say which number you would lower and to what; do not lower it yourself.

RULES: only your own branch, fix/talent-faults. No drawing changes but what is asked. No paid generation. If something fails twice, stop and say so. No whole test suite: only what this touches. The last report's first line: "TALENTS: THE FAULTS", with the checks' own last lines, a table before/after, the files by path, and what is weak or not checked.
