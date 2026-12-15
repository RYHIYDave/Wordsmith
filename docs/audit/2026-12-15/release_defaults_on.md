# release/15-dec: the defaults-on run on the final tree

## The tree, in order, on top of f2bfd1fca

1. f042b61ae, the dispatcher's switch-on commit, taken as a fast-forward.
2. 67245b6d4: fix/boss-retry 33ef363cf merged (the Cantor and the King). One conflict in main.gd: the dispatcher's
   `static var BOSS_RETRY := true` kept as he wrote it; the branch's RETRY_KINDS comment and list taken.
3. 1dc0b6987: the patch docs/audit/2026-12-15/furnace-fire/fix-barriers-shut.patch alone, from audit/playthrough 958a76a23
   (`git apply --3way`, clean; the branch not merged). Committed with the words of fix-barriers-shut.README.md.
   PORT_SHUT (act3/keep.gd:20) and CAVE_SHUT (main.gd) are ON by design.
4. 4a34b2624: fix/boss-retry b5fb283dc merged on top (the Drowned Eye; RETRY_KINDS 21). One conflict in main.gd, the same rule:
   `:= true` kept, the branch's comment taken. b5fb283dc holds fix/f10-gate 52c8e2800, already in.
5. 4471f8cfa: claude/happy-shannon-jfjx0w at 632810d85 merged (two rulebook-only commits).
6. The same branch at d7941b6c4, the dispatcher's last for tonight, merged: sfx.gd SLAB_QUAKE_SOUND := true.

Godot's import was run on the final tree before the checks.

## The run

Every check was run alone, with its own XDG_DATA_HOME and NO switch arguments, so the defaults are what is tested. Every run
exited 0 with 0 script errors.

### Everything on at once

The smoke run (check_smoke_run.gd from check/smoke-run 92845e95f, in a scratch worktree, NOT committed):

- "SMOKERUN 01 OK: the town, 10 s (212 MB of pictures)"
- "SMOKERUN 02 OK: floor 1, a minute, the gear screen opened and shut (204 MB)"
- "SMOKERUN 03 OK: floor 12, a minute (240 MB)"
- "SMOKERUN 04 OK: floor 7, beside the Carrion Queen, her fight begun: pictures in memory 885 MB (on arriving 346 MB, 9 tiles off
  959 MB)"
- "SMOKERUN: 4 checks, all OK"
- Its worktree was cut at 4471f8cfa, before d7941b6c4 (SLAB_QUAKE_SOUND). The slab's rumble sounds only at the Foreman's slab, a
  floor the smoke run does not visit. That sound is checked by endlesssplashsound below, on the final tree.

### Each switched-on feature's own check

- saveeach: "SAVEEACH: 21 checks, 0 wrong"
- saveeach_live --shop=fake: "SAVEEACHLIVE: 10 checks, 0 wrong"
- title: "TITLE: 16 checks, 1 wrong [4]". See below: an old default.
- title_live: "TITLE LIVE: done"
- classwords --paid=1 --shop=fake: "CLASSWORDS: 38 checks, all OK"
- townafter20 --place=town: "TOWNAFTER20: 11 checks, 0 WRONG"
- levelselecthidden: "LEVELSELECT: 10 checks, 0 wrong"
- diagpage: "DIAGPAGE: 20 checks, 0 wrong"
- bossdoortesters: "BOSSDOORTESTERS: 12 checks, 0 wrong"
- meldfaults: "MELDFAULTS: 6 checks, 0 wrong []"
- endlesssplashsound --place=floor6: "ENDLESSSPLASHSOUND: 9 checks, 0 wrong" (both of its switches on)
- storylines: "STORYLINES: 41 checks, 5 wrong". See below: an old default.
- musterquest --touch=1 --phone=1266x585: "MUSTERQUEST: 47 checks, 0 wrong"
- f10gate: "F10GATE: 43 checks, 0 wrong"
- obelisks: "OBELISKS: 20 of 20 as the game has them (keys)"
- floor2holes: "F2HOLES OK: 320 stops, 0 with a hole, 0 holes"
- townedge: "TOWNEDGE DONE (on)" (pictures only; no right/wrong lines)
- splash: "SPLASH DONE 3 checks, 0 wrong"
- furnacesteps: "FURNACESTEPS: 6 of 6 steps as they should be"
- chained: "CHAINED: 38 checks, 0 wrong"
- chieftain: "CHIEFTAIN: 7 checks, 0 wrong"
- fall: "FALL: 5 checks, 0 wrong"
- fall_live: "FALL LIVE: 1 checks, 0 wrong". Both of its halves OK; its count starts again with the game.
- death610: "DEATH610: 70 checks, 0 wrong"
- bossretry_live: "BOSSRETRY LIVE: 5 checks, 0 wrong"

### The boss fought again, every group (BOSS_RETRY on by default)

- eye alone (WS_BOSSRETRY_STRIP=1, for its pictures): "BOSSRETRY: 9 checks, 0 wrong"
- cantor,gking, with the hardcore and endless modes: "BOSSRETRY: 21 checks, 0 wrong"
- stag,scraper,amalgam: "BOSSRETRY: 27 checks, 0 wrong"
- warden,headsman,amalgam,chained,fleshmancer,unfinished, with the hardcore and endless modes: "BOSSRETRY: 57 checks, 0 wrong"
- queen,stag,crier,ratking,scraper,physician: "BOSSRETRY: 54 checks, 0 wrong"
- censor,princess,prince,gqueen,moth: "BOSSRETRY: 45 checks, 0 wrong"

### The barriers (PORT_SHUT, CAVE_SHUT)

- city --floor=19 (floor 19's keep, its portcullises among its steps): "CITY: floor 19, 18 steps, 18 as the game's"
- furnacesteps: above, 6 of 6.
- cavein: "CAVEIN 8 FAILED".
  - With --caveshut=0: the same, "CAVEIN 8 FAILED".
  - On main 6fc1ba2e1 (last night's release, before any of today): the same, "CAVEIN 8 FAILED", ending "FAIL down the stairs
    again: no second cave-in (said 0, then 0; his line 0)".
  - So the cave-in check was already stale on main. It is NOT this tree's fault, and NOT CAVE_SHUT's.
  - CAVE_SHUT's own effect (the cave-in a wall to leaps, blinks, shots and sight) is NOT checked by any check of ours here. Only
    the patch's README tells of it (all six heroes tried by its maker).

## The Drowned Eye's wake spot, with the defaults on

docs/audit/2026-12-15/boss-retry/eye_woken_defaults_on.png (the check's frame bossretry_eye_3_woken.png).

HE STANDS ON THE CAUSEWAY'S DECK, IN THE GATEWAY: on the wooden planks between the gate's two pink-runed stone pillars, the deck
running on behind him toward the Eye. On the screen: "The Sunken Fen, Level 10", and the line "Lost: 250 of your own gold. You wake
outside the boss's hall." A lesson's card ("Put POWER on STRIKE") is up at the top.

## Checks wrong only because they assert an old default (run again with that switch =0)

- title, line 04 ("OPTIONS: AUDIO, VIBRATION: ON, PROMPTS: ON, PRACTICE ROOM, ABOUT, BACK"). The check wants the old options list
  with LEVEL SELECT. LEVEL_SELECT_HIDDEN is now on, so it is not shown. With --levelselecthidden=0: "TITLE: 16 checks, 0 wrong".
- storylines, lines 8 (twice), 10, 11, 12. They want the ending as one message, the first shard's line, the bottom's line and the
  Warped Wordsmith. ENDING_CARD is now on, so the ending is a card. With --endingcard=0: "STORYLINES: 42 checks, 0 wrong".
- Neither check is mended (not tonight).

## Not run, or not sure

- Not run: anything these switches do not touch. Not run: the whole suite; cityways and descent (stale on main); the town lines'
  check at the rim (it passed there this morning with the switch off); classmelds (this morning's mend stands).
- NOT SURE: CAVE_SHUT's wall is not shown by any check here (above).
- NOT SURE: the smoke run's worktree did not hold d7941b6c4 (above).
- Nothing truly wrong was found with any default on. No switch to name.

## THE RULE's sweep

On the final tree: prints nothing.

# The last part: the Brawler, the thumbs, the sides, the phone's words (G and H)

Begun 22:26 UTC (17:26 Eastern); ended 23:00 UTC (18:00 Eastern; the clock read when the last check and the sweep were done).

## The tree

release/15-dec fast-forwarded from f37f82c38 to the dispatcher's 51caec7b7:
- 6c4afda4f: fix/brawler-combos 08bc3aec9 merged.
- 51caec7b7: BRAWLER_COMBOS, THUMBS_CLEAR, SWAP_SIDES and PHONE_WORDS ON, and the rulebook's Brawler lines.

Godot's import was run on it. Every .gd has its .uid (heroes/brawler5.gd.uid came in with the branch). fix/lexicon-own-words was
NOT merged.

## The last run

Each check alone, with its own XDG_DATA_HOME and NO switch arguments. Every run exited 0 with 0 script errors.

- brawlercombos: "BRAWLERCOMBOS: 53 checks, 0 wrong"
- brawlersave_live --shop=fake: "BRAWLERSAVELIVE: 6 checks, 0 wrong"
- classwords --paid=1 --shop=fake: "CLASSWORDS: 38 checks, WRONG: [1, 7, 8, 9, 12, 14, 15]". An OLD DEFAULT only: the check expects
  Charging as the Brawler's word, and with BRAWLER_COMBOS on his word is Finisher. E.g. line 01 "... Brawler '+ the word
  Finisher'", line 07 "... one Charging (1, 0)". With --brawlercombos=0: "CLASSWORDS: 38 checks, all OK". Not mended.
- saveeach --shop=fake: "SAVEEACH: 21 checks, 0 wrong"
- saveeach_live --shop=fake: "SAVEEACHLIVE: 10 checks, 0 wrong"
- title_live: "TITLE LIVE: done"
- onehand: "ONEHAND: 12 checks, 0 wrong"
- With --phone=1266x585 --touch=1:
  - thumbs: "THUMBS: 24 checks, 0 wrong"
  - thumbsguide: "THUMBSGUIDE: 10 checks, 0 wrong"
  - swapsides: "SWAPSIDES: 19 checks, 0 wrong"
  - touchtargets: "TOUCHGROW: 19 checks, 0 wrong"
  - phonewords: "PHONEWORDS: 23 checks, 0 wrong"
- smokerun (scratch worktree, check_smoke_run.gd not committed): "SMOKERUN: 4 checks, all OK"
- smokerun --cls=brawler (the game's own --cls, a Brawler as the hero): "SMOKERUN: 4 checks, all OK"
- THE RULE's sweep: prints nothing.

## Two pictures, with the defaults (docs/audit/2026-12-15/release_final/)

Both are frames of `--only=brawlercombos --film=1 --phone=1266x585 --touch=1`, looked at by me.

1. 1_brawler_fight_phone.png: the Brawler on floor 2 (the card reads "The Headsman's Yard", the name alone), a skeleton before him.
   - NO globes over him.
   - The flask (3) at the top left, beside the life globe (681, LV 50).
   - NEW TALENT, a wide pink button, under INVENTORY (he has points to spend).
   - The lesson's panel at the top ("TAP TO PUNCH", "TAP + HOLD TO KICK", "SWIPE to JUMP").
   - At the foot: TAP "FINISHER PUNCH", HOLD "KICK", and the SWIPE button at the right.
2. 2_brawler_talents_staggering_blow.png: his TALENTS page, the stone that was Knockdown picked. Its card reads "STAGGERING BLOW",
   "BIG PUNCH TALENT", "Your third punch staggers enemies: their attack is broken off and they are held for half a second. 50%
   reduced duration on Elites. Does not affect Bosses."

## Not run

- The rest of the suite.
- The checks of tonight's earlier parts (their lines above stand).
- The Lexicon (not merged).

Nothing truly wrong was found: no script error, and the one wrong check is an old expectation.
