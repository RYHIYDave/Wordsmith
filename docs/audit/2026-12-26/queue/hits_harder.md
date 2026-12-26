# EVERYTHING HITS HARDER, THE BOSSES MOST OF ALL (branch feat/hits-harder)

From main 9f51fe8c56096ba0f98e361ef02693893c93e8e1. Set up as docs/audit/2026-12-23/HELPERS.md says; docs/gameplay/RULEBOOK.md leads, his newest word stands above it.
His words tonight, with a recording of his phone: “The bosses, and probably everything should do significantly more damage.  I should not be able to do this”

WHAT THE RECORDING SHOWS (the live game): Level 3, The Cantor's Gorge, the Cantor himself. His Cleric is hero level 7: 277 life, 119 barrier, three flasks. For 56 seconds she
stands in the boss's face and only holds the ward. Her life never leaves 277; the barrier goes between 76 and 119 and fills itself again; no flask is touched. Nothing kills one who stands still.
(In town one level earlier the same hero was level 6: 243 life, 106 barrier, 579 gold; LIGHTNING flail of POWER, SWIFT ward of VENOM, LIGHTNING judgement of FROST.)

WHY, as far as I read it: portal_run.gd EASE takes the bosses' blows at levels 2 to 4 down to 0.2 to 0.6 (the Cantor 0.35), BEGINNER 0.8 to 0.94 on top, MOST caps any blow at 0.3 of a whole hero; all of that
was measured with the checks' "hero made for the level", who is far weaker than a real player's: his heroes come out of the crowds with more levels, better things and more words. So:

## 1. FIRST: HOW STRONG IS A REAL HERO?
Play whole levels one after the other with the SAME hero, levels 1 to 6, keeping his experience, gold, gear and words, spending as a player does (points, words laid, the armourer's best): Warrior, Mage, Ranger,
Cleric. A table: at the door of each level: hero level, life, barrier, armour, damage a second. His Cleric above is the measure: level 6 with 243 + 106 at the door of level 3. From now on
every measurement here is done with THAT hero, not with the old one made for the level.

## 2. WHAT IT HAS TO BE (shares of a whole hero = life and barrier together, as he really is at that level; after his armour)
- Ordinary foes, from level 2 on: a small one's blow 3 to 4%, a middle one's 7 to 9%, a large one's 13 to 16%. A hero who stands still in a crowd of twenty is dead within 10 seconds.
- A boss: his plain blow 13 to 16%, his great ones 28 to 38%. The big ones (5, 10, 15, 20, 25): plain 16 to 20%, great 35 to 45%.
- NOBODY STANDS STILL: whoever does not move is dead before any boss from level 2 on within 15 seconds, before a big one within 12, whatever single button he holds: the Cleric's ward, the Gladiator's
  shield, the Mage's barrier, the Necromancer behind her dead, all twelve heroes. The ward breaks under two or three real blows; it is a thing to raise at the right moment, not a place to live.
- A player who fights but never dodges loses most fights from level 3 on (8 of 12 or more), half of them at level 2.
- A middling hand (it dodges about half) still wins 9 of 12 against a level's boss and 7 of 12 against a big one, comes out under half his life and has drunk two or three flasks.
- A good hand that dodges what can be dodged takes little and always wins. Harder means heavier blows, NOT blows one cannot see: no warning gets shorter, no move quicker, nobody gets more life.
- LEVEL 1 stays a first level: about a fifth harder than now, no more; a new player with 100 life wins it nine times in ten.
- The cap MOST: 0.45 for a boss's great blow, 0.35 for everybody else's. One foe's ground that hurts again and again counts together as one blow.
- Smooth from level to level: no jump of more than a fifth between two levels, and past level 20 on as before.

## 3. HOW
One place, one table, plain numbers: portal_run.gd (EASE's fourth number, BEGINNER, SOFT, ALWAYS, OWN_NUMBER, MOST). What the old December work knows helps: docs/gameplay/bosses_and_barrier.md,
hero.gd BOSS_HIT (each boss's own number, OFF), boss_fear.gd. Take what serves, but in the end a boss is made harder in ONE place only. New fights still to come (the Censor of art/censor-busts, the lobster
and the crane of art/pair-simple) must fall under the same rule by themselves: they are joined tonight or tomorrow.
Tools: tools/portal_fair.sh, portal_whole.sh, portal_fair.py (read their heads), check_portal_fair.gd; hands "good", "middling", "careless". Add one hand: STILL (stands, holds one button).

## 4. TWO STEPS, because he is playing tonight
STEP ONE, as soon as it holds, within about an hour of the import: levels 1 to 5 with the seven or eight bosses that are dealt there most, the crowds, the STILL hand with all twelve heroes against the Cantor at
level 3. Report as a commit, first line "HARDER: STEP ONE", eight lines or more: sha, the table before and after (blow in % of a hero, seconds till one who stands still is dead, wins of the hands), what is guessed for
the levels not measured yet. It goes into the next build.
STEP TWO: all the levels to 25, the big ones, ranged heroes from afar too. Report "HARDER: ALL LEVELS".
Measure in parallel but do not drown the machine; twelve fights a hand where it matters, four where it is clear.
Push only to your own branch, never to main; commit in small letters at least hourly. No paid generation. No model names, nothing about the owner's person in commits.
