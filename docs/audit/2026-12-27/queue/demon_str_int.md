# THE DEMON GROWS WITH STRENGTH AND INTELLIGENCE, THEN THE NEXT BUILD

For the helper of ONE WEAPON IN EACH HAND (branch `feat/one-in-each-hand`; the game is imported there). Effort: medium.
His words, 27 Dec 2026: “I was told the demon has nothing that scales with intelligence even though he's supposed to be Str/int.  I need that int scaling to be in his kit”

## 1. The Demon (a commit of its own)
What is: heroes/demon.gd `install()` gives his class `"primary": "str", "two": null, "attrs": {"str": 14, "dex": 6, "int": 8}`; heroes/mixes.gd says it itself: "his numbers still say strength alone".
What is to be: a hero of two attributes like the Cleric.
- `"two": ["str", "int"]`, `"attrs": {"str": 11, "dex": 6, "int": 11}`; `primary` stays "str". words.gd resolve then takes Strength + Intelligence - 8: 14 for a new Demon, as today; a saved one (14 and 8) keeps
  today's damage to the point, and from then on every point of Intelligence, placed or from gear, counts as much as a point of Strength. Nothing in a save is converted and no point is lost.
- EVERYTHING HE DOES GROWS BY IT: Claw Rake, Damnation (today Damning), Smoke Step, Hellgate, his roll's own fire where he has one, his Burn (`plain_burn`), his Blaze, Burning Ground, and every talent of his that deals damage
  (Hellwave, Damned Souls, Pyre, Pounce, Devour, Twice Damned, Last Rites, Unquenchable, what his items add). Whatever takes a number from Strength alone is changed over. (What a WORD on his attacks adds grows by the word's
  own attribute: 1b.)
- WHERE IT IS SHOWN: the numbers' colour (attr_tint.gd) and the STATS page as with the Cleric; the green and red marks on items count Intelligence as a gain for him; whoever asks `primary` or `two` (hold_rings.gd, speech.gd, ...).
  mixes.gd SEAT is no longer needed: his own numbers say it.
- Gear: Intelligence falls for him, is sold and given to him as it does for the Cleric.
- Tried: check_dmg.gd's part for heroes of two, with him; and each thing he does measured with 40 more Strength and with 40 more Intelligence, placed and from gear: the same gain both ways, to a rounding. A real Demon of the
  portal's levels 5, 10 and 20 (check_real_hero.gd) now and before: by how much he hits harder.

## 1b. FLAME, FROST AND LIGHTNING GROW WITH INTELLIGENCE, ON EVERY HERO (a commit of its own; his choice, 27 Dec, 14:35 UTC)
His words, asked why Flame on a Strength hero grows with Strength: “Why would flame scale with strength?”; then his pick “Always Intelligence”, and “Poison scales with dex”. So, the same on all twelve heroes, one attribute a word:
Power Strength, Poison Dexterity, Flame, Frost and Lightning Intelligence. Every other word, and every meld, keeps the attribute it has.
- words.json has `"attr": "int"` for the three already; the list `byWeapon` (words.gd `word_attr`) sent them to the hero's own attribute instead: the list goes, and with it the code and the texts that speak of "the hero's own". In
  front, behind, beside a meld, on gear, on uniques, on the Tinkerer's things, on what flies by itself: the same everywhere.
- The attack itself still grows with the hero's own attribute (or both).
- Shown true: the rune's card and the Lexicon name Intelligence for the three (rune_bag_anew.gd, rune_bag.gd), the level-up screen and the STATS page list them under INTELLIGENCE, the numbers' colour follows (attr_tint.gd).
- No number is raised to make up for it. But MEASURE it: a real hero of each of the twelve at the portal's levels 5, 10 and 20 with a Flame word on his tap, before and after (damage a second); and the Cannoneer with his first word
  Flame through levels 1 to 5. The table into docs/audit/2026-12-27/demon/words_by_attribute.txt and the three that lose most into the report.

## 2. While you are in these files: the two faults you found on main
COMPARE cuts the last line of a long card under EQUIP (nothing leaves its box, no letter is shrunk: give room); a split or bound scythe, gun or flail that changes colour gets a scythe's picture. Both only if they are small.

## 3. The next build
ONE WEAPON IN EACH HAND has the owner's yes to both pictures (27 Dec: “Yes, put it in (Recommended)”). It goes out together with `fix/words-and-portal` (another helper's: real numbers on level-up, the portal after the death, first
words, damage words only on levels 1 to 5, the life number). When 1 and 2 are pushed, look at that branch's newest commit: if its message begins THE MENDS OF 27 DECEMBER: DONE, merge it into yours (keep both sides), and try what both
touch: all scripts load, a new hero of each of the twelve gets his own first word and both hands filled, a level played to the portal, a level-up, the finger test once. If it is not done yet, end your turn with your report; a message
will wake you.
Report: THE DEMON'S INTELLIGENCE: DONE, or, with both in, THE NEXT BUILD: TO JOIN, with the list of changed, added and deleted game files against main 4d9ff58d0 and the size added; then one short message.
