# The story's lines in the game: pictures (15 Dec 2026)

Branch `fix/story-lines`. The lines are behind the switch STORY_LINES, which is OFF: nothing here is in the game he plays. These
pictures come from the check `--only=storylines --storylines=1`, at the phone's size (1266x585, touch; saved at twice that). Each
one was looked at.

The check's own hero is not a real player's. He is a level-1 Warrior in town. For the floors he is made level 40, so that the
lines are not pushed out by "Level N!" lines; that is why NEW TALENT shows. The bosses are put down at once. "Your pick is laid
out by the mystic." in the town pictures is left over from the check's reading of the Muster Roll.

| Picture | What it shows | Does it fit |
|---|---|---|
| `01_opening.png` | The first time in town: the opening, as ONE message of four rows, under "Talk to the WORDSMITH". | Yes. Up 17.7 s, alone in the message lines. |
| `02_wordsmith_box.png` | The wordsmith gives his errand. His box is today's, word for word; the cult's line is in the message lines, two rows. | Yes, the new line. (His box's top two rows already sit under the "Take the STAIRS down" banner today, without these lines.) |
| `03_mystic_box.png` | The mystic reads the Muster Roll. Her box is today's; the Order's line is in the message lines, above "She lays out three pieces". | Yes, the new line. (Her box's top three rows already sit under the banner today; in this picture the banner is floor 1's, as the check reads the roll from a new hero.) |
| `05_censor_fall.png` | Floor 15, the Censor down: the book's line, two rows, under "+600 gold". | Yes. |
| `06_tower_top.png` | Floor 20, on the Tower Top as the Moth wakes and the trapdoor slams: its line, three rows. | Yes. |
| `07_moth_fall.png` | The Moth's fall: its line, two rows, under "The way home is open."; the Tower Top line is still up above it. | Yes. |
| `08_ending.png`, `08b_ending_under_fanfare.png` | The ending said after "The Quiet Tower, Level 20 cleared." and before "Endless mode is open...". Endless mode's splash and card then come up over everything while the game waits. | Read only after GO ON: under the card it is hidden, and nothing ages while it waits. |
| `08c_ending_after_fanfare.png` | After GO ON, in town: the ending, three rows, still up. With it: endless mode's line (three rows), "A notch is cut in the record stone", and the check's leftover. | Yes, but the message lines are full: five messages, eleven rows. "... Level 20 cleared." is out of sight, though still among the five. |
| `10_first_shard.png` | Endless 1, floor 5: the first Tablet Shard taken; the tablet's line, two rows, just above "A Tablet Shard. 1 of 4". | Yes. |
| `11_going_down.png` | Down into the light, at the bottom of the shaft: the line, three rows, above "Down into the light." | Its first row runs under the big title "THE BOTTOM OF THE SHAFT" for the title's first seconds; it reads once the title fades. |
| `12_warped_fall.png` | The Warped Wordsmith undone: line A, two rows, above "The Warped Wordsmith is undone." | Yes. |

Not pictured: floors 11 to 15's way-open line (a plain message, one row; the check reads it on floor 12). The townsfolk's four
lines after floor 20 (entry 9) are not on this branch: the sound helper builds them whole, on fix/town-lines-20.

## What changed from the draft's table, and why

1. **The cult's line (place 2) and the Order's line (place 3) are in the message lines, not in the boxes.** The boxes grow up from
   over the speaker's head. With the new line inside, the wordsmith's box was nine rows tall and the mystic's eight. Their top rows,
   the new lines among them, went up under the quest banner at the top of the screen (pictures taken that way first). Now each box
   is today's, and the new line is a message line said once.
2. **A place of two lines (the opening, the ending) is said as ONE message.** The message lines show the newest on top. Said as two
   messages, the second line stood above the first and was read first. As one message it reads in order and stays up as long as
   both lines together.

## The checks (15 Dec 2026)

Each check was run alone, with its own XDG_DATA_HOME. The last line of each:

- `--only=storylines --storylines=1`, on 61c7cd54: `STORYLINES: 37 checks, 0 wrong`; again with entry 9 taken out (its four checks
  gone with it), on 5daea1c2: `STORYLINES: 33 checks, 0 wrong`; and with "floor 20 beaten" read from main.endless (two checks
  more), on the commit after 5daea1c2: `STORYLINES: 35 checks, 0 wrong`, and `MUSTERQUEST: 47 checks, 0 wrong` (it restores saves).
- `--only=questtalk`, on 61c7cd54: `QUESTTALK: 26 of 26 steps as they should be`.
- `--only=musterquest`, on 61c7cd54: `MUSTERQUEST: 47 checks, 0 wrong`.
- `--only=town`, on 61c7cd54: it prints the town's state and no count (`TOWN: place town gold 102 bag 1 ring true ...`); no
  script error.
- `--only=quests1115` (the Censor's floor and its quests), on df1973c5: `QUESTS11 DONE 20 checks, 0 wrong`.
- `--only=quests1620` (the songbird, the tower and the Moth), on df1973c5: `QUESTS16 DONE 22 checks, 0 wrong`.
- `--only=shards`, on df1973c5: `GLOWS: 10 checks, 0 wrong`.
- `--only=final`, on df1973c5: `GLOWS: 29 checks, 0 wrong`.

The last four ran before 61c7cd54. That commit changed only `town.gd`, `act1/quest610.gd`, `story_lines.gd` and the check, none
of which those four reach.

THE RULE's sweep (no game script but `test_switches.gd` reads the command line or the environment) printed nothing.

## Round two (15 Dec 2026): for his yes, each behind its own switch, OFF

From the check `--only=storylines2 --storylines=1`, at the phone's size; each looked at.

| Picture | What it shows | Does it fit |
|---|---|---|
| `r2_02a_before_wordsmith.png` | TALK_CLEAR off (today): the wordsmith's errand box, its top two rows under the "Take the STAIRS down" banner; the cult's line in the message lines. | His box's first two rows are hidden. |
| `r2_02b_talkclear_wordsmith.png` | TALK_CLEAR on: the same box, and the banner stepped aside while he speaks. | Yes, all five rows. |
| `r2_02c_inboxes_wordsmith.png` | TALK_CLEAR on, `inBoxes` on: the cult's line first in his box, nine rows. | Yes. Its top row is at the very top of the screen. |
| `r2_03a_before_mystic.png` | TALK_CLEAR off (today): the mystic's roll box, its top rows under the banner; the Order's line in the message lines. | Her box's first rows are hidden. |
| `r2_03b_talkclear_mystic.png` | TALK_CLEAR on: her box whole, the banner stepped aside. | Yes. |
| `r2_03c_inboxes_mystic.png` | TALK_CLEAR on, `inBoxes` on: the Order's line last in her box, eight rows, 221 letters. | Yes. Its top row is at the very top of the screen. |
| `r2_08d_ending_card.png` | ENDING_CARD on: as floor 20 is beaten, the ending's own card, before anything of endless mode's. Endless mode's card style, no title, his two lines as two paragraphs, GO ON. | Yes. |
| `r2_08e_endless_card_after.png` | After GO ON: endless mode's splash, then its card, as today. | Yes. |

**TALK_CLEAR, how it works:** the banner steps aside while a giver's box is up, and comes back when the box goes. The other way,
holding the box below the banner, was not chosen. The box belongs over the one speaking. Pushed down, it would cover the giver,
and on a short screen it would reach the hero. The banner's line is the quest the giver is giving, which the box says anyway.

**ENDING_CARD:** with it on, the ending is shown on its card only, never also in the message lines. Told once, as before.

**`inBoxes`** in lines.json (false) puts places 2 and 3 back inside the boxes, but only together with TALK_CLEAR. Without it they
stay in the message lines.

## The cityways and descent checks (15 Dec 2026)

**On main 6fc1ba2e,** with none of the story lines' code, each check run once:
- cityways: `CITYWAYS: 22 of 30 steps as the game has them; not: c12_way_open, c12_taken, c17_way_open, c17_taken, c18_way_open,
  c18_taken, c19_way_open, c19_taken`
- descent: `DESCENT: 19 of 26 steps as the game has them; not: f5_stone_hangs, town_up_the_cage, wordsmith_given, f6_boss_dead,
  f6_way_open, f6_taken, f7_not_come_into`

**The standstill.** In the run that stood still on floor 14 (lines on), its last picture shows the gear screen. It opened because
the check's hero found his first word (LIGHTNING). The game offers that word on the gear screen, and the game waits there. The
check never closes it, so nothing moves. A full run with the lines on stood still the same way on floor 12, the word FLEETING
from the Rat King. Floors 14 to 15 alone (`--floor=14 --to=15`):
- lines on: `CITYWAYS: 6 of 6 steps as the game has them`
- lines off: `CITYWAYS: 5 of 6 steps as the game has them; not: c15_taken`

Which run fails where follows which boss drops a word, not the switch.
