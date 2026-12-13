# "End run" asks first (END_RUN_ASK, OFF)

The launch audit (13 Dec 2026, phone-ux K): the pause panel's "End run" gives the hero up at one tap, 2 points from "Audio".
With the switch on, the first tap arms it: in place of the controls' table the panel says "Press END RUN again to end this run.
Your Warrior will be lost. The Lexicon and the stash are kept." and the button reads "End run?" in the bad colour, Resume staying the lit one (the safe answer the easy one to hit); the second tap ends the
run; a tap anywhere else, Resume, Esc, back or the panel closing disarms it. A test hero's and the practice room's "Leave" are as before.

- `pause_as_it_is_*.png`: the pause panel today (and with the switch off).
- `armed_*.png`: after the first tap on "End run", switch on.

At 1266x585 (the big iPhone's game size) and 1334x750 (the small iPhone). Turned on by `END_RUN_ASK := true` in
`godot/scripts/minimap.gd`; `--endrunask=1` for a run. Check: `--only=endrunask --endrunask=1`.
