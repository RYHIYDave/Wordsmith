# Level 3: can a hero get past the furnace's fire?

**Yes. Four of the six heroes can jump straight past the fire with their swipe move: the Warrior, the Mage, the Warlock and the Tinkerer.**
**Once past, he can walk to the Chained One, kill him, and take the door down, all without the crank gear.** The Ranger and the
Brawler cannot get past.

His question: “How do players get through the wall of fire that blocks the boss arena until the furnace is turned off?”

## What the fire is

In the game the fire is **three tiles of the gateway marked "not walkable"**. Nothing more: there is no body standing in it and
it does no harm. The hero's sight, and the game's "can he see there" test, pass straight through it.

## What each move does at the fire

Tried on floor3v4 and floor3v4_n1. Each try started from the floor tile beside the fire, aimed across it at 35° left, straight
on, and 35° right. The furnace was burning, the gear not taken, and the new furnace hold switched off, as the game is today.

| Hero | Swipe move | Attack (tap) | Hold move |
|------|------------|--------------|-----------|
| Warrior (greatsword) | **CROSSES**: lands 6 tiles on, inside the boss's hall, at every angle tried | stays | stays |
| Mage | **CROSSES**: the warp lands inside the hall | stays | stays |
| Warlock | **CROSSES**: lands inside the hall | stays | stays |
| Tinkerer | **CROSSES**: lands inside the hall | stays | stays |
| Ranger | stays: the roll stops at the fire (0.15 tiles) | stays | stays |
| Brawler | stays: his dash slides and stops at the fire | stays | stays |

**Why some cross.** The crossing moves pick a landing spot up to 6 tiles away. They check only two things there: that the spot is
walkable, and that the hero can see it. They do not check the ground in between. Because sight passes through the fire, a spot
on the hall's side counts as fine.
- The Warrior's leap does this in `hero.gd _begin_lunge`.
- The Mage, Warlock and Tinkerer share `heroes/kit.gd _reach_point`.

The Ranger's roll and the Brawler's moves step along the ground and stop at the first tile they may not stand on.

**Other ways that would move him, from reading the code:**
- **Knock-backs and pulls stay on the walk grid**, so they cannot put him across. This covers every monster's shove
  (`hero.knock`) and the city words' pull (`pulled_to`), and no monster on floor 3 can throw or pull him across.
- **The melds that carry him go step by step** and stop at the fire: the spring and second lunge (`class_melds_rules.gd
  _step_to`) and the high city's rush and dash (`mh_surge.gd`, `mh_cull.gd`).
- **The plain roll for every class is switched off in the game today** (`SwipeHold.on` is off). When it is on, it also goes
  step by step (`roll.gd _end_of`).
- **Not tried:** the Warrior's other weapons (`heroes/warrior_arms.gd`), and words or talents that change the swipe move.

## Once past

Tested with the Warrior on floor3v4. From where he landed:
- the Chained One can be walked to;
- with him dead, the door opens;
- the door can be walked to;
- the armourer's quest was still "asked": the gear was never taken.

The game would then let him go down to floor 4. The new furnace hold, while switched off, would not stop him. With it on, it
would hold the door shut, because the Stoker still has the gear.

In the test the boss was struck dead directly: his chains and his waiting were set aside, and he was hit for his whole life. In
play, the hero walks up to him to start the fight. That walk is possible from the landing spot.

## Picture

`leapt_past_the_fire.png`: the Warrior inside the Chained One's hall after one leap, with the burning gateway behind him on the
right. The boss's name is across the screen because he has just come into the hall.

## How it was run

`godot/scripts/audit/audit_fire.gd`, run on the game as it is on main (6fc1ba2e; the furnace hold, off), once per hero, each
run with its own XDG_DATA_HOME. It needed a temporary `--only=auditfire` route in main.gd, taken out again afterwards.

The lines it printed, one per try (`FIRE <hero> <laying> <move> <angle>: CROSSED or held, from … to …`):
- Warrior: 2 of 24 tries crossed in the run with all angles in a row. Run fresh, one angle at a time, straight on and 35° right
  crossed too.
- Mage: crossed on both layings.
- Warlock: crossed on both layings.
- Tinkerer: crossed on both layings.
- Ranger: 0 of 24 crossed.
- Brawler: 0 of 24 crossed.

In each run only the first swipe moved: the later tries in the same run did not fire. That was the test, not the game. The two
angles re-run fresh both crossed.
