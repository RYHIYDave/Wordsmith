# TWO HOLDS PUT RIGHT: THE CANNONEER'S GUN, THE ASSASSIN'S DAGGERS (24 December, 19:40)

## Why
The owner this day, of the Gunslinger: "he's not holding his wands like pistols when he's facing front, they're rotated for no reason"; of the
Gladiator: "And his sword is held weird"; for all of them: "Follow the plane on the body so they're facing and interaction forward". Those two are
right now. On Saturday he tries all twelve heroes himself. All the others hold their weapons as one really holds them; these two do not yet.
Read HELPERS.md 27, 32, 33 and 34 first, then docs/art/RULEBOOK.md.

## What stays
EVERYTHING ELSE. He said yes to both figures: bodies, faces, clothes, colours, paint, height, every blow's time, reach and numbers, the big moves, the
barrel, the plain bone mask. Only arms, hands and weapon move, in the lists named here, and what they cover or uncover. In every other list: 0 dots differ
(prove it).

## 1. THE CANNONEER (src/art/heroes6/cannoneer.ts, cannoneer_moves.ts, cannoneer_rig.ts; tools/heroes6_cannoneer_bake.ts and .py, _check.ts)
Today, standing and running, the gun lies ACROSS his belly with its mouth to his left. From in front one sees its long side like a drum, from the
right it stands up like a post, from the left one looks into its mouth.
He held it rightly in December, when the owner picked him:
  git show b9fd5be05bcddd711a33760cf4a1f9d3be828011:docs/mockups/heroes6_idles/cannoneer/cannoneer_powerlifter.png
  git show b9fd5be05bcddd711a33760cf4a1f9d3be828011:docs/mockups/heroes6_idles/cannoneer/cannoneer_idle_frames.png
So again, in today's body and paint: THE BREECH AT HIS RIGHT HIP, the right fist closed round its grip behind it; the left arm across in front, its hand
laid over the barrel just behind the mouth, fingers round it; THE MOUTH FORWARD AND A LITTLE DOWN, in the line he faces (within 15 degrees), the barrel a hand's
breadth beside his right thigh, touching nothing. It weighs as much as a man: his shoulders hang from it, his back leans away from it, and as he
runs it sinks and is caught at every step, a beat after his body.
From in front one looks into the mouth, low before his right thigh; from the right one sees its whole length, mouth forward; from behind the breech and his fist.
Lists: stand, run, town_stand, town_walk, struck_f, struck_b, roll (the gun held to him, its mouth never through his legs), the beginning and the end of stand2, stand3,
tap1 to tap3, hold, big_in, big_end and of everything that begins or ends in the stand. From the stand into the shot: the gun comes up from the hip, no jump.
In "hold" he sets the gun down upright beside him and lets go of it: its breech then needs a broad flat foot that one sees standing on the ground, never two
pegs. If it already has one, leave it.
The kegs on his back lie in their own layer (cannoneer_anew-keg1 to keg3): they must still fit.

## 2. THE ASSASSIN (src/art/heroes6/assassin.ts, assassin_moves.ts; tools/heroes6_assassin_bake.ts, _check.ts, _force.ts)
A killer first: cold, still, few movements. The owner, 18 December: "Both daggers should be held blade down".
Today, standing, both blades stick out to the left and the right like a crab's claws; in the roll they are two level skewers out of his sides; struck, both arms
fly apart.
- STAND: elbows close to his ribs, both forearms forward, the fists before his belt, each no further out than its own hip; the blades straight DOWN out of the
  fists, points a little forward, never outward. From in front: two narrow bright strokes before his thighs, inside his outline or just at its edge.
- RUN: as today (both points down and forward); only what goes outward comes in.
- ROLL: the arms folded before his chest, each blade along its own forearm; nothing stands out of the ball he makes.
- STRUCK: the blow folds him; elbows in, blades down.
- The beginning and the end of every blow come out of and go back to this stand. The blows, the last one held, the knives he juggles: as they are, but where a
  blade at rest points sideways it comes in.
- HIS HEAD: over the mask's brow lies a black patch between mask and hood that reads as a hole or as black hair. There the hood's rim lies on the mask: its own
  dark blue, one line of shade. The mask itself stays to the dot.

## Measure (both), from the solid, for every picture of the lists above
In his own frame (F = where he faces): the weapon's point within 15 degrees of F on the floor (the Assassin's hanging blades: the point no further out than the fist);
each hand at most a hand's breadth outside its hip; the fist closed round the grip (distance 0 to the grip's axis, fingers seen); nothing goes through thigh, belly,
rack or kegs. Write how many pictures were measured and how many break it (0).

## Two steps
1. "TWO HOLDS: STILLS": docs/audit/2026-12-24/two-holds/hold_cannoneer.png and hold_assassin.png: eight sides in one row (front, back, toward, away, side,
   sideL, frontL, backL), rows: stand, run (two pictures), the first tap's first picture and its blow, the roll's middle, struck; four times enlarged, TODAY
   above, NEW below. The Cannoneer's page has December's picture at its top. Then end your turn; I look and answer.
2. "TWO HOLDS: DONE": baked, in the game (switch HEROES6 as it is, `--heroes6=1 --heroes6open=1 --cls=cannoneer|assassin`), each hero's own check clean, one film of
   20 seconds out of the running game, ten seconds each: standing seen from the front, turning round once, running toward and away, three taps, the roll; on a new floor
   in good light (floor 1 or 13) with a few of the new monsters; no buttons, no quest line, no place's name, no numbers over the heads. Under 8 MB.
Two tries at a thing; if it fails twice, stop and tell me. No helper agents, no workflows, no paid generation. Reports are the messages of your commits.
