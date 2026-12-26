# In his belly, the swamp eye's eye strikes: CHECKS

**The card** (`CARD.txt`, the whole output, unedited; `node tools/force_card.mjs force_flesh.json force_stone.json force_wood.json`): the three blows of the film the owner is shown: into his
own flesh, onto a piece of the platform, into the wagon. PASS, 20 of 20 each; the body alone PASS; at the line 0.

| | flesh | stone | wood | the bar |
|---|---|---|---|---|
| the strike's path, of his height | 1.75 | 1.73 | 1.75 | 1.34 |
| its fastest step | 0.68 | 0.59 | 0.58 | 0.46 |
| the body with it | 0.81 | 0.81 | 0.86 | 0.24 |
| the strike, pictures | 3 | 4 | 4 | 4 |
| the blur behind it | 0.95 | 0.90 | 0.88 | 0.75 |
| the burst where it lands | 2.34 | 2.48 | 2.48 | 1.55 |

Second look: the main chat, 25 December 2026, 23:30 Eastern: passes. (Whoever drew it had run the card alone; the main chat then looked, on the owner's films, half a second by half a second at the phone's size: wound up where one sees it,
it lands in one picture, stays where it landed, leaves an opening one understands; the marks are there before the blow.)

## 2.1 to 2.5, the plan

**2.1 The move.** Number 6's own (`he_fights.mp4`, 72 to 88 s): in his belly the eye hangs from the roof on its tongue, swings once round the hall, ends over the hero and comes down where he
stands; it is stuck, and is struck. Its times and reach are number 6's and unchanged (`godot/scripts/act1/eye_belly.gd` CLAPPER, EYE: swings 1.9 s, aims 0.46, strikes 0.16, stuck 2.0 in flesh and
on stone, 3.0 in wood; within 1.45 tiles). Changed in the rules: who is struck is thrown off his place by 1.4 tiles in 0.25 s, as by the same eye on the stone (number 6 threw nobody here); and
his flesh swells up round the pieces of the platform (`RAMP`), so that they lie sunk in it.

**2.2 The real action and the target.** A wrecking ball on a rope as thick as a man: drawn off to one side and up, the rope gathered in a loop under it, then over the top and down.
- READY: it hangs over the hero. WIND-UP: off to one side and up under the roof, the tongue in a loop. TOP: there it trembles, the dark growing on the floor where it will land.
- STRIKE: up and over, and down past the place onto it: 4 pictures or fewer. CONTACT: into his own flesh to its lids, a fold of it running out through his whole floor; on a piece of the platform the
  setts break up round it; in the wagon the boards. BURIED: he pulls three times (four in wood), the tongue taut from his gullet. RECOVERY: it comes out with some of him, and hangs again.

**2.3 Its class and its measure.** `BOSS`: the Foreman's roughing-out smash, third sweep.

**2.4 Exceptions.** None. (The chest of the card is the middle of his tongue: the hero is inside him, no other part of his body strikes.)

**2.5 What it replaces.** Nothing in the players' game: number 6 was only ever shown to the owner in a film. (`made`: `new`.)

## Where its numbers are taken

- The weapon is the middle of his eye, picture by picture from the game's own tells (`tools/eye6/belly_force.py` on the film's `tells.jsonl`). H as for the same eye on the stone: 302.9 dots.
- The burst: how far what flies up is spread, across, at its widest in the first twelve pictures after the hit. The hold 0.1 s, the kick 17: `eye_feast_boss.gd`.

## Since the first film (25 December 2026)

The owner: "I want the laser to also be an option in the belly, and I don’t understand the wave that goes through the whole belly"; of the wave, shown alone: "Take it out (Recommended)". The clench
is gone from the rules, the picture and the sounds. The eye does three things each time it comes down, two blows and one laser, in an order that changes; the laser has its own card:
`../belly_laser/`. The blow itself is as it was: the two of the second film, into flesh and onto stone, run again, PASS, 20 of 20 each, the body alone PASS, at the line 0. The blow into the wagon
was not filmed again; its card is the first film's.

## Not run

`check_eye_edges.gd` does not go into his belly.
