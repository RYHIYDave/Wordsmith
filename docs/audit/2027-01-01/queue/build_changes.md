# What the builds test changes in the game (lane: code)

Out of docs/audit/2027-01-02/builds/report.md (branch audit/builds, 42475206ac5b0a99f66062203b957aefe5a7b0d7; its machine tools stand there and are to be used, the branch itself is never merged). The owner tapped the list on 2 January 2027. His words where he wrote: “Poison should stack, so scale it back until it’s in line with other damage types.  Balance it” and “Ranger doesn’t have animals anymore so all the
pet stuff is irrelevant”. NOT picked, so not built: Black Vial only with all marks, the Necromancer's giant on the tap, Rally.

Base: join/heroes-two ceec2afaa5ffc43517f83f30de2461d809c3a0c0. Your branch: feat/build-changes.

1. POISON BACK IN LINE. It goes on stacking as it does today (every hit one more, the most as it is); only how much it does goes down. Measure of "in line": the same hero, the same hero level, one enemy, a crowd and a boss: Poison and its melds between 0.9 and 1.1 of the middle of Flame, Frost, Lightning and Power and their melds (each meld against those of its own rank). Every source at once: the word in front and behind, all Poison
   melds (Viper 2.38 above all), the Ranger's Venom, the Assassin's poison talents (Growth Serum, Black Vial and what else feeds it), the Spellslinger's, uniques. The Assassin's poison build at most 1.25 times his next best one (today about 4 times). Nobody may be worse off than without a word. Cards, Lexicon and talents say the new numbers. Table before and after.
2. SMOKE TURNS ENEMIES ON EACH OTHER: an enemy that stands in smoke strikes the enemy nearest to it instead of you, with its own blows, as long as it is in there and another is within its reach; what it deals counts as yours (kills, drops). Bosses do not, but are missed as today. What an enemy deals to another must matter: an enemy's blow is made for a hero's life, so scale it to your own attack damage and say how much.
   One sees it: they turn to one another. Both texts of Smoking say it. Measure: Smoking and its melds then in the middle like the others.
3. HEARTH (Mage): your fire deals double only while you stand in your own burning ground. Seen on her: the ground's flames lean toward her feet, no ring, no new glow.
4. BALL (Mage): bursts once more for every burning enemy it touches. No worse than her Wave after that (today 0.42).
5. GUN ARM (Tinkerer): the Golem keeps his fists and throws sparks at enemies out of his reach. No worse than without the talent (today 0.55). His pictures of throwing exist; if one is missing say so, do not draw.
6. HELL ON EARTH (Demon): Damnation burns the whole Blaze out at once, three times as hard; after it the Blaze is at its smallest. Takes the place of its text today. (The Demon is being redrawn on art/demon-anew-moves at the same time: touch only the rule.)
7. ANSWER FROM ABOVE (Cleric): strikes the enemy that hit you, as hard as your best swing (the third flail hit), with a short wait of its own so that a horde does not set it off without end; say it on the card.
8. THE RANGER WITHOUT ANIMALS. Out of the tree: Wild Companion, Hunting Companion, Rally. In their three places, each with its arrows as they stand, his picks:
   - behind Windrunner: RUNNING START: "After you run 5m, your next Shot fires 3 arrows."
   - behind that: SCATTERSHOT in Volley's place, as Snipe is: "Volley becomes Scattershot: 9 arrows in a wide fan straight ahead." Close range: most of the nine must be able to hit one large enemy at 1m; reach about 5m; its harm against Volley's and Snipe's in the middle. His new drawing's full draw (the third arrow) is its picture.
   - behind Venom: POISON TRAPS: "Your traps burst into a cloud of Poison."
   A hero who had one of the three gets the point back, with one line that says so the next time the tree is opened. No picking of an animal in town any more; the Pack Collar leaves the drops, and who has one finds another of the Ranger's uniques of the same level in its place. No text anywhere still speaks of companions or animals (talents, uniques, hero choice, lessons, Lexicon).
   The six animals' code and pictures stay in the repository for a later hero, but leave the build.

EVERY TEXT: names the thing and says what happens to it, metres as "5m", at most two short sentences where it can; `python3 tools/say_what_happens.py` and `--only=noit --part=says` 0 fail. No new look that is not named here.
CHECKS: the changed heroes' talents and finger checks, the builds' machine for the four builds of each changed hero (before, after), one floor each. Nothing else. Push in parts, one commit a number, so that the joiner can take them one by one. One message when all is done, with the table.

Alone, no helpers, lean. Push only to your own branch, no pull request, no paid generation. Commit messages in plain words with numbers, no model names, nothing about the owner's person or his usage. Near 300k tokens of context: push, say so, stop.
