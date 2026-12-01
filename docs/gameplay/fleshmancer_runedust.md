# The Fleshmancer drops runedust

The Design lane's card `make-the-fleshmancer-boss-drop-at-least-1-runedu`, from `main` at ecb4f773. His words, from the
queue's drop box, 30 Nov 2026, 12:13: “The fleshmancer boss should drop at least 1 runedust.  Then there needs a be a
tutorial on how to meld your first words when you get back to town with the meld stone.” The tutorial is a card of its own
(`add-a-tutorial-on-melding-first-words-at-the-meld-stone`, Story then Build); this doc sets the drop it relies on, and lists
what the Story lane needs from it (the last section).

Everything below was read in the Godot code at ecb4f773, not assumed. Godot was not run.

## a. Today

- **What runedust is:** what a meld is made with. The hero's own count, `quest610.gd` `dust`, kept in his save
  (`save.gd` "dust"). It shows beside the gold on the gear screen once he has any or has found the Meldstone
  (`inventory.gd`, by the bag).
- **What it costs:** one meld, 1 runedust (`words.json` `melds.tune.cost` = 1; `loot.gd` `meld_cost`). The same for a
  melded word and for Rank II (two of one word). Nothing else spends runedust.
- **Where it drops today:** only from the cult's strongholds on floors 6 to 10, as the last wave dies (`act1/holds.gd`
  `_won`: 2, 4 or 6 for 1, 2 or 3 words burned at the altar, ×1.5 = **3, 6 or 9**; 0 if no word is burned), the same halls
  on endless levels (`act1/altar_rooms.gd`), and the Bells on floors 11 to 15 (`act2/bells.gd`: 2 plus 1 for every two bells
  rung, ×1.5). **Nothing on floors 1 to 5 drops it.**
- **The Fleshmancer**, floor 5's boss (`fleshmancer.gd`), drops a boss's hoard (`loot.gd` `on_kill`: gold, 3 pieces of gear
  plus 1 more on a fifth floor, a word, a unique at a chance, a life orb) and, until the Meldstone has been given to the
  wordsmith, the Meldstone (`fleshmancer.gd` `died` → `loot.gd` `meldstone_rises`: it waits under the floor 2.6 s, then
  bursts up where he went down). **No runedust.** He is there every time floor 5 is entered (nothing in the code keeps a
  beaten boss away), on Normal and Hardcore alike (the drops never read the hero's mode), and on an endless level that is
  floor 5 ("the bosses as ever", `godot/README.md`).
- **How he learns of the Meldstone:** once the armourer has rewarded him for floor 3's furnace, the wordsmith asks for it
  (`loot.gd` `meld_ask_due`, `MELD_ASK`: “Under the ossuary lies their stronghold, and in it the MELDSTONE. Bring it to me,
  and I will unbar the gate down the mountain.”). Killing the Fleshmancer, it bursts up; walked to, “You take the
  MELDSTONE.”
- **Back in town:** his prompt at the wordsmith is “E: Wordsmith”; used, the wordsmith takes the Meldstone, melding opens
  (`meld` "open"), the gate down the mountain is unbarred, and he is given **two spare words that meld**, his class's own
  pair (`loot.gd` `give_meldstone`, `meldstone_words`), with two lesson lines (`MELD_LESSON`):

  | Class | The two words given | What they make |
  |---|---|---|
  | Warrior | Power, Swift | Onrush |
  | Ranger | Poison, Precise | Needle |
  | Mage | Frost, Flame | Scald |
  | Warlock | Flame, Poison | Fumes |
  | Tinkerer | Lightning, Volatile | Chain Reaction |
  | Brawler | Heavy, Power | Sunder |

- **So today his first meld cannot be made.** He has the two words and 0 runedust; MELD says “Needs 1 runedust”
  (`loot.gd` `meld_problem`). The first runedust comes only from a floor 6 stronghold, and only by burning a spare word
  at its altar first.
- **Why:** the first game (TypeScript) had the Fleshmancer drop **3 runedust every time he dies** (`src/game/melds.ts`
  `MELD_TUNE.fleshmancerDust` = 3; `src/game/game.ts` dropLoot; his pick of 13 Oct 2026 as to who drops it until the
  strongholds are built: “Only the fleshmancer drops it”, `docs/meld/README.md`). The Godot game carries the number
  (`words.json` `melds.tune.fleshmancerDust` = 3) but never reads it: the drop was left out when the Fleshmancer was
  brought over.

## b. The new rule

**The Fleshmancer drops 3 runedust every time he is killed:** the first kill and every one after, Normal and Hardcore, and
on an endless level that is floor 5. Not in the practice room, where nothing drops.

- **How much: 3.** His ask is “at least 1”, and one meld costs 1, so 1 would be exactly enough for his first meld. 3 is the
  number the game had before, the one in the pictures he approved on 13 Oct (“the Fleshmancer's runedust and Meldstone on
  the floor”, `docs/meld/README.md`), and it is already in the game's data. It pays for the first meld and leaves 2 over,
  so the next two words he finds can be melded or ranked up straight away, before the strongholds.
- **Every kill, not only the first.** As the first game had it, and with no new flag to keep.
- **Where and when:** where he went down, held under the floor while his pit closes and bursting up at **2.75 s**, just
  after the Meldstone at 2.6 s (the first game's `STONE_RISE.dustWait`). It lies in its heap and is taken by walking near it
  (within 3.2 tiles it comes to him), “+3 RUNEDUST”, whirling into him, as a stronghold's runedust is. He must walk to the
  Meldstone anyway, and it lies beside it.
- **What it does to the runedust economy: very little.** Before floor 6, 3 a kill, where there was none. From floor 6 one
  stronghold pays 3 to 9 a hall, one or two halls a floor, so the Fleshmancer is never the better place to get it, and
  going back for him is a whole boss fight for what one word burned at an altar pays. Words, not runedust, stay what limits
  melding (each meld uses up two).
- **The rulebook:** its open item “What the fleshmancer drops” (`docs/gameplay/RULEBOOK.md`, open questions) can be ticked
  with his yes: the Meldstone (until it is given) and 3 runedust every kill. Not changed here; the rulebook changes only
  with his yes.

## c. What it is worth

His first meld, made the moment he is back in town with the Meldstone: one melded word (the table above) in place of two
plain ones, which he can set in a front or a behind place at once. The tutorial card has something to teach, the same
visit. Nothing else in the game changes.

## d. What Build does

Small: about fifteen lines, and one check file.

1. **The switch:** `loot.gd`, `static var FLESH_DUST := false` (off: the game as today). The main chat turns it on as it
   brings this in. The runedust's look is the art chat's own, approved 13 Oct, so no new pictures are needed.
2. **The wait:** `loot.gd`, `const DUST_WAIT := 2.75` beside `STONE_WAIT`.
3. **The drop:** `loot.gd` `on_kill`, in its `if m.boss:` block (after the practice room and `m.summoned` returns, so
   neither drops it, as the first game's dropLoot had it): when `FLESH_DUST` and `m.kind == "fleshmancer"`,
   `main.quest610.drop_dust(at, int(Words.data()["melds"]["tune"]["fleshmancerDust"]), DUST_WAIT)`. Only the kind
   `fleshmancer`: the mini fleshmancers before the strongholds are `minifm` and drop none.
4. **Waiting under the floor:** `act1/quest610.gd` `drop_dust(at, n, wait := 0.0)` passes the wait on to `_thing`, which
   starts the thing's `age` at `-wait`. `_Thing._process`: while `age < 0.0`, its picture is hidden and no glow is drawn
   (today a negative age would ask for frame -1). `_take_things` already takes nothing before `age >= WAIT`, so it cannot
   be taken while it waits. The strongholds and the Bells pass no wait and are unchanged.
5. **The checks that hold today's numbers, and do not change:** `check_melds.gd` (sets runedust itself: 0, then 3),
   `check_rune_bag.gd` (9), `check_save.gd` (3), `act1/check610.gd` (a stronghold's +9, counted from what he had), and the
   floor 5 walk-through in `main.gd` (`f5_struck_dead` to `f5_stone_taken`: the Meldstone's own steps; the runedust is not
   in `loot._drops`, so nothing it counts moves).
6. **A check in a file of its own:** `check_flesh_dust.gd`, run by `--only=fleshdust` (wired in `main.gd` beside
   `towncage`). Each a line, OK or WRONG:
   - off: the Fleshmancer killed, no runedust lies, the Meldstone does (today);
   - on: killed, one heap of 3 (`fleshmancerDust`) lies by where he fell; hidden and not taken while it waits, though
     the hero stands on it; out at 2.75 s; taken: runedust +3 and “+3 RUNEDUST”;
   - killed again with melding already open: 3 again, and no Meldstone;
   - on an endless level of floor 5: 3; in the practice room: none;
   - a `minifm` killed: none;
   - in town with the Meldstone given and the 3: his class's two words melded at once (`meld_problem` is "", the melded
     word made, runedust 2).
   Then only that check and `--only=` of the melding page (`check_melds.gd`) are run, as his rule for a small update says.

## e. Art and Sound

Nothing new. The runedust's look exists and is in the game: its burst up out of the floor and its heap (films `rd_spill_*`,
`rd_heap_*`: three heaps by how much, 3 is the middle one), its whirl into him, and its small picture by the gold
(`rd_icon`), the art chat's, approved 13 Oct. Its sound when taken exists (`word`, as a stronghold's).

## Choices for him

None are needed: “at least 1” is met, and 3 is the game's own number. If the main chat asks before turning it on, one
pop-up: “The Fleshmancer drops runedust every time he is killed. How much?”: “3, as the game had it (Recommended)” /
“Just 1, exactly the first meld”.

## For the Story lane (the tutorial card)

The plain facts it will teach, as the game is with this drop on:

- **Where:** the wordsmith in town, at his slab. Walk up to him: “E: Wordsmith”.
- **First:** give him the Meldstone (used once). He takes it, gives two words to meld (his class's pair, the table in
  section a) and unbars the gate down the mountain. From then on the Meldstone circles the light over his slab.
- **What a meld needs:** two spare words that meld, and **1 runedust**. He comes back with **3 runedust** from the
  Fleshmancer, shown beside his gold on the gear screen. The two words he is given are spare: not set in an attack.
- **How:** use the wordsmith again; his side of the screen opens on his trade page. Press **MELD** at its top: his side
  becomes the MELDING STONE, and the rune bag (his words, called runes on this page) stands beside it (`inventory.gd`
  RUNE_BAG, on; `meld_stone.gd`). The stone says “TWO RUNES IN, ONE OUT. PRESS TWO OF YOURS.” Press one of the two given
  runes (or TO THE MELD on its card): it goes into a hollow at the stone's top, and the runes that meld with it are lit.
  Press the other, then **MELD: 1 RUNEDUST**. If it cannot, the reason shows (for example “Needs 1 runedust”).
- **What a meld does:** both are used up and one new rune is made: about 1.8 s, the two melting into cyan light that runs
  down the stone's channels to the hollow beneath, where the new rune forms, named; pressed, it flies into the bag. It
  does the work of both its words and adds a twist of its own, and it takes one damage-word place in an attack. Two
  different runes make a melded rune (not shown until it is made: found by trying); two of the same make that rune a
  level higher (shown first, for example “MAKES POWER II”).
- **Then:** set the new word in an attack. The 2 runedust left are for the next melds; more comes from the cult's
  strongholds from floor 6 (burn words at the altar to open them) and, later, the Bells.
- **What exists today:** the wordsmith's two lesson lines as he gives the Meldstone (`loot.gd` `MELD_LESSON`): “MELDING:
  two words made one. Open the wordsmith, then MELD.” and “Place a word into the altar; then the other word. MELD makes
  them one.” They do not mention runedust.
