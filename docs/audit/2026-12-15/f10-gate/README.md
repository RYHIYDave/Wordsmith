# Floor 10: a way in to the boss (15 Dec 2026)

**His words, 15 Dec 2026:** “The entrance to the level 10 boss is very abrupt, and it's the only thing that has like a different
arena, I guess, except for maybe the moth. But it needs to have some sort of transition, like door, pathway, something that says
like, hey, you're about to go in and fight a boss.”

**Today:** the boss's ground is a bare muddy clearing. Walking to its middle drops a black curtain for a moment and puts you on the
Drowned Eye's stone. Nothing there says a boss is ahead.

**With the switch on:**
- **The gateway.** At the clearing's far edge stand two of the cult's standing stones, the same stone as the fen's obelisks. A beam
  of the swamp's wet wood is lashed across their tops, and the cult's marks are cut down their faces, burning pink (the enemy's
  colour, nothing cyan).
- **The causeway.** From the gate a wooden causeway in the swamp's own planks runs 13 tiles out over the water. About 3 seconds of
  walking, as wide as the remade walkways.
- **The mist.** The causeway's far end thins away into a bank of mist.
- **The going over.** Only at the causeway's end are you carried over. Instead of the black curtain, the screen goes to the mist's
  own pale colour and back, about a second in all. You come out on the stone's jetty, facing the stone, walking the same way you
  were walking.
- **Coming back.** Coming back off the stone works as today (before the fight or once it's won). You're set down on the causeway
  near its end, facing back toward the gate, and walk home through the gate.
- **What doesn't change.** The middle of the clearing no longer carries you anywhere. Monsters can't follow you onto the causeway,
  just as they can't reach the stone today. The boss's name and line come exactly as today. No new words appear on the screen.

## The pictures (at the phone's size)

| File | What it shows |
|---|---|
| `1_today_the_clearing.png` | Today: the bare clearing, the hero near its middle. |
| `1_today_set_down_on_the_jetty.png` | Today: just after the black curtain, on the stone's jetty. |
| `2_the_gate_as_he_comes_up.png` | Switch on: walking up to the gate (the boss's name comes up across the screen as today when you step into the clearing). |
| `3_on_the_causeway.png` | Switch on: through the gate, out on the causeway, the mist ahead. |
| `4_set_down_on_the_jetty.png` | Switch on: through the mist, on the stone's jetty. |
| `5_going_over_today.png` | Today: the going over, 10 frames a second, from just before the curtain. |
| `5_going_over_switch_on.png` | Switch on: the same, walking into the mist and out onto the jetty. |

## The same on every visit

The floor is laid differently on each visit. The gate and causeway are worked out from each laying's own clearing, so they stand
right at its edge every time. That was checked on all four layings of floor 10 and on an endless level laid on floor 10. Two
small pictures serve them all (the causeway 170x314, the gate 258x154): about a third of a megabyte in memory.

## How to turn it on (for the main chat, after his yes)

`F10_GATE` in `godot/scripts/act1/f10_gate.gd` (`--f10gate=1` for a run). The pictures are painted by `tools/godot_f10_gate.ts`.
The check is `--only=f10gate`.
