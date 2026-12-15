# Two monster findings: what each would take

Written 15 Dec 2026 from `main` at 6fc1ba2e (the evening update of 14 Dec 2026). Nothing in the game was changed to write it.
The findings are the launch audit's (`docs/audit/2026-12-13/art-monsters.md` on the branch `audit/art-monsters`).
The art rulebook's rates: standing 10 pictures a second, a monster's walk 16, attacks and moves 30 (`docs/art/RULEBOOK.md`).

---

## 1. The old Brute and the Warden (`old-brute-warden`)

### What is true on main today

The finding is mended for half of the trolls only.

| Monster | Where he stands (as the floors are laid today) | Drawn | Ways he faces |
|---|---|---|---|
| Green troll, the Brute (not a champion) | floors 3, 4 and 5 | the new way (`brute4`, `BRUTE_REDRAW` on) | 4 true paintings |
| His pack leader (figure `chieftain`) | floors 3, 4 and 5 | the new way (`chief4`, `LEADER_REDRAW` on) | 4 true paintings |
| **Red troll** (a champion Brute; figure `guardian`) | **floors 1, 2, 3, 4, 5, 7, 8, 9 and 10** (none on 6) | **the old drawing** | **2 paintings**, mirrored for the other two ways |
| **The Warden** (floor 1's boss) | floor 1 | **the old drawing** | **2 paintings**, mirrored |

`BRUTE_REDRAW` touches only the green troll: the red troll is a different figure, `guardian`, and `act1/brute2.gd` says so
(“the red troll, a champion, is figure "guardian" and is not touched”). Nothing on main redraws the Warden.

The rulebook wants 4 true paintings for a monster and 8 for a boss. Every other boss is 8-sided; the Warden is the one that is not.
On floor 1 a player meets two red trolls and the Warden, and no Brute drawn the new way.

### What is left, and what he would see change

**a. The red troll, redrawn.** In the old art he is “the same beast, a third bigger, in iron” as the green troll
(`src/art/monster_brute.ts`). So he can be made from the new Brute's sculpture: bigger, armoured, red, painted from 4 sides. His
moves (swing, slam, his charge's wind-up, run and stop) are put on the game's own timings, as the Brute's were. He would see the red
troll on 9 floors turn four real ways, and walk and stand as smoothly as the green one.

- How long: the Brute and his leader took one helper about 1 h 40 min (11 Dec, 07:11 to 08:53: sculpt, moves, bake, checks).
  The red troll reuses that body: **about 2 to 3 hours**, then a film for his yes.
- Risks: small. His rules and his blows' timings do not change; only his pictures do. He is drawn only once every list he needs is
  baked (the same guard the Brute has), so a missing list cannot leave him frozen.

**b. The Warden, redrawn with 8 sides.** He has 8 lists of his own (stand, walk, attack, heavy, swing, summon, lockdown, death) and
is the first boss. He would see the first boss turn eight ways, as every other boss does.

- How long: a new boss figure from 8 sides with 6 moves: **about 5 to 7 hours** of a helper, then films for his yes.
- Risks: medium. He is the first boss a new player fights, so how he reads matters most. His moves' wind-ups must stay where the game
  times them (`monster_moves.gd`), or his blows will land before the picture shows them. Bigger picture files.

Both are art he has to see first (pictures first): neither goes live before his yes.

---

## 2. The slow loops (`slow-loops`), floors 1 to 5 first

### One fact that decides the mend

**A walk's rate cannot be changed by itself.** Each monster's walk is played at the rate that keeps its feet from sliding at the
speed it moves (`walkFpsAt` in `src/art/new_mobs3.ts`: the rate is scaled by its pace). Play a walk faster without more pictures
and its feet skate. So a walk is made right by **baking more pictures of the same stride** and playing them at 16. That is a
re-bake, not a redraw: these walks are painted in code from a step's phase (`walkPoses` in `src/art/kit.ts`), so more pictures are
just more points along the same step. Nobody draws anything new.

A stand can be changed by its rate alone (one number in the data, `godot/assets/monsters/lists.json`). The same pictures then
loop a fifth quicker: the monster breathes faster. The better way is to re-bake it with more pictures at 10, so that it keeps its
loop's length.

### The first hour today (floors 1 to 5, as laid)

**Under 10 a second: the choppy ones, what he sees as stutter.**

| Monster | Floors | Today | Right is | Mend |
|---|---|---|---|---|
| Warden (boss) | 1 | stand 12@8, walk 8@10 | 10, 16 | goes with job 1b |
| Red troll | 1–5 | stand 12@8, walk 8@9 | 10, 16 | goes with job 1a |
| Brute (new) | 3–5 | stand 12@8; walk 12@20 (too fast) | 10, 16 | re-bake (its own bake tool) |
| Pack leader (new) | 3–5 | stand 12@8; walk 16@20 (too fast) | 10, 16 | re-bake, with the Brute |
| Chained One (boss) | 3 | walk 8@6.7 | 16 | re-bake the walk |
| Fleshmancer (boss) | 5 | walk 8@8 | 16 | re-bake the walk |
| Lesser fleshmancer (`minifm`, and the breach's `breachfm`) | 4–5 | walk 8@8 | 16 | re-bake the walk |
| Key-flame | 5 | walk 8@8 | 16 | re-bake the walk |
| High Priest | 2–5 | walk 8@9 | 16 | re-bake the walk |

**Off the rule but not choppy (10 to 15, or over 16).** These walks are smooth enough to the eye; they are off only by number.
Walks: Champion 13.3, Marksman 12, Shade 12, Cultist 14, Dagger 13, Key-blade 13, Ossuary Golem 11.6, the breach's dead 12 and
golem 11.6, the cell row's Turnkey 11, the wall climber 14, the Headsman 15, the Amalgamation 10, the Stoker 10, the Boneward 16.5.
Too fast: the cell row's skeleton walk 24, the Cave Bat's stand 20 (the twitchiest stand in the game).
Already right: Skeleton and Bone Archer (stand 10, walk 16).

### The smallest mend that makes the first hour right

**Step 1 (the stutter):** the 7 re-bakes (8 figures: the lesser fleshmancer is two) in the first table that are not in job 1: Brute and Pack leader (stand and walk),
the Chained One, the Fleshmancer, the lesser fleshmancer, the Key-flame and the High Priest (walks).
- What he would see: no stutter left in any monster's stand or walk on floors 1 to 5 (the Warden's and the red troll's once job 1
  is done).
- How long: about 30 to 45 minutes a figure (change its count, bake, bring into Godot, check it in the game): **about 4 to 5 hours**
  for the seven (8 figures), one helper.
- Risks: small. Their moves and blows do not change. More pictures make bigger files (a walk of 8 becomes about 16, on figures
  painted from 4 or 8 sides). The shared walk and stand in `kit.ts` serve many monsters, so the count must be set per figure, not
  changed for all at once.

**Step 2 (by number):** the 17 in the second list (15 walks, the cell row skeleton's walk, the Cave Bat's stand), the same re-bake each: **about 1 to 2 days** of a helper. Worth doing after step 1
and after he has seen it, since few of them read as wrong today.

**Cheapest stopgap (not the mend):** set the stand rates of the Brute, the Pack leader, the red troll and the Warden to 10 in the
data: **15 minutes**. Their stands then loop a fifth quicker. Walks cannot be done this way (their feet would slide).

Every step changes how monsters move on screen, so each needs a short film for his yes before it goes live.

---

## In short

| Job | He would see | Time (one helper) | Risk |
|---|---|---|---|
| 1a Red troll redrawn, 4 sides | the troll of 9 floors turning four ways, smooth | 2–3 h, then his yes | small |
| 1b Warden redrawn, 8 sides | the first boss turning eight ways, like every other boss | 5–7 h, then his yes | medium (the first boss) |
| 2 step 1, the stutter | no choppy stand or walk on floors 1–5 | 4–5 h, then his yes | small |
| 2 step 2, by number | every first-hour loop on the rule | 1–2 days | small |

Our order: 2 step 1 and 1a first (between them, every monster in the first hour stands and walks without a stutter, but the Warden),
then 1b, then 2 step 2.
