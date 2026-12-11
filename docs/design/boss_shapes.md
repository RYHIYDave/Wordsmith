# Three bosses given a fight with a shape: the Headsman's bell, the Ossuary's floor, the Cantor's choir

Queue card "Give three bosses a fight with a shape" (card 9 of `docs/gameplay/floors_1_to_10.md`). His pick on 2 Dec 2026 was
"After floors are bigger"; the floors are bigger now and the three bosses are tuned and live (`boss_fear.gd`: the Headsman part j,
the Amalgamation part m, the Cantor part q of `docs/gameplay/bosses_and_barrier.md`). On 11 Dec 2026 he asked for everything in
the queue to be worked on.

**What "a shape" means here** (card 9; the Stag's wood closing in is the model, and these must not copy it): the ground the fight
is on, or what is round it, changes as the boss's life goes down, so the fight has a beginning, a middle and an end you can see,
and it changes how you fight, not only how hard you are hit.

**His rule for bosses**, said of the Warped Wordsmith on 10 Dec 2026 (`docs/gameplay/bosses/wsboss_tuned.md`): “Make positioning
matter, of you get hit it's your fault but it's very hard to not get hit”. Each shape below is built on it: every danger is
marked before it strikes and can be walked out of from where you stand, and the boss's own moves keep coming while you do.
The rulebook's own rules hold: a boss's fight is made long by what he throws, never by more life (since 23 Oct, and 1 Dec 2026);
each phase harder than the last. Rule 3 of the tuning (no blow past three fifths of a whole hero) holds for every new blow: each is
one of the boss's own blows, rolled as his are and capped as his are (`hero.gd _boss_own`), named for the checks
(`fear_move`: "trapdoor", "cave", "choir").

**Nothing here is in the game yet.** Each shape has its own switch, OFF (`godot/scripts/boss_shapes.gd`: `HEADSMAN`, `OSSUARY`,
`CANTOR`; `--shape_headsman=1`, `--shape_ossuary=1`, `--shape_cantor=1` for a run). PICTURES FIRST: each comes to him as a film;
each goes live only on his yes to it. With a switch off, that boss is exactly as today (each check proves it).

Telegraphs are the enemy's pink burning to gold (art rulebook, Colour 3); nothing here is cyan, for nothing here is a friend.

---

## 1. THE HEADSMAN: THE BELL (floor 2, the Headsman's Yard; a QUICK boss)

**Today.** An open yard, 13 by 13 tiles, under the night sky: the scaffold in its middle, the long gallows on its north side,
the great bell in its north-west corner, the gibbet, the stocks. He prowls, lunges, dashes, cuts three times, wheels his axe and
vaults onto a marked spot. The yard does nothing. A good fight is about 34 s.

**The mechanic.** At two thirds of his life THE GREAT BELL TOLLS, and from then it tolls again and again until he falls. The yard
is a hangman's yard: its floor is laid with the gallows' trapdoors (2 by 2 tiles each, on a lattice over the whole yard). Each
toll marks a set of them; a moment later they DROP OPEN, stay open, and slam shut.
- From two thirds of his life: a toll every 6.0 s. Each toll opens one colour of a checkerboard of the doors (half the yard), the
  other colour the next time, so the safe squares swap each toll.
- From one third: a toll every 4.5 s, and two doors in three open (three colours, two of them each toll, turning round), so only a
  third of the yard stands each time, and where it stands moves.
- A door is never opened under him (within his body and half a tile); the gate's tiles and the bell's corner have none.
- Standing on a door as it drops: you fall. Struck once (x1.0 of his blow: about 27% of a whole hero, the size of his lunge, under
  rule 3) and hauled up out of it onto the nearest shut ground, the screen kicked. An open door cannot be walked onto, and a blow
  that throws you stops at its edge, as at a wall.

**How it reads on a phone.** The toll is heard (the bell's own toll, low and long) and seen: a ring of sound rolling out from the
bell across the yard, gold edged with pink, and the screen jolts. At once every door to drop is MARKED: its boards outlined in the
enemy's pink, its hinges and the bolt that holds it glowing gold, the outline closing in as the drop comes, the boards rattling.
Then the boards swing down into the dark and the square is a black hole with a pink rim. Shut doors show nothing at all: the safe
ground is plain yard. The rule is one look: pink squares are where you must not stand.

**What the player does about it.** Steps onto plain ground each toll, while the Headsman keeps coming. The yard breaks his
fight into lanes: his lunge and his wheel push you back, his vault throws you, and where you can go is half or a third of the
yard. You choose where to stand before he chooses where to strike, and you learn the rhythm: the checkerboard swaps, so the
square next to yours is the safe one.

**The numbers** (`boss_shapes.gd` HS):
| | from two thirds | from one third |
|---|---|---|
| a toll every | 6.0 s (the first at once) | 4.5 s (the first at once) |
| doors open | half (two colours, by turns) | two thirds (three colours, two at a time) |
| marked before they drop | 1.0 s | 0.85 s |
| open for | 2.4 s, then shut (0.25 s) | 2.4 s |
| a fall | x1.0 of his blow, hauled out onto shut ground | the same |
Walking out takes at most about 1.5 tiles (a door is 2 by 2): at his pace of 4.6 tiles a second, 0.35 s. The warnings are longer
than his own (0.55 to 0.6 s), as the yard is all round you and he is still at you.

**How it fits his tuning.** His numbers are untouched (life x0.32, his blows x1.2, his waits all but gone). His profile is QUICK:
the yard adds no life and no harder blow, only less ground to dodge him on, more of it as he weakens: each phase harder than the
last, as the rulebook asks. A good player walks off every door; one who stands in the wrong place is struck by the floor itself.
“If you get hit it's your fault but it's very hard to not get hit.”

**Sound.** The bell's toll (for now the Crier's toll, `crier_toll`, the nearest the game has; the sound chat to give the yard's bell
its own), the boards' drop (`slam`), the fall (`ledge_crumble`). **Art.** The doors are drawn as planks of the yard's dark wood
with iron straps and a gold-hot bolt when marked; the hole has a rim of broken boards; drawn in the game's grain, lit from the
upper left (the board edges light on their top-left sides).

---

## 2. THE OSSUARY AMALGAMATION: THE FLOOR GIVES (floor 4, the Ossuary; a GIANT)

**Today.** A great hall of the chapel, about 26 by 24 tiles opened up. The Amalgamation crawls (0.8 tiles a second), fans a dozen
arms over the floor, rains skulls out of the walls, raises arms out of the floor round you, devours what is before it; at 80%, 60%,
40% and 20% of its life a bone beast bursts out of it. Its ground never changes. A good fight is about 77 s.

**The mechanic.** At each fifth of its life (as each bone beast bursts out, 80%, 60%, 40%, 20%), A PART OF THE CHAPEL'S FLOOR
CAVES IN to the bone pit below, and stays caved. Four times; each time the hall's ground is smaller, and by the last it is broken
into islands: a middle round the hall's middle, a bridge three tiles wide out from it to each of the hall's ways in and out
(along the shortest walk over the hall's own floor, round any pillar, so the doors and the way on are never cut off; floor 4's
hall has one way, its gate), and the ground at the bridges' ends.
- First (80%): the hall's four corners.
- Second (60%): the outer band of two opposite sides.
- Third (40%): the outer band of the other two sides.
- Fourth (20%): the middle band between the bridges: what stands is the middle, the bridges, and their ends.
- Each fall is marked first: cracks run over the part, glowing up from below, dust pours, the floor groans; 1.6 s later it drops
  away. Then it is a pit: what was floor gone into the dark, bones far below in the Amalgamation's own pink-gold grave-light.
- Standing on it as it drops: you fall in and are thrown back up onto the nearest solid ground, struck once (x1.0 of its blow:
  about 32% of a whole hero, the size of its fan, under rule 3). Its bone beasts and mites on it fall and are gone, and so does what stood on it (the hall's candle stands and
  the like go down with it, for good). The Amalgamation
  itself, if it is on it, drags itself up onto the nearest ground it can stand on ("We break. We mend.").
- From then the pit is a wall to walking (the walk grid), to everyone; skulls of its rain do not land in it, nor do its floor's arms
  burst out of it.

**How it reads on a phone.** The floor that will go is lit from beneath: a web of cracks in hot pink and gold over the whole part,
spreading as the drop comes, its edge dashed gold, dust falling into it; the screen trembles. The drop is a heavy crash (the screen
kicked hard), a burst of dust and broken flags. After, the pit is plain to see: black, a dull pink deep, its broken lip catching the light, motes of the glow far below.
As it dies its bones pour into the pit and the hall is walked again (the stairwell that opens in its hall stays a stairwell).

**What the player does about it.** Gets off the marked part in time (1.6 s: the giant is slow, the warning long, as its others are
1.2 to 1.3 s) and then fights on less ground. It is a giant: its fan reaches 4.75 tiles, its devour drags you in, its rain covers
the floor round it. With the corners gone you cannot run round the edges; with the sides gone you are in its reach more of the
time; at the end you stand on its island or out on a bridge's end, and choose when to come in to strike and where to run.
“A giant's fight on less and less ground” (card 9).

**The numbers** (`boss_shapes.gd` OSS):
| | |
|---|---|
| when | 80%, 60%, 40%, 20% of its life (as its beasts burst) |
| marked before it falls | 1.6 s |
| a fall | x1.0 of its blow, thrown up onto the nearest solid ground |
| what is left | about 87%, 68%, 44%, 21% of the hall's floor (floor 4's hall: 586 tiles, 121 at the last) |
| bridges | 3 tiles wide (it is 2.2 across), one to each way in or out, along the shortest walk |
| the middle | 5 tiles round the hall's middle never falls |

**How it fits its tuning.** Its numbers are untouched (life x1.07, its blows x2.3, its warnings 1.2 to 1.3 s). Its profile is GIANT:
slow, huge reach, everything warned long. The shape makes the long warnings matter, since there is less room to walk out of them
in, each phase harder than the last, and its life unchanged.

**Sound.** The floor's groan as it is marked (`ledge_crumble`, quiet), its fall (`ledge_crumble` and `slam`, loud). **Art.** The
cracks, the falling flags and dust, the pit and its glow, drawn in the ossuary's stone; lit from the upper left (the pit's far
lip lit, its near wall in shadow).

---

## 3. THE CANTOR: THE CHOIR (floor 8, the Cantor's Gorge; a CASTER)

**Today.** His round of the gorge, about 16 by 14 tiles of open ground in the rock. He strikes with his staff and its echo, shouts
a wave out and back, sends two sound-copies of himself to repeat his last move, brings the rocks down. A good fight is about 52 s.

**The mechanic.** At half his life he calls up HIS CHOIR: four chanters (the cult's own) take their places round the rim of his
ground, on the flat ground at its edge (not up on the rocks), one at each quarter, and sing. While they sing, HIS COPIES COME TWO AT A TIME OUT OF THEIR SONG:
every few seconds two copies of him are torn out of the choir's song beside you, one to either side, and repeat his last move (his
strike, his shout or his rockfall) as his own copies do, at you. The more voices, the oftener: two copies every 12 s divided by the
voices still singing (four: every 3 s; three: 4 s; two: 6 s; one: 12 s).
- A chanter of the choir does not fight; it sings. Its life is 5% of the Cantor's each (about 280 to 360 as his words roll; a few blows). Decided for
  him: first made 3% (about 165 to 215), the four were silenced in about 10 s of the first film, too soon to matter; raised to 5% so the
  choir lasts a little longer. STRUCK DOWN, IT IS
  ONE VOICE LESS (said: "A voice of the choir falls silent: 3 left"). All four silent, the choir's copies stop; his own copies move
  is as today.
- The choir's copies are as his own are: sound, not to be struck; each blow of theirs as his copies' (x0.6 of his roll, x0.5 on top:
  his copies' blows as tuned, part q), named "choir".
- As he dies the choir falls silent and crumples with him.

**How it reads on a phone.** He calls "Sing for me!" and the four come up at the rim in a burst of the enemy's light. Each singer
has a column of song over it (notes and rings rising, pink to gold) while it sings. Each time the choir's copies come, a thread of
song runs from the singers to where each copy stands, and the copy is torn out of it, ringing; then it does what he did last, its
warning drawn as his copies' are today (the strike's ring, the shout's reach). A silenced singer's column goes out.

**What the player does about it.** Chooses. Stay with him and dodge two extra copies every 3 s, or break off, go out to the rim and
strike the singers down (a walk out of his reach, a Lunge, a shot from range), each one making the rest of the fight easier. "The
fight changes from dodging to choosing" (card 9).

**The numbers** (`boss_shapes.gd` CN):
| | |
|---|---|
| when | at half his life |
| the choir | four chanters, at the rim, a quarter round from each other |
| each singer's life | 5% of his (about 280 to 360; decided for him, was 3%) |
| copies | two, every 12 s / the voices still singing; each 3.0 tiles from you, one to either side |
| a copy's blows | as his own copies' (x0.6 of his roll, x0.5): about 4% to 7% of a hero |

**How it fits his tuning.** His numbers are untouched (life x1.1, blows x2, quick waits). His profile is CASTER: much on the floor
at once, read and dodged. The choir puts more on the floor in his second half (each phase harder than the last) and gives the
player a way to take it off again by where he goes. His life is not raised; the singers' life is little, and spent by choice.

**Sound.** The choir's song while it sings (the chanters' own `atkHex` at a hush, as a pulse), the copies torn out (`echo`), a voice
silenced (`echo`, falling). The sound chat to give the choir its own hymn. **Art.** The singers are the cult's chanters as drawn;
their song (notes and rings) and the threads are new, drawn in the game's grain, pink burning to gold.

---

## 4. What each check proves (`--only=shape_headsman`, `shape_ossuary`, `shape_cantor`; `check_boss_shapes.gd`)

For each boss, on his own floor with the level select's floor test hero:
1. **It triggers**: his life put just under its mark: the bell tolls and doors are marked and drop / the floor is marked and caves
   in (its tiles off the walk grid) / the choir rises and copies come.
2. **It can be avoided**: the hero standing on safe ground (a shut door's square, ground that stays, out of the copies' reach) takes
   no blow of the shape.
3. **It hurts when not avoided**: the hero standing where it strikes takes its blow (named "trapdoor", "cave", "choir"), and is
   thrown out of the hole / up onto solid ground.
4. **With the switch off, nothing changes**: the same life put under the mark: no toll, no door, no cave, no choir, the walk grid as
   it was.
Then a film of each fight for him (`boss_shapes/<boss>.mp4`), the good player of the profile run against him, the switch on.
