# Lexicon: a paid hero's word not bought is not in it (audit finding `lexicon-hexing`)

Behind one switch, OFF: `LEXICON_OWN_WORDS` in `godot/scripts/class_words.gd`
(`--lexiconownwords=0/1` for a test run). With it off the game is as it was.

His word, 15 Dec 2026, on the first try (an OWN WORDS page): "The lexicon only shows words that you
have found. So if you have words that you haven't bought and are not in the pool, you will have
never found them. Therefore, you will never see them. Therefore, they don't need to be in the
lexicon. So I'm not sure what you're talking about."

So the OWN WORDS page and its lines are gone. With the switch on, a paid hero's word (from
`class_words.gd`'s own table, so the Brawler's Finisher follows on its own) is not in the Lexicon,
not as a "?" and not in the count, while the player has neither bought its hero nor found it.
Otherwise it stands as it does today. The town's Lexicon and the start screen's alike, by one code
(`class_words.gd`: `lex_hidden`, `lex_pages`, `lex_total`, `lex_found_count`).

## What is counted (switch on)

| the player | the paid hero's word | in the Lexicon | counted in "N of M found" |
| --- | --- | --- | --- |
| has not bought the hero, has not found the word | Hexing today | no (no "?") | no: M one lower (33 to 32) |
| has not bought the hero, found it all the same (an old save) | | yes, as any found word | yes |
| has bought the hero, not found it yet | | a "?", as today | yes, as today |
| has bought the hero and found it | | its page, as today | yes, as today |

Smoking and Charging are on no page of the Lexicon today, bought or not; that stays as it is.

## Pictures (phone size 1266x585, touch)

| picture | what |
| --- | --- |
| lx_01 | town, before: none bought, CONTROL, Hexing a "?" (6 of 33) |
| lx_02 | town, before: the Warlock bought, Hexing's page |
| lx_03 | town, after: none bought, CONTROL, Hexing's "?" gone (6 of 32) |
| lx_04 | town, after: the Warlock bought, as today |
| lx_05 to lx_08 | the start screen's Lexicon, the same four |

## What I am not sure of

- Smoking and Charging are on no Lexicon page today, even for an owner. Not changed here.
- A word found in an old save without the hero bought is shown and counted (the dispatcher's
  reading of his word).

## Time

The rework: started 21:41, committed 21:55 (the commit says 21:57 by mistake).
