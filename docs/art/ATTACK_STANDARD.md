# The attack standard

How every attack in Wordsmith is drawn, measured and checked. It is rule 9 of "Animations" in the art rulebook
(`docs/art/RULEBOOK.md`) and binds every chat and every helper. Read all of it before you draw, mend, check or send an
attack. Follow it in order. Where it says STOP, stop.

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
4. **A notch over the bar, never on it.** The bar is the strongest blow of its kind already in the game. New work
   clears it by 15% or more.
5. **Effects and the game's answer come second,** and have bars of their own. They go on top of a motion that already
   hits. They never carry one that does not.
6. **A fix never makes a move smaller.** Not for clipping, not for a grip, not for anything (2.5).
7. **Nobody marks their own work.** A checker who did not draw it runs the numbers again and looks at the bare film
   first, arguing that it is weak (sections 5, 7).
8. **He sees it beside its measure.** A figure's first attack comes to him at three strengths in one film, so he picks
   instead of sending it back (4.6, section 8).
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

| Class | What it is | Its measure |
|---|---|---|
| `QUICK` | a hero's quick hit with a swung weapon (sword, axe, mace, flail, scythe) | the Warrior's tap swing |
| `HEAVY` | a hero's heavy blow (a hold move, a finisher, a slam) | the Warrior's warhammer Smash |
| `CAST` | a hero's spell, let go from a staff or a hand | the Mage's Wave |
| `MONSTER` | a monster's heavy blow, the kind with a warning before it | the Foreman's carver's blow |
| `BOSS` | any blow of a boss, a guardian or a named one-of-a-kind enemy | the Foreman's roughing-out smash, third sweep |
| `NEW` | a kind with no measure yet: a thrust (punch, kick, stab, lunge), a shot (bow, gun, cannon, thrown thing), a common monster's light hit, shot or spell | none yet |

A `NEW` kind has no bar, so its first attack sets one. It is drawn at three strengths (4.6) under every other rule
here, the third as far as the body will go; the owner picks one; the picked one's numbers become that kind's bar in
`tools/force_card.mjs` and in the table of 4.2, in the commit that brings the attack in. Never card a thrust or a shot
as `QUICK` to get it through, and never pick a lighter class than the attack is.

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

The beats are what the motion does, not names put on frames. The tool checks that they are honest (the weapon's fastest
step of the whole move must lie inside the strike).

| Beat | What the body does | The hard rule |
|---|---|---|
| READY | Balanced, facing the target dead ahead, the weapon held the natural way (Movement 11). | |
| WIND-UP (READY to TOP) | The weapon goes AWAY from the target first. The body coils: hips turn first, then shoulders; the weight goes onto the back foot; the head stays on the target. | It builds all the way to TOP. A hero's is never held: at most 2 frames in which weapon and chest go nowhere, and a tremble is not movement. A monster's or a boss's may hold only at TOP (below). At least 3 times as long as the strike. |
| TOP | The far end of the wind-up: the weapon as far from the target as it gets. The whole body is a bent bow: one curve from the back foot through the spine to the weapon. | Cover the weapon with your thumb: the body alone must still read as a blow about to land. |
| STRIKE (TOP to CONTACT) | The weight drives off the back foot onto the front. Hips lead, shoulders follow, the arm and wrist come last, so the weapon lags and then whips past. | 1 or 2 frames. The fastest step of the whole move. |
| CONTACT | The weapon is ON the target point, dead ahead, the body at full stretch toward it, the front foot planted (Movement 8). | It is the frame the game lands the hit on, one frame either way. |
| FOLLOW-THROUGH | *Through:* the weapon carries on past the target along the strike's own way and drags the shoulders and the back foot round after it. *Buried:* the weapon stays where it landed while the body sinks onto it, then is heaved free. | Through: never straight back the way it came. Buried: at least 4 frames down (5 for a boss), then a heave over several frames, never from buried to overhead in one. |
| RECOVERY | Slow, back to READY, the weight settling (Movement 1). | At least 6 frames. No step as much as half the strike's fastest. |

**The warning is a pose** (Monsters 4): before it strikes, a monster or a boss holds a wound-up pose for a moment.
That pose is TOP and nothing less: the fullest, most wound pose of the move, the one the card's wind-up travel is
measured to, and he strains while he holds it. Everything before it is motion. A pose held anywhere short of TOP (a
club lifted upright at his side and kept there) is a weak pose held, and fails. Do not change how many frames a live
move has, or the frame its hit lands on, without the main chat's word: the fight's timing hangs on them.

## 4. The force card

**4.1 What it is.** `tools/force_card.mjs` takes the points of the figure, frame by frame, and prints PASS or FAIL for
each row against the bar of the attack's class. It needs nothing but Node.

```
node tools/force_card.mjs --body docs/art/attacks/<figure>/<move>/force.json    part 1 only: the body alone
node tools/force_card.mjs docs/art/attacks/<figure>/<move>/force.json           the whole card
node tools/force_card.mjs --selftest                                              proves the tool itself
node tools/force_card.mjs --bars                                                  prints the bars
```

Only the card's rows count. Numbers of your own choosing (how far the club is over his head, how many pixels of arc)
may be added to a report, and they prove nothing.

**4.2 The bars.** Lengths are shares of the attacker's standing height unless said. A number marked * is read off the
measure; the others are this standard's own floor where the measure gives no number or is itself weak there. The tool is the source
of truth: if this table and `--bars` ever differ, the tool wins and this table is corrected.

*Part 1, the body alone*

| Row | What is measured | QUICK | HEAVY | CAST | MONSTER | BOSS |
|---|---|---|---|---|---|---|
| wind-up travel | the weapon point, straight from READY to TOP | 0.85* | 1.0* | 1.3* | 0.6* | 0.6* |
| wind-up goes away | at TOP the weapon is no nearer the target than at READY | yes | yes | yes | yes | yes |
| strike frames | frames from TOP to CONTACT, at most | 2* | 2* | 2* | 2* | 2* |
| fastest step | the weapon's fastest step of the whole move is inside the strike | yes | yes | | yes | yes |
| wind-up to strike | wind-up frames divided by strike frames, at least | 3 | 3 | 3 | 3 | 3 |
| strike travel | the weapon's path from TOP to CONTACT | 0.85 | 1.0 | | 0.6 | 0.6 |
| reach | at CONTACT, from the weapon to the target point, of the struck one's height, at most | 0.5 | 0.5 | | 0.5 | 0.5 |
| hit on contact | CONTACT is the game's hit frame, one frame either way | yes | yes | | yes | yes |
| follow-through (through) | the weapon's path after CONTACT, on the strike's own way | 0.9* | 0.5 | 0.5 | 0.5 | 0.5 |
| buried (buried) | frames the weapon stays where it landed, at least | 4 | 4 | 4 | 4 | 5 |
| recovery | frames after the follow-through, at least | 6 | 6 | 6 | 6 | 6 |
| the way back is slow | its fastest step, as a share of the strike's fastest, at most | 0.5 | 0.5 | 0.5 | 0.5 | 0.5 |
| held pose | longest run of wind-up frames in which weapon and chest go nowhere, at most (a monster's or a boss's: counted only short of TOP, further than a tenth of his height from where the weapon is at TOP) | 2 | 2 | 2 | 2 | 2 |

For an attack that is new or redrawn, the three travels (wind-up, strike, follow-through) must clear their bars by 15%:
on the bar is `UNDER THE NOTCH`, a fail. A mend of a live attack may sit at the bar. It may never be smaller than what
it replaces. For a `NEW` kind the rows that are the same for every class are judged, and the rest print `SETS THE BAR`.

*Part 2, the show and the game's answer*

| Row | What is measured | QUICK | HEAVY | CAST | MONSTER | BOSS |
|---|---|---|---|---|---|---|
| smear | the smear, trail or arc along the strike, its length | 2.0* | 1.2* | | 0.7* | 0.75* |
| burst | the burst, ring or cracks where it lands, at its widest | 0.6* of the struck one | 1.3* | 1.9* | 0.4* | 1.5* |
| hold | seconds the game holds at the hit | 0.045* | 0.1* | 0.045 | 0.06* | 0.1* |
| kick | the screen's kick, game px | 2.2* | 3.6* | 2.2 | 3.6 | 5* |
| the struck one | rocked (drawn pushed and springing back), game px; or thrown, of its own height | rocked 3 px | thrown 0.2* | rocked 3 px | thrown 0.2 | thrown 0.3* |
| flash | the struck one flashes | yes | yes | yes | yes | yes |

A number under 1.15 times its bar prints `AT THE LINE`. In part 2 that is a warning, not a fail; the checker judges it
beside the measure (section 5, line 9).

**4.3 `force.json`.** One object for an attack, or a list of them (the three strengths, the hits of a combo). Frames
count from 0, at 30 a second. Shortened here:

```json
{
  "move": "EXAMPLE, made-up numbers: a boss's swing, strength 1",
  "class": "BOSS",
  "made": "redrawn",
  "view": "facing you, turned right",
  "points": "from the sculpt: tools/<figure>_force.ts",
  "H": 95, "struckH": 38,
  "gameHitFrame": 19,
  "beats": { "start": 0, "top": 17, "contact": 19, "followEnd": 27, "end": 34 },
  "endsOn": "through",
  "weapon": [[41.0, -52.5], [40.2, -55.1]],
  "chest": [[0.0, -58.0], [-0.6, -58.4]],
  "target": [62.0, -19.0],
  "fx": { "smear": 214, "burst": 160, "hold": 0.1, "kick": 5, "thrown": 12, "flash": true },
  "replaces": { "windupTravel": 0.41, "strikeTravel": 0.7, "followTravel": 0.5, "smear": 1.2, "burst": 0.6, "kick": 5 }
}
```

- `made`: `"new"` (the game has not had it), `"redrawn"` (it takes a live attack's place) or `"mend"` (a live attack
  with a fault put right). `redrawn` and `mend` must carry `replaces`.
- `class`: from 2.3. `NEW` also carries `"kind"` (`"thrust"`, `"shot"` and so on) and `"whose"` (`"hero"` or
  `"enemy"`).
- `beats`: `start` (READY), `top`, `contact`, `followEnd` (the last frame of the follow-through, or the last buried
  frame), `end` (the last frame of the move). `endsOn`: `"through"` or `"buried"`.
- `weapon`, `chest`: one `[x, y]` for every frame of the move. `target`: the point the blow lands on.
- `fx`: lengths in game px, `hold` in seconds; `rocked` in place of `thrown` where the class asks for it. Leave out
  nothing: a number left out counts as 0.
- `exceptions`: only as 2.4 allows.

**4.4 How the points are taken.** These are fixed so that the maker and the checker get the same numbers.

- **The view:** the painted side in which the figure is seen most nearly side-on with its target dead ahead. With eight
  painted sides, the one facing the right of the screen (due east). With four, "facing you, turned right".
- **H, his height:** the first frame of his standing list, in that same view, from the lowest pixel of his feet to the
  top of his skull. Horns, a crest, a hat, hair standing up and anything he carries are left out.
- **The weapon point:** the weapon's tip or the middle of its head. For a fist the knuckles, for a kick the toe, for a
  spell the staff's crystal or the casting hand. The same point in every frame.
- **The chest point:** the middle of his chest.
- **The pixels:** game px, the size the game draws the figure at. If the sheet is baked at another size, convert first.
- **From the code, not by hand.** Where the figure is a sculpt, a script that is committed with the work writes the
  file from the sculpt's own joints, through the same projection that paints it (`"points": "from the sculpt: <the
  script>"`). Typing points by hand is allowed only for a figure with no sculpt, and says so (`"by hand from the
  frames"`).
- **struckH:** the standing height of the figure the blow lands on, as the game draws it (a hero about 38 game px, a
  skeleton about 35).

**4.5 The show and the game's answer.** Start these only when part 1 passes.

- The smear and the burst are measured on the drawn frames: the smear's length on its longest frame, the burst's
  widest reach on its biggest frame. They are pixel art like everything else (Animations 8), in the right colours (cyan
  for a friend, pink and gold for an enemy), and they never hide the hero or a warning (Animations 4).
- The hold, the kick, the throw or rock and the flash are the game's. They are built behind the attack's own switch,
  off until the owner's yes, and their numbers are read from the game: the line of code or the line of the check's log
  that shows them is named in `CHECKS.md`. A number that is only intended counts as 0.

**4.6 Three strengths.** A figure's first attack, and the first attack of a `NEW` kind, is made at three strengths.

- The frames, the beats and the hit's frame are the same in all three. What grows is size.
- **Strength 1** passes the whole card, the notch included. **Strength 2:** wind-up travel, smear, burst and the throw
  (or the rock) each at least a fifth bigger than strength 1. **Strength 3:** each at least a fifth bigger again, as far as the body
  and the screen will go. Where a hard limit of the body stops a step (How art is made 11), the report names the limit,
  and the step grows in the body's turn, the smear and the game's answer.
- Each strength has its own card in the one `force.json`, and each is checked on its own.
- The owner picks one. His pick goes into the figure's brief with its card (each travel divided by its bar). The
  figure's other attacks are then made with each travel at that multiple of its own bar, or more.

## 5. The eye lines

The tool does the arithmetic. These ten lines are what it cannot see. The checker answers each YES or NO and names the
frames it looked at. A doubtful answer is NO.

1. **Bare, moving, at the game's size: the body alone hits hard.** This is the first look, before the card or anything
   the maker wrote is read. A NO here is a FAIL whatever the card says.
2. **The coil.** At TOP the whole body is wound: hips and shoulders turned away from the target, weight on the back
   foot. Not an arm lifted on a standing body.
3. **The wind-up builds all the way.** A hero holds no pose on the way up, trembling included. A monster or a boss
   holds only at TOP, fully wound and straining, and it reads at a glance as a blow about to land (Monsters 4).
4. **The body throws the blow.** In the strike the weight goes from the back foot to the front, hips before shoulders
   before arm. The arm does not swing by itself.
5. **It lands dead ahead.** At CONTACT the weapon is on the target, along the figure's facing, in every painted side.
6. **It is seen from every painted side.** In each side the weapon at TOP is clear of his own outline (not hidden
   behind him, not lying over his head or trunk), and the strike's path and the landing can be seen.
7. **The follow-through drags the body.** Through: shoulders and back foot come round after the weapon. Buried: he sinks
   onto it, then heaves it free over several frames.
8. **Hands and feet.** The weapon stays in the fist, held the natural way, with real wrists (Movement 10 and 11). The
   planted foot does not slide (Movement 8).
9. **Beside its measure, with everything on, at the game's size: not weaker at a glance.**
10. **Wild in his own way** (Animations 3), with the glow's colours right and the hero and every warning in sight.

## 6. The maker's order of work

Do these in order. Do not start a step before the one above it is done.

0. **Read:** this document; the art rulebook's Movement, Hits, Animations and How art is made 11; your measure's row in
   `docs/art/THE_MEASURE.md`, and watch its film.
1. **Plan:** the answers to 2.1 to 2.5 at the top of `docs/art/attacks/<figure>/<move>/CHECKS.md`. For a redraw or a
   mend, card the live attack now and write down its numbers. If a move is not his pick, or a row looks impossible, STOP
   and ask before drawing.
2. **Key poses, bare:** the seven poses of 2.2, in the card's view, at four times the size and at the game's size. Look
   at TOP and at CONTACT with the weapon covered. If the body alone does not read as a blow, pose it again.
3. **The motion, bare:** every frame, no effects. Write `force.json` from the sculpt and run
   `node tools/force_card.mjs --body`. On FAIL the tool prints STOP: make the motion bigger. Do not draw an effect, do
   not touch the game, do not mend a seam. Do not move a beat's label to dodge a row, do not change the class, do not
   edit the tool. Three tries without a PASS: STOP and report the numbers to the main chat.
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
3. **Measure by hand** on `strip_bare.png`: his height, and the weapon point at READY, TOP, CONTACT and the end of the
   follow-through. Work out the wind-up travel, the strike's frames and the follow-through yourself. If any is more
   than a tenth away from the card, the card is void: FAIL.
4. **Check the file is honest:** the class is right for the attack (2.3), the view is the right one (4.4), the beats sit
   where the motion says, every exception was agreed before drawing (2.4), `replaces` is there for a redraw or a mend,
   the numbers of part 2 are in the game's code or log, not only intended.
5. **The eye lines,** all ten, every painted side, with the frames named.
6. **Three strengths:** each strength on its own, and whether each step up is plain at a glance at the game's size.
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

- **A combo.** Each hit has its own card. The last hit of a combo is the biggest of them. The game's holds do not
  chain (at most one in any 0.3 seconds), so a hit that lands inside 0.3 seconds of the hit before it may declare
  `"exceptions": {"hold": "chained"}` without asking.
- **A charge, a rush, a leap that hits.** The gather before it is its wind-up and the stop after it is its recovery.
  The rows its nature makes impossible are declared before drawing, as 2.4 says. `replaces` always applies.
- **A mend of a live attack.** `"made": "mend"`, with `replaces`. It need not clear the notch, and it may not shrink
  anything. If the live attack itself fails its bar, say so in the report: the main chat decides whether it is redrawn.
- **Moves that do not strike** (a dash, a roll, a block, a hurt, a death) have no card. The rulebook's movement rules
  hold for them, and a fix still never makes them smaller.
- **The five measures themselves** (2.3) are not carded again, and they are not changed without his word.

## 11. Failures to learn from

- **A hero's first move, a censer swung on its chain, 18 Dec 2026.** It passed every fault check and reached him. His
  words are at the top of this page. Nobody had measured its force, and nobody had asked him what her moves were.
- **The Guardian's swing, 18 Dec 2026.** Told to make it hit harder, its maker reported each blow at least as big "in
  every measure", with measures of its own choosing ("club's head 34 px over his head"). The checker, looking at the
  body alone: the wind-up only lifted the club upright at his side, 0.30 of his height by the checker's measure, and
  held it there for six frames; his body barely coiled; the club sank to his feet after the hit. A boss's bar for the
  wind-up is 0.6, and that held pose was nowhere near a full one. The slam went from buried to overhead in one frame.
- **A fix that shrank a move, the same day.** A fist crossed the head's outline at the top of the Guardian's wind-up.
  The cure lowered the wind-up to his waist. The fault was gone and so was the blow.
- **The Brawler's punches (live).** Wind-ups of 11 to 13 frames in which the fist barely moves. Long is not big.

## 12. Changing this standard

The bars are the numbers of the measures. They change only with the owner's yes, or when his pick among three
strengths sets the bar of a `NEW` kind. Nobody edits `tools/force_card.mjs` or this page to get an attack through. A
change to either is a change to the art rulebook: this page, the tool and its `--selftest` change together in one
commit, and the commit says whose word it was.
