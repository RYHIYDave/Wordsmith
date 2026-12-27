# NOBODY STUCK

Whoever is set down in the game, out of a bed, a cell, the ground, a mirror, beside another, stands where a body fits and from where a way leads to the hero. One place asks it for all: `free_place.gd`.
`crowd_out_of_bed.jpg`: one of the crowd out of a ward bed of floor 14 (new look), eight pictures of the running game, twice enlarged.

## The three that were named

1. **The crowds out of the ward beds (horde.gd, rabble.gd).** They get up as the Physician's patients do, the same place-finding, the same painted rising in a second. 60 of 60 beds in either look are left behind
   after 5 s (before: 3 of 60). Behind this fault lay a second one: up from the bed they ran straight at their place round the hero because they SAW it, over the next bed, and stood against that. They go straight
   now only where the floor between is free, else by the floor's ways; and one that is held up goes by them for a while. That is so on every floor (tables, low walls).
   The sheet that flies off is not on these beds: they have blankets of their own, and the Physician's strapped sheet is not one of them.
2. **The second one that rises beside the first (foe_meldshigh.gd `bloodharvest`, `revenants`):** a free place in a clear line from the first, never the other side of a wall. `fetch`, which blinks to the
   hero's side, asks the same.
3. **The Warden's prisoners (act1/warden_anew.gd):** no free floor before a cell: the next along the cells; none at all: that prisoner does not come. He has 10 or 11 cells that open, by the look: with up to 7 of them blocked four come, then fewer.

## Every other place where a foe is set down

| where | what it did | now |
|---|---|---|
| monsters.gd `call_up_as` (all that is called up: the bells' tough ones and what the Hush raises, the Crier's, the Foreman's golems, the Glass Queen's reflections, archers of the crowds) | trusted its caller | asks for all of them |
| monsters.gd `summon` (the Warden's dead), fleshmancer.gd `raise_dead`, act1/mistwolf.gd (fog wolves), amalgam.gd (bone mites, the beast), boss_shapes.gd (the choir), practice.gd | whole floor, no way asked | the way asked too |
| monster.gd (those who split) | a body fits | and a way, and in sight of where it fell |
| act1/holds.gd (the strongholds' rifts) | the place in the floor's file | asked as the wave comes |
| act3/reflection.gd (out of the mirrors, floor 18) | set before the glass; at 2 of 17 mirrors that was in a solid | beside it |
| act1/drowned.gd (floor 10) | hops to the water's edge, now and then the far bank | only to an edge he can come from |
| the Princess's swans, the Prince's doubles | their rules carry them at every step | as they were |

**And a net under all of it** (act1/act1.gd `slide`, monster.gd `_go`, keybearers.gd, rabble.gd, monsters.gd `flow_dir`): one that stands in a solid all the same, because a leap, a blink or a shove looked only at the tile under
its middle, and wants to walk, walks out of it to the nearest free floor at its own pace. Before, every step it asked for was refused, for good. (Bosses with a walk of their own, the Headsman and the Unfinished,
have a mend of their own for it already.)

## Proved (check_nobody_stuck.gd: `--only=nobodystuck --floors=1,2,3 --placesanew=0` or `=all`, `--hordes=1`): all twenty floors, today's look and the new one

| what | right | on floors 2, 10 and 18 before |
|---|---|---|
| laid by the floor itself, on free floor | 7473 of 7473 | the same |
| laid in a cell (floor 2), out of it once the hero has been round it | 34 of 34 | the same |
| called up at chance places in walls and things, set down free | 752 of 752 | 0 of 76 |
| called up on open floor, set down free | 1143 of 1143 | 57 of 59 |
| of all those, on their way after 4 s | 1895 of 1895 | 73 of 135 |
| the second one that rises, the first hard by a wall | 1920 of 1920 | 71 of 144 |
| put half into a wall, out of it within 3 s | 322 of 322 | 0 of 20 |
| the crowds, out of every way each floor has, on their way after 5 s | 957 of 957 | |
| floor 14's ward beds, the hero before it: left behind after 5 s | 120 of 120 | 3 of 60 |
| the same, the hero anywhere near (at 6 there is no way to him, nobody is sent) | 114 of 114 | 0 of 60 |
| floor 18's mirrors, and the Glass Queen's | 33 of 33, 24 of 24 | 15 of 17, 12 of 12 |
| the strongholds' rifts | 684 of 684 | |
| the Warden's prisoners, more and more cells blocked | 80 of 80 | |
| the Physician's patients again (as on 26 Dec, `--what=beds`) | 320 of 320 | |

Not counted: crossbowmen, who hold their posts (his pick), and shooters who have the hero in sight and stand to shoot. Four rooms of floor 2 lie behind a word door; who is in them sleeps till he opens it.

How long a hero lives who stands still in the biggest crowd (check_hordes.gd `still`), before and now: floor 14 Warrior 20.7 and 20.5 s, Mage 23.1 and 21.5, Ranger 28.8 and 32.0; floor 9 32.0 and 32.0 (the check stops
there); floor 18 Warrior 28.1 and 28.9, Mage 27.8 and 27.3.

What it costs: the new question one of the crowd asks (is the floor free as far as I see?) takes 0.7 to 1.1 millionths of a second here, the sight asked just before it 13. Not measured on a phone.

Not tried in their own fights, only through the place-finder they all share: those who split, `fetch`, the fog wolves, the bone mites and the beast, the choir, what the Fleshmancer raises, the practice yard. A leap or a blink of a boss
may still end half in a wall for a moment; the net brings him out as he walks on.

## Seen on the way

On floor 14 anew the beds are lower than those the patients were drawn for: they lay and sat a hand's breadth over them. They lie 9 dots lower there now, till their feet are on the floor (act2/patient.gd `LOWER`), the floor's own and
the crowd's; today's look is as it was.
