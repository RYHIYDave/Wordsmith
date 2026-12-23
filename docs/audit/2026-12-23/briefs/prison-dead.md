THE PRISON'S DEAD: THE SKELETON AND THE BONE ARCHER ANEW
========================================================
Base: main d5d9bd810. Your branch: art/prison-dead. Behind a switch, DEAD_ANEW (`--deadanew=1`), OFF.

WHY
The owner was shown old and new monsters side by side and says yes to doing floors 1 to 5 next, their monsters with them. The skeleton is the most
common enemy in the game and the FIRST one anybody ever fights; he and the bone archer also go on to walk most later floors, and the Fleshmancer
and the Warden raise him. Both are among the oldest figures we have.

WHAT IS WRONG TODAY (looked at, blow by blow, beside the new monsters)
- They stand upright and move an arm. The new ones throw the whole body in: a lunge, deep knees, cloth flying, a roll at the end.
- They have NO drawing for being struck: they flash and slide.
- Two painted sides, flipped. The owner: "I want all mobs to have 4 real paintings for directions".
- Flat: one tone of lavender with a pink line round it; no light, no shadow on themselves; thin as wire, lost on a dark floor.
- Eight drawings to a walk.

WHAT THEY MUST STAY (the owner's words)
- "I want enemies to look natural. An undead skeleton is plodding and brittle." And: "Skeleton looks better down" (his sword held low).
- Skeleton: big skull of pale bone, a point of hot pink deep in each socket, a jaw that hangs and clacks, ribs, a scrap of teal cloth at the hips,
  a notched rusted sword. Archer: the same bones, a ragged red hood and mantle, a tall bow. Known at a glance from each other and from afar.
- Their size, speed, reach, life, blow times and what they do in a fight: unchanged (you may paint a longer wind-up only within the time they have).

WHAT WE WANT
1. A DEAD MAN OF A TRUE KIND: these were the king's men and the Warden's prisoners. Real bones with thickness: a skull with a brow, cheek and
   teeth, a rib cage one can look into, a pelvis, shoulder blades, long shins, big feet that slap the stone. Rags, a rusted mail collar, one greave,
   a broken shackle with three links on an ankle: little, but it tells who he was. THREE LOOKS each out of the same bones (another skull, other
   rags, a missing forearm, a helmet with a hole), so that a pack is not eight times the same man.
2. PAINTED AS THE SALT WORM IS (HELPERS.md section 9): flat pieces with edges, light from the upper left, his own hard shadow on himself, six or seven
   tones that turn to violet and indigo; old ivory, not lavender paste; hardly any ink; the enemy's one-dot pink edge. He must stand out on a dark
   floor AND on a light one at one times.
3. MOVES WITH THE WHOLE BODY (docs/art/ATTACK_STANDARD.md, and the owner's: "as big and wild and kinetic and weighty as possible. I'd rather it be a
   notch too high than a notch too low"):
   - WALK, at least 14 drawings: one leg falls long and locks, the frame drops onto it, the skull lolls a beat late, the jaw knocks; the other leg is
     dragged. Plodding and brittle.
   - THE SKELETON'S BLOW: he heaves the sword up and back over the shoulder with his whole spine, one foot off the ground, falls forward INTO it, the
     blade bites the floor, his own arm nearly comes off, he hauls it out. A second blow, a wide backhand sweep, so that two of them side by side don't
     move as one.
   - THE ARCHER'S SHOT: rips the arrow from his back, draws until the bow and his ribs bend, one heel up; loosed, the frame rattles, the hood falls
     back.
   - STRUCK (new): three quick drawings and a stagger: the skull spins half round, ribs fly open, he catches himself. Large blows: he goes down on one
     knee or on his back and gets up again.
   - DEATH, two kinds, dealt by chance: he bursts where he was hit, bones go in an arc and clatter, the skull rolls and looks at you a moment before
     the light in it dies; or he simply comes apart from the top down. The bones stay lying as today's corpses do.
   - RISING: out of the floor hand first, and out of a niche in the wall, for whoever raises him.
   - A run to the fight when he first sees the hero: head down, arms trailing.
4. FOUR TRUE SIDES, each really turned, never flipped.

STEP 1, NOW: STILLS. docs/audit/2026-12-23/prison/dead_look.png: for both, TODAY above and NEW below, the four sides at six times, one at twelve times,
the three looks, and at one times in a pack of eight on floor 1 and on floor 6 (the running game's floor). And dead_poses.png: the key drawings of the
skeleton's blow, the shot, struck, the burst (three to five each). One version only.
Report's first line exactly: "THE PRISON'S DEAD: STILLS". Then GO ON WITHOUT WAITING to the motion unless I have written: all moves, baked, in the game
behind the switch, force cards for both blows; film docs/audit/2026-12-23/prison/dead_move.mp4 (30 to 45 s with sound: walk, blows, struck, deaths, a
real fight of a pack on floor 1); the champion, the boneward and the marksman are made of the same bones today: look at them and say what they need.
Budget: together at most 24 MB in memory (one byte a dot with a list of colours), 5 MB on disk; every monster's own numbers and timings byte for byte
as today with the switch off. Report's first line exactly: "THE PRISON'S DEAD: THEY MOVE". Then end your turn.

Where things are: src/art/monster_bones.ts (today's, in the game), src/art/monster_bones3.ts (a mock-up on the heroes' bones, never shown to be right: use
what is good), src/art/bat2_*.ts and tools/godot_bake_bat2.ts (a small monster redrawn in four sides and how it got into Godot), godot/scripts/baked_figure.gd,
godot/assets/monsters/lists.json. The new monsters to stand beside: art/desert-monsters 94631f103 (raider, jackal, giant), their tools and force cards.
