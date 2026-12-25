# Every button of the gear screen's pages, and the line that answers it

Lines are of `godot/scripts/inventory.gd` unless another file is named. Three were dead, all on the CARDS page; no other.

| name | page | made | handled |
|---|---|---|---|
| worn | gear: a piece he wears | 1749 | 744 |
| attr | gear, stats: a level's +5 | 1770, 2109 | 837 |
| lex | the words: ALL, the rune bag | 2260 | 806 |
| bag | the bag | 2278 | 744 |
| swap | the words: all or few | 2315 | 815 |
| collar | the Pack Collar's companion | 2647 | 776 |
| change | attacks: CHANGE | 1643 (by _button, 2905) | 704 |
| buy, buyback | a vendor's half | 3176 | 802, 804 (picked first, _pressed 495) |
| altar_take, altar_put, altar_open | the altar | 3564, 3585, 3606 | 856, _altar_press 3516 |
| ws_tab, ws_hollow, ws_meld | the wordsmith: his tab, the hollows, MELD | 4007, 4068, 4122; meld_stone.gd 374, 605 | 860, _ws_press 3912 |
| ws_cell, ws_buy | the wordsmith's shelf | 4209, 4234 | 860, _ws_press 3912 |
| ms_take | the new rune on the Meldstone | meld_stone.gd 522 | 813 |
| gate_help, gate_take, gate_put, gate_enter, gate_delve | the Rim's gate | 4501, 4528, 4540, 4563, 4698 | 858, _gate_press 4566 |
| gate_help_next, gate_help_done | the gate's help | 4664, 4625 and 4666 | 858, _gate_press 4566 |
| gm_kind, gm_throw | the stranger: his throws | 4812, 4832 | 862, _svc_press 4393 |
| **gm_tab** | the stranger: CARDS / GAMBLE | 4791 | **WAS DEAD**; now 862, _svc_press 4398 |
| **cd_hand** | the stranger's cards: a hand | 4903 | **WAS DEAD**; now 862, _svc_press 4402 |
| **cd_in** | the stranger's cards: HAND IN | 4928 | **WAS DEAD**; now 862, _svc_press 4405 |
| svc_swap | the stash's LEXICON, the Lexicon's STASH | 4941, 4969 | 862, _svc_press 4419 |
| st_take | the stash | 4950 | 862, _svc_press 4421 |
| lx_tab, lx_word, lx_take, lx_kept | the Lexicon | 4980, 4997, 5021, 5032 | 862, _svc_press 4423 to 4439 |
| yes, no | a word's card: burn, CANCEL | 2507 | 782, 797 |
| ws_to_meld, ws_sell, lx_keep | a word's card at the wordsmith's, at the Lexicon | 2549, 2558, 2554 | 860, 860, 862 |
| bt_next, bt_skip, bt_end, bt_box | the first burn's box | burn_tut.gd 277, 281 | 799 (burn_tut.gd press) |
| shelf_take | a vendor's piece picked: BUY | 3200 | 833 |
| pick_do | a piece picked: EQUIP, SELL and so on | 3245, 3295 | 819 |
| gb_compare, gb_drop, gb_back, gb_ring1, gb_ring2 | a piece's card | 3297 to 3300, 3393 | 817, _gb_press 3303 |
| ring, ring_read, ring_one, ring_all, ring_empty | THE RING's plate and buttons | 1357 to 1362 | the "ring" line of _press, _ring_press 1094 |
| tal_take, tal_undo, tal_undo_town, tal_ask, tal_keep, tal_ask_box, tal_pet, tal_pick | talents | talents_page.gd 757 to 874 | _tal_press (called straight, not by _press) |
| tal_card | the talent card's own ground | talents_page.gd 802 | no line, rightly: it only keeps a touch on the card from closing it |
| the rune bag's own (tile, group, sort, search, clear, close, done, unmade, chips, thumb, card and its buttons) | the rune bag | rune_bag.gd _hit | rune_bag.gd press, motion, release |
