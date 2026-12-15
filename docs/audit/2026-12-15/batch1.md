# release/15-dec, batch 1: the meld's gold

Cut from main 6fc1ba2e1. dd1726bee (claude/happy-shannon-jfjx0w) came in as a fast-forward: MELD_GOLD := true and the rulebook's
line.

Every check below was run alone, once, with its own XDG_DATA_HOME, on dd1726bee with the meld's gold ON (the default). Every run
had 0 script errors unless said.

## 1. The gold's own checks

- goldsinks: "GOLDSINKS: 17 checks, 0 wrong []". It still melds with the gold on (and throws the switch itself), so the gold stays
  checked there.
- firstmeld: "FIRSTMELD: 89 checks, 0 wrong". Yesterday's 95 was a run with --touch=1 --phone=1266x585; today's run took no
  argument.

## 2. The checks that meld for other reasons

| check | `--only` | gold on, first run | cause | now |
|---|---|---|---|---|
| check_class_melds | classmelds | "CLASSMELDS: 170 checks, WRONG: [6, 7, 8]" (each "... (Not enough gold)") | gold only: with `--meldgold=0` "CLASSMELDS: 170 checks, all OK" | MENDED (below): "CLASSMELDS: 170 checks, all OK" |
| check_melds | meld | "MELDPAGE: 15 lines, 4 wrong" (09, 10, 11, 15: the second meld onward made nothing) | gold only: with `--meldgold=0` "MELDPAGE: 15 lines, 0 wrong" | MENDED: "MELDPAGE: 15 lines, 0 wrong" |
| check_hexing_owners | hexowners | "HEXOWNERS: 25 checks, 1 wrong [24]" ("with the Warlock too 'Not enough gold'") | gold only: with `--meldgold=0` "HEXOWNERS: 25 checks, 0 wrong []" | MENDED: "HEXOWNERS: 25 checks, 0 wrong []" |
| check_rune_bag | runebag | "RUNE BAG: 21 ok, 2 wrong" (the first meld free, then "two of POWER: -") | gold only: with `--meldgold=0` "RUNE BAG: 23 ok, 0 wrong" | MENDED: "RUNE BAG: 23 ok, 0 wrong" |
| check_melds52 | words --cases=m52 | lines 01 to 08 OK (05: "the bench makes all 302 ... and the 21 level 2 runes"); STOPPED by its 40-minute limit inside line 09 (646 fight cases), no last line | its bench lines ask Words.meld_problem, which takes no gold; line 09 is fights | not mended; NOT FINISHED (below) |
| check_rare_runes | rarerunes | "RARERUNES: 12 checks, 1 wrong" (01: "of the 28 runes found there, these may drop: 25, no Plundering, no Mirroring") | NOT GOLD: the same with `--meldgold=0`. The check wants 28 − 2; Hexing, owners' only since 14 Dec (class_words.gd OWNERS_ONLY), is the third held back | NOT mended (not gold) |
| check_reap5 | words --cases=reap5 | "REAP5: 20 checks, 0 wrong" | | |
| check_flesh_dust | fleshdust | "FLESHDUST: 10 checks, 1 wrong" (06: "killed again ... 0 heap of 0") | NOT GOLD: 06 comes before any meld, and line 10 (its one meld, the first, free) was OK. With `--meldgold=0`: 10 / 0. Run again with the gold on: "FLESHDUST: 10 checks, 0 wrong" (06 OK: "1 heap of 3") | not mended: a one-off |
| check_high | words --cases=high | "HIGH: 9 checks, 4 wrong [2, 7, 8, 9]" | NOT GOLD. 02 ("not: witchpin, bloodhex, haunting, condemn, hexwave") is Hexing's melds, held back to a non-owner since 14 Dec. 07–09 are twists seen in fights: 108/108/109 of 110 with the gold on, and WORSE with `--meldgold=0` (26/72/96 of 110), the same tree. The check melds through Words, not the bench | NOT mended (not gold) |
| check_door_runes | doorrunes | "DOORRUNES: 11 checks, 0 wrong" | | |
| check_door_words | doorwords | "DOORWORDS: 17 checks, 0 wrong" | | |
| check_iphone_owners | iphoneowners | "IPHONEOWNERS: 14 checks, all OK" | | |

THE MEND, the same in each of the four checks (the check, never the game): its entry function (check_class_melds.gd and
check_hexing_owners.gd `run`, check_melds.gd `page`, check_rune_bag.gd `run`) is now a wrapper. It throws
`GoldSinks.set_meld_gold(false)`, awaits the old body (renamed `_run_whole` / `_run` / `_page` / `_run`), and puts the switch back
as it was. Each file's header says so. Gold is not what any of them tests; check_gold_sinks.gd keeps melding with it on.
(check_class_melds.gd already had a `_run(secs)`, so its body is `_run_whole`.)

## 3. Test heroes

- THE LEVEL SELECT'S HEROES (main.gd trial_run) and THE BOSS DOOR'S HERO (boss_door.gd hero_run, made by trial_run): gold 0, and
  no `meld` in the run, so save.gd lays `loot.meld = ""`. The bench answers "He needs the MELDSTONE to meld" before any gold is
  asked. The meld's gold does not touch them; they could not meld before either.
- THE PRACTICE ROOM'S HERO (main.gd practice_run): the same, gold 0 and no Meldstone. He is in the arena, with no bench. Not
  touched.
- Their `meldTaught` is unset, so for any of them the first meld would be free in any case.
- Only inventory.gd's bench (loot.meld_words) makes a meld in the game itself.

## 4. THE RULE's sweep

Prints nothing.

## Surprises

- check_rare_runes 01 and check_high 02 were already wrong from yesterday's Hexing change (owners only), not from the gold. Not
  mended (not this batch's), to be looked at.
- check_high 07–09 swing a lot from run to run (108 of 110 one run, 26 of 110 the next): a timing check, unreliable on this
  machine.
- check_melds52 now takes more than 40 minutes on this machine (yesterday about 10 to 20). It is to be run again alone with a
  longer limit.
