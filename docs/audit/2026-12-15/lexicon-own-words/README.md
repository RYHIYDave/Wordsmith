# Lexicon: a page for each bought hero's own word (audit finding `lexicon-hexing`)

Behind one switch, OFF: `LEXICON_OWN_WORDS` in `godot/scripts/class_words.gd`
(`--lexiconownwords=0/1` for a test run). With it off the game is as it was.

## What it does (switch on)

- The town Lexicon gets one more page tab, after the others: OWN WORDS. On it, each paid hero's own
  word, taken from `class_words.gd`'s own table (`of`), in that table's order: today Hexing (the
  Warlock), Smoking (the Tinkerer), Charging (the Brawler). When the Brawler's word changes in that
  table (fix/brawler-combos makes it Finisher), the page follows on its own; the check proves it.
  No hero's word is written by hand anywhere new.
- These words come off the page they were on before (Hexing was on CONTROL).
- Not bought: the word's stone is shown dimmed, with its name (never a "?"), and its page reads the
  word's name, whose it is, and where it comes from. It does not count towards "words found".
- Bought: the word's page is the page any word has (about, grows with, in front, behind, on gear, on
  a dungeon), from the word's own data, as before. It counts.

## Pictures (phone size 1266x585, touch)

| picture | what |
| --- | --- |
| lx_01 | before: not bought, CONTROL page, Hexing shown as "?" |
| lx_02 | before: bought, Hexing's page on CONTROL |
| lx_03 to lx_05 | after: not bought, Hexing, Smoking, Charging on OWN WORDS |
| lx_06 to lx_08 | after: bought, the same three |

## New text, for his yes

| where | text (the font shows it in capitals) |
| --- | --- |
| the new tab | OWN WORDS |
| a word not bought, line 2 | THE WARLOCK'S OWN WORD (the hero's name from the game's data) |
| a word not bought, line 3 | It comes with the Warlock. |

## What I am not sure of

- The start screen's Lexicon (`title.gd`) is not changed: it has its own pages. Only the town
  Lexicon (in the stash) is.
- A word not bought shows no "what it does". The job asked for name and whose; showing its front
  and behind too would be one line more, his choice.
- The count: a hero's word counts only once bought (35 with all three bought, 32 with none). A
  word found from a save before (Hexing found but the Warlock not bought) is not counted.
- The tab's name, OWN WORDS, is mine.

## Time

Started 20:19, done 21:17 (58 minutes of real time). The commit before this one says 21:26 by mistake; this one is right.
