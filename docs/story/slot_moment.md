# A new word slot: its moment, the old-save line, the rulebook's slot lines

The Story lane's part of the card `open-the-second-word-slots-later-front-20-behind-30`. The design is
`docs/gameplay/word_slots_later.md` on branch `design/open-the-second-word-slots-later-front-20-behind-30` (135d2342); its
part e names what Story writes. Written from the Godot game on `main` at 1b2b6d69. Godot was not run: the code and the game's
own files were read, and the lines were measured in the game's own font (`assets/font/font.json`, as `pixel_font.gd width`
counts).

His words, 1 Dec 2026: “id say lvl 20, then maybe the second behind slot at lvl 30 or later.” and “i didnt even notice the
third slot opening up and finally noticed when the 4th opened.” His picks, 2 Dec 2026, by pop-up: “Yes, 20 and 30
(Recommended)” and, for a new slot to get its own moment as a new move does: “Yes, make it a moment (Recommended)”.

NOTHING HERE IS IN THE GAME. The moment goes in behind Build's switch (`SLOT_MOMENT`, off) and goes live only after he has
seen pictures of it (pictures first). The old-save lines go in with `SLOTS_LATER`. The rulebook text is for the main chat to
put in once he says yes to it.

---

## 0. How a new move is told today (the pattern followed)

A move opens with a level (`loot.gd gain_xp`, the Whirlwind at 2, the Lunge at 5). Two things happen:

- THE MOMENT (`hud.gd _move_toast`, `main.move_toast`): a box slides down at the top of the screen for 3.4 seconds. The box
  has a small caption, **NEW MOVE**. Under it is the move's picture with its name written large, **WHIRLWIND**. Under that is
  one line saying how to use it, **HOLD RIGHT CLICK to WHIRL** (with a finger, **TAP + HOLD to WHIRL**). At the same time the
  move's new button opens out on the bottom of the screen with a flourish (`hud.gd` OPENING).
- THE NEWS LINE in the feed, in the word colour: **A new move: WHIRLWIND.**

A new slot today gets only a news line (`loot.gd` line 1853), with no box and no flourish:

- level 4: **A word slot has opened BEHIND your attacks.**
- level 15 (20 with the new rule): **A second word slot has opened IN FRONT of your attacks.**
- level 20 (30 with the new rule): **A second word slot has opened BEHIND your attacks.**

If he holds a word that fits, the game then opens the gear screen on it at the next quiet moment (`loot.gd _offer`).

THE FIRST SLOT IN FRONT, WITH THE RING, ALREADY HAS A MOMENT OF ITS OWN and needs no new one. The ring is lit (“The ring is
lit.”). 4.7 seconds later the wordsmith gives the first word (“The wordsmith gives you a word: POWER.”), the gear screen opens
on it, and the guide teaches it step by step (WORDSMITHING: “Put POWER on STRIKE”, “Tap to use POWER STRIKE.”; `town.gd`
"give", `loot.gd give_word`, `guide.gd _lesson`). That is the slot's first use, so a NEW WORD SLOT box there would only
repeat it.

## 1. The new slot's moment

It is built the way the NEW MOVE box is: the same box at the top, the same timing, a caption, one large word beside a
picture, and one line. The news line stays under it as today, as “A new move: WHIRLWIND.” stays under the move's box. The
lines are the same with a mouse, a finger or a controller (setting a word is done on the gear screen, so there is no button
to name).

| Opens at | Caption (small) | Large, beside the picture of the new slot | The line under it | The news line (today's, unchanged) |
| --- | --- | --- | --- | --- |
| level 4, the first behind | NEW WORD SLOT | BEHIND | Set a word behind each attack. | A word slot has opened BEHIND your attacks. |
| level 20, the second in front | NEW WORD SLOT | IN FRONT | Set two words in front of each attack. | A second word slot has opened IN FRONT of your attacks. |
| level 30, the second behind | NEW WORD SLOT | BEHIND | Set two words behind each attack. | A second word slot has opened BEHIND your attacks. |

Why these words:

- **NEW WORD SLOT** matches **NEW MOVE**: what he has gained, in three words.
- **IN FRONT / BEHIND** are the words the game already uses for the two sides, in capitals, in the news line and on the gear
  screen. The picture beside them shows which side.
- **The line says what he can do now**, with “Set”, the word the gear screen uses (“Click to set it.”). “Two words” says
  plainly that the side now holds two. “A second word” would say the same in more letters.
- **The news line is kept as it is.** It is already plain, and it counts the slots, so it stays true at the new levels with
  no change to its code.

Widths, in game pixels at the normal size: the longest line, “Set two words in front of each attack.”, is 193. The move's
line “HOLD RIGHT CLICK to WHIRL” is 131. The box is the screen less 8 at most and is 20 wider than its line, so the line fits
on any screen 222 game pixels wide or more. The large words at double size (a narrow screen): IN FRONT 86, BEHIND 66
(WHIRLWIND is 96).

### Notes for Build (from reading the code; Story's view, Build decides)

- WHEN THE RING IS LIT AT LEVEL 4 OR LATER (a hero who skipped the fallen wordsmith on floor 1), the slot behind opens with
  the ring and nothing says so: `gain_xp` compares slots only at a level-up. The first word's lesson comes first. The BEHIND
  moment could follow once his first word is set (`loot.taught`), at the next quiet moment.
- WITH THE DOG-EARED PAGE WORN, every slot is already open, but `gain_xp` counts by level (`Words.socket_count(level)`), not
  by the slots he has. So at 20 and 30 it would say a slot has opened that was open already. Today the news line already does
  this. The moment (and the line) should come only when the attack's own slots grow (`loadout._slots_now()` before and
  after).
- A SLOT AND A MOVE NEVER OPEN ON THE SAME LEVEL (moves at 2 and 5, slots at 4, 20, 30). If one ever did, the boxes would
  queue one after the other, as two moves already do (`move_toast["then"]`).
- On the gear screen's ATTACKS page the new empty slot is marked until a word is first set in it (design d 8). Its label, if
  it needs one: **NEW**, in small letters (the rune bag already sorts by NEW).

## 2. The one-time line on loading an old save

A hero saved at level 15 to 29 has a slot that is no longer open. On loading him (`save.gd restore_run`, design b 3), each
word in a closed slot moves into an empty slot on the same side of the same attack. If there is none, it goes back among his
words. He comes back in town. One hero only ever loses one side: at 15 to 19 the second slot in front, at 20 to 29 the second
behind.

Said once as he comes into town, in the feed, in the word colour, as the slot lines are:

- At level 15 to 19 (the second in front closed):
  **The second word slot IN FRONT now opens at level 20.**
- At level 20 to 29 (the second behind closed):
  **The second word slot BEHIND now opens at level 30.**
- Then, only if any word went back among his words, naming each one by its name as the game writes it, in capitals, with a
  count where there is more than one of it (the gear screen writes counts as “x2”):
  **Back with your words: SWIFT.**
  **Back with your words: POWER II, ERUPTION, SWIFT x2.**

Notes:

- “your words” is what the game calls them: the gear screen's YOUR WORDS, and its own line “It goes back to your words.”
- A word that only moved into the empty first slot is still on the attack, so it is not named.
- If a slot closed with nothing in it on any attack, the first line is said alone: he had seen that slot, and now it is gone.
- It is said once with no flag needed. The words are moved as he loads, so the next save has nothing left in a closed slot.
- The line names the level. Today no line the player reads names a slot's level, but here the level is the news: the slot is
  not lost, it comes back later.
- The same “Back with your words:” line could also be said when a unique that opened slots is taken off (`loot.gd derive`,
  where words go back without a word today). That is optional, and Build's call.

## 3. The gameplay rulebook's slot lines (for the main chat to put in, with his yes)

`docs/gameplay/RULEBOOK.md` on `main` at 1b2b6d69. The current text is quoted first, then the replacement. The current text
still gives the order from before 17 Oct 2026 (“the second in front at level 4”), which has been wrong since his words of 17
Oct.

### Lines 195 to 202, the Slots paragraph

NOW:

> - **Slots:** none until the wordsmith’s ring is lit; then one in front, with the first word; the
>   second in front at level 4, one behind at level 15 and the second behind at level 20 (since
>   Version 20.0; your words of 9 Oct, 22:25: “I want you to have a little time experimenting with the
>   words before another one is available.”; 22:51: “Move slot 2 back to level 4.” and “That should be
>   early”; 22:52: “Two is enough for a long time I think”. From Version 19.5 they opened at 5, 7 and
>   10.) A slot is not shown until it opens. In the practice room every slot is open, whatever the
>   level. Very late, a third in front at 15 and a third behind at 20 (an idea, switched off: its
>   levels to be set again, now that the slots behind open at 15 and 20).

REPLACE WITH (`[VERSION]`: the version it goes live in):

> - **Slots:** none until the wordsmith’s ring is lit; then one in front, with the first word; one
>   behind at level 4; the second in front at level 20, and the second behind at level 30, just past
>   the end of the story, in the first few endless levels (since Version [VERSION]; your words of 1 Dec
>   2026: “id say lvl 20, then maybe the second behind slot at lvl 30 or later.”; your pick of 2 Dec:
>   “Yes, 20 and 30 (Recommended)”). A hero saved with a word in a slot that has closed keeps it: it
>   moves to an empty slot on the same side, or goes back among your words, and you are told which.
>   Before, from Version 20.0, they opened at 4, 15 and 20 (your words of 9 Oct, 22:25: “I want you to
>   have a little time experimenting with the words before another one is available.”; 22:51: “Move
>   slot 2 back to level 4.” and “That should be early”; 22:52: “Two is enough for a long time I
>   think”), in the order of your words of 17 Oct: “Let’s switch the second word slot unlock to the
>   after slot.   Third is the second before slot”. From Version 19.5 they opened at 5, 7 and 10. A
>   slot is not shown until it opens. In the practice room every slot is open, whatever the level.
>   Very late, a third in front and a third behind (an idea of the first game's, switched off and
>   not in the game: its levels to be set again, past level 30).

Add this one sentence after “you are told which.” only once the moment is live, after his yes to its pictures:

> A new slot has its moment on the screen, as a new move has (your pick of 2 Dec: “Yes, make it a
> moment (Recommended)”).

### Line 524, the Word slots row

Unchanged: it says only that there are none before the ring, and one in front with the first word, which stays true.

### Line 525, the other slots row

NOW:

> | The other slots open | the second in front at level 4; behind, at level 15 and level 20 | `SLOT_OPENS_FIRST` |

REPLACE WITH:

> | The other slots open | one behind at level 4; the second in front at level 20, the second behind at level 30 | `words.gd` `SLOTS_LATER` (the first game's `SLOT_OPENS_FIRST`) |

### Line 545, the third slot row

NOW:

> | The third slot (switch off) | level 15 in front, level 20 behind | the note on `SLOT_OPENS` |

REPLACE WITH:

> | The third slot (an idea, not in the game) | its levels to be set again, past level 30 | the note on `SLOT_OPENS` (the first game's) |

### Also, for the main chat to see

- Line 563 (the first levels' row) says “and the slots at 4, 15 and 20, since Version 20.0”. That is a record of what was
  done, so leave it, and add after it: “; at 4, 20 and 30 since Version [VERSION]”.
- Line 574 (“A third slot a side | Built, switch off”) is about the first game. The Godot game has no third slot, only the
  Third Word amulet's one more in front of the tap. Left for the main chat.

## 4. The texts that name the old levels (for Build, when the switch goes on)

Design e 4 lists them: code comments and the README, which no player reads. Each says “15” and “20” for the second slots. They
become “20” and “30”:

- `godot/scripts/loadout.gd` lines 6 to 9: “one behind from level 4, a second in front from 20 and a second behind from 30”.
- `godot/scripts/words.gd` lines 1120 to 1121: “one behind at 4, the second in front at 20, the second behind at 30”.
- `godot/scripts/main.gd` line 2891 (`--only=wordsui`'s note): “at level 20, a second slot in front”. (Design also named line
  2881. At 1b2b6d69 that line names only level 4, which stays.)
- `godot/scripts/inventory.gd` lines 14 to 15 (also names them; not in Design's list): “one behind from level 4, the second in front at 20 and behind at 30”.
- `godot/README.md` lines 204 to 205: “the seconds at 20 and 30”.

## 5. What Art draws (named only; Story draws nothing)

All in cyan, a friend's glow. Pictures for his yes before anything shows.

1. THE NEW SLOT'S PICTURE FOR THE BOX: the empty notch with its plus (as `hud.gd _draw_phrase` draws an empty socket), at
   the size of a move's picture in the NEW MOVE box, beside IN FRONT or BEHIND. It could be a small plate with the new notch
   lit on its side: a notch before a short bar for IN FRONT, after it for BEHIND.
2. THE NOTCH OPENING ON THE BOTTOM OF THE SCREEN: on each attack's plate, the new notch opens in front of or behind the
   move's name with a flourish, as a new move's button opens out (`hud.gd` OPENING, `_flourishes`). It should work with the
   plates side by side (landscape) and stacked (a phone held upright).
3. THE GEAR SCREEN'S NEW SLOT: on the ATTACKS page, the new empty slot marked until a word is first set in it (a cyan glow,
   or the small NEW).
4. THE PICTURES FOR HIM: the moment at level 4, 20 and 30, each on a phone held upright and on a wide screen; the gear
   screen with the marked slot; and the old-save lines in the feed in town.

## 6. What was checked

- The new move's moment: `loot.gd gain_xp` (lines 1828 to 1860), `hud.gd _move_toast` (1147) and its timing (130 to 134),
  `main.gd move_toast`; the checks that read its line (`check_glows.gd`, `check_move_names.gd`).
- The first slot and the ring: `town.gd` "give" (the ring lit, `_word_due`), `loot.gd give_word`, `main.offer_word`,
  `guide.gd _lesson`.
- The slots: `loadout.gd set_level`, `_slots_now`, `trim`; `words.gd socket_count`; `save.gd restore_run` (the slots
  restored, then `set_level`); `loot.gd derive` (a unique taken off).
- The feed (`loot.gd say`; `hud.gd`, lines that wrap), its colour `MSG_WORD`; the gear screen's names (YOUR WORDS; “It goes
  back to your words.”; counts as “x2”).
- The voice: `speech.gd`, `guide.gd`, `docs/story/word_wording.md`.
- The rulebook lines 195 to 202, 524, 525, 545, 563, 574; `src/game/defs.ts` `SLOT_OPENS_FIRST` and the 17 Oct note, from
  which his words of that day are quoted.
- Every line's width measured in the game's font with a script reading `font.json` the way `pixel_font.gd width` does.

## 7. What he decides (each a pop-up, our pick first)

1. The moment's words, shown with Art's pictures: NEW WORD SLOT, then IN FRONT or BEHIND, then “Set two words in front of
   each attack.” (Recommended); or his own words.
2. The old-save line names the level the slot now opens at (Recommended), or it says only that the slot opens later.
3. The rulebook's Slots paragraph and the three rows as in part 3 (Recommended).
