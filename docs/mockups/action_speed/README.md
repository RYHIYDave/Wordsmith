# Action speed: the line on a move's page

For his yes. Card `make-action-cooldown-one-number-for-both`, the Build agent, 29 Nov 2026. Not in the game: the switch
(`godot/scripts/words.gd` `ACTION_SPEED`) is off. Taken from the Godot game at a phone's size with the switch on
(`--only=actionspeed --shots=<dir> --phone=1266x585 --touch=1`): a Ranger of level 20 (Dexterity 14), Swift in front of
his Shot and his Volley. The line is the last under the move's name, on the right.

- `01_shot_no_cooldown.png`: the Shot, a move with no cooldown: “Swift: +24% action speed; its arrow flies 30% faster.”
- `02_volley_cooldown.png`: the Volley, a move with a cooldown: “Swift: +24% action speed.” The same number.
- `03_volley_by_mana.png`: the Volley with the mana switch on: “Swift: +24% action speed: costs 24% less mana.”

The number is the share of the time between uses taken off: 20% at no points of Dexterity, 24% at this Ranger's 14.

Today beside new (a weapon of one blow a second, no gear; the Volley's own wait 5 s):

| Dexterity | Strike today | Strike new | Volley today | Volley new |
|---|---|---|---|---|
| 0 | 0.800 s, “+25% attack speed” | 0.800 s, “+20% action speed” | 4.000 s, “20% shorter cooldown” | 4.000 s, “+20% action speed” |
| 50 | 0.533 s, “+50% attack speed” | 0.533 s, “+33% action speed” | 3.250 s, “35% shorter cooldown” | 3.333 s, “+33% action speed” |
| 100 | 0.404 s, “+70% attack speed” | 0.404 s, “+41% action speed” | 2.642 s, “47% shorter cooldown” | 2.936 s, “+41% action speed” |
