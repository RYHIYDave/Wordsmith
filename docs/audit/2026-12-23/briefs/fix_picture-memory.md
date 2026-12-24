You are a helper on Wordsmith, a phone action RPG in Godot 4.7.2 (`godot/`). READ docs/audit/2026-12-23/HELPERS.md FIRST, sections 1 to 3 and 5. START THE IMPORT AT ONCE, in the background; read meanwhile.

YOUR JOB: THE GAME'S PICTURES TAKE A QUARTER OF THE MEMORY, and look the same to the last dot.

WHY: every figure's sheet is held at four bytes a dot (PNG taken in whole, RGBA). Measured earlier as Godot counts it (its counter reads about 4/3 of the true number for these sheets): floor 3 with its boss 2,293 MB, floor 20 1,690, floor 9 1,422, floor 13 1,266, floor 15 1,164, floor 8 1,072, floor 4 1,038; a quiet place on floor 3 1,272. A phone gives an app perhaps 1.5 to 2 GB before it is shut. It also costs loading time (hitches as a boss is met) and heat. And the app is over 1 GB on disk (godot/assets: monsters 487 MB of PNG, looks 346, heroes 160, colossus 126).
The way is proven twice in this repository: godot/scripts/dunefolk/ink.gd on origin/art/desert-monsters (two bytes a dot: which colour, how clear) and godot/scripts/salt_ink.gd on origin/art/desert-salt-fight (one byte a dot with a list of colours; "a quarter of the memory"). The art is painted by code from short lists of colours, so most sheets should have at most 256 colours, clearness included; where one has more: its own list per figure part, or two bytes.

STEP 1: "MEMORY: WHERE IT GOES" (measure, no change).
a. A table, floor by floor (1 to 20, town, the Rim, an endless level, the hero cards, the inventory): what is held at the start, at the worst spot, in the boss's fight; the ten biggest figures or folders behind it. Count the true bytes yourself from the sheets held as well as the engine's counter, and settle whether the 4/3 is real memory (the process's own memory) or only bookkeeping.
b. For every sheet under godot/assets/monsters, looks, heroes, colossus: how many colours (with clearness), how many dots, how much of it is empty. A small tool, read-only.
c. What it would come to at one byte a dot (two where needed), in memory and on disk (try three formats on twenty sheets: PNG with a list of colours, PNG in grey, the deflated bytes; size, time to take in).
d. Every place that draws those sheets (baked_figure.gd, look.gd, monster.gd, heroes/*, colossus_art.gd, shadows, the outline, the flash as it is struck, chill and burn colours, the reflection, the bodies on the ground, class_cards.gd, inventory.gd ...) and every shader that reads them: what each must learn. The best single place to teach it.
e. Anything held that nobody needs: a form of a boss not yet reached, five films on a sheet, looks not worn, both genders of nothing.
Push the table and the plan as docs/audit/2026-12-23/memory/MEMORY.md and END YOUR TURN.

STEP 2, when told: "MEMORY: ONE BOSS AND ONE HERO" behind a switch (PICTURE_LISTS, --picturelists=1): the Chained One (all his forms) and the Warrior with one look, through everything that happens to them; dot for dot the same on the screen with the switch on and off (compare whole frames of the running game, and every sheet offline).
STEP 3, when told: "MEMORY: ALL OF IT", with the tool that packs the sheets as the game is built, so that whoever bakes a figure goes on writing PNGs and need not know.

RULES: only your own branch, fix/picture-memory. Nothing may look different: not one dot. Nothing may be slower: the time of a frame and of a load measured before and after. No paid generation of any kind. If something fails twice, stop and say so. Nothing about the owner goes into the repository. Reports are the message of the last commit of a step, first line as above.
