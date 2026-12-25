# TWO SMALL FAULTS OF THE LIVE GAME, FOR FRIDAY EVENING'S UPDATE (24 December, 19:40)

Both are in godot/scripts/inventory.gd, today's live game and the release commit you start from. Read HELPERS.md's section 0 and "Godot runs"; you draw nothing.

## 1. The stranger's CARDS page cannot be used
`_press` (about line 859) hands these presses to `_svc_press`: "gm_kind", "gm_throw", "st_take", "lx_tab", "lx_word", "lx_kept", "lx_take", "lx_keep", "svc_swap". It leaves out
"gm_tab", "cd_hand" and "cd_in", though `_svc_press` (about line 4336) knows them and the page puts them among its buttons (`_hits`). So a tap on CARDS, on a hand of
cards and on HAND IN does nothing, and royal cards cannot be handed in.
- Add the three.
- Then go through EVERY name the inventory's pages put among their buttons (`_hits`, `_svc_button` and whatever else fills the list) and check that a press on it reaches
  a line that does something: a table, name | page | where it is made | where it is handled. Another dead one: mend it the same way and say so.

## 2. The Brawler is called VETERAN on the record stone
Line 118: `CLASS_NAME … "brawler": "Veteran"`; read about lines 4685 and 4697. The hero's name is Brawler. Put it right, and look for every other place where the PLAYER reads
"Veteran" for the Brawler (names of files, folders and lists keep their names).

## Check it as a player does, not by calling the functions
A small check script (godot/scripts/check_friday_mends.gd, `--only=fridaymends`) that sends real touches at the buttons' own places at the phone's size:
- a bag with a royal card or two, the stranger's page opened: CARDS opens, a hand is picked, HAND IN hands it in and what it pays lies in the bag, the card is gone; a hand that
  is not complete says why; the tab leads back to GAMBLE and a gamble still works. Leave and open again: nothing twice.
- the record stone with a Brawler's record reads BRAWLER.
- the inventory's own checks that already exist for these pages still pass (`--only=services` had 3 known wrong with a script error before you: the same or fewer).
Two pictures, before and after, of the CARDS page and the stone at the phone's size.
Nothing else in the game changes: `git diff --stat` shows inventory.gd (and a mended place, if you found one) and the new check with its .uid.

## Report
One commit with the code, one with docs/audit/2026-12-25/friday-mends/. First line of the report's commit: "FRIDAY'S TWO MENDS: DONE". Name in it the sha of the code commit.
Then end your turn. No helper agents, no workflows, no paid generation. Two tries at a thing; if it fails twice, stop and say so.
