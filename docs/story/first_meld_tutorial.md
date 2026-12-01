# The first meld: a tutorial at the wordsmith

The Story lane's card `add-a-tutorial-on-melding-first-words-at-the-meld-stone`, from `main` at ecb4f773. His words, from
the queue's drop box, 30 Nov 2026, 12:13 (his clock): “The fleshmancer boss should drop at least 1 runedust.  Then there
needs a be a tutorial on how to meld your first words when you get back to town with the meld stone.”

Read as: back in town with the Meldstone, the game teaches him to meld the two words the wordsmith gives him, step by
step, at the wordsmith.

It stands on the other half of his ask, settled: the Fleshmancer drops 3 runedust every kill (his pick, 1 Dec 2026, by
pop-up: “3, as the game had it (Recommended)”; design `docs/gameplay/fleshmancer_runedust.md`, branch
`design/make-the-fleshmancer-boss-drop-at-least-1-runedu`, commit cf67f611). **The tutorial goes live only with that drop
on**: without it he has no runedust and the tutorial stops at its last press.

Everything below was read in the Godot code at ecb4f773 (section 6 lists what was checked). Godot was not run.

## 1. Who teaches, and when it starts

**The wordsmith teaches.** He asked for the Meldstone, he takes it, he gives the two words, and melding is done at his
stone (the MELDING STONE is his half of the screen, under his name). In the world his words go in his box over his head,
as his quest lines do now (QUEST TALK, `speech.gd talk`). Inside the screen, where his box cannot be seen, the steps are
short plain lines on his own half, in the stone's own lettering, the way the stone already speaks (“TWO RUNES IN, ONE OUT.
PRESS TWO OF YOURS.”).

**It starts the moment the Meldstone is handed in**, once the stone has flown to his slab and settled into its circle
(2.9 s after he uses the wordsmith with it: `town.gd GIVEN.settled`). Why this moment and not when he first walks up with
runedust:

- Every hero passes through it exactly once, standing at the wordsmith, with his two words just given and (with the
  drop) 3 runedust in hand. Nothing has to be guessed.
- It is where the game already gives the lesson today (`loot.gd MELD_LESSON`, two lines in the feed). The tutorial takes
  their place. Those two lines go: they do not mention runedust, and the second speaks of an “altar” where the stone has
  hollows.
- Waiting for him to walk up again would leave a gap where he holds two words to meld and nothing says how.

## 2. The steps

The words differ by class only in the names. In the lines below, **A** and **B** are his two words and **M** what they
make (the order is the game's own, `loot.gd meldstone_words`: the ring's word first, the armourer's second):

| Class | A | B | M |
|---|---|---|---|
| Warrior | POWER | SWIFT | ONRUSH |
| Ranger | POISON | PRECISE | NEEDLE |
| Mage | FROST | FLAME | SCALD |
| Warlock | FLAME | POISON | FUMES |
| Tinkerer | LIGHTNING | VOLATILE | CHAIN REACTION |
| Brawler | HEAVY | POWER | SUNDER |

What it points with is the game's own guide pointer, as it points at the flask today (`hud.gd`, `guide.point == 3`): the
small bobbing arrow over the thing (`hud.gd _arrow`) in the guide's cyan, and on a box a cyan edge that pulses. One thing
is pointed at at a time. Cyan, by his rule: what glows on a friend is cyan.

The step is read from what is on the screen, never kept: closed and opened again, it is wherever the screen is.

### Step 1: use the wordsmith (in town, the screen closed)

- **He says** (his box, 2.9 s after the hand-in, once):
  “With the MELDSTONE, **A** and **B** become one. Let me show you.”
  (Warrior: “With the MELDSTONE, POWER and SWIFT become one. Let me show you.”)
- **The top of the screen** (the guide's banner; caption WORDSMITHING, his word for the core mechanic):
  “Meld at the WORDSMITH”, and under it the game's own line for finding him (`guide.gd _go_up`): with a finger “He stands
  in the ring of stones. Tap him.”, with a controller “... Go up to him and press B.”, with keys “... Go up to him and
  press E.”
- **Points at:** with a finger, the guide's tap ghost on the wordsmith (as it shows on the fallen wordsmith's body
  today). The rune that floats over a quest giver stays over him while the tutorial waits (section 4).
- **Moves on:** he uses the wordsmith (“E: Wordsmith”): his half opens on its first page, TRADE.

The feed keeps what it says today at the hand-in: “The wordsmith takes the MELDSTONE.”, “He gives you two words, **A**
and **B**, to meld.”, “The gate is unbarred.”

### Step 2: the MELD tab (his half on TRADE)

- **The screen says** (at the foot of his half, in cyan): “PRESS MELD AT THE TOP.”
- **Points at:** the MELD tab, right of his name WORDSMITH.
- **Moves on:** MELD pressed. His half becomes the MELDING STONE, the rune bag beside it.

### Step 3: the first word in (the stone, both hollows empty)

- **The screen says** (on the stone's foot line, in place of “TWO RUNES IN, ONE OUT. PRESS TWO OF YOURS.”):
  “PRESS **A** IN YOUR RUNES.” (Tinkerer: “PRESS LIGHTNING IN YOUR RUNES.”)
- **Points at:** **A**'s tile in the bag (`rune_bag.gd tile_at`). If it is not in view, the bag is shown on ALL and
  scrolled to it.
- **Moves on:** **A** laid in a hollow. If he lays **B** first, that is as good: step 4 then asks for **A**.

### Step 4: the second word in (one hollow holds A or B)

- **The screen says:** “NOW PRESS **B**.” (Warrior: “NOW PRESS SWIFT.”) The game lights the runes that meld with the
  first, so **B** is lit as well.
- **Points at:** **B**'s tile in the bag.
- **Moves on:** both laid in.

### Step 5: MELD (both hollows full, the two meld)

- **The screen says:** “PRESS MELD. A MELD TAKES 1 RUNEDUST.” His runedust shows at the stone's top, as now (“3
  RUNEDUST”).
- **Points at:** the MELD: 1 RUNEDUST button, the arrow only. The button keeps its own pulse and colour, as he saw it in
  the stone's pictures.
- **Moves on:** the meld made. **The tutorial is done here** (section 3), and the meld plays as ever (about 1.8 s: the two
  melt into light, run down the channels, the new rune forms, named, “A NEW RUNE, FOUND!”).

### Step 6: take the new rune

- **The screen says** the game's own blinking line, “PRESS IT TO TAKE IT”: nothing new.
- **Points at:** the new rune in the hollow beneath.
- **Moves on:** pressed, it flies into the bag.

### Step 7: what next

- **The screen says** (the stone's foot line, until the screen is closed or another rune is laid in):
  “NOW SET **M** ON AN ATTACK.” (Tinkerer: “NOW SET CHAIN REACTION ON AN ATTACK.”) Nothing is pointed at: he learned to set
  a word on an attack with his first word on floor 1.
- **He says**, as the screen is closed (his box):
  “**M** does the work of both, and then some. Find more runedust with the cult, below.”
  (Warrior: “ONRUSH does the work of both, and then some. Find more runedust with the cult, below.”)
  If his first meld was two of one word (a Rank II), the first half is “**M**: one word, made stronger.”

Seven steps, five of them pointed at. Rank II (two of one word) is not taught: his first meld is two different words, and
the stone already shows what two of one make before they are melded (“MAKES POWER II”).

Every stone line was measured in the game's small letters at its longest (the Tinkerer's): none is wider than the stone's
own lines today (167 game pixels).

## 3. When things go another way

- **Done means a meld made** at the stone while it waits, any meld (his pair, two others, a Rank II). From then on it
  never shows again: a flag in his save.
- **He leaves mid-way.** Closing the screen before the meld: nothing is lost (a word in a hollow is his until melded) and
  the tutorial is back at step 1; opened again, it picks up from what the screen shows. Leaving town: on a floor only the
  quest's line on the left of the screen says what waits (section 4), nothing at the top; back in town, step 1's banner.
  His box line at step 1 is said once a visit to town at most. Closing after MELD but before taking the rune: the meld is
  made and his already; it is done, and his closing words are said.
- **The game quit mid-way:** only the flag is kept; next time in town, step 1.
- **No runedust** at step 5 (with the drop on, only if he never took the heap the Fleshmancer left; runedust is spent on
  nothing but melds and never lost): the line is “NEEDS 1 RUNEDUST. THE CULT BELOW DROPS IT.” and the game's own red
  “Needs 1 runedust” beside the button, as now. Nothing pointed at. It stays waiting, and the quest's line on the left
  becomes “Find runedust. The cult drops it.” Steps 1 to 4 still run, so he has seen how.
- **His pair is not both spare** (one set on an attack, sold at the wordsmith's TRADE page, burned onto gear or at an
  altar): steps 3 and 4 point at nothing, and the line is the game's own. If he holds no two spare words that meld at all,
  the stone's line is “YOU NEED TWO SPARE RUNES THAT MELD.” It stays waiting.
- **Off its path** (he lays a rune that is not of his pair): no pointer; the game's own lines (“THE RUNES THAT MELD WITH ...
  ARE LIT”, the red reasons). If the two he laid meld, step 5 points at MELD.
- **A save from before** (the Meldstone given, no flag): it waits if no melded or ranked word is among the words he has
  found; otherwise it is done. It starts at step 1 as he next comes into town, his box line said as he first comes near
  the wordsmith.
- **Never** in the practice room, for a test hero, or on an endless level (no story there, as the guide has it). Normal
  and Hardcore alike.

## 4. What Build makes

Behind a switch that is off (`FIRST_MELD`), turned on with the Fleshmancer's runedust (`FLESH_DUST`) and only after his
yes to the pictures.

1. **The flag:** `loot.gd meld_taught`, saved as `meldTaught` (`save.gd`). `first_meld_due()`: the switch on, melding open
   (`meld == "open"`), not taught, not a test hero, the practice room or an endless level. Set in `meld_words` on a meld
   made. The old-save rule of section 3 at load.
2. **The hand-in:** `give_meldstone` leaves out the two `MELD_LESSON` lines while it is on; `town.gd`, 2.9 s after (the
   stone settled), his step 1 line by `main.giver_says("wordsmith", ...)`.
3. **The banner:** `guide.gd _lesson`, in town while due and the screen closed: step 1, with the tap ghost on the
   wordsmith.
4. **The quest's line on the left** (`guide.gd QUEST_LOG`, `quest_log`): the Meldstone's quest gets a last step,
   `"meldFirst": ["THE MELDSTONE", "Meld two words at the wordsmith."]`, and with no runedust
   `"meldDust": ["THE MELDSTONE", "Find runedust. The cult drops it."]`.
5. **The rune over him:** `quest610.gd givers()` and `guide.gd _givers_now()` count the wordsmith while it is due.
6. **The screen:** `inventory.gd` (step 2's line and pointer on the trade page; steps 3 and 4 pointers on the bag's
   tiles; step 7's closing words as the screen closes after the first meld) and `meld_stone.gd` (the foot line for steps
   3 to 5 and 7; pointers on the MELD button and the new rune). The pointer drawn as `hud.gd` draws it: the same arrow,
   the same cyan, the same pulse.
7. **A check in a file of its own:** `check_first_meld.gd`, `--only=firstmeld`. Off: the game as today (the two lesson
   lines said). On, for each of the six classes: the line at 2.9 s; each step's line and what it points at; each press
   moving it on; done at the meld, the flag saved and loaded; never again after. The cases of section 3: closed mid-way,
   left town, no runedust, a pair word sold, **B** laid first, an old save, the practice room. Its pictures are the
   mock-up (section 5). Then only that check and `--only=` of the melding page are run, as his rule for a small update
   says.

**Art draws nothing new.** The arrow, the pulsing edge, the tap ghost, the box over his head, the stone and its lines all
exist and are approved; the tutorial places them. If the arrow is too small on the gear screen once seen, that goes to Art
first, pictures to him.

**Sound: nothing new.** His quest lines in the box are not voiced today; these are not either.

## 5. The pictures for him

None can be made in this lane: Story does not draw. **A mock-up of the steps goes to him before it goes live**, by his
rule, pictures first: Build makes it from the game itself with the switch on (the check's pictures, as was done for the
quest boxes), one picture a step for one class, and the step 1 and step 7 lines for all six. It goes live only on his
yes.

## 6. Checked in the code (ecb4f773)

- The hand-in: `town.gd _use` (“E: Wordsmith”, `meld`), `_do("meld")` → `loot.give_meldstone`: the feed lines, the pair
  (`meldstone_words`: `words.json firstOf` and `furnaceOf`), `MELD_LESSON`; the stone's flight, settled at 2.9 s
  (`GIVEN.settled`).
- The six pairs and what they make: `words.json firstOf`, `furnaceOf`, `melds.of` (Scald, Fumes, Chain Reaction, Sunder);
  `melds52.json` (Onrush, Needle). Flame's name for `fire`: `words.json`.
- His half: `inventory.gd open_wordsmith` (opens on TRADE), the MELD tab right of WORDSMITH (`_ws_side`, `ws_tab`); with
  the rune bag on, the stone and the bag (`RUNE_BAG`, `meld_stone.gd`); a rune pressed in the bag laid in the next hollow
  (`_ms_lay`); the stone's foot lines (“TWO RUNES IN, ONE OUT. PRESS TWO OF YOURS.”, “THE RUNES THAT MELD WITH ... ARE
  LIT”, “PRESS IT TO TAKE IT”); MELD: 1 RUNEDUST (`ws_meld` → `loot.meld_words`); the refusals (`loot.meld_problem`,
  `_ws_problem`); the runedust at the stone's top.
- The guide: `guide.gd` (`_lesson`, `_go_up`, `gesture`, `QUEST_LOG`, `_givers_now`), `hud.gd` (`_arrow`, the flask's
  pointer), `quest610.gd givers()`, `speech.gd talk` and `main.gd giver_says` (QUEST TALK on).
- Runedust: spent only in `meld_words`, never taken on death (`quest610.gd dust`, `save.gd`). Spare words leave by an
  attack, `sell_word`, `burn`, a stronghold's altar.
- The voice: the wordsmith's lines in `town.gd ASK`, `loot.gd MELD_ASK`, “The ring burns. Go, and use what it gives
  you.”, and his passing lines (`voices.json tags`: “Words have weight.”, “Every rune remembers.”).
- The design doc's facts for this card all held in the code.
