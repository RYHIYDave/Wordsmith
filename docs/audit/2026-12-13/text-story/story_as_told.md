# The story as a player meets it

This is part of the launch audit of 13 Dec 2026 (text and story). It is the game's story told in the order a player meets it,
quoting the game's own lines, with the file and line of each. Only words the player reads or hears are used: nothing from code
comments or design docs. "Godot" is the folder `godot/`. Floor names are the titles shown when a floor is entered
(`assets/floorN/layout.json` title). Boss lines are what bosses shout in a fight (`assets/voices/voices.json` calls).

---

## The title and the first minute

- **The title screen** says WORDSMITH and offers NEW GAME, LEXICON and OPTIONS (`title.gd:226`). It shows no text about the world
  and no story.
- **Choosing a hero.** The class cards give one line each: the Warrior *"Up close and hard to kill."*, the Ranger *"Fast, sharp and
  far away."*, the Mage *"Raw power. Handle with care."*, the Warlock *"A demon inside. It wants out."*, the Tinkerer *"Gadgets, a
  Golem. Mostly bombs."*, the Brawler *"Bare knuckles. Bad attitude."* (`heroes/clips.json` cards). The modes: *"Normal: a death
  sends the hero back to town, without what was found in that dungeon."* / *"Hardcore: a death is the end of the hero. The
  Lexicon and the stash stay."*
- **The town** is the first place the player stands in. It is named only "Town" (top left). Four people stand in it, each with a
  label: the WORDSMITH, the ARMOURER, the MYSTIC and the STRANGER (`town.gd:75`). Each says short shop-keeper lines (`voices.json`
  town): the wordsmith *"Choose your words."*, the armourer *"Mind the sparks."*, the mystic *"The stars said you would come."*,
  the stranger *"Psst."*
- **The first errand.** *The wordsmith: "The ring is dark. Another of my craft took the MASTER RUNE-STONE down into the crypt, and
  never came back. Find him. Bring me the stone."* (`town.gd:103`). The armourer: *"Take this plain weapon too. A word can be
  burned onto gear: let me show you."* (`town.gd:193`).
- **Going down.** The stairs cave in behind the hero: *"The stairs cave in behind you."* (`main.gd:2945`). The hero says one line
  of their own, the Warrior *"I must purge the evil of this place."* or *"No way back. Only through."* (`voices.json` arrival,
  cavein).

**What a player does not know here:** who the hero is, what this town is called, why the hero came, who "the cult" is, what a
word or a rune-stone is for, and why the ring of stones matters.

---

## Act 1: The Prison (floors 1 to 5)

| Floor | Its name | What is said | The boss: before, during, after |
|---|---|---|---|
| 1 | The Warden's Tomb, Prison Level 1 | Halfway through, the fallen wordsmith: *"A fallen wordsmith. In the satchel: full flasks, and a WORD."* (`main.gd:4131`) and *"You take the MASTER RUNE-STONE."* (`loot.gd:2099`). Back in town: *"The ring burns. Go, and use what it gives you."* (`town.gd:837`); *"The ring is lit."* | **The Warden**. Before: nothing. During: *"On your knees!"*, *"Back to your cell!"* After: the way opens |
| 2 | The Headsman's Yard, Prison Level 2 | none of its own | **The Headsman**: *"Hold still."*, *"Heads will roll."*, *"The block awaits."* |
| 3 | The Chained One's Pit, Prison Level 3 | The armourer's ask: *"The prison's furnace roars again, and its fires block the way through. Find the source and shut the furnace down."* (`loot/items.json` quest.furnaceAsk). The quest log: *"Defeat the Stoker."*, *"Grab the crank gear."*, *"Use the crank to shut down the furnace."* (`guide.gd:91-93`). His reward: *"The forge breathes easy again. Take this."* and a word | **The Chained One**: *"Mine! MINE!"*, *"Round... round... ROUND!"*, *"Mmmph... FREE!"* |
| 4 | The Ossuary, Prison Level 4 | The wordsmith: *"The cult holds the prison yet. Under the ossuary lies their stronghold, and in it the MELDSTONE. Bring it to me, and I will unbar the gate down the mountain."* (`loot.gd:2817`). The Meldstone is taken, and melding is taught (`loot.gd:2818-2822`, `3062-3064`) | **The Ossuary Amalgamation**: *"All our hands."*, *"Fly, brothers."*, *"Be one of us."*, *"We break. We mend."* |
| 5 | The Fleshmancer's Lair, Prison Level 5 | *"Two chains bar the temple's door. Its keepers hold the keys."* (`temple.gd:34`). The Keybearers: *"Far enough, thief."*, *"The door stays shut."*, *"One chain still holds."*, *"He will raise me."* (`key_gate.gd:49-52`). *"The temple opens."* (`temple.gd:114`) | **The Fleshmancer**: *"Bone remembers how to cut."*, *"Stay in the circle."*, *"Rise. Serve."*, *"Burn, and be useful."* After: the gate down the mountain |

**What a player still does not know after Act 1:** why there is a prison under the town, who the cult are and what they want, who
the Warden, the Headsman, the Chained One, the Amalgamation and the Fleshmancer were, and why the fallen wordsmith went down. No
boss says a word about himself or the cult.

---

## Act 2: Down the Mountain (floors 6 to 10)

| Floor | Its name | What is said | The boss |
|---|---|---|---|
| 6 | The Unfinished Cut, The Quarry, Level 6 | The mystic's ask (the Muster Roll): *"The cult writes every stronghold and every soldier into its muster roll, and each stronghold keeps a page. Their doors open only to a word given to the altar. The first stands in the Quarry. Bring me three pages, and we will know who truly leads them."* (`act1/muster_quest.json` rollAsk). Stronghold lines: *"A cult STRONGHOLD."*, *"Defeat the GUARDS."*, *"The STRONGHOLD falls."* | **The Unfinished**: *"Catch."*, *"Be still. Be stone."*, *"The mountain falls with me."*, *"Tear me free!"* |
| 7 | The Queen's Eyrie, The Ledge Road, Level 7 | The mystic: *"No word has come up from the town below in weeks, and the stars will not say why. The Queen vulture nests on the Ledge Road and sees everything. Bring me one of her feathers, and I will see what she has seen."* (`act1/quest610.json` featherAsk). At the eyrie the hero sees the town below under a dome: *"So that is what they did to the town."* (Warrior), *"Siege magic. That dome is drinking the town dry."* (Mage) (`voices.json` eyrie) | **The Carrion Queen**: no lines |
| 8 | The Cantor's Gorge, Echo Canyon, Level 8 | The feather given: *"A dome of the cult's siege magic, fed from three obelisks in the Sunken Fen. Only a ward-stone can put them out, and the cult broke theirs in three. Two pieces are hidden in the Pinewood. The Stag carries the third."* (featherGiven) | **The Cantor**: *"LISTEN!"*, *"My choir, sing!"*, *"Let the stones sing."* |
| 9 | The Hollow Wood, The Pinewood, Level 9 | *"Pieces of the ward-stone are on this floor."* or *"The Mist Wolf, the Troll Chieftain and the Hollow Stag carry the ward-stone's pieces."* (quest610.json) | **The Hollow Stag**, with the **Troll Chieftain** and the **Mist Wolf** on the side: no lines |
| 10 | The Drowned Eye, The Sunken Fen, Level 10 | *"Three obelisks blaze. While one burns, the Drowned Eye cannot be hurt."* Each piece set: *"The ward-stone piece flares, and the obelisk goes dark."* Then *"THE SIEGE IS BROKEN. The Drowned Eye can be hurt."* After: *"The Sunken Fen, Level 10 cleared. The siege is broken."* (`ways.gd:429`). The Muster Roll ends: *"Under all their names, a circle with none: the SILENT ORDER. They will not come through the gate. They will come in under the city, through the sewers."* (rollGiven) | **The Drowned Eye**: *"I see you."*, *"Rise, my drowned."*, *"Come up for air."*, *"Drink deep."* |

Arriving at the city: *"The gate falls shut behind you. The camp is yours now."* (`city_gate.gd:69`).

**What a player still does not know after Act 2:** the name of "the town below" (it is Vellum, but nothing here says so), why the
cult is besieging it, what the Drowned Eye is, and what the Silent Order is beyond its name.

---

## Act 3: The City of Vellum (floors 11 to 15)

The new home is "the camp" inside Vellum's gate.

| Floor | Its name | What is said | The boss |
|---|---|---|---|
| 11 | The Crier's Square, The Gate Ward, Level 11 | Once the boss falls: *"The Order's banner is down. Vellum flies its own colours."* (`city_gate.gd:70`). The mystic: *"Every voice in this city is gone, and I cannot hear a thing in it. The Silent Order bottles what it steals. Bring me one of their jars from the sewers…"* (quest1115.json jarAsk). The armourer: *"The Silent Order tore the clappers out of every bell in the city…"* (clapperAsk). The bells: *"Every bell peals at once. The Hush shatters!"* / *"The Hush lifts. The bells fall silent."* (`act2/bells.gd:336, 349`) | **The Crier**: no lines (his voice is stolen) |
| 12 | The King's Cistern, The Undercity, Level 12 | The jar: *"You take the CRIER'S VOICE."* Brought: *"…The Crier: "They bind our words into a book in the library. The Censor strikes out every page but those written before the Hush. Three survive…"* (jarGiven). After the boss: *"The spout runs clear. There is water in the camp again."* (`city_more.gd:35`) | **The Rat King**: *"Hear ye! Hear ye!"*, *"Who's there? Who's there?"*, *"A hundred teeth!"* |
| 13 | The Pulping Floor, The Millrace, Level 13 | *"UNSTRUCK PAGE (1 of 3)."* *"The bread oven is lit. The mill on the Millrace turns again."* (`city_more.gd:36`) | **The Scraper and the Quill**: no lines |
| 14 | The Physician's Theatre, The House of Quiet, Level 14 | A page from the Physician's ledger. *"The shutters are thrown open. Lamps are lit behind them again."* | **The Physician**: *"A little blood, for the tests."*, *"Take your medicine."*, *"Rounds, everyone!"* |
| 15 | The Reading Room, The Great Library, Level 15 | In the fight: *"Wipe away the ink"*, then *"The page drinks up his ink"*. After: *"…cleared. The stolen words fly home. High above, the gates of the High City swing shut."* (`ways.gd:431`). In the camp: *"The words are home. The Order's seal on the hill stair is broken."* (`words_home.gd:26`) | **The Censor**: no lines (*"The Censor strikes out the page"* is the only line about him, `act2/censor.gd:614`) |

On floors 11 to 15 the way out also says *"The siege magic falters. The way home is open."* (`main.gd:3269`), five floors after the
siege ended.

**What a player still does not know after Act 3:** who the Censor is (the leader of the Silent Order, but only in the code's
notes), why the Order steals voices and words, what "the Hush" was and when it began, and why the High City shuts its gates.

---

## Act 4: The High City (floors 16 to 20)

| Floor | Its name | What is said | The boss |
|---|---|---|---|
| 16 | The Swan Pavilion, The Swan Gardens, Level 16 | The armourer's ask: *"The King had a clockwork songbird, the finest thing I ever saw made. They say it could sing over any silence. It's broken now. Bring me its key, its spring and the bird, and I'll make it sing again."* (quest1620.json birdAsk). The stranger: *"Royal cards, eh? Bring me one of each. Princess, Prince, Queen and King…"* (courtAsk) | **The Princess**: silent (on purpose); one whisper, *"Stop the dancing."* (`act3/princess.gd:37`); *"The Princess calls up the spectral steed"* |
| 17 | The Black Room, The Masque, Level 17 | *"You take the songbird's key (1 of 3)."* | **The Prince**: *"Who am I tonight?"*, *"May I have this dance?"*, *"The clock strikes twelve!"* |
| 18 | The Mirror Hall, The Glass Gallery, Level 18 | *"You take the songbird's spring (2 of 3)."* | **The Queen**: *"Where am I now?"*, *"So many of you. One fairest."*, *"Break!"*, *"Look at me. All of me."*; *"None shall find thee, my Queen."* (`act3/gqueen.gd:47`) |
| 19 | The Throne Hall, The Keep, Level 19 | *"The knight-captain stands at his post, silent. The Silent Order took his voice."*; given back: *"Stand down!" His knights lower their swords. "The King's armoury is yours. Take this."* The bird: *"Pick up the King's broken songbird before the throne."* Mended: *"That song will open any door."* (quest1620.json) | **The King**: *"Make way for the King!"*, *"By royal decree!"*, *"Heavy is the crown."*, *"See what I have done."* |
| 20 | The Tower Top, The Quiet Tower, Level 20 | *"The door to the Quiet Tower stays shut. It opens only to a song."*; in the fight, *"The songbird sings. The dust blows away."* After: *"The Quiet Tower, Level 20 cleared."* and *"Endless mode is open: the waypoint leads on, each level harder. Hardcore."* (`main.gd:210`) | **The Moth**: no lines, before, during or after |

**What a player still does not know after Act 4, which is the whole story:** who the Moth is and why she is at the top of the
tower; whether the royals are the Order's victims, its servants or its masters ("See what I have done."); whether the Silent Order
is beaten; what became of the town, the camp, the wordsmith and the hero. The game says nothing after the last boss but that the
floor is cleared.

---

## Endless, the shards and the final arena

- **Endless** opens after floor 20: *"Endless mode is open: the waypoint leads on. For harder levels and better finds, delve
  deeper at the gate in the Shaft's Rim. Hardcore."* (`main.gd:211`). The rim's gate: *"Gate: words for Endless N"*; the record
  stone, *"A notch is cut in the record stone: Endless N."* (`main.gd:648`).
- **The shards.** In endless mode the bosses of floors 5, 10, 15 and 20 drop *"A Tablet Shard. N of 4 (kept with the stash)."*
  (`shards.gd:108`). With all four: *"The four shards are set in the bench. The landing opens."* (`main.gd:606`) and *"Down into
  the light."* (`main.gd:613`).
- **The final arena**, "The Bottom of the Shaft" (`main.gd:2670`). The **Warped Wordsmith**, on a boar: *"Kneel!"*, *"Burn!"*,
  *"Be still."*, *"Storm, come!"*, *"Rot."* (`act3/wsboss.gd:35`). After: *"The Warped Wordsmith is undone."* and *"The light
  above is open: stand in it to go back up."* (`final/layout.json`).

**What a player does not know here:** what the tablet is or who broke it; who the Warped Wordsmith is (a wordsmith gone wrong? the
one who sent the fallen wordsmith down? the Order's master?); why he is at the bottom of the shaft; and what his fall changes.

---

## The threads left hanging

1. **Who the hero is and why they came.** Never said.
2. **The cult and the Silent Order.** The muster roll names the Order as the circle behind the cult. Nothing says what it wants,
   and its defeat is never said. Its leader, the Censor, never speaks.
3. **The town below and the siege.** Broken on floor 10. Nothing says what the town (Vellum) was besieged for.
4. **The Hush.** Lifted by the bells, but never explained.
5. **The stolen words.** They "fly home" on floor 15. Nothing says whose they were or why taking them mattered.
6. **The royals.** The four royal bosses and the knight-captain: no line says whose side the King was on. "See what I have done."
   hangs alone.
7. **The Moth.** The last boss of the story, with no word at all.
8. **The fallen wordsmith.** His body and the stone, and nothing more. Why he went down, and whether he is tied to the Warped
   Wordsmith, is never said.
9. **The Warped Wordsmith and the tablet.** No setup, no payoff.
10. **"The siege magic falters"** said on floors 11 to 15, after the siege is over.
11. **The townsfolk** have the same six barks from the first visit to the last. No one says anything about the town being saved,
    the city waking or the tower opening.

## The fewest lines that would give this story a beginning and an ending

A count of lines and where each would go. The wording is his.

| # | Where | Lines | What it would do |
|---|---|---|---|
| 1 | The first NEW GAME, before the town (a card over black, or the wordsmith's first line) | 2 | Who the hero is and why they came; that the town's word-craft is failing |
| 2 | The wordsmith's first errand (`town.gd:103`), one line before it | 1 | Who "the cult" is, in one breath |
| 3 | The Muster Roll's end (rollGiven) | 1 | What the Silent Order wants (to silence words) |
| 4 | The Censor's fall (floor 15) | 1 | The Order's leader beaten, said aloud (a line from him, or from the Crier) |
| 5 | The Moth: one line on entering the Tower Top, one as she falls | 2 | Who she is and what her fall ends |
| 6 | After floor 20, before "Endless mode is open" | 2 | The ending: the city's voice back, the hero's errand done |
| 7 | The townsfolk after floor 20 | 4 | One changed line each for the wordsmith, the armourer, the mystic and the stranger |
| 8 | The bench, when the first Tablet Shard drops | 1 | What the tablet is |
| 9 | The Warped Wordsmith: on coming down and on his fall | 2 | Who he is and how he ties to the fallen wordsmith |
| 10 | Floors 11 to 15's way-open line | 1 changed | Say something true of the city instead of the siege |
| | **In all** | **17 lines** (16 new, 1 changed) | |

Doc lines read: `town.gd`, `loot.gd`, `main.gd`, `ways.gd`, `guide.gd`, `temple.gd`, `key_gate.gd`, `city_gate.gd`, `city_more.gd`,
`words_home.gd`, `shards.gd`, `act2/bells.gd`, `act2/censor.gd`, `act3/princess.gd`, `act3/gqueen.gd`, `act3/wsboss.gd`,
`assets/act1/*.json`, `assets/act2/*.json`, `assets/loot/items.json` quest, `assets/voices/voices.json`, `assets/final/layout.json`,
`assets/floorN/layout.json` titles.
