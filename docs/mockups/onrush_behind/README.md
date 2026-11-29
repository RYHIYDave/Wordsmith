# Onrush behind a move: the new text, and the numbers

For his yes. Card `change-onrush-behind-action-speed-per-might`, the Build agent, 29 Nov 2026. Not in the game: the switch
(`godot/scripts/melds52.gd` `ONRUSH_QUICK`) is off. His words: “Onrush, behind: On use, gain Speed Burst and Might.  While
affected by Speed Burst, gain 3% action speed per stack of Might.” The design: `docs/gameplay/onrush_behind.md`.

- `01_strike_of_the_onrush.png`: taken from the Godot game at a phone's size with the switch on (`--only=onrushbehind
  --shots=<dir> --phone=1266x585 --touch=1`): a Warrior of level 20, Onrush behind his Strike, the ATTACKS page, the rune
  pressed in its slot. Its card, top left, over the game: the move's name, STRIKE OF THE ONRUSH, and under it the new line:
  “of the Onrush: On use, gain Speed Burst. On hit, gain Might. While affected by Speed Burst, gain 3% action speed per stack
  of Might.”

Where the line is read: on a phone the page has room under the move's name for Power's line and Swiftness's and no more, so
the meld's own line is on the rune's card (press the rune). That is so today too, with today's text; this card changes only
the words.

The time between uses with Speed Burst on him, from the check (`ONRUSHBEHIND TABLE`; no attribute points, a weapon of one
blow a second; the Ranger's Volley waits 5 s; Swift in front is 20% action speed):

| Stacks of Might | Strike | Volley | Strike, Swift in front | Volley, Swift in front |
|---|---|---|---|---|
| 0 | 1.00 s | 5.00 s | 0.80 s | 4.00 s |
| 1 | 0.97 s | 4.85 s | 0.78 s | 3.88 s |
| 3 | 0.91 s | 4.55 s | 0.73 s | 3.64 s |
| 5 | 0.85 s | 4.25 s | 0.68 s | 3.40 s |

Without Speed Burst, or without Might, every number is the top row's. It is every move of his, not only the one Onrush is
behind. With the mana switch on, a move that costs mana costs that share less in place of its wait (5 stacks: 15% less).

The table is with Speed Burst on him the whole time. A Speed Burst lasts 3 seconds from a use; if it ends part-way through a
wait, the rest of the wait runs at the plain pace (the Volley at 5 stacks with one burst of 3 seconds: 4.47 s, not 4.25 s).
