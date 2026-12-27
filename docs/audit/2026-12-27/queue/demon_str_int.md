# THE DEMON GROWS WITH STRENGTH AND INTELLIGENCE, THEN THE NEXT BUILD

For the helper of ONE WEAPON IN EACH HAND (branch `feat/one-in-each-hand`; the game is imported there). Effort: medium.
His words, 27 Dec 2026: “I was told the demon has nothing that scales with intelligence even though he's supposed to be Str/int.  I need that int scaling to be in his kit”

## 1. The Demon (a commit of its own)
What is: heroes/demon.gd `install()` gives his class `"primary": "str", "two": null, "attrs": {"str": 14, "dex": 6, "int": 8}`; heroes/mixes.gd says it itself: "his numbers still say strength alone".
What is to be: a hero of two attributes like the Cleric.
- `"two": ["str", "int"]`, `"attrs": {"str": 11, "dex": 6, "int": 11}`; `primary` stays "str". words.gd resolve then takes Strength + Intelligence - 8: 14 for a new Demon, as today; a saved one (14 and 8) keeps
  today's damage to the point, and from then on every point of Intelligence, placed or from gear, counts as much as a point of Strength. Nothing in a save is converted and no point is lost.
- EVERYTHING HE DOES GROWS BY IT: Claw Rake, Damnation (today Damning), Smoke Step, Hellgate, his roll's own fire where he has one, his Burn (`plain_burn`), his Blaze, Burning Ground, and every talent of his that deals damage
  (Hellwave, Damned Souls, Pyre, Pounce, Devour, Twice Damned, Last Rites, Unquenchable, what his items add). Whatever takes a number from Strength alone is changed over.
- WHAT HIS WORDS ADD: Flame, Frost and Lightning have no attribute of their own; words.gd `grows_by` takes `d[primary]` for them, so on a hero of two they grow with one only. On the Demon they grow by the same sum as his attacks,
  in front and behind, in melds too. One short list of heroes this holds for, in one place, the Demon the only one for now: others may follow. Power, Poison and the rest keep their own attribute.
- WHERE IT IS SHOWN: the numbers' colour (attr_tint.gd) and the STATS page as with the Cleric; the green and red marks on items count Intelligence as a gain for him; whoever asks `primary` or `two` (hold_rings.gd, speech.gd, ...).
  mixes.gd SEAT is no longer needed: his own numbers say it.
- Gear: Intelligence falls for him, is sold and given to him as it does for the Cleric.
- Tried: check_dmg.gd's part for heroes of two, with him; and each thing he does measured with 40 more Strength and with 40 more Intelligence, placed and from gear: the same gain both ways, to a rounding. A real Demon of the
  portal's levels 5, 10 and 20 (check_real_hero.gd) now and before: by how much he hits harder.

## 2. While you are in these files: the two faults you found on main
COMPARE cuts the last line of a long card under EQUIP (nothing leaves its box, no letter is shrunk: give room); a split or bound scythe, gun or flail that changes colour gets a scythe's picture. Both only if they are small.

## 3. The next build
ONE WEAPON IN EACH HAND has the owner's yes to both pictures (27 Dec: “Yes, put it in (Recommended)”). It goes out together with `fix/words-and-portal` (another helper's: real numbers on level-up, the portal after the death, first
words, damage words only on levels 1 to 5, the life number). When 1 and 2 are pushed, look at that branch's newest commit: if its message begins THE MENDS OF 27 DECEMBER: DONE, merge it into yours (keep both sides), and try what both
touch: all scripts load, a new hero of each of the twelve gets his own first word and both hands filled, a level played to the portal, a level-up, the finger test once. If it is not done yet, end your turn with your report; a message
will wake you.
Report: THE DEMON'S INTELLIGENCE: DONE, or, with both in, THE NEXT BUILD: TO JOIN, with the list of changed, added and deleted game files against main 4d9ff58d0 and the size added; then one short message.
