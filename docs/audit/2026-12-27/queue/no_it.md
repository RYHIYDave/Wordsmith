# DESCRIPTIONS THAT NAME WHAT THEY SPEAK OF

Branch `fix/words-and-portal`, first merged with `feat/one-in-each-hand` cae806ed995db0a4ff300b1cabca879e0b0c0586 (the next build). Effort: medium. Only texts change: no id, no number, no rule.
His words, 27 Dec 2026, to two descriptions of new words: “Keep it but fix the description” and “Stop using “it” fix the description”; before, on 19 Dec: “It” sounds dumb. A third is phrasing we don’t use.

## What a description looks like from now on
- It NAMES what it speaks of. No "it", "its", "they", "them", "their", "one", "those", "that" standing for a thing: "the attack", "the hit", "the enemy", "the ring", "the pool". "You" and "your" are the player and stay.
- Short sentences. What happens first, then how much, then how long.
- A number has its unit: 25% damage, 3 seconds, 2 tiles, 600 gold. Percent, never "a third", "half as much again", "twice".
- States of an enemy by their names, all of them, when more than one counts: "enemies that are slowed, frozen, staggered, stunned or held", never "those enemies".
Examples (his six new words, coming later): "50% more damage to enemies that are slowed, frozen, staggered, stunned or held." / "Costs 2% of your life and leaves a pool of blood for 4 seconds. Enemies in the pool take 20% more damage."
/ "Enemies that hit you take 40% of your attack damage." From today's: "After a lunge of 2 tiles or more, it hits 25% harder." becomes "After a lunge of 2 tiles or more, the attack deals 25% more damage."

## Where
Everything a player can read about words, melds, talents, attacks and items: assets/words/words.json, melds52.json, class_melds.json, class_words.json, melds3.json (front, behind, about, monsterText), the lines words.gd, melds.gd,
class_words.gd and class_melds.gd put together in code, assets/talents.json, big_talents.gd, talents.gd, heroes/tree_*.gd, heroes/big/*.gd ("text"), heroes/*_builds.gd, brawler*.gd, the uniques in assets/loot, cards, how-to-play and
lessons. NOT: what the townsfolk, the bosses or the story say (his picks, word for word), the attacks' and words' names, the labels of the shop, inventory, talents and Meldstone screens (another helper does those today).
First a list of every such text that breaks the rule, made by a script (docs/audit/2026-12-27/no_it/before.txt, with a count); then rewrite, by hand, line by line: a replaced "it" that reads like a machine did it is no better.
Do not touch what is right already. The meaning stays exactly the same: look into the code where a text is unclear, and where text and game disagree, the text follows the game and the case is named in the report.

## Checks
docs/audit/2026-12-27/no_it/table.txt: before | after, every changed line. The script again: none left but those you name. No line longer than it was by more than a fifth, and every one fits: textroom on its four screens, the cards of words, melds,
talents, uniques and attacks; 0 cut off. All scripts load. No other tests.
Commit headline: NO "IT" LEFT: DONE; what is weak; one short message to the dispatcher. It goes out without pictures.
