# A boss given a fight with a shape: the Cantor's choir

Queue card "Give three bosses a fight with a shape" (card 9 of `docs/gameplay/floors_1_to_10.md`). His pick on 2 Dec 2026 was
"After floors are bigger"; the floors are bigger now and the bosses are tuned and live (`boss_fear.gd`: the Cantor part q of
`docs/gameplay/bosses_and_barrier.md`). On 11 Dec 2026 he asked for everything in the queue to be worked on.

**The Headsman's bell and the Ossuary's cave-ins were cut at his word, 11 Dec 2026**: the Headsman, “Nope, it’s dumb, cut it”; the
Ossuary, “Nope also looks like shit”. Both fights are as they were.

**What "a shape" means here** (card 9; the Stag's wood closing in is the model, and this must not copy it): the ground the fight
is on, or what is round it, changes as the boss's life goes down, so the fight has a beginning, a middle and an end you can see,
and it changes how you fight, not only how hard you are hit.

**His rule for bosses**, said of the Warped Wordsmith on 10 Dec 2026 (`docs/gameplay/bosses/wsboss_tuned.md`): “Make positioning
matter, of you get hit it's your fault but it's very hard to not get hit”. The shape below is built on it: every danger is
marked before it strikes and can be walked out of from where you stand, and the boss's own moves keep coming while you do.
The rulebook's own rules hold: a boss's fight is made long by what he throws, never by more life (since 23 Oct, and 1 Dec 2026);
each phase harder than the last. Rule 3 of the tuning (no blow past three fifths of a whole hero) holds for every new blow: each is
one of the boss's own blows, rolled as his are and capped as his are (`hero.gd _boss_own`), named for the checks
(`fear_move`: "choir").

**Its switch is ON**, at his word, 11 Dec 2026: “Yes, on (Recommended)” (`godot/scripts/boss_shapes.gd`: `CANTOR`;
`--shape_cantor=0` turns it off for a run). With the switch off, the Cantor is exactly as before (the check proves it).

Telegraphs are the enemy's pink burning to gold (art rulebook, Colour 3); nothing here is cyan, for nothing here is a friend.

---

## 1. THE CANTOR: THE CHOIR (floor 8, the Cantor's Gorge; a CASTER)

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

## 2. What the check proves (`--only=shape_cantor`; `check_boss_shapes.gd`)

On floor 8 with the level select's floor test hero:
1. **It triggers**: his life put just under its mark: the choir rises and copies come.
2. **It can be avoided**: the hero out of the copies' reach takes no blow of the shape.
3. **It hurts when not avoided**: the hero standing where it strikes takes its blow (named "choir").
4. **With the switch off, nothing changes**: the same life put under the mark: no choir, the walk grid as it was.
Then a film of the fight for him (`boss_shapes/cantor.mp4`), the good player of the profile run against him, the switch on.
