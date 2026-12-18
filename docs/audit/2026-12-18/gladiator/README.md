# The Gladiator's base kit, a stand-in (18 Dec 2026)

Branch `build/gladiator-kit` (stacked on `build/necromancer-kit`). He is OFF: nothing of him is in the game until his switch is on
(`--gladiator=1`). Only the base with sword and shield is built; the three picks are not. These pictures are of a STAND-IN: his body
is the Warrior's pictures (his approved look is not wired in), and the crowd's favour is a thin cyan bar drawn over his life bar.
Floor 11, phone screen. Made by `--only=gladiatorpics`.

| Picture | What it shows |
| --- | --- |
| `gl_1_thrust.jpg` | TAP: a thrust; the favour a third full. |
| `gl_2_stylish.jpg` | A sidestep, then a thrust: a stylish hit (cyan motes), three times the favour. |
| `gl_3_full.jpg` | The favour full (the bar pulsing). |
| `gl_4_finisher.jpg` | HOLD with the favour full: the finisher, every enemy within 2 tiles struck. |

## Every number, and where it came from

| What | Number | Taken from |
| --- | --- | --- |
| First attributes | Str 14, Dex 8, Int 6 | the Warrior (none of his were asked: for him to settle) |
| First weapon | a greatsword | the Warrior (his stand-in body holds it) |
| Gladius thrust (tap) | 100%, reach 1.7, wind-up 0.333 s, follow 0.3 s | the Warrior's Strike |
| How narrow the thrust is | only what is within about 45 degrees of straight ahead | none near: the plainest |
| The favour: full at | 30 | the Warlock's pact |
| A hit of the thrust | 1 | the Warlock's pact (1 a hit) |
| A stylish hit | 3 (for now: landed within 1 s after a sidestep) | none near: a question for him |
| Does it drain | no | the pact drains only in the demon |
| The finisher (hold, full) | every enemy within 2 tiles, 180%; wind-up 0.633 s, follow 0.4 s; no wait, no mana (the favour is its price) | the Warhammer's Quake (reach and timing); the Brawler's Jumping Uppercut (180%) |
| The hold not full | nothing, nothing spent, "Not yet" | the dispatcher's way for the others |
| Sidestep (swipe) | 3 tiles in 0.3 s, nothing touching him the first 0.22 s, wait 1.5 s | the plain roll (roll.gd) |

## Questions for him

1. What should count as a "stylish" hit? For now it is a hit landed within a second after a sidestep. Others that could count: a hit
   on an enemy that is attacking him (a counter), a kill, a hit right after blocking with the shield, many hits without being struck.
2. How should sword and shield, single sword and two swords differ? One way to start: sword and shield blocks (a hold-to-block,
   and a counter after a block is stylish); one sword reaches further and thrusts harder; two swords strike twice as often for less
   each and fill the favour faster.
3. How big should the finisher be, and should it look different with each pick?
4. Should the favour drain when he stops fighting?
