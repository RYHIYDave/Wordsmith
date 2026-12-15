# Lexicon: a paid hero's word not bought is not in it (audit finding `lexicon-hexing`)

Behind one switch, OFF: `LEXICON_OWN_WORDS` in `godot/scripts/class_words.gd`
(`--lexiconownwords=0/1` for a test run). With it off the game is as it was.

His word, 15 Dec 2026, on the first try (an OWN WORDS page): "The lexicon only shows words that you
have found. So if you have words that you haven't bought and are not in the pool, you will have
never found them. Therefore, you will never see them. Therefore, they don't need to be in the
lexicon. So I'm not sure what you're talking about."

So, with the switch on, a paid hero's word (from `class_words.gd`'s own table, so the Brawler's
Finisher follows on its own) is not in the Lexicon, not as a "?" and not in the count, while the
player has neither bought its hero nor found the word. A word he has (bought, or held from an old
save) stands and counts as any found word. The town's Lexicon and the start screen's alike, by one
code in `class_words.gd` (`lex_hidden`, `lex_pages`, `lex_total`, `lex_found_count`, `LEX_PAGE`).

## A page for Smoking and Charging (proposed, for his yes)

Today the game puts the Tinkerer's and the Brawler's words on no page at all, even for a player who
has bought their hero. With the switch on, each stands on a page chosen by what it does. The page
goes with the hero, not the word: since 15 Dec the Brawler's word is Finisher (main 212f31cdd), and
it stands on STRIKE as Charging would have.

| hero | word | page | why |
| --- | --- | --- | --- |
| Warlock | Hexing | CONTROL | already there in the game's own pages |
| Tinkerer | Smoking | CONTROL | it lays Smoke on the foe, who loses sight of you and misses, as Binding and Hexing rule the foe |
| Brawler | Finisher (was Charging) | STRIKE | it changes how the blow lands (Charging: a lunge then a harder hit; Finisher: every third blow again), as Heavy and Piercing do |

CHARGING, HELD BACK since 15 Dec (nobody is given it or finds it): not in the Lexicon and not
counted, unless this save has found it (an old save's copy); then it stands on STRIKE, the page of
the hero whose word the word file first made it, and counts as any found word (lx_08).

## What is counted (switch on)

| the player | the paid hero's word | in the Lexicon | counted in "N of M found" |
| --- | --- | --- | --- |
| has not bought the hero, has not found the word | | no (no "?") | no |
| has not bought the hero, found it all the same (an old save) | | yes, as any found word | yes |
| has bought the hero, not found it yet | | a "?" on its page | yes |
| has bought the hero and found it | | its page | yes |

So, the words to find: 32 with none bought (the game's 33 less Hexing), 33 with the Warlock bought
(as today), 35 with all three bought (Smoking and Finisher added), 36 if an old save also holds
Charging. Off: 33, as today.

## Pictures (phone size 1266x585, touch, main's defaults)

`for_him.jpg`: the sheet for him, the town's Lexicon, TODAY above and AFTER below.

| picture | what |
| --- | --- |
| lx_01 | town, today: none bought, CONTROL, Hexing a "?" (6 of 33) |
| lx_02 | town, today: all three bought, Hexing's page; Smoking and Finisher on no page (7 of 33) |
| lx_03 | town, after: none bought, CONTROL, Hexing's "?" gone (6 of 32) |
| lx_04 | town, after: the Warlock bought, as today (7 of 33) |
| lx_05 to lx_07 | town, after: all three bought, Hexing and Smoking on CONTROL, Finisher on STRIKE (9 of 35) |
| lx_08 | town, after: all three bought and an old save's Charging, on STRIKE (8 of 36) |
| lx_09 to lx_15 | the start screen's Lexicon: today (none; all three), after (none; the Warlock; all three) |

## What I am not sure of

- The two pages (CONTROL, STRIKE) are my proposal.
- STRIKE now holds ten words (eleven with an old Charging). It fits at the phone's size lying down
  (pictures); upright not pictured.
- The sheet: AFTER has four panels (all three bought needs two pages, CONTROL and STRIKE), laid two
  by two so each can be read; TODAY one row of two.
- A word found in an old save without the hero bought is shown and counted (the dispatcher's
  reading of his word).

The merge with main and Finisher: started 23:04, committed 23:34 (the merge commit says 23:35 by mistake).
