# release/16-dec: the update of 16 Dec 2026

By the clock: begun 01:11 UTC, report written 01:34 UTC (16 Dec).

## The tree

release/16-dec was made from main 212f31cdd and fast-forwarded to the dispatcher's ca1007535. Nothing else went in. Godot's import
was run, and every .gd has its .uid.

- dadb08f74: fix/rising-words e8327a975 merged into fix/lexicon-own-words da4a8fdc1.
- ca1007535: LEXICON_OWN_WORDS := true and RISING_WORDS := true.

## The runs

Each alone, with its own XDG_DATA_HOME and NO switch arguments (the defaults). Every run exited 0 with 0 script errors.

- lexiconownwords (with --phone=1266x585 --touch=1, for its pictures): "LEXICONOWNWORDS: 13 checks, 0 wrong []"
- lexstash: "LEXSTASH: 5 checks, 0 wrong"
- title: "TITLE: 16 checks, 0 wrong". It is right on the defaults now, as said.
- classwords --paid=1 --shop=fake --classwords=1: "CLASSWORDS: 38 checks, all OK". It is right on the defaults now, as said.
- risingwords --touch=1: "RISINGWORDS: 18 checks, 0 wrong"
- smokerun (scratch worktree, check_smoke_run.gd not committed): "SMOKERUN: 4 checks, all OK"
- smokerun --cls=brawler: "SMOKERUN: 4 checks, all OK"
- THE RULE's sweep: prints nothing.

## Look a: the words in a real fight (docs/audit/2026-12-16/release/a_*.png)

How they were made:
- The autopilot (check_autorun.gd: the shortest way to the nearest monster, his attacks as they are ready) played floor 12 and
  floor 7 as the level select's Warrior for that floor, at --phone=1266x585.
- A frame was saved every 5 s. The timer was added to a scratch copy of the check only, not committed.
- With --touch=1 the autopilot does not move (it stalled at its first step on floors 12 and 7: 0 monsters struck). So these
  frames are WITHOUT touch: the phone's size, but the mouse's labels at the foot (LEFT CLICK / HOLD RIGHT CLICK).
- Floor 12: 82 of 239 monsters struck down in 40 s. Floor 7: 66 of 287 in 40 s. Real pack fights: rats, guards and the cult on
  floor 12; harpies, centipedes, the cult and four word-carrying Guardians on floor 7.

WHAT I SEE: NO RISING WORD IN ANY OF THE FRAMES. Over the fights there are the damage numbers (62, 193!, 68, 69, 38), MISS, the
"+N gold" lines at the left, a dropped piece's name (BOOTS), the WORD FOUND card (HEAVY) and a monster's "Hmph.".

The likely reason: the autopilot makes him unhurt (h.unhurt), so the blows that would tell "Hexed", "Rooted", "Slowed", "Blocked"
and the like do not land, and those are the rising words. So I CANNOT TELL from these frames whether the rising words crowd a real
fight. That needs a fight in which he is struck: a hand play, or a check that lets him be hurt.

What the frames do show, apart from the rising words: on floor 7 (a_fight_floor7_05.png), the four Guardians' names and bars
stand on top of one another above the pack ("FROST ...", "HEAVY LIGHTNING GUARDIAN", "POISON FLAME GUARDIAN", "POWER POISON
GUARDIAN"), half over each other, and a dropped piece's icon sits over one name. That is today's naming of carriers, not this
update's.

## Look b: the town's Lexicon (docs/audit/2026-12-16/release/b_*.png), from the lexiconownwords check at --phone=1266x585 --touch=1

- No hero bought (b_lexicon_none_bought_of32.png): "LEXICON 6 OF 32 FOUND". CONTROL shows two stones and one "?"; no Hexing "?"
  for the Warlock's word.
- All three bought, CONTROL (b_lexicon_all_bought_control_smoking_of35.png): "LEXICON 9 OF 35 FOUND". SMOKING is on CONTROL,
  picked, its card ("The word of the blast's black breath ..."; on an attack its front and behind lines).
- All three bought, STRIKE (b_lexicon_all_bought_strike_finisher_of35.png): "9 OF 35 FOUND". FINISHER is on STRIKE, last of the
  row, picked, its card ("The word of the last blow. What ends a combo is struck again.").

## NOT RUN

- A real fight with touch (the autopilot cannot move with --touch=1).
- A fight in which the hero is hurt (the rising words' own telling). The rising words in a fight were seen only in their own
  check's staged pictures (risingwords: 18 / 0).
- The stale checks named last night: not run.
- Nothing else.

## NOT SURE OF

- Whether the rising words crowd a real fight: not seen (above).
- That the autopilot's stall with --touch=1 is only the autopilot's and not the game's. A player moves by the stick, and the
  smoke run and the touch checks pass. I take it to be the autopilot's, which steers without the stick, but I did not look into it.

## Look c: the autopilot with him struck (follow-up)

The same scratch autopilot (not committed), with these changes:
- `h.unhurt` set false at the start, and again EVERY frame. Something in the autopilot's shared code (check_speed.gd) sets it back,
  so the first try had it on again.
- His life refilled whenever it fell under 40%.
- A frame every 5 s.

Run on floor 7 (81 of 292 struck down in 40 s; the word-carrying pack) and floor 12 (77 of 236; the city, where monsters fight
with Hexing), without touch, at --phone=1266x585, on release/16-dec's tree with the defaults. 0 script errors in both.

The frames are in four contact sheets of four, each at half size: docs/audit/2026-12-16/release/c_hurt_floor7_sheet_a.png and _b,
c_hurt_floor12_sheet_a.png and _b (the seventh frame is shown twice to fill the second sheet).

WHAT I SEE: STILL NO RISING WORD in any of the 14 frames. Over the fights only:
- the damage numbers (38, 41, 43, 108!, 133, 147);
- MISS;
- the dropped pieces' names (ARMOUR, BOOTS, Iron Wrench, Jasper Ring);
- the carriers' names (LEECHING HEAVY CLIFF CRAWLER, GUARDING DREDGER, FLAME DREDGER, LIGHTNING DREDGER);
- the gold lines.

His life globe reads the same in every frame (342 on floor 7, 483 on floor 12). So he took no blow that stayed, even with unhurt
off: the autopilot's monsters have a fifth of their life (WS_AUTORUN_LIFE 0.2), and a pack mostly dies before it strikes. Or
something else keeps him whole that I did not find. Either way, the telling blows (Hexed, Rooted, Slowed, Blocked ...) did not land
where a frame caught them.

So, as asked, I stop here: whether the rising words crowd a real fight is STILL NOT SEEN. It needs a fight with the monsters at
their full life (WS_AUTORUN_LIFE=1) and him able to be struck, or a hand play. Neither was tried, to keep within the bound.

## Look d: full-life monsters (the last try)

The same scratch autopilot (not committed): unhurt forced off every frame, his life refilled under 40%, WS_AUTORUN_LIFE=1 (the
monsters at their full life), a frame every 5 s, 40 s, release/16-dec's tree with the defaults, without touch, at --phone=1266x585.
0 script errors.

- THE FLOOR: floor 16 (The Swan Pavilion), chosen by reading floor16..19's monsters.json for the words the monsters carry.
  - Floor 16: Binding 14, Stilling 10, Bleeding 9, Hexing 1.
  - Floor 17: Binding 7, Hexing 5, Stilling 2.
  - Floor 18: Stilling 1, Hexing 1.
  - Floor 19: Bleeding 1.
- The Warrior of the level select for floor 16 struck down 97 of 479 in 40 s.
- Frames: docs/audit/2026-12-16/release/d_full_floor16_sheet_a.png and _b.png (four frames a sheet, half size; the seventh shown
  twice).
- HIS LIFE OVER THE FRAMES, as the game held it: 585 of 585 at all seven ("HURTSNAP 1..7 life 585 of 585"). Two frames show a
  small red number above his own bar (-47, -21), so blows reach him, but nothing is taken from his life.
- RISING WORDS SEEN: NONE. Over the fight only:
  - damage numbers;
  - the carriers' names (STILLING WILD SWAN, PULLING PALACE GUARD, FRENZIED PALACE GUARD);
  - a dropped piece (BOOTS);
  - the gold lines;
  - the quest card (Speak to the STRANGER).
- So: the most on screen at one moment 0; none covers a bar, a name or a number.
- THE BRAWLER WITH FINISHER (item 2): SKIPPED. The autopilot takes `--cls=brawler`, but the level select's Brawler does not have
  Finisher set on his punch; setting it needs building in the check.

MY BEST READING OF WHY, in two lines: the autopilot's hero is still kept whole by something beside `unhurt` (the -47 / -21 are
shown, his life never moves), and a word that rises only as a blow takes hold (Hexed, Bound, Stilled, Bleeding) does not rise
because nothing takes hold. This tool cannot show the rising words in a fight; a hand play, or the risingwords check's staged
pictures, are what can. Stopped here, as asked.

## The FINISHER tidy, 73667b900

By the clock: 02:02 to 02:11 UTC.

release/16-dec fast-forwarded from 69a9c518f to 73667b900: the dispatcher's merge of fix/rising-words 33362b3c2, 6 files, +87/−3.
Godot's import was run on it.

Each run alone, with its own XDG_DATA_HOME, on the defaults, the way each was run before:
- risingwords --touch=1 --phone=1266x585: "RISINGWORDS: 20 checks, 0 wrong". 0 script errors.
- brawlercombos: "BRAWLERCOMBOS: 53 checks, 0 wrong". 0 script errors.
- classwords --paid=1 --shop=fake --classwords=1: "CLASSWORDS: 38 checks, all OK". 0 script errors.
- smokerun --cls=brawler (scratch worktree, check_smoke_run.gd not committed): "SMOKERUN: 4 checks, all OK". 0 script errors.
- THE RULE's sweep: prints nothing.

All as expected.

NOT RUN: the Lexicon checks, title, the plain smoke run, any new look, the autopilot and any pictures (their files did not change).
