# The attack standard

How every attack in Wordsmith is drawn, measured and checked. It is rule 9 of "Animations" in the art rulebook
(`docs/art/RULEBOOK.md`) and binds every chat and every helper. Read all of it before you draw, mend, check or send an
attack. Follow it in order. Where it says STOP, stop.

> **CHANGED BY THE OWNER, 19 Dec 2026: ONE VERSION ONLY.** The Guardian's swing was made at three strengths, each a
> fifth bigger than the one before, and shown to him in one film. His words: “There's is basically no discernible
> different between the three.” Asked whether the rule should change, his pick: “One version only (Recommended)”.
> So: **every attack is made ONCE, as far as the body and the screen will go (what this page called strength 3), and
> he says yes or no.** Nothing is made at three strengths any more: three cost three times the work and gave him no
> real choice. Wherever this page still speaks of three strengths, of strengths 1 and 2, of `--strengths`, of
> `force_1.json` to `force_3.json` or of `three_strengths*.gif`, read it as struck out: there is one `force.json`, one
> card, one bare film. A `NEW` kind's bar is set by the one version he says yes to. In a report's first line write
> `three strengths: no longer made`.

An **attack** is any move in which a figure strikes, shoots or casts at a target: a hero's tap, hold and swipe moves and
each hit of a combo, a monster's attack, a boss's blows, a charge or a leap that hits.

The owner's words, 18 Dec 2026, of a hero's first move that had passed every check it was given: “Where’s the action?
Where’s the weight and force?  This is the weakest linpest hit I’ve ever seen.” Then: “I need a fix, a way to get my
point across when I want something exciting and flashy without having to send these back time after time after time”.
And of this document: “So put that in terms that a Claude agent will understand and do the work correctly so I don't
have to have this conversation again.  Then put it in the rules. Fool proof rules.”

## The short form

1. **The move is his pick.** Nobody invents what a figure's moves are (2.1).
2. **Before drawing:** the real action, the real target, the attack's class, the live blow it is measured against (its
   measure), and what it replaces (section 2).
3. **The body first, bare.** Key poses, then motion, with every effect switched off. `node tools/force_card.mjs --body`
   must say PASS before anything else is drawn (sections 3, 4, 6).
4. **A notch over the bar, never on it.** The bar is the strongest blow of its kind already in the game, measured from
   its own sculpt, not guessed. New work clears it by 15% or more in the three sizes that make a blow: how far the weapon
   travels in the strike, how far it moves in its fastest frame, how far the body goes with it.
5. **Effects and the game's answer come second,** and have bars of their own. They go on top of a motion that already
   hits. They never carry one that does not.
6. **A fix never makes a move smaller.** Not for clipping, not for a grip, not for anything (2.5).
7. **Nobody marks their own work.** A checker who did not draw it runs the numbers again and looks at the bare film
   first, arguing that it is weak (sections 5, 7).
8. **He sees it beside its measure.** In ONE version, made as far as it will go; he says yes or no (4.6, section 8;
   three strengths are no longer made: his pick of 19 Dec 2026, at the top of this page).
9. **A FAIL is never sent on as "close".** Not to the checker, not to the main chat, not to him.

## 1. Why this exists

The rulebook already asked for all of it: weight first (Movement 1), a wind-up and a follow-through on every attack
(Movement 3), a big wind-up and a lightning strike (Movement 9), as far as it will go and a notch too high (Animations
1), the Wave as the measure (Animations 2), a real action with a real target (How art is made 11). Weak attacks still
reached him, for five reasons. Know them, because each is something an agent does without noticing:

- **The maker judged its own force.** It wrote "bigger in every measure" using measures it chose itself.
- **Every check hunted faults.** Clipping, grips and outlines were checked hard, each fix made the move a little
  smaller, and no check asked whether it still hit.
- **Effects were asked to carry the motion.** A freeze, a kick and a flash on a dead swing is still a dead swing. His
  words began “If you added a freeze and a kick and a flash” and ended: it would still look bad.
- **The films came from the drawing tool.** A figure swinging at nothing is a mime.
- **Nothing was ever put beside the strong blows already in the game.** "As big as it can be" was an opinion, and the
  opinion was the maker's.

So force is no longer an opinion. It is numbers taken from the frames, against the numbers of the strongest blows
already in the game, by a tool that anyone can run again, and after that a look by someone who did not draw it.

## 2. Before anything is drawn

Write the answers to 2.1 to 2.5 at the top of the attack's `CHECKS.md` before the first pose.

**2.1 The move is the owner's pick.** What a figure's tap, hold and swipe are comes from his own words (the figure's
brief, or his answer to a question). If it is not written down in his words, STOP: ask the main chat, which asks him by
pop-up. Draw nothing of a move he has not picked.

**2.2 The real action and the real target** (How art is made 11). Name the real thing a real body does (a woodcutter's
overhead chop, a hammer thrower's turn, a batter's swing: never "an attack"). Name the target: what it is, how tall,
where it stands (dead ahead along the figure's facing, at the attack's own reach in the game), and the exact point the
weapon lands on. Then write the seven key poses in words: READY, WIND-UP, TOP, STRIKE, CONTACT, FOLLOW-THROUGH, RECOVERY.

**2.3 Its class and its measure.** Every attack has one class. The class names its measure: a blow that went live
with the owner's yes and is the strongest of its kind in the game (of the Wave he said "Just right (Recommended)", of
the carver's blow “It's so good”). The films, frames and numbers of the measures are `docs/art/THE_MEASURE.md` and
`docs/art/measure/` (made 18 Dec 2026 on the branch `rules/force-measure`). Watch your measure's film before you draw.
The bars are the measures' own numbers, taken from their sculpts by the tool (4.2); their points are kept in
`docs/art/measure/cards/`.

| Class | What it is | Its measure |
|---|---|---|
| `QUICK` | a hero's quick hit with a swung weapon (sword, axe, mace, flail, scythe) | the Warrior's tap swing |
| `HEAVY` | a hero's heavy blow (a hold move, a finisher, a slam) | the Warrior's warhammer Smash |
| `CAST` | a hero's spell, let go from a staff or a hand | the Mage's Wave |
| `MONSTER` | a monster's heavy blow, the kind with a warning before it | the Foreman's carver's blow |
| `BOSS` | any blow of a boss, a guardian or a named one-of-a-kind enemy | the Foreman's roughing-out smash, third sweep |
| `NEW` | a kind with no measure yet: a thrust (punch, kick, stab, lunge), a shot (bow, gun, cannon, thrown thing), a common monster's light hit, shot or spell | none yet |

A `NEW` kind has no bar, so its first attack sets one. It is drawn ONCE (4.6), as far as the body will go, under every
other rule here; when the owner says yes to it, its numbers become that kind's bar in
`tools/force_card.mjs` and in the table of 4.2, in the commit that brings the attack in. Never card a thrust or a shot
as `QUICK` to get it through, and never pick a lighter class than the attack is.

Two kinds of thrust have been measured for reference (`docs/art/measure/cards/reference/`; they are not bars). The
Gladiator's first move, a thrust from behind his shield (the owner's pick on its film, 18 Dec 2026, before force was
being measured: “Yes, make the rest (Recommended)”): the strike's path 0.60, its fastest step 0.45, the body 0.17. The Brawler's three live punches: 0.80 to
1.10, 0.56 to 0.80, 0.14 to 0.37. A thrust's point travels about a third as far as a swung weapon's. That is why a
thrust is never carded as a swing, and why the bar of its kind is his pick among three strengths.

**2.4 Exceptions are agreed before drawing.** If the nature of a move makes a row of the card impossible, say so before
you draw: which row, why, and what carries the force instead. The main chat rules on it in writing or asks the owner.
The ruling goes into `force.json` as `"exceptions": {"<row>": "<why>; agreed by the main chat, <date>"}` and the tool
prints it at the top of the card. An exception found after the drawing is a FAIL, not an exception.

**2.5 What it replaces: never smaller.** If the attack takes the place of a live one (a redraw) or mends one, card the
live one first, the same way, and put its numbers in `"replaces"`. No number of the new one may be smaller. This holds
for every fix made afterwards too. When a rule and the size pull against each other (a fist crosses the head's outline
at the top of the wind-up), keep the size and cure it elsewhere: the angle of the weapon, the order parts are painted
in, the cut of the cloth. If you cannot, STOP and bring both pictures to the main chat. Never lower the wind-up, shorten
the reach or slow the strike to make a fault go away.

## 3. The motion: six beats

The beats are what the motion does, not names put on frames. Nobody picks where TOP is: the tool finds it from the
motion (below), so a beat cannot be moved to dodge a row.

| Beat | What the body does | The hard rule |
|---|---|---|
| READY | Balanced, facing the target dead ahead, the weapon held the natural way (Movement 11). | The wind-up begins on the last frame the weapon is still where it was at the move's start. |
| WIND-UP (READY to TOP) | The weapon is drawn back BEHIND the body, to the side away from the target, never just lifted at its side. The body coils: hips turn first, then shoulders; the weight goes onto the back foot; the head stays on the target. | The weapon travels at least half the figure's height. At least 3 times as long as the strike. A hero's does not stop part-way for more than 2 frames (a tremble is not movement). |
| TOP | The frame the strike sets off from. The whole body is a bent bow: one curve from the back foot through the spine to the weapon. | The weapon is slow here: a wind-up that runs into the strike at speed is counted as strike. Cover the weapon with your thumb: the body alone must still read as a blow about to land. |
| STRIKE (TOP to CONTACT) | The weight drives off the back foot onto the front. Hips lead, shoulders follow, the arm and wrist come last, so the weapon lags and then whips past. | 1 or 2 frames (a boss's may take 4, as its measure does). The fastest step of the whole move. No stutter. Judged by how far the weapon travels in it and by its fastest single frame. |
| CONTACT | The weapon is ON the target point, dead ahead, the body at full stretch toward it, the front foot planted (Movement 8). | It is the frame the game lands the hit on, one frame either way. |
| FOLLOW-THROUGH | *Through:* the weapon carries on at once and drags the shoulders and the back foot round after it. *Buried:* the weapon stays where it landed while the body sinks onto it, then is heaved free. | Through: no frame painted held on the target (the game makes the freeze, not the frames); it carries on a third of its class's strike path before it first stops. Buried: at least 4 frames down (5 for a boss), then a heave over several frames, never from buried to overhead in one. |
| RECOVERY | Slow, back to READY, the weight settling (Movement 1). | Nothing after the hit moves half as fast as the strike's fastest step: no snap back, no one-frame heave. At least 8 frames from CONTACT to the end. |

**How the tool finds TOP and the strike.** Walking back from CONTACT, the strike is the run of the weapon's steps that
are each at least a quarter of its fastest step between READY and CONTACT. TOP is the frame before that run: the frame
the strike sets off from. So the slow first frame of a downswing is wind-up, and the card prints the frames it found.

**The warning is a pose** (Monsters 4): before it strikes, a monster or a boss holds a wound-up pose for a moment.
That pose is TOP and nothing less: the fullest, most wound pose of the move, the one the strike sets off from, and he
strains while he holds it. A weak pose held (a club lifted upright at his side and kept there) fails twice: the strike
that sets off from it is short, so the card's strike rows fail, and eye line 3 fails. Do not change how many frames a
live move has, or the frame its hit lands on, without the main chat's word: the fight's timing hangs on them.

## 4. The force card

**4.1 What it is.** `tools/force_card.mjs` takes the points of the figure, frame by frame, and prints PASS or FAIL for
each row against the bar of the attack's class. It needs nothing but Node.

```
node tools/force_card.mjs --body docs/art/attacks/<figure>/<move>/force.json    part 1 only: the body alone
node tools/force_card.mjs docs/art/attacks/<figure>/<move>/force.json           the whole card
node tools/force_card.mjs --strengths <1.json> <2.json> <3.json>                 three strengths: each a fifth bigger
node tools/force_card.mjs --numbers <force.json>                                 every number, for "replaces"
node tools/force_card.mjs --selftest                                              proves the tool itself
node tools/force_card.mjs --bars                                                  prints the bars
```

Only the card's rows count. Numbers of your own choosing (how far the club is over his head, how many pixels of arc)
may be added to a report, and they prove nothing.

**The bars are measured, not guessed.** The five measures were measured from their own sculpts with this tool
(19 Dec 2026), and so was the swing the owner turned down as weak on 18 Dec 2026. All six sets of points are kept in
`docs/art/measure/cards/`, and `--selftest` proves every time that the five pass and the weak swing fails. Lengths are
shares of the figure's standing height:

| | Warrior's tap | Warhammer Smash | Mage's Wave | Carver's blow | Third sweep | **The swing he turned down** |
|---|---|---|---|---|---|---|
| strike: frames | 2 | 2 | 1 | 1 | 4 | 3, stuttering |
| **the strike's path** | 2.25 | 2.31 | 1.96 | 0.69 | 1.35 | **0.85** |
| **the strike's fastest frame** | 1.69 | 1.29 | 1.96 | 0.69 | 0.46 | **0.42** |
| **the body goes with it** | 0.18 | 0.42 | 0.24 | 0.21 | 0.25 | **0.12** |
| the weapon's path in the wind-up | 0.83 | 3.07 | 2.00 | 1.21 | 0.58 | 0.91 |
| at TOP, the weapon behind the chest | 0.52 | 0.66 | 0.51 | 0.37 | 0.15 | **-0.03** (lifted at her side) |
| after the hit | carries on 1.10 | buried 9 frames | carries on 1.22 | buried 4 frames | buried 11 frames | **held 2 frames, then home** |
| fastest step after the hit, of the strike's | 0.16 | 0.19 | 0.34 | 0.31 | 0.10 | **0.77** |
| its card | PASS | PASS | PASS | PASS | PASS | **FAIL on 8 rows** |

Read the last column against the first: that swing moved its weapon about as far in the wind-up as the Warrior's tap
does. What it lacked was the strike: a third of the distance, a quarter of the speed, with the body standing still.
A wind-up is not force. The strike is.

**4.2 The bars.** Lengths are shares of the figure's standing height unless said. A number marked * is the measure's
own (the table above, rounded down); the others are this standard's own floor, and every measure passes them. The tool
is the source of truth: if this table and `--bars` ever differ, the tool wins and this table is corrected.

*Part 1, the body alone*

| Row | What is measured | QUICK | HEAVY | CAST | MONSTER | BOSS |
|---|---|---|---|---|---|---|
| the wind-up moves the weapon | the weapon's path from READY to TOP, at least | 0.5 | 0.5 | 0.5 | 0.5 | 0.5 |
| wind-up to strike | wind-up frames divided by strike frames, at least | 3 | 3 | 3 | 3 | 3 |
| no stop part-way | longest run of wind-up frames, away from TOP, in which weapon and chest go nowhere, at most | 2 | 2 | 2 | told | told |
| it lands at speed | the weapon's last step before CONTACT is one of the strike's steps, not a creep | yes | yes | yes | yes | yes |
| strike frames | frames from TOP to CONTACT, at most | 2* | 2* | 2 | 2 | 4* |
| **the strike's path** | how far the weapon travels from TOP to CONTACT, along its path | 2.24* | 2.3* | 1.95* | 0.69* | 1.34* |
| **the strike's fastest step** | the furthest the weapon moves in one frame of the strike | 1.69* | 1.29* | 1.95* | 0.69* | 0.46* |
| no stutter | no step inside the strike is under half of both the step before it and the step after it | yes | yes | yes | yes | yes |
| fastest step | the weapon's fastest step of the whole move is inside the strike | yes | yes | yes | yes | yes |
| **the body goes with the blow** | the furthest apart the chest is in any two frames from READY to the frame after CONTACT | 0.17* | 0.41* | 0.23* | 0.21* | 0.24* |
| reach | at CONTACT, from the weapon to the target point, of the struck one's height, at most | 0.5 | 0.5 | | 0.5 | 0.5 |
| hit on contact | CONTACT is the game's hit frame, one frame either way | yes | yes | | yes | yes |
| not painted held (through) | frames after CONTACT the weapon stays on the target, at most | 1 | 1 | 1 | 1 | 1 |
| it carries on (through) | the weapon's path after CONTACT before it first stops: a third of the class's strike path | 0.74 | 0.76 | 0.64 | 0.23 | 0.44 |
| buried (buried) | frames the weapon stays within a tenth of the figure's height of where it landed, at least | 4 | 4 | 4 | 4* | 5 |
| nothing after the hit is fast | the fastest step after CONTACT, as a share of the strike's fastest, at most | 0.5 | 0.5 | 0.5 | 0.5 | 0.5 |
| the blow is given time | frames from CONTACT to the end of the move, at least | 8 | 8 | 8 | 8 | 8 |

**The notch.** For an attack that is new or redrawn, the three sizes in bold (the strike's path, its fastest step, the
body's travel) must clear their bars by 15%: on the bar is `UNDER THE NOTCH`, a fail. A mend of a live attack may sit
at the bar (`AT THE LINE`). It may never be smaller than what it replaces.

**A `NEW` kind.** Only the rows about timing and honesty are judged: wind-up to strike, no stop part-way, it lands at
speed, strike frames, no stutter, fastest step, reach (not for a shot), hit on contact, the blow is given time. Every
size, and what the weapon does after the hit, prints `SETS THE BAR`: a jab snaps back, a stab sticks, a gun kicks.
The three strengths and his pick decide those.

**Told, not judged.** Under part 1 the card also tells: how far behind the chest the weapon is at TOP, how many frames
TOP is held, how far the chest goes toward the target in the strike, and for a monster or a boss any stop part-way
through the wind-up. They are for the checker's eye lines 2 and 3. A weapon that is not behind the body at TOP (0 or
less) has been lifted, not wound.

*Part 2, the show and the game's answer*

| Row | What is measured | QUICK | HEAVY | CAST | MONSTER | BOSS |
|---|---|---|---|---|---|---|
| smear | the smear, trail or arc along the strike, its length | 2.5 | 1.45 | | 0.7 | 0.75 |
| burst | the burst, ring or cracks where it lands, at its widest | 0.6 of the struck one | 1.55 | 2.4 | 0.4 | 1.55 |
| hold | seconds the game holds at the hit | 0.045 | 0.1 | 0.045 | 0.06 | 0.1 |
| kick | the screen's kick | 2.2 | 3.6 | 2.2 | 3.6 | 5 |
| the struck one | rocked (drawn pushed and springing back) or thrown, game px, at least | rocked 3 | thrown 7 | rocked 3 | thrown 7 | thrown 12 |
| flash | the struck one flashes | yes | yes | yes | yes | yes |

The smear and the burst were read off the measures' films by eye (`docs/art/THE_MEASURE.md`); the hold, the kick and
the throw are the game's own numbers at those blows. A row of part 2 has no notch: the checker judges the show beside
the measure (section 5, line 9).

**4.3 `force.json`.** One object for an attack, or a list of them (the hits of a combo). Frames count from 0, at 30 a
second. Shortened here; six whole ones are in `docs/art/measure/cards/`:

```json
{
  "move": "EXAMPLE, made-up numbers: a boss's swing, strength 1",
  "class": "BOSS",
  "made": "redrawn",
  "view": "facing you, turned right (his side `front`)",
  "points": "from the sculpt: tools/<figure>_force.ts",
  "H": 95, "struckH": 31,
  "gameHitFrame": 19,
  "beats": { "start": 0, "contact": 19, "end": 34 },
  "endsOn": "through",
  "weapon": [[41.0, -52.5], [40.2, -55.1]],
  "chest": [[0.0, -58.0], [-0.6, -58.4]],
  "target": [62.0, -19.0],
  "fx": { "smear": 90, "burst": 160, "hold": 0.1, "kick": 5, "thrown": 12, "flash": true },
  "replaces": { "strikePath": 0.9, "strikePeak": 0.38, "bodyRange": 0.1, "windupPath": 0.6, "smear": 0.7, "kick": 3.8 },
  "notes": { "anything": "the tool does not read this: say here where each fact comes from" }
}
```

- `made`: `"new"` (the game has not had it), `"redrawn"` (it takes a live attack's place) or `"mend"` (a live attack
  with a fault put right). `redrawn` and `mend` must carry `replaces`: the live attack's own numbers, from
  `--numbers` on a force.json of the live attack made the same way (handed over as `live_force.json`).
- `class`: from 2.3. `NEW` also carries `"kind"` (`"thrust"`, `"shot"` and so on) and `"whose"` (`"hero"` or
  `"enemy"`).
- `beats`: `start` (READY: the first frame of the move, or of this hit of a combo), `contact` (the frame the game lands
  the hit on), `end` (the last frame of the move). The tool finds the wind-up's first frame and TOP itself (section 3).
  `endsOn`: `"through"` or `"buried"`.
- `weapon`, `chest`: one `[x, y]` for every frame of the move. `target`: the point the blow lands on.
- `fx`: the smear and the burst in the same unit as `H`; `hold` in seconds; the kick as the game gives it; `thrown`
  (or `rocked`) in game px. Leave out nothing: a number left out counts as 0.
- `exceptions`: only as 2.4 allows.

**4.4 How the points are taken.** These are fixed so that the maker and the checker get the same numbers.

- **One unit.** `H`, `struckH`, every point and the target are in the same unit, whatever it is (game px, or the
  picture's px). The card works in shares of `H`, so the size of the picture does not matter. Never mix two.
- **The view** is the view its class's measure was read in, so that like is measured against like. A hero: facing the
  right of the screen, due east. A monster or a boss: facing you, turned right. Say which painted side that is. The
  points come from the sculpt put through that view's own projection, whether or not the game paints the move from
  that side.
- **H, the figure's height:** the first frame of its standing list, the floor under its soles to the top of its skull.
  A helmet's crest, a hat, a hood, horns, hair standing up and anything it carries are left out. (The Warrior is
  30.9 game px, the Mage 29.1, the Foreman 68.)
- **The weapon point:** a blade's point; the middle of the head of a hammer, club, mallet or mace; the middle of a
  flail's ball; for a fist the knuckles, for a kick the toe, for a spell the staff's crystal or the casting hand. The
  same point in every frame.
- **The chest point:** the middle of the chest, half way from the bottom of the ribs to the root of the neck.
- **On the floor, as the game plays it.** `(0, 0)` is the floor point under the figure at the move's first frame, `x`
  to the right of the screen, `y` down it. Where the move's own data carries the figure along (a boss's carry, a
  leap, a lunge), the points include it. The step the game gives every hero's tap alike is left out, as it was for
  the measures.
- **The target:** a real figure standing dead ahead at the attack's own reach in the game (a hero 31 tall, a skeleton
  35), and on it the point of its upright middle line nearest the weapon at CONTACT; or the thing the blow lands on.
- **From the code, not by hand.** Where the figure is a sculpt, a script that is committed with the work writes the
  file from the sculpt's own joints (`"points": "from the sculpt: <the script>"`). `tools/force_points.ts`, which
  took the measures' points, is the pattern to copy. Typing points by hand is allowed only for a figure with no
  sculpt, and says so (`"by hand from the frames"`).
- **struckH:** the standing height of the figure the blow lands on, in the same unit.
- **A hit of a combo** starts where the game starts that hit (its own start in the game's data; if it has none, the
  frame the hit before it landed on). Frames of a lead-in, in which the figure looks or steps in with the weapon
  hanging still, are not wind-up: the tool leaves them out by itself.

**4.5 The show and the game's answer.** Start these only when part 1 passes.

- The smear and the burst are measured on the drawn frames: the smear's length on its longest frame, the burst's
  widest reach on its biggest frame. They are pixel art like everything else (Animations 8), in the right colours (cyan
  for a friend, pink and gold for an enemy), and they never hide the hero or a warning (Animations 4).
- The hold, the kick, the throw or rock and the flash are the game's. They are built behind the attack's own switch,
  off until the owner's yes, and their numbers are read from the game: the line of code or the line of the check's log
  that shows them is named in `CHECKS.md`. A number that is only intended counts as 0.

**4.6 One version (it was: three strengths).** CHANGED BY THE OWNER, 19 Dec 2026 (the top of this page): a figure's
first attack, and the first attack of a `NEW` kind, is made ONCE, at the size this section called strength 3: as far
as the body and the screen will go, so that it looks like too much. It passes the whole card, the notch included.
Where a hard limit of the body stops it (How art is made 11), the report names the limit before drawing, as an
exception (2.4). The bullets below are the OLD rule, kept only so that older reports can be read. They bind nobody.

- The frames, the beats and the hit's frame are the same in all three. What grows is size.
- **Strength 1** passes the whole card, the notch included. **Strength 2:** the strike's path and the body's travel
  each at least a fifth bigger than strength 1's, and with them the smear, the burst and the throw (or the rock).
  **Strength 3:** each at least a fifth bigger again, as far as the body and the screen will go: it should look like
  too much. Where a hard limit of the body stops a step (How art is made 11), the report names the limit before
  drawing, as an exception (2.4).
- Each strength has its own `force.json` (`force_1.json`, `force_2.json`, `force_3.json`); each passes its own card,
  and `node tools/force_card.mjs --strengths force_1.json force_2.json force_3.json` must say PASS.
- The owner picks one. His pick goes into the figure's brief with its card (each of the three sizes divided by its
  bar). The figure's other attacks are then made with each size at that multiple of its own bar, or more.

## 5. The eye lines

The tool does the arithmetic. These ten lines are what it cannot see. The checker answers each YES or NO and names the
frames it looked at. A doubtful answer is NO.

1. **Bare, moving, at the game's size: the body alone hits hard.** This is the first look, before the card or anything
   the maker wrote is read. A NO here is a FAIL whatever the card says.
2. **The coil.** At TOP the whole body is wound: hips and shoulders turned away from the target, weight on the back
   foot, the weapon drawn back behind the body. Not an arm lifted on a standing body, and not a weapon lifted upright
   at its side (the card tells how far behind the chest the weapon is at TOP).
3. **The wind-up builds all the way.** A hero does not stop on the way up, trembling included. A monster or a boss
   holds only its fullest, most wound pose, straining, and it reads at a glance as a blow about to land (Monsters 4).
   A weak pose held is a NO however long the hold.
4. **The body throws the blow.** In the strike the weight goes from the back foot to the front, hips before shoulders
   before arm. The arm does not swing by itself.
5. **It lands dead ahead.** At CONTACT the weapon is on the target, along the figure's facing, in every painted side.
6. **It is seen from every painted side.** In each side the weapon at TOP is clear of his own outline (not hidden
   behind him, not lying over his head or trunk), and the strike's path and the landing can be seen.
7. **The follow-through drags the body.** Through: the weapon carries on the way it was going, it does not bounce
   back the way it came, and shoulders and back foot come round after it. Buried: he sinks onto it, then heaves it free
   over several frames.
8. **Hands and feet.** The weapon stays in the fist, held the natural way, with real wrists (Movement 10 and 11). The
   planted foot does not slide (Movement 8).
9. **Beside its measure, with everything on, at the game's size: not weaker at a glance.**
10. **Wild in his own way** (Animations 3), with the glow's colours right and the hero and every warning in sight.

## 6. The maker's order of work

Do these in order. Do not start a step before the one above it is done.

0. **Read:** this document; the art rulebook's Movement, Hits, Animations and How art is made 11; your measure's row in
   `docs/art/THE_MEASURE.md`, and watch its film.
1. **Plan:** the answers to 2.1 to 2.5 at the top of `docs/art/attacks/<figure>/<move>/CHECKS.md`. For a redraw or a
   mend, card the live attack now: write its `live_force.json` the same way and keep its `--numbers` for `replaces`. If
   a move is not his pick, or a row looks impossible, STOP and ask before drawing.
2. **Key poses, bare:** the seven poses of 2.2, in the card's view, at four times the size and at the game's size. Look
   at TOP and at CONTACT with the weapon covered. If the body alone does not read as a blow, pose it again.
3. **The motion, bare:** every frame, no effects. Write `force.json` from the sculpt and run
   `node tools/force_card.mjs --body`. On FAIL the tool prints STOP: make the motion bigger. Do not draw an effect, do
   not touch the game, do not mend a seam. Do not move `start` or `contact` to dodge a row (CONTACT is the game's hit
   frame), do not pick a weapon point further out than 4.4 says, do not change the class, do not edit the tool. Three
   tries without a PASS: STOP and report the numbers to the main chat.
4. **The bare film:** every painted side, at the game's size and at four times. Bare means the figure's own painted
   frames and nothing else: no smear, trail, arc, after-image, speed line, glow, flash, burst, ring, dust, spark or
   crack; no hold and no kick; the struck figure standing where it stands, not reacting. Watch it at the game's size.
5. **Only now, the show and the game's answer** (4.5). Run the whole card. It must PASS.
6. **Every other rule:** clean bodies and the clipping look, hands, feet, held the natural way, the colours. After
   every fix run the card again. If a number fell, undo the fix and cure the fault another way (2.5).
7. **Hand it over** (below) and stop. Do not write that it hits hard, looks strong or passes on force. You report
   numbers, and YES or NO for what you delivered. The verdict is the checker's.

**What is handed over,** all in `docs/art/attacks/<figure>/<move>/`:

- `force.json`, and `CARD.txt`: the whole output of the tool, unedited. The card is also the first thing in `CHECKS.md`.
  For a redraw or a mend, `live_force.json` too. For three strengths, `force_1.json`, `force_2.json`, `force_3.json`
  and the output of `--strengths` in `CARD.txt`.
- The script that wrote the points, committed with the work.
- `strip_bare.png`: every frame of the card's view in rows, at four times the size, frame numbers on them, the beats
  marked. The checker measures on this.
- `bare.gif`: the bare film of step 4.
- `full.gif`: the attack with everything on, landing on a real struck figure, shot in the game at the phone's size with
  the attack's switch on. Where it cannot yet be shot in the game, a film with the game's answer laid on is a stand-in:
  it says "laid in, not shot in the game" on the film and in the report.
- `beside_measure.gif`: the full film beside its measure's film from `docs/art/measure/`, both at the game's size.
- For three strengths: `three_strengths_bare.gif` and `three_strengths.gif`, the rows marked 1, 2, 3, with "Today"
  above them for a redraw.
- The commit's first line, in this form and nothing else:

```
ATTACK: <figure>, <move>: class <CLASS>; card <PASS|FAIL> (<n> of <m>), the body alone <PASS|FAIL>, at the line <k>, exceptions <e>; replaces: none smaller <YES|NO|a new attack>; bare film <YES|NO>; beside its measure <YES|NO>; three strengths <YES|not a first attack>; full film <shot in the game|laid in>; other rules <PASS|n faults>
```

One attack has one folder and one such line. A commit that carries several attacks has one line for each: the first
is the commit's first line, the others stand right under it. A card that says FAIL is not handed over as finished. If
you are stopped, the line begins `ATTACK STOPPED:` and says at which step and why.

## 7. The checker's work

The checker is a session that did not draw the attack. A chat working alone hands its attack to the main chat for the
check; it does not check itself. The checker's job is to argue that the hit is too weak. It passes only what it cannot
knock down. It works in this order:

1. **The bare film first,** at the game's size, before reading the card, `CHECKS.md` or the commit. Answer eye line 1.
2. **Run the tool yourself** on the delivered `force.json`: `--selftest` first, then the card. Compare with `CARD.txt`.
3. **Measure by hand** on `strip_bare.png`: the figure's height (soles to the top of the skull), and the weapon point
   at TOP (the frame the card names), at CONTACT and at every frame between. Work out the strike's frames, its path
   and its fastest step yourself, and the chest's travel from the wind-up to the hit. If any is more than a tenth away
   from the card, the card is void: FAIL.
4. **Check the file is honest:** the class is right for the attack (2.3), the view is its measure's view and the
   weapon point is the one 4.4 names, `contact` is the game's hit frame and `start` is where the move (or this hit of a
   combo) really starts, every exception was agreed before drawing (2.4), `replaces` holds the live attack's own
   numbers for a redraw or a mend, the numbers of part 2 are in the game's code or log, not only intended.
5. **The eye lines,** all ten, every painted side, with the frames named.
6. **Three strengths:** each strength on its own, `--strengths` run again, and whether each step up is plain at a
   glance at the game's size.
7. **The other rules,** as for any art.

The checker's first line, in this form:

```
ATTACK CHECK: <figure>, <move> at <commit>: bare, the body alone hits hard <YES|NO>; card run again <PASS|FAIL>; my hand measures within a tenth <YES|NO>; eye lines <n> of 10 YES (NO on: <numbers>); three strengths <each passes and each step is plain YES|NO|not a first attack>; other rules <PASS|n faults>; verdict: <HITS HARD AND PASSES|FAILS>
```

The verdict is `HITS HARD AND PASSES` only if every part before it is YES or PASS. The maker does not argue a NO away:
only a changed film changes a verdict.

## 8. The main chat's gate

1. An attack with no check by a session that did not draw it does not go to the owner. Nor does one whose card or check
   says FAIL or NO anywhere.
2. The main chat looks for itself, in the checker's order: the bare film first, then the film beside its measure, at
   the game's size. If it would not bet on his yes, it goes back.
3. What goes to him is one film right above one question: the attack beside its measure, or the three strengths. What the film cannot show is said in words (a film that is laid in, a colour that differs).
4. His pick of a strength is recorded as 4.6 says. The attack's switch stays off until his yes.
5. Before a picked attack goes live it is shot in the game and looked at beside the film he picked from.

## 9. What his words mean

| He says | Do this |
|---|---|
| "exciting", "flashy", "splashy", "big", "wild" | Beat the bar, in part 1 as well as part 2: strength 2 or 3, never a match of the measure. |
| "weak", "limp", "where's the action", "where's the weight" | Part 1 failed. Go back to step 2 of section 6 and make the body's motion bigger. Do not answer with effects. |
| "tone it down" | One strength lower. Never under the bar. |
| "follow the rules" | All of them, this one first. Clean seams on a weak hit is not following the rules. |

## 10. Special cases

- **A combo.** Each hit has its own card, starting where the game starts that hit (4.4). The last hit of a combo is
  the biggest of them. The game's holds do not
  chain (at most one in any 0.3 seconds), so a hit that lands inside 0.3 seconds of the hit before it may declare
  `"exceptions": {"hold": "chained"}` without asking.
- **A charge, a rush, a leap that hits.** The gather before it is its wind-up and the stop after it is its recovery.
  The rows its nature makes impossible are declared before drawing, as 2.4 says. `replaces` always applies. (The
  troll brute's leaping slam, measured for reference: its strike is 5 frames, as long as the leap, with the strike's
  path 2.08 and the body 0.72 of his height. A leap's strike may be as long as the leap; nothing else is excused.)
- **A mend of a live attack.** `"made": "mend"`, with `replaces`. It need not clear the notch, and it may not shrink
  anything. If the live attack itself fails its bar, say so in the report: the main chat decides whether it is redrawn.
- **Moves that do not strike** (a dash, a roll, a block, a hurt, a death) have no card. The rulebook's movement rules
  hold for them, and a fix still never makes them smaller.
- **The five measures themselves** (2.3) are carded: their points are in `docs/art/measure/cards/`, each passes its
  own class's card at the line, and `--selftest` proves it. They are not changed without his word.

## 11. Failures to learn from

- **A hero's first move, a censer swung on its chain, 18 Dec 2026.** It passed every fault check and reached him. His
  words are at the top of this page. Nobody had measured its force, and nobody had asked him what her moves were.
  Measured afterwards (4.1's table): the censer was lifted straight up at her side, not drawn back; the strike took
  3 stuttering frames and travelled 0.85 of her height, where the Warrior's tap travels 2.25 in 2; its fastest frame
  moved 0.42, the tap's 1.69; her chest moved 0.12; it was painted held on the target for 2 frames and then went home
  at three quarters of the strike's own speed. It fails 8 rows of the card.
- **The Guardian's swing, 18 Dec 2026.** Told to make it hit harder, its maker reported each blow at least as big "in
  every measure", with measures of its own choosing ("club's head 34 px over his head"). The checker, looking at the
  body alone: the wind-up only lifted the club upright at his side and held it there for six frames; his body barely
  coiled; the club sank to his feet after the hit. The slam went from buried to overhead in one frame.
- **A fix that shrank a move, the same day.** A fist crossed the head's outline at the top of the Guardian's wind-up.
  The cure lowered the wind-up to his waist. The fault was gone and so was the blow.
- **The Brawler's punches (live).** Wind-ups of 11 to 13 frames in which the fist barely moves. Long is not big.
- **This card's own first bars, 18 Dec 2026.** They were read off films by eye. Measured from the sculpts the next
  night, all five measures FAILED their own cards. A straight line from READY to TOP scored the Smash's great loop
  as small and rewarded a weapon lifted at the side; a follow-through measured as a path counted the way home; the
  heights were a fifth too tall. The weak swing was only a few rows short of the good ones. The card was rebuilt
  that night on the measures' own numbers. A measure is not trusted until it has been tried on a blow he turned down
  and on the blows he approved.

## 12. Changing this standard

The bars are the measures' own numbers, taken from their sculpts by the tool. They change only with the owner's yes,
or when his pick among three strengths sets the bar of a `NEW` kind. Nobody edits `tools/force_card.mjs` or this page
to get an attack through. A change to either is a change to the art rulebook: this page, the tool, the points in
`docs/art/measure/cards/` and the tool's `--selftest` change together in one commit, the commit says whose word it
was, and `--selftest` must still say PASS: the five measures pass, the swing he turned down fails. When he turns down
another attack as weak, its points go into `docs/art/measure/cards/` too, and the card must fail it from then on.
