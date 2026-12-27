# EVERY TEXT IN THE GAME SAYS WHAT HAPPENS

Lane: code (words only). Card: `say-what-happens-in-every-text`. Start from `main` 80c0c903166931b49445d56e1a4abfd5682b5e01, on a branch of your own, `fix/say-what-happens`. It goes on where your sweep of this morning (`check_no_it.gd`, 3930 texts of words, melds, talents, attacks) stopped.

His words, 27 December, to a lesson that read "THE IRON GREATSWORD GETS ONE OF THESE" and "The rune is gone": “I can’t stress this enough, and I really hate repeating myself, don’t just say “these” say modifiers.  Describe what is happening.  The word is not just “gone”.  Its power is
used to imbue the item or it transfers its energy to the item.  It’s doesn’t have to say exactly this but please don’t be vague, be more descriptive”. And before: “Stop using “it” fix the description”; “Explain to me why His Words: and You: is bad design.”
He has said this three times today. He is not to meet one more such line.

## The rule
Somebody who sees one single line, without the screen round it, knows what it speaks of, what happens, to whom, how much and for how long.
1. NAME THE THING. No "it", "its", "they", "them", "this", "these", "those", "that", "here", "there", "one" that stands alone for something; with the noun behind it ("these modifiers", "this level") it is right.
2. SAY WHAT HAPPENS. Not "gone", "used up", "lost", "gets", "has an effect", "something", "stronger", "better", "a bit": who does what to whom, where the power goes, by how much (a number with its unit, metres, seconds, gold).
3. ONE WORD FOR ONE THING. MODIFIER is what gear carries (no property, bonus, stat). GEAR is weapons, armor, jewelry (no "piece"). A rune IMBUES gear: burned into gear, the rune burns up and the rune's power lives on in the gear. A rune is SET in an
   attack's slot and can be TAKEN OUT again. Two runes are MELDED. The potion is a potion. TAP on a phone.
4. SHORT ALL THE SAME: plain sentences, the main thing first, nothing said twice, no filler, no rule-book tone. A person speaks as a person.

Before and after:
- "Burn up to three spare words into this level. They are used up." → "Burn up to three spare runes into this level. The runes burn up, and every enemy in the level carries their words." (say what is true)
- "Click a word to read the description ..." → "Tap a rune to read what the rune does."
- "It keeps its own properties and as many of the other's as there is room for, four in all, never two of a kind." → "The %s keeps every modifier and takes over modifiers from the second %s, up to four in all, never the same modifier twice."
- "It already has what this word gives" → "The %s already carries the modifier that FLAME adds."
- "Holds no word. Until it does, your hold is your own." → say which slot, and what a rune in that slot would do.

## Which texts
ALL that a player can come to read today, with everything on that is on: the cards of runes, melds, talents, attacks once more by the wider rule; gear, sets and uniques; the inventory's four pages, the rune bag, the Meldstone, the burn's card; armourer, mystic, wordsmith, stranger, stash,
lexicon, Trial Stone, endless door, portal; lessons, hints, prompts, messages that pop up ("... carries a WORD"), chests, levers, strongholds; level-up, death, victory, options, hero select, saves, the ad revive.
In `services*.gd`, `inventory*.gd`, `loot.gd`, `guide.gd`, `doors.gd`, `title.gd` and thirteen more files alone some 110 lines fail.
NOT: what townsfolk and bosses SAY (`assets/story/town_talk.json`, voices: he picked each of those lines himself), names, the old menus nobody can open any more (leave them), the burn lesson's own lines (another helper has them just now: feat/burn-lesson).

## How
1. A list of every such text, by where it stands on the screen, each marked right or failing. A script finds them (your check, wider); your own eye decides.
2. Write the new lines. What a line claims must be true: look into the code when you are not sure.
3. The table before / after as one file, grouped by screen: docs/audit/2026-12-27/say_what_happens/table.md. Push it as "SAY WHAT HAPPENS: TABLE" and send me the sha: I read every line before it goes in. Go on with fitting them in meanwhile.
4. No text leaves its box, none is shrunk: textroom on iPhone, Pixel, the smallest phone, a tablet, all pages opened, with the longest names.
5. `check_no_it.gd` looks at all of these texts from now on, by all four rules as far as a script can, and stands in the handoff as a check before every update.
Then "SAY WHAT HAPPENS: TO JOIN" with numbers and what is weak.
