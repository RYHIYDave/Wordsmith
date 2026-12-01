# The vendors' new stock

The Design lane's answer to the card `update-vendor-inventories-every-player-level-or`, 1 Dec 2026. No code is changed by it;
nothing below is in the game until he has said yes and Build has built it. The game is the Godot game (`godot/`), read at
`main` ecb4f773.

**His words**, the queue's drop box, 30 Nov 2026, 20:56 his clock: “I don’t think vendor inventories are changing.  They need
to get updated either every player level or every game level completed”. Then to the dispatcher, 1 Dec 2026: “Fix the vendors”.

## The short of it

- **He is right, and it is a fault.** The Armourer's and the Mystic's shelves never change. Each is the same ten pieces for every
  hero, for the whole game: a new Warrior's shelves on his first day in town, rolled once when the game was exported and kept
  in a file. Floor 1 pieces at floor 20, and in endless mode.
- **The web game restocked them.** It rolled both shelves again each time the hero came into town, by how far he had got
  (`src/game/game.ts rollShop`). The move to Godot kept one roll of it as a file and dropped the roll. So putting it back is a
  Build fix. How often the shelves change is a Design rule, and he has asked for a new one.
- **The new rule (this design's pick):** both shelves restock as he comes into town after he has **completed a new floor or
  gained a level since they were last stocked, whichever comes first.** They never change during a visit. The new pieces
  match the deepest floor he has completed, never above his level, as drops do. Each restock is saved.
- **One choice for him** (at the end): both triggers, floors only, or levels only.

---

## a. Today

### Who sells what

| Who | Where | What | How the stock is made | When it is made again | Saved? |
|---|---|---|---|---|---|
| **The Armourer** | His town (the prison town; the camp from floor 10; the Rim in endless mode): one shared shelf | 10 pieces: a plain Iron Greatsword and Short Bow, then a greatsword, a magic greatsword, a quiver, a helm, armour, gloves, a belt, boots | **Not rolled at all in Godot.** `loot.gd _ready` line 502, `shops = data["shops"]`, read from `assets/loot/items.json`. That list was made by `tools/godot_loot.ts` lines 353 to 357: "the vendors' shelves on a new Warrior's first day in town", one `new Game('warrior', seed)`. | **Never.** Nothing else in `godot/scripts` writes `shops`. Searched: only line 502 sets it; `buy` (line 2694) removes a bought piece. | **No.** `save.gd run_of` has no shelves. Restarting the app puts the file's ten pieces back. |
| **The Mystic** | The same | 10 pieces: a plain Walking Staff and Twig Wand, then two wands, two foci, two rings, two amulets | The same file, the same day-one roll | **Never** | **No** |
| **The wordsmith** (his trade in words, once the ring is lit) | The same | 3 words, no two alike, at 300 gold for each floor cleared (`wordPrice`) | `loot.gd roll_word_stock` line 2788: drawn from the words of the floor he came up from (clamped to floors 1 to 10), by the game's own sequence for a fixed seed (`GAME_SEED := 1`) mixed with that floor and `cleared` | **Every time he comes into town** (`main.gd _build` line 1690). The same seed gives the same three words until he comes up from another floor or clears a new one. A word bought comes back on the next visit. | Only the words bought on this visit (`wordsBought`, `save.gd` line 48) |
| **The stranger** (the gamble) | The same | A throw for a kind of piece | Each throw picks at random from the pieces rolled for the floor he came up from (`gamble/<floor>.json`, 8 of each kind and rarity, floors 1 to 20). The price goes by that floor. | Every throw | Nothing to save |
| **Buy-back** (the Armourer's and the Mystic's) | The same | The last 30 pieces he sold this visit, at what he was paid | `loot.gd sell` line 2719 | Emptied each time he comes into town (`roll_word_stock` sets `sold = []`) | No |

Nothing else in the game sells. `shop.gd` is the app store for the paid heroes, not a vendor. The armourer's pick of three
(floors 11 to 15, `act2/quest1115.gd`) is a quest reward, not a shelf.

### So what he saw

- From floor 1 to the end, and in endless mode, the Armourer and the Mystic offer the same twenty pieces: item level 1 and 2,
  worth 11 to 82 gold. A floor-10 hero finds magic pieces worth about 284 gold in the floor-10 drop tables (the median). Nothing on
  the shelves is worth buying after the first floor or two.
- In one session a shelf only gets smaller as he buys. When the app restarts, the bought pieces are back.
- Every class sees a Warrior's shelf.
- The wordsmith's three words and the stranger's throws do change with the floors. The stranger changes even if he goes back to
  a shallower floor. So when he says the inventories are not changing, he means the two gear shelves.

### Proof it is a fault, not the rule

- The web game the Godot game was ported from rolled both shelves in `rollShop` (`src/game/game.ts` line 1703). It ran on every
  entry to town (line 1685) and on every load (line 1230, its comment: "the vendor's stock depends on how far the run has got, so
  roll it again now that we know"). It made a plain weapon of each of the vendor's kinds, then one rolled piece for each slot
  it sells (`defs.ts VENDORS`), at the hero's depth (`power`). The rarity used the floor's chances, magic ×3 and rare ×2
  (`TUNE.shopLuck` [3, 2]). The last two pieces were one level better.
- `godot/README.md` line 61 says plainly that the Godot shelves are "as the game rolls them on his first day (Game.rollShop)".
  Line 1216 says that in endless mode what drops goes by depth, "the vendors' too once it is open". That is true for the stranger,
  and not for the Armourer or the Mystic.

Checked by reading the code at ecb4f773 (every write to `shops`, `sold`, `word_stock`; `save.gd`; the export script) and the
shelf data in `items.json`. Godot was not run; nothing here needed it.

---

## b. The new rule

Each line is marked HIS WORDS, FOLLOWS (from his words, with the reason), AS TODAY, or FOR HIM (the choice at the end; the pick
given is this design's).

1. **When.** The Armourer's and the Mystic's shelves restock together as he comes into his town (the prison town, the camp or the
   Rim) **if, since they were last stocked, he has completed a new floor or gained a level**. FOR HIM (this design's pick: both,
   whichever comes first).
   - "A new floor completed" means the count of floors he has completed has gone up (`loot.cleared`, which rises as he first
     enters a floor deeper than any before). In endless mode it means a new endless level reached (`main.endless`, and
     `main.delve` with Delve Deeper). Going back to a floor already completed does not count. FOLLOWS: “every game level
     completed”.
   - "A level gained" means `loot.level` is higher than when the shelves were last stocked. Gaining several levels on one trip
     restocks once. FOLLOWS: “every player level”.
2. **Never during a visit.** A level gained in town, or with a shelf open, waits until he next comes into town. FOLLOWS: a shelf that changes
   under his hand would take the piece he was looking at.
3. **What the new stock holds.** It has the same shape as today, and as the web game's: ten pieces on each shelf. First a plain
   weapon of each of the vendor's kinds: the Armourer's greatsword and bow, the Mystic's staff and wand. That way a hero can
   always change to another weapon (the rule as read back to him on 4 Oct 2026 and kept in `defs.ts VENDORS`). Then one rolled
   piece for each slot the vendor sells. AS TODAY.
   - **The level of the stock:** the tables of the deepest floor he has completed, never above his own level. So nothing on the
     shelf says "Needs level" in red. The last two pieces on each shelf come from one floor deeper, as in the web game: something
     to grow into. In endless mode, floor 20's tables, since the tables go no deeper; this is how drops work there already. FOLLOWS:
     "as gear drops do". Drops go by the floor (`loot.gd _tp`), and a vendor's shelf should not fall behind the floors he has beaten.
     Shelves no longer get worse when he comes up from a shallow floor, as they did in the web game.
   - **Rarity:** the floor's own chances (`items.json uniques.chances`), magic ×3 and rare ×2 (`TUNE.shopLuck`, already in the
     file). His magic find does not count, and the shelves never hold uniques. AS the web game.
   - **For a Warrior,** every greatsword on the shelf becomes his weapon's kind, as drops do today (`loot.gd for_him`). AS TODAY.
4. **What is kept.** What he bought is his. What he did not buy is gone at the restock; the shelf is a new one. The shelf is
   **saved**, so closing the app or a reload gives back the same shelf, with what he bought still gone. FOLLOWS: today a restart
   puts a bought piece back. Rolling on load would let him reload for a better shelf.
5. **Buy-back.** As today: the last 30 pieces he sold on this visit, at what he was paid. It is emptied when he next comes into
   town. A restock never touches it, because a restock only happens as he comes in, when buy-back is already empty. AS TODAY.
6. **The wordsmith** follows the same pick. With "floors only", nothing changes for him: his three words already change with
   each floor completed. With "both" or "levels only", his draw also takes in the hero's level, so a new level brings new words
   too. As today, a word bought comes back on his next visit, since his supply is not part of this card. FOLLOWS.
7. **The stranger:** no change. His throws already go by the floor. AS TODAY.
8. **A hero from before the change** (a save with no shelves): the first time he comes into town, he gets a shelf for where he
   is now. FOLLOWS.

### For the rulebook (on his yes)

Under "Town and quests", after "Who is there today":

> - **The armourer's and the mystic's shelves restock** when the hero comes into town having completed a new floor or gained a
>   level since they were last stocked, whichever comes first; never during a visit. The new stock matches the deepest floor
>   completed, never above his level. (Words of the pick, quoted as he gave them.)

(The line changes with his pick: "having completed a new floor", or "having gained a level".)

---

## c. What it is worth

Each restock rolls 16 pieces (8 on each shelf) besides the four plain weapons. With the floor's chances and the shelves' luck:

| Deepest floor completed | Plain | Magic | Rare | Rares in a restock (both shelves) | A magic piece costs about | A rare about |
|---|---|---|---|---|---|---|
| 1 | 74% | 25% | 1.7% | 0.3 | 45 | 104 |
| 5 | 56% | 40% | 3.7% | 0.6 | 143 | 397 |
| 10 | 40% | 54% | 5.6% | 0.9 | 284 | 861 |
| 15 to 20 (and endless) | 33% | 61% | 5.6% | 0.9 | 414 to 543 | 1251 to 1605 |

(Prices: the median worth of that rarity in that floor's drop tables, `assets/loot/depth/<n>.json`; a piece costs its worth.)

- **The point:** a hero who comes back to town with gold and a weak slot can fill it. Today he cannot after floor 2. Gold has had
  two uses deep in the game, the wordsmith's words and the stranger. This adds a third, and the only one where he sees what he
  pays for. The rulebook's "you see what you buy" holds.
- **Not too much.** About one rare in a restock from floor 10 on, against a boss's or a hoard's rares. The shelves do not
  replace drops. The rulebook's rule 4, "Every pick counts", holds: ten pieces to look at, not a pile to sort.
- **No farming loop.** A new shelf costs a new floor or a level. Leaving town and coming back changes nothing, and neither does
  a reload.
- **Both triggers, not one:** floors alone leave a hero stuck on a hard floor looking at the same shelf. That is his
  complaint again, at the place he most needs help. Levels alone keep the shelf fresh, but a new floor's better pieces would wait
  for the next level. With both, there is always something new, and new floors always bring better stock.

---

## d. What Build does

Behind a switch, **`VENDOR_REFRESH`** in `loot.gd`. Off: today's file shelves, exactly. On: the rule above.

- **`loot.gd`**
  - `var stocked := {"floors": 0, "level": 0}`: the progress and level the shelves were last stocked at.
  - `func restock_due() -> bool` and `func roll_shops()`. These copy the web game's `rollShop` and `defs.ts vendorStock`, with the
    vendors' lists (weapons and slots) exported into `items.json` by `tools/godot_loot.ts` (beside `shops`, which stays as the
    switch-off shelf). Pieces come from the depth tables `assets/loot/depth/<n>.json`, which `_piece_of` already reads. A new
    picker takes a slot (and the vendor's weapon kinds for a main hand or off hand), a rarity from `_rarity`'s chances with
    `shopLuck` in place of the drop luck and no magic find, and nothing of rarity 3 or above. Then `for_him` on each piece.
    The depth is `cleared` (the deepest floor completed), never above `level`, from 1 to 20 (20 in endless). The last two pieces
    use one depth more, never past 20.
  - `roll_word_stock`: under "both" or "levels only", its seed also takes in `level`. Leave it as it is under "floors only".
- **`main.gd _build`**, line 1688: before `loot.roll_word_stock(last_floor)`, `if loot.restock_due(): loot.roll_shops()`. Nowhere
  else.
- **`save.gd`**: `run_of` writes `"shops"` (both shelves, as the bag is written) and `"stocked"`. `restore_run` reads them back
  and checks each piece as the bag's are checked. A save without them is stocked at its point on the first coming into town.
  Note that `restore_bought` runs after the town is built: the shelves must be restored before `_build`'s check runs, or the
  check must treat a just-restored run as not due.
- **Checks that hold today's behaviour** (each needs another look under the switch, none should break with it off):
  `check_glows.gd` around line 246 (the armourer's shelf, a piece sold and bought back) and `check_safe.gd` around line 215 (the
  shelf open and not empty). Both read whatever is on the shelf and should pass as they are. The shot mode in `main.gd` around
  line 6208 (`42_by_the_armourer`, `43_the_armourers_shelf`, pressing piece 3) is a picture; it will show other pieces.
  `check_trade.gd` lines 81, 106, 121 and `check_camp.gd` line 105 hold the wordsmith's exact words. Only under "both" or
  "levels only" do they need the new words written in.
- **A check of its own**, `check_vendors.gd` (`--only=vendors`), in a file of its own:
  1. A new hero: ten pieces on each shelf, the plain weapons first, floor-1 pieces.
  2. Buy one, leave town by the gate and come back with no new floor or level: the same shelf, still without it; buy-back
     empty.
  3. The trigger (a floor completed, and/or a level gained), then back in town: new shelves, ten each, pieces of that floor's
     level, none needing more than his level (the last two at most one more).
  4. A level gained with the Armourer's shelf open: the shelf unchanged until he next comes into town.
  5. Saved and loaded: the same shelf, the bought piece still gone.
  6. A save without shelves: stocked for where he is.
  7. Endless: floor 20's tables.
  8. The switch off: the file's shelves, as today.
- **`godot/README.md`** lines 61 and 1216: say what the shelves now do.
- Size: one card's worth. Two new functions, a save field, one call, one check. No new art and no new data beyond the vendors'
  lists.

**Seen in passing, not part of this card:** the shelves (and the stranger's kinds) are a Warrior's for every class. A Brawler,
Tinkerer or Warlock finds none of his own weapon there. The web game added each class's weapon to its vendor (`defs.ts
CLASS_WEAPON_VENDOR`). That waits on Godot's drops having those weapons, which they do not have today (`assets/loot/depth/*.json`
has no wraps, wrench or tome). It is a card of its own if he wants it.

---

## e. Art, Sound, Story

- **Art:** nothing. The shelf grid already draws any piece.
- **Sound:** nothing.
- **Story:** wanted but not needed to ship. His complaint was that he could not see a change. A short note as he comes into town
  after a restock (for the message feed, in the style of "Level 5!") would show him one. Story's to write if he wants one; Build
  ships the rule without it. Since a new line on the screen changes how the game looks, it goes to him as a picture first.

---

## The choice for him

**When should the Armourer's and the Mystic's shelves get new stock?**

1. **After a new floor or a new level, whichever comes first (Recommended).** Always something new, even when a floor is hard.
   Each new floor brings better pieces.
2. **After each new floor completed.** Better stock with each floor. A hero stuck on one floor sees the same shelf.
3. **After each new level.** Fresh often. A new floor's better pieces wait for his next level.

(His own words always possible.)
