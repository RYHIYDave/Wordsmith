# A WORD OF THEIR OWN FOR SIX HEROES (starts Friday 1 January)

Every hero comes with a word of his own. Settled before: Tinkerer Smoking, Brawler Finisher, Necromancer Reaping (all three built). These six are new, his picks of 27 Dec 2026, word for word what he said yes to.
His rules for them: “Remember these need to be used by any hero and needs to be able to combine with all other existing words”; “Stop renaming them on the behind if they can easily keep the same word.”; the behind “needs to at
least resemble what the front does.  It can’t be completely different.”; “Stop using “it” fix the description”; of the Gunslinger's behind: every 12 seconds, and “make is something really big like a double crit or something”.

## The six, with their texts as a player reads them
| hero | in front | what it says | behind | what it says | grows with |
|---|---|---|---|---|---|
| Assassin | Lurking | Each second you wait with this attack ready adds 25% damage, up to 150%. | of the Lurker | After 2 seconds without attacking, your next hit is critical. | Dexterity |
| Gladiator | Defiant | 6% more damage for each enemy near you, up to 60%. | of Defiance | You take 3% less damage for each enemy near you, up to 30%. | Dexterity |
| Gunslinger | Dueling | 50% more damage to bosses and to any enemy standing alone. | of High Noon | Every 12 seconds one enemy is called out. Your next hit on that enemy deals double critical damage. | Dexterity |
| Cannoneer | Ruthless | 50% more damage to enemies that are slowed, frozen, staggered, stunned or held. | of Ruthlessness | For 4 seconds, all your attacks deal 25% more damage to enemies that are slowed, frozen, staggered, stunned or held. | Strength |
| Cleric | Vengeful | Adds the damage you took since your last use to the hit. | of Vengeance | Enemies that hit you take 40% of your attack damage. | Intelligence |
| Demon | Unholy | Costs 2% of your life and deals 50% more damage. | of the Unholy | Costs 2% of your life and leaves a pool of blood for 4 seconds. Enemies in the pool take 20% more damage. | Intelligence |

How each is counted (mine, to be measured and set right, the texts then follow the numbers):
- LURKING counts from the moment the attack is ready again, not from its last use: else every move with a long wait would always hit at the most. An opening blow, not a second Heavy.
- OF THE LURKER, OF DEFIANCE, OF VENGEANCE, OF HIGH NOON work all the time while the word stands behind one of the hero's attacks. Of a blow that strikes many or of a channel, the first strike is the critical one.
- NEAR is within 5 tiles; ALONE is nobody within 2.5 tiles of him. Both counted as the blow lands.
- HIGH NOON calls out the strongest enemy in sight; one must see who: a sign over his head that is unmistakable at the phone's size and is no real badge (the art rules' list). Double critical damage = a critical hit, its critical part twice.
- VENGEFUL: what was lost of life and barrier, at most the hero's whole life once. VENGEANCE: an enemy is struck by it at most three times a second, and the blow sets off no words.
- UNHOLY takes 2% of the life one has, never the last point, at most once a second (a tap comes twice a second). A real hero with Unholy on TAP must get through a level.
- THE POOL lies where the attack lands, as burning and frozen ground do. It is the hero's: dark blood with the cyan rim that marks what is a friend's, not to be taken for an enemy's warning. Nothing gory: a pool, no pieces.
- Measured with real heroes at levels 5, 10 and 20, on TAP, HOLD, SWIPE AND HOLD: each word in front is worth as much as Precise or Heavy there, within a fifth; behind, as much as of Swiftness or of Warding by what it spares or adds.

## Every hero, every attack, every word
- All six on every attack of all twelve heroes, every weapon, every learned attack, in front and behind. One table shows them all.
- THEY MELD WITH EVERY WORD THAT MELDS (27 today, Smoking and Charging among them) and with each other, and FINISHER, WHICH MELDS WITH NOTHING TODAY, with all of them too: 6 x 27 + 15 + 6 + 27 = 210 new melds. words.gd NO_MELD loses `finisher`.
  A meld is as class_melds.json has them: a name of its own that reads as a phrase before an attack in the three forms of attack_names.gd, a text by docs/audit/2026-12-27/queue/no_it.md, something neither word does alone, a colour, a rune.
  The meld Duelist gets another name (it reads like Dueling). No meld's name is an attack's, a talent's or a word's.
- The runes in the manner of the 45 redrawn signs (27053cc36): one slab for all, one clear sign, nothing of the art rules' forbidden signs. Do not run tools/melds52/make.py, class_melds/make.py, design.py.
- No hero's own word falls or is sold on levels 1 to 5.
- NO HERO STARTS WITH A WORD, AND NONE IS EVER HANDED OVER FOR UNLOCKING A HERO (his words, 28 Dec 2026: “From now on, I don't want any characters to start with any words in their inventory.”, “All it does is it takes that word and adds it to the pool.”): unlocking a hero adds that hero's word to the pool: from level 6 every hero of that player can find it and buy it.

## Who does what, one after the other
1. THE SIX WORDS (one helper, high): effects, texts, runes, looks, the measuring; branch feat/hero-words. A picture of each at work, front and behind, for his yes.
2. THE MELDS (two helpers, high): A Lurking, Defiant, Dueling and their fifteen; B Ruthless, Vengeful, Unholy and Finisher. Names in one list first: the dispatcher reads it before anything is drawn.
3. One of them puts the three together. The words go out only with their melds.
