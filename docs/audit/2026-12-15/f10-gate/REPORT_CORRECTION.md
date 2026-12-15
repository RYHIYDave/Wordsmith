# A correction to the report in fff15ebb (for the dispatcher)

That commit's body says I "looked at first" doors.gd's boss doors and city_gate.gd's framed walk. In fact I found them by name
only and did not read them before building. I have read them since:

- doors.gd `_intro`, floors 1 to 5: the boss room's own gate drops shut behind the hero, then the boss says his line and his name
  comes up across the screen (and the Unfinished's own opening in place of it where his switch is on).
- city_gate.gd moment 1: the portcullis drops behind him with a jolt and settles, his hands off him for about a second.

So the game's language for "a boss ahead" is a gate in the world, and then the line and the name. Floor 10's switch keeps the line
and the name as today (stone.gd's meeting on entering the clearing) and adds the gateway and the causeway. It does NOT close
anything behind him: nothing drops or seals. If that language should be matched too, the nearest fit would be the gateway's marks
flaring as he passes through it. That is not built, and it would be his to see first.

The rest of the report in fff15ebb's body stands as written.
