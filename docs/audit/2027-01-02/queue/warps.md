# WARPS: some floors get a rule of their own (lane: code)

THE OWNER'S WORDS: “I want random mods to the floors.  I think that will add another hook.” “I really don't like players attacks being messed with, it seems like it will always feel bad for the other player”. “I want the mechanics that are present in the game to have their own warps.  Like every enemy is chained, or the while floor is a muffled bell area”. How it comes up, his pick: “Players choose (Recommended)”.

THE RULE: a warp changes the FLOOR AND ITS ENEMIES, never the hero, the attacks or the potion. Each is fair to a hero who fights close up. The floor's layout, its boss and the boss's fight stay.

WHEN: none on floors 1 to 5; from floor 6 about one floor in three offers one; past floor 20 every floor. A warp of a mechanic is offered only to a player who has met that mechanic once.
HOW: in town, before he goes through the portal, he sees that the next floor is warped: what the warp does and what it gives more, and takes the WARPED FLOOR or the PLAIN FLOOR. Nothing opens by itself: it comes when he walks up to the portal. It is rolled as he comes home and kept in the save, like the card itself (portal_run.gd `home`), so that closing the app deals nothing new. Once on the floor, its name on arrival says the warp beneath it in one line; the map page says it again. What the reward is: more of what the game already gives (a rare more, more runedust, more runes), said with its number; no new money.

THE WARPS, in this order:
1. CHAINS: every rare and champion on the floor is a Chained one (the mechanic of the chained rares).
2. TOLL: the whole floor is a muffled bell's ground (act2/bells.gd, bells_any.gd): bells stand all over it.
3. SIEGE: the floor holds three strongholds instead of at most one (act1/holds.gd).
4. CROWN: royals with their cards walk the whole floor (act3/royal_cards.gd).
5. TEARS: tears to another land open again and again (rift.gd, rift_play.gd). It needs a name of one word that is not "rift" or "tear"; propose three.
6. SWARM: twice the enemies, each with half the life. Measure speed and memory FIRST on the fullest floors; if a phone cannot carry it, say so and by how much fewer it could.
7. ONE WORD RULES: every enemy carries the same word and drops that rune far more often; nobody resists anything.
8. CHAMPIONS ONLY: half the enemies, each a champion with words and better loot.
9. RUNAWAYS: some carry sacks of loot and run from you.
10. BOUNTY: three marked enemies; all three killed, a chest opens.
11. FEUD: two kinds fight each other when they meet. Most work: enemies cannot fight each other today (check). Last.

TEXTS: every text names the thing and says what happens to it, with its number; metres ("2.5m"), FLOOR for what one plays, LEVEL only for a hero, never "it" or "these" without a name; short full sentences.

THE ORDER OF THE WORK
A. FIRST THE PICTURE: real screenshots at the phone's size (1266x585, and 852 wide) of the choice at the portal and of the line on arrival, in the game's own slate look, buttons that say what they do. Two screenshots at most. Push, message, WAIT for the dispatcher (the owner says yes to a new look).
B. Meanwhile, without waiting: warps 1 to 5 and 8, each working on a floor, behind one switch that is OFF (`--warps=1` on a machine, `--warp=<name>` to force one).
C. Then 6, 7, 9, 10, 11.
CHECKS, short: each warp on two different floors from arrival to the boss's door with a close-up hero and a ranged one; the choice kept over closing the app; old saves; frame time and memory of each against the plain floor; `python3 tools/say_what_happens.py` and `--only=noit --part=says` 0 fail; the choice tried with real touch events.
Do not touch: heroes, runes, lexicon files, loot tables but for the warp's own reward.
