# Launch audit, 13 Dec 2026: every word the player reads, and the story

Area `text-story`. Base `origin/main` 88f6d436, with tonight's 53 class melds (`build/class-melds`, `class_melds.json`) counted
as in the game. Audit only: nothing in the game was changed. The scripts that made the tables are in `tools/audit/` and the
tables are in `docs/audit/2026-12-13/text-story/`.

His words, 13 Dec 2026: “Really dig deep.  I need to know.”

How much was read: **15,106 different strings** the game can show (234,432 counting every rolled item line), from the game's
data files and its code (`strings_distinct.tsv`). The first pass missed `loot/items.json` and `loot/imbue.json` (too big for its
size limit); the second pass added them. Read in full:
- the whole story (quests, town, guide, barks, floor names, bosses), written out in order in
  `text-story/story_as_told.md`;
- all 31 base and class word cards, and all 53 class meld cards (tonight's `release/13-dec`, 952011f9);
- all 89 unique item texts, filled in;
- the store texts and form answers;
- every string the checks flagged.

Every one of the 1,696 numbers on the 404 meld and rank cards was traced to the code. On top of the first pass, the second pass
covered the Brawler's three moves, the 53 class melds against their rules, and 15 phone pictures (1266 × 585, touch on) of the
longest text on each kind of screen.

> **Outside my area, for Build, urgent (tonight's release):** on `release/13-dec`, a hero holding a class meld who opens the
> gear screen throws a script error every frame: *"Invalid access to property or key 'blackjack'…"* at `inventory.gd:2282`
> (`_form`), from `_tile_w` and `_lay`. A run with the 53 held logged **17,172** errors (`text-story/class_meld_script_errors.txt`).
> The cause: the gear screen loads the words' names for the melds (`Melds52.add_hud`) and the class words (`class_words.add_hud`),
> but never `ClassMelds.add_hud`, which the HUD does call (`hud.gd:137`, `inventory.gd:220-224`). The screen still drew in the
> picture taken. Whether a real player hits a visible fault was not played through.

---

## 1. The ten worst

The second pass left these ten as they were: everything it traced came out true, and every screen fit. The class meld script error
above is Build's, not a text finding, so it is not ranked here.

| # | What is wrong | Grade | Fix | Needs |
|---|---|---|---|---|
| 1 | **The name "Wordsmith" is already used by other games.** The App Store has a game called **WordSmith™**, with the ™ mark ([apps.apple.com/us/app/wordsmith/id811858600](https://apps.apple.com/us/app/wordsmith/id811858600)), and one called **Wordsmithing** ([id6450016644](https://apps.apple.com/us/app/wordsmithing/id6450016644)). Steam has a **"Wordsmith"**, a word-game roguelike ([2070940](https://store.steampowered.com/app/2070940)), and a game ([4248130](https://store.steampowered.com/app/4248130)) where you play "the Wordsmith", a blacksmith who forges weapons out of words. Apple wants each app name to be unique, so "Wordsmith" alone will probably be refused on the iPhone. Nobody has run a trademark search (USPTO, EUIPO). | BLOCKER (iPhone) | S to choose, L if things are renamed | him, his decision |
| 2 | **Phone players are told to "click".** The first lesson every new player sees on the gear screen says *"Drag POWER onto STRIKE, or click the word and then the slot."* (`inventory.gd:1646`). There is a line for a controller but none for touch. Twelve more lines on the gear screen, shop, stash, stranger and wordsmith say "Click" or "Right-click" with no touch version (table B1). Seen in a picture at the phone size with touch on: `text-story/phone_first_lesson_says_click.png`. | BAD | S | Words, Build |
| 3 | **Developer notes show on the Boss Door.** The practice room's Boss Door is on, so any player can open it. Its list says *"TUNED: his newest tuning, not in the game yet."* and marks the Warped Wordsmith ", TUNED" (`boss_list.gd:124`, `:225`). This shows because the Warped Wordsmith's tuning switch is off while its tuning entry exists (`boss_fear.gd` LIVE `wsboss: false`). Picture: `text-story/boss_door_shows_dev_text.png`. | BAD | S | Build, his decision |
| 4 | **The story has no ending.** Beating floor 20 (the Moth, the Tower Top) says only *"The Quiet Tower, Level 20 cleared."* and then *"Endless mode is open…"* (`ways.gd:426`, `main.gd:210`). Nothing says what became of the Silent Order, who the Moth was, or whether the city is saved. Endless mode's final boss gets one line, *"The Warped Wordsmith is undone."* (`assets/final/layout.json` text.won), and no line anywhere in the game says who he is. | BAD | M | Words, his decision |
| 5 | **The story has no beginning.** No text says who the hero is, where this is, or why they came. The first words are the wordsmith's errand (*"The ring is dark. Another of my craft took the MASTER RUNE-STONE down into the crypt…"*, `town.gd:103`) and a one-line bark on arrival (*"I must purge the evil of this place."*). The title screen and new game have no opening text at all. | BAD | M | Words, his decision |
| 6 | **Cards use terms a player cannot look up.** There is no glossary. A term is explained only on the card of the word that brings it (Stagger only on Heavy's, Hex only on Hexing's), and the Lexicon hides a word's page until it has been found (*"Undiscovered."*, `title.gd:870`). Some terms are explained nowhere: **Barrier** (on 39 cards), **Blinded** (14), **Stunned** next to Stagger (8), **AOE** (73), **action speed** (61), **Shockwave**, **Surge** and **Lance** (25 to 30 each). Smoking and Charging have no Lexicon pages (already known). Section D; picture `text-story/phone/lexicon_undiscovered.png`. | BAD | M | Words, Build |
| 7 | **Floors 11 to 15 tell the old story.** When the way out opens on any City of Vellum floor, the game says *"The siege magic falters. The way home is open."* (`main.gd:3269`, `ways.gd:52`, used for floors 10 to 15). The siege ended on floor 10 (*"The siege is broken."*), so this line contradicts the story five times. | WEAK | S | Words |
| 8 | **Twenty-odd names each mean two different things.** The unique item *Slipstream* and the class meld *Slipstream*. The Warrior talent *Headlong* and the class meld *Headlong*. *Resonance*, *Undertow* and *Bloodprice* are each both a unique and a meld. *Light Feet* and *Long Shot* are each both a unique and a talent. *Earthquake* is both a meld and the Warhammer's move. *Aftershock*, *Bloodlust*, *Bulwark*, *Inferno*, *Last Rites*, *Minefield*, *Overload*, *Ricochet*, *Second Wind* and *Shieldwall* are each both a meld and a talent. *Forking* and *Shatter* are each both a word and a Mage talent. *Snare* is both a move and the Binding state. Table B4. | WEAK | M | Words |
| 9 | **Swift II's card overstates its speed.** It says *"38% increased action speed"*. By the game's own measure (Swift's card says 20% for a pace of 1.25) Swift II is 1.25 × 1.15, which is **30%**, the figure the attack page itself prints (`words.gd:1409`, `melds52.gd:26`). The 38% comes from multiplying the card's 20% (1.2 × 1.15). It is the one wrong number found among the cards checked. | WEAK | S | Words |
| 10 | **Three lines are borrowed catchphrases.** *"Get over here."* is Scorpion's line in Mortal Kombat. *"Hammer time."* is MC Hammer's. *"Ice to meet you."* is Mr. Freeze's in *Batman & Robin*. All three are hero quips in `assets/voices/voices.json`, which breaks his rule of original designs only. | WEAK | S | Words, Sound (recorded voices), his decision |

---

## 2. Every finding

### A. The story

| # | Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| A1 | No ending after floor 20 | ways.gd:426-444: floor 20 has no next floor, so the game says "… cleared." and opens endless. No closing line for the Silent Order, the Moth or the town | BAD | M | Words |
| A2 | The Warped Wordsmith is never introduced. The Twisted Wordsmith of the lore never appears under that name | "Twisted" is in no shown string. "The Warped Wordsmith" appears only in boss_door.gd:49 and in final/layout.json "is undone". The shards, the bench and the tablet (main.gd:604-606) say nothing of him | BAD | M | Words, his decision |
| A3 | No opening (who the hero is, why they are here) | Read title.gd, clips.json (`blurb`s), town.gd:103, voices.json `arrival` | BAD | M | Words |
| A4 | The setups are not paid off. The fallen wordsmith only carries the stone. "Another of my craft" (town.gd:103) is the only nod to an order of wordsmiths. Nothing ties the fallen wordsmith, the Silent Order and the Warped Wordsmith together | All quest text read; the story written out in `text-story/story_as_told.md`, its threads and the 17 lines it would take at its end | WEAK | M | Words, his decision |
| A5 | Bosses with no word of who they are. **The Censor** (named as the Order's leader only in a code comment, act2/censor.gd:3) and **the Moth** (the campaign's last boss) say nothing. The Carrion Queen and the Scraper & the Quill say nothing either. (The Crier has lost his voice and the Princess "never makes a sound": both on purpose.) Every boss gets a name on the door and nothing more. | voices.json `calls`/`voices` hold 13 bosses. Censor, Moth, Carrion Queen, Scraper and Quill are not among them; censor.gd and moth.gd have no lines | WEAK | M | Words, Sound |
| A6 | "The siege magic falters" said on floors 11 to 15 | main.gd:3265-3269 | WEAK | S | Words |
| A7 | People have nothing new to say after their quests. Townsfolk lines are six barks each (voices.json `town`); the only after-quest line is the knight-captain's "My knights are with you." | quest JSONs, voices.json | POLISH | M | Words |
| A8 | The Lexicon's empty page says "half way" (should be "halfway") | title.gd:846 "No word found yet. The first lies in a satchel, half way through the first dungeon." | POLISH | S | Words |

### B. Slips and leftovers

**B1. Keyboard and mouse words a phone player sees** (there is no touch version unless one is noted)

| Where | Text | Grade |
|---|---|---|
| inventory.gd:1646 | Drag %s onto %s, or click the word and then the slot. (**every new player's first lesson**) | BAD |
| inventory.gd:2446 | Drag it onto an attack, or click a slot. | BAD |
| inventory.gd:2487 | Drag it out, or right-click it, to take it back. | BAD |
| inventory.gd:2596 | Click to set it. It can be taken out again. | WEAK |
| inventory.gd:2620, 2625 | Click to choose this. | WEAK |
| inventory.gd:3492 | Click one of your words, then here. (only when the quest's own line is missing) | POLISH |
| inventory.gd:3500 | Click a piece of gear to burn it in: it is used up. … | WEAK |
| inventory.gd:3958 | Click a rune of yours, then a hollow. Or drag it here. (the wordsmith) | WEAK |
| inventory.gd:4080 | Click one of his words to read it. Right-click buys it. / … click it and press SELL … | WEAK |
| inventory.gd:4589 | Click a kind of piece to throw for it. Right-click throws at once. (the stranger) | WEAK |
| inventory.gd:4687 | Click a hand to hand it in. | WEAK |
| inventory.gd:4714 | CLICK A PIECE TO MOVE IT ACROSS. (the stash) | WEAK |
| hud.gd:676 | Click to change its words. (only shown on mouse hover, so a phone player should not see it) | POLISH |

Checked and fine: the "E:" prompts are cut off for touch (hud.gd:726). The guide, the altar, the chained foe ("TAP TO FREE"), the
map ("tap to close"), the shop foot (inventory.gd:3092) and the burn lesson ("PRESS GEAR AT THE TOP", which reads as a button press)
each have a touch line.

**B2. Developer or test text a player can reach**

| Where | Text | Grade | Fix |
|---|---|---|---|
| boss_list.gd:124, :225 | " TUNED: his newest tuning, not in the game yet." / ", TUNED" | BAD | S |
| title.gd:609, main.gd:1658 | "A test hero, levelled and geared for the floor. Not saved." / "Test hero, level %d…" (LEVEL SELECT is open to everyone in OPTIONS, title.gd:219) | WEAK | S |
| town.gd:1168, city_stair.gd:201, main.gd:3204 | "(Floor 11/16/%d is not in the Godot version yet.)". It shows only if a floor's file is missing, which is not the case for 1 to 20 | POLISH | S |
| main.gd:1216 | the "not imported yet … press Play (F5)" note: editor copies only | none (checked: never in a built game) | n/a |

**B3. Mixed spellings, names and number styles**

| Finding | Evidence (counts are of distinct shown strings) | Grade | Fix | Needs |
|---|---|---|---|---|
| The game writes British English (armour 130, colour 3, smoulder 4, defence 1, levelled 1, theatre). The exceptions: **center 10 against centre 1** (Pulling's "toward the center" and 9 melds; "Dead centre" quip), **-ize**: Cauterize / Cauterizing (3), **toward** (23, never "towards") | lint_spelling_pairs.tsv | POLISH | S | Words |
| The places have four names: **floor** (50), **level** (43), **dungeon** (18), **depth** (5). The titles say "Prison Level 2". The welcome line says "dungeon %d" (main.gd:1753-1763). The Boss Door says "FLOOR %d". Endless uses levels and depths | lint_terms.tsv; floor layout.json `title` | WEAK | S | Words, his decision |
| **Smoke / Smoked / Smoking** (known): Smoking's card defines "Smoke:" while the class melds say "Smoked" (22 cards) | terms.tsv | WEAK (known) | S | Words |
| **rune / word**: the rune bag and the wordsmith say "rune" (31), the cards say "word" (225). **rank / level**: "Rank II" against "level 2" (inventory.gd:3756 against :3760) | lint_terms.tsv | POLISH | S | Words |
| Area has four names: **AOE** (113), **Area of Effect** (gear lines), **area** and **size** (the attack page's lines, words.gd:1392 "+%s size") | lint_terms.tsv | POLISH | S | Words |
| Two number styles on one screen: the cards say "20% increased action speed … 3 seconds". The attack page's lines under them say "+20% action speed … for 3 s" (words.gd resolve, 30 lines with " s") | lint_doubled.tsv lists the " %s s" lines | POLISH | M | Words |
| Inconsistent capitals: "Examine the fallen **Wordsmith**." / "Find your way back to the **Wordsmith**." against "the fallen wordsmith" everywhere else (guide.gd:394, 412). "Knight-Captain" against "Knight-captain" (quest1620.json captainLabel against captainPrompt) | guide.gd, quest1620.json | POLISH | S | Words |
| "Flame" is the word and "fire" the damage (Flame 39, Fire 250): this is on purpose and consistent, so it is listed only so nobody asks | lint_terms.tsv | none | none | none |

**B4. One name, two things** (the full list, made by a script from every word, meld, class meld, move, talent, unique and boss name)

The talents named after the move they unlock (Whirlwind, Ball, Beam, Contraption, Rally, Snipe, Spear) are left out: that sharing
is meant. These remain: Aftershock (meld, Brawler talent), Bloodlust (meld, Warlock talent), Bloodprice (meld, unique), Bulwark
(meld, Warrior talent), Earthquake (meld, Warhammer move), Forking (word, Mage talent), Headlong (class meld, Warrior talent),
Inferno (meld, Mage talent), Last Rites (meld, Warlock talent), Light Feet (Brawler talent, unique), Long Shot (Ranger talent,
unique), Minefield (meld, Ranger talent), Overload (meld, Mage talent), Resonance (meld, unique), Ricochet (meld, Ranger talent),
Second Wind (meld, Warrior talent), Shatter (word, Mage talent), Shieldwall (meld, Warrior talent), **Slipstream (class meld,
unique)**, Snare (move, Binding's Snare), Undertow (meld, unique). **WEAK, M, Words.**

**B5. Borrowed lines** (his rule: original only)

| Line | Where it comes from | Where in the game |
|---|---|---|
| Get over here. | Mortal Kombat (Scorpion) | voices.json quips |
| Hammer time. | MC Hammer, "U Can't Touch This" | voices.json quips |
| Ice to meet you. | Batman & Robin (1997), Mr. Freeze | voices.json quips |

The book themes were checked and fit his rule. The Princess is drawn from Andersen's *The Wild Swans* (1838): the Eleven, the
nettle thread, her silence. The Prince's "The clock strikes twelve!" is from Perrault's Cinderella. The Glass Queen's "One
fairest" is from the Grimms' Snow White. "Heavy is the crown" echoes Shakespeare's Henry IV. All are out of copyright and drawn
from the books, not from the films. **WEAK, S, his decision** (the quips are recorded voices: Sound).

### C. Text against truth

| # | Card | Card says | The game does | Grade | Fix | Needs |
|---|---|---|---|---|---|---|
| C1 | Swift II (front) | 38% increased action speed | 30% by the measure Swift's own card uses (1 − 1/(1.25 × 1.15)); 43.75% if counted as a pace | WEAK | S | Words |

| C2 | Pin (on a monster) | "Every other hit holds you in place for 0.5 seconds, 0.6 seconds longer." | True (root 0.5 s, then 0.6 s added: foe_meldsredo.gd:125), but the sentence is unclear | POLISH | S | Words |
| C3 | Impaler (behind) | "…has 24% increased AOE" per stack of Might | True per stack, but its width stops at 3 times (mh_pierce.gd:408), which the card doesn't say | POLISH | S | Words |

What was checked and found true:
- **All 28 base words and the 3 class words** were read line by line against `words.gd resolve`, `words.json` (heavy, poison,
  frenzy, guard, lasting, fleeting, vast, city, last) and `hero.gd`/`monster.gd`, on every side (front, behind, on a monster):
  every number matches.
- **Melds and ranks (404 cards, 1,696 numbers).** A script (`tools/audit/meld_numbers.py`) matched each number to the meld's own
  tune, its parts' cards, or the rules lines that name it. That left 67 numbers on 43 cards, listed in `meld_numbers.tsv`. About
  30 of those were read by hand: the 21 ranks (twin2, precise2, vast2, splitting2, culling2, bleeding2, swift2…) and ambush, doom,
  lancet, canker, garrote, headlong, momentum and twin2's monster side. All are true except Swift II. **Second pass: the other 37 were traced too**, all true. Most are monster-side numbers written
  straight into `foe_*.gd`: aegis, bedrock, carapace, cinderward, coldsnap, earthquake, evileye, feedingfrenzy, jinx, lamprey,
  manacle, mayhem, needle, onrush, pin, rampage, resonance, seismic, soulstorm, stinger (12% every half second, `foe_words.gd`
  `_tick`, which is the card's 24% a second), stormfront, tempest, vendetta, windward. The rest are hero-side numbers:
  cataclysm (`meldsredo3.gd:110`, 4 or more knocked back), delirium, hydra, impaler, implode (`words.json` eightTune), quickdraw
  (`meldsredo2.gd:62`) and shiver.
- **The 53 class melds** (`release/13-dec`). Every card was read. Every number on them is one of its tune numbers, or half of one
  for elites. Every tune key is read by `class_melds_rules.gd` and every key the rules read is in the tune (checked by script).
  Seven were traced through the rules and are true: Blackjack (30%, 0.4 s, 2 s, not on bosses, `class_melds_rules.gd:307, 360`),
  Smother, Stampede, Blitz, Cannonball, Bullrush and Veilshot.
- **The 89 unique texts** are built from each piece's own rolled numbers (`unique_texts.gd fill`). So they are true by how they
  are made, and every template key exists in `items.json` uniques.tune (checked by script). Read in full for wording.
- **Item affixes** ("+12 Max Mana", "+5% Attack Speed") are written from the rolled number itself (`loot.gd:294-306`).
- **Talents (110)** and **moves (35)** were compared with his set texts in `docs/story/`. The moves: 27 of 35 match. Of the other
  8, Curse, Rake and Damning are set in `heroes/warlock.gd` to the new text, with the curse radius correctly 3.5, not the doc's
  4.5. Ball's in-game text names a 54% splash that the doc's text left out. The Brawler's three (`vpunch`, `vkick`, `vjump`) come from
  `words.json` skills. Their numbers are true (jab 60%, cross 100%, uppercut 180%, elbow 120%, round kick 100%, push kick 80%,
  spinning kick 150%, hammerfist 160%, flying knee 220%: `heroes/veteran.json` rules). They are the older texts, **kept back on
  purpose**: commit a50457e3 (10 Dec), which put the new move texts in, says "Kept true to the game as it is today: the Brawler's
  globe combo (vpunch, vkick, vjump; …)". `move_texts.md`'s three describe the moves from before the globe combo ("jab, cross,
  hook, spinning elbow"; "Round kick, then push kick"), so putting them in would make the cards untrue. New ones in his style,
  matching the globe combo, are still to be written (Words). The talent numbers were not traced one by one (see section 4).

### D. The Lexicon and help

The Lexicon has pages only for the 28 base words plus Greed and the door words (`words.json lexPages`). It has no pages for melds
("The Lexicon keeps no melded word", loot.gd:3672), for Smoking or Charging (known), or for states, moves, talents, monsters or
bosses. A word's page stays "Undiscovered." until the word is found. A meld card's long press shows its parts' cards
(rune_bag.gd), which is the nearest thing to help.

Terms (`terms.tsv`): the number of cards using each term, and where the term is explained.

| Explained nowhere in the game | Cards | Explained only on one word's card (hidden until that word is found) |
|---|---|---|
| Barrier | 39 | Stagger (Heavy), Chill and Freeze (Frost), Burn (Flame), Shock (Lightning), Poison, Hex, Mark (Precise), Still, Bind/Bound, Bleed, Might (Power), Frenzy (Frenzied), Speed Burst (Swift), Life Orb (Leech), Ward Circle, Time Bubble, Snare, Vortex, Thorns, Spirit, Shards, Volatile Rune, Reaper's Mark, the four Grounds |
| Blinded / Blind | 14 / 7 | Smoke and Smoke Cloud (Smoking), Unstoppable (Charging): paid heroes only |
| Stunned (beside Stagger) | 8 | |
| AOE | 73 | |
| action speed | 61 | |
| Shockwave, Surge, Lance | 30, 25, 26 | |
| critical hit, Elites, Bosses | 22, 17, 37 | |

**BAD, M, Words and Build** (a glossary page in the Lexicon, or a press on a term).

### E. His style (docs/story)

| Group | In the new style? | Evidence |
|---|---|---|
| Base words, 28 | Yes, every one set by him | word_wording.md; cards read |
| Melds | Yes, except the ones kept back until their rule cards are built: Eruption, Thunder, Blight, Demolition behind, Bloodlust front, Berserk, Upheaval behind, Fumes front, the 14 "fronts leave nothing" melds, Heavy's 7 FLAG melds and Heavy II front, the rank II grounds, Charnel front | word_wording.md "KEPT AT THE OLD TEXT". Not re-checked against the game |
| Monster texts | Yes | monster_texts.md |
| Talents, 110 | Yes in talents.json (for example, Battle Axe's matches) | talent_texts.md; talents.json |
| Moves, 35 | 27 of 35 match the doc. 3 more are set in code to the new text. Ball differs. **The Brawler's 3 are the older texts, kept back on purpose** (true numbers; the doc's new ones describe the moves from before the globe combo) | script above; words.json skills |
| Unique items | Being rewritten (known). 89 have templates now | unique_texts.md, unique_texts.gd |
| Class words and class melds (Smoking, Charging, 53 melds) | Written after the style doc, and in a **different voice** from his meld pattern: long, story-like sentences ("Smoke is fuel: hitting an enemy that is already Smoked sets it alight…") where the other melds use his short terms ("Converts attack damage to fire damage. Increased fire damage, applies Burn"). Also Smoke against Smoked, and the undefined "Blinded" and "Blindside". WEAK, his decision | class_melds.json, all 53 read |
| Quest, town and guide lines | No style doc covers them | none |

### F. The name

| Where | What it says |
|---|---|
| The title screen | WORDSMITH (`heroes/clips.json` cards.title) |
| The app's name on Android | Wordsmith (`export_presets.cfg` package/name) |
| The app's name on iPhone | the project name "Wordsmith" (`project.godot` config/name). The id is `com.wordsmithgame.wordsmith` |
| The Windows copy | product and company "Wordsmith"; the window title in the editor only "Wordsmith (branch)" (main.gd:3032) |
| Store drafts | "Wordsmith" (CLOSED_TEST.md I.9, ADMOB.md) |
| "working title" | **nowhere in the game**. Only in CLAUDE.md and the docs |
| Another name for the game | none found |

The trademark has not been checked. A web search (13 Dec 2026) found the store games listed in the ten worst (#1). This is not a
legal search: the USPTO and EUIPO registers were not searched.

### G. The store's words (docs/publishing)

| # | Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| G1 | PLAN.md still says the heroes cost $0.99 in two places, against the $2.99 set on 11 Dec | PLAN.md:24 "**$0.99 for every paid hero**", :31 "Why $0.99, not $1.99". Line 13 and the rest say $2.99 | POLISH (a doc, not the store) | S | Words |
| G2 | The full description names only the first half of the game: "crypts, quarries, canyons and fens". Nothing of the City of Vellum or the High City (floors 11 to 20) | CLOSED_TEST.md I.9 | WEAK | S | Words, him |
| G3 | The description does not mention that each paid hero comes with its own word (Hexing, Smoking, Charging), the selling point he chose on 11 Dec | CLOSED_TEST.md I.9; PLAN.md:25 | POLISH | S | Words |
| G4 | The prices are right: $2.99 in CLOSED_TEST.md (products and description), IOS_SHOP.md and ADMOB.md | read | none (fine) | none | none |
| G5 | The privacy policy and data safety answers say "no ads, no data collected". That is true while the ads are off, and the docs say these answers change when ads go in | CLOSED_TEST.md I.1, I.3, I.6 | none (fine now) | none | none |
| G6 | "Simulated gambling: No" while the stranger sells a random piece for in-game gold. The IARC questionnaire usually counts that as "No" (no real money), but the wording should be read on the day | CLOSED_TEST.md I.4 | POLISH | none | him |

### H. Every screen's longest text, on a phone (1266 × 585, touch on)

Taken on `release/13-dec` with `tools/audit/godot/check_audit_texts.gd` (copied into a throwaway copy) and the game's own checks
`cards`, `menus`, `title` and `musterquest`. The pictures are in `text-story/phone/`.

| Screen | Longest text shown | Fits? | Picture |
|---|---|---|---|
| Word card (rune bag) | Frost, 543 characters | Yes, scrolls | a1_word_frost.png |
| Meld card | Fervor, 833 characters (the longest of all) | Yes, scrolls; a scroll bar shows | a2_meld_fervor.png |
| Class meld cards, the three longest | Runthrough and Thunderhead (441), Thunderstride (433) | Yes, all fit without scrolling | a3_*.png |
| Talent | Contraption (Tinkerer), 229 characters | Yes | a4_talent_contraptions.png |
| Unique item card | Gyre, 195 characters | Yes | a5_unique_gyre.png |
| Quest log (top left) and a speech line | The Muster Roll, the Queen's Feather; the mystic's feather ask | Fits, but **the speech covers the ARMOURER and MYSTIC name tags** behind it | quest_log_and_speech.png |
| Vendor's foot line | "TAP A PIECE TO READ IT, THEN BUY OR SELL IT, OR DRAG IT ACROSS." | Yes | vendor_foot_line.png |
| Shop's hero cards | $2.99, "+ THE WORD CHARGING" | Yes | shop_hero_cards.png |
| Options page | ATTACKS: AUTO AIM, VIBRATION: ON | Yes | options.png |
| Lexicon | "Undiscovered.", "???" for words not found | Yes (and shows the help gap of D) | lexicon_undiscovered.png |
| Rune bag tiles | LIGHTNING next to LIGHTNING (Rank II) | **The two names run together, "LIGHTNINGLIGHTNING"**, with no gap; SPLITTING SPLITTING touch too | a5a_gear_page.png |
| The altar's OPEN THE DOOR (greyed) | | Its letters are almost the colour of the button: hard to read | altar_button.png |

Findings from H: nothing is cut off. Three are POLISH, S: the tile names running together (Build), the speech covering name
tags (Build) and the greyed button's contrast (Art).

---

## 3. Checked and fine

- **Nothing on any screen photographed is cut off or spills** at 1266 × 585 with touch on (section H).

- **Every character the game shows is in its pixel font.** Curly quotes and dashes map to look-alikes (`font.json`). Only the
  unfilled template marks `{ } |` are missing, and those are filled in before showing.
- **Spelling:** no misspelt words found. All 1,528 words that appear in at most two strings were read (second pass, with items.json; 150 item and unique lines read) (`lint_rare_words.tsv`).
  No doubled words: the 35 hits are all format marks like "%s s".
- **No stand-in, lorem, TODO or "working title" text** in any shown string. "Swamp Colossus" and "Colossus" appear only in a check
  script (act1/check610.gd). Floor 10's boss is the Drowned Eye everywhere a player reads it.
- **Touch versions are in place** for the guide's moves, the inventory button, the altar, the chained foes, the map, the use
  prompts and the shop's foot line.
- **Every base and class word's numbers** match the code (section C).
- **The unique texts and gear lines** are built from the true numbers.
- **The quest lines close**: the Master Rune-Stone, the Furnace, the Meldstone, the Muster Roll, the Queen's Feather and the
  ward-stone, the Crier's voice and the unstruck pages, the clapper, the songbird and the Quiet Tower, the royal court, the
  knight-captain, the temple keys, and the tablet and the four shards. Each has its ask, its pieces and its handing in.
- **The store prices** are $2.99 everywhere a player or Google would read them.
- **The modes' lines** (Normal and Hardcore) match the store text.

## 4. Could not check

| What | Why |
|---|---|
| Every talent's numbers against the code | The 110 talents' numbers sit in five places (talents.json tune, warriorTune, vetTalents, swapTune and code tables). Only their wording was compared with his set texts |
| Trademark | Needs a legal search (USPTO, EUIPO), not a web search |
| Every screen of the game at the phone size | 15 screens were photographed (section 2, H). Others were not: the pause panel, the gamble and the stash's full pages, the boss list's lines on a long fight's result, endless's splash |
| Whether the class meld script error shows to a player | Seen in a check run with all 53 held. A real play-through holding one was not done |

## 5. How it was checked (to run again, from the repository root)

```
python3 tools/audit/text_strings.py            # every shown string -> strings_distinct.tsv (--full also writes strings.tsv)
python3 tools/audit/text_lint.py               # doubled words, British/American, leftovers, terms, rare words -> lint_*.tsv
git show origin/build/class-melds:godot/assets/words/class_melds.json > /tmp/class_melds.json
python3 tools/audit/meld_numbers.py /tmp/class_melds.json   # numbers on meld cards against their tune -> meld_numbers.tsv
python3 tools/audit/terms.py /tmp/class_melds.json          # each card term and where it is defined -> terms.tsv
```

The second pass: the class melds' cards and the screens on `release/13-dec`, in a throwaway copy
(`git worktree add <dir> origin/release/13-dec`, its `.godot` copied from an imported main, then `--import`). Copy
`tools/audit/godot/check_audit_texts.gd` into its `godot/scripts/` and add the three lines its header gives to `main.gd`, then:
```
xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 -- --only=audittexts --cls=tinkerer --paid=1 --shop=fake --classwords=1 --classmelds=1 --phone=1266x585 --touch=1 --shots=<dir>
# and the game's own: --only=cards --paid=1 --shop=fake ; --only=menus ; --only=title ; --only=musterquest (same phone flags)
```

Two pictures, at the phone size with touch on (an import first: `godot --headless --path godot --import`):
```
xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=wordsui  --shots=<dir> --phone=1266x585 --touch=1
xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=bossdoor --shots=<dir> --phone=1266x585 --touch=1
```
`text-story/phone_first_lesson_says_click.png` (from w34) shows "Drag POWER onto STRIKE, or click the word and then the slot." on a
touch screen, with TAP, HOLD and SWIPE on the moves beside it. `text-story/boss_door_shows_dev_text.png` shows "TUNED: HIS NEWEST
TUNING, NOT IN THE GAME YET." and "THE BOTTOM OF THE SHAFT, TUNED".

The rest was done by hand:
- The words were read against `godot/scripts/words.gd` lines 1368-2070 (the `resolve` lines), `melds52.gd _rank` lines 365-460,
  and `foe_meldsredo.gd`.
- The story was read from the quest JSONs (`assets/act1`, `act2`), `guide.gd`, `town.gd`, `loot.gd`, `ways.gd`, `main.gd`
  (`say_way`, `welcome_line`) and `voices.json`.
- The name was checked in `project.godot`, `export_presets.cfg` and `heroes/clips.json`, plus a web search.
- The store texts were read in `docs/publishing/*.md`.
