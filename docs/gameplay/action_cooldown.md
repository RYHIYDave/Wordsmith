# One number for “faster to use again” (Swift)

Design card `make-action-cooldown-one-number-for-both`, 29 Nov 2026. A design and the choices left for
him; no game code is changed here. Nothing below is in the game until he has answered and Build has
built it.

## His words

In the dispatcher's chat, 29 Nov 2026, by 16:12 (his clock), while correcting the meld Onrush:

> “lets make faster to use again a single descriptor that affects cooldown and attack speed equally.  something like "action cooldown".  so lets say SWIFT has 20% action cooldown.”

Asked by pop-up whether the two should become one number so that the description is always true, his
pick, 29 Nov 2026, by 16:14 (his clock): “Yes, one number for both (Recommended)”.

Later the same day, in his own correction of Onrush in front (as the dispatcher passed it on to this
card):

> “okay so Onrush, in front: Increased Damage and AOE, increased action speed.  50% increased damage if affected by Speed Burst.  Attacks dash through enemies, pushing them aside.”

So he has used two names for the one thing, “action cooldown” and “action speed”, and in a meld's
description he gives the base word's effect with no number (“increased action speed”); the number is
on the base rune.

## 1. What the game does today

All of it is read from the Godot game's code (folder `godot/`).

### Swift in front of a move (`godot/scripts/words.gd`, function `resolve`, the block `if has.call(front, "swift")`)

| The move | What Swift in front does today | Its line on the move's page |
|---|---|---|
| has a cooldown (Whirlwind, Volley, every evade...) | cooldown shorter by 20% + 0.3% for each point, 60% at most | “Swift: 26% shorter cooldown.” |
| has no cooldown (Strike, Shot, Wave, the punches...) | attack speed +25% + 0.5% for each point, no most | “Swift: +35% attack speed.” |
| has a cooldown, the mana switch on | the wait is a fixed moment (0.5 s; an evade 0.3 s); its mana cost is less by the cooldown's figure instead | “Swift: costs 26% less mana.” |
| sends something that flies (an arrow, a wave, a thrown axe) | it flies 30% faster, always, growing with nothing | nothing: the page does not say it |

- “Each point” is a point of the attribute Swift grows with: Dexterity; inside a meld, the meld's own
  attribute (Onrush: Dexterity; Gale, Blur: Strength; Tailwind: Intelligence). Points count in full up
  to 50 and for less and less after (`eff_attr`: 100 points count as 90.5, 200 as 141.6), with no cap,
  as he asked on 22 Nov 2026 (“I don't like a cap”).
- A meld made with Swift does Swift's work whole (26 words: 25 melds and Swift II). Swift's figure is
  not weakened inside a meld and not made bigger by rank; SWIFT II puts a further 15% on top
  (`godot/scripts/melds52.gd`, `_rank`, `"swift2"`: cooldown x 0.85, or attack speed x 1.15).
- At no points the two are already the same thing: 20% less time between uses is +25% speed. They
  drift apart as the attribute grows:

| Points | Cooldown shorter by | Swings: speed | Swings: time between them shorter by |
|---|---|---|---|
| 0 | 20% | +25% | 20% |
| 20 | 26% | +35% | 25.9% |
| 50 | 35% | +50% | 33.3% |
| 100 | 47.2% | +70.3% | 41.3% |
| 200 | 60% (the most) | +95.8% | 48.9% |

  (He was told “at 100 points the cooldown 50% shorter, the swings only 43% sooner”: that was before
  counting that points past 50 count for less. The true figures at 100 points are 47% and 41%. The
  point stands: they drift apart.)

### How a move's time between uses is worked out

- **An attack with no cooldown.** Blows a second = the weapon's speed x (1 + gear's Attack Speed +
  0.5% for each point of Dexterity) (`godot/scripts/loot.gd`, `derive`), then Swift in front faster,
  Heavy in front 1.25 times slower, Swift II (`words.gd` `resolve`). In the fight
  (`godot/scripts/hero.gd` `rate`, `attack_pace`; the other heroes `godot/scripts/heroes/kit.gd`
  `_use_basic`): never fewer than 0.3 blows a second, then times the frenzy, Red Mist, the
  Half-Carved Hand, Fervor and the melds' own; slower while chilled. There is no most. (The Brawler's
  moves are played between half and twice his weapon's pace: `heroes/brawler.gd` `_pace`.)
- **A move with a cooldown.** Its wait = its own cooldown x (1 - cooldown recovery) x Swift's cut x
  Heavy's 1.25 x Swift II's 0.85 (`words.gd` `resolve`). Cooldown recovery is gear's, plus 0.25% for
  each point of Intelligence, plus a share of gear's mana, 60% at most (`loot.gd` `derive`). So the
  shortest wait today is 16% of the move's own (both at their most). The wait then runs down faster
  with the frenzy and Red Mist, slower under a monster's Stilling (`hero.gd` `cd_pace`).
- **With the mana switch on,** a move with a cooldown costs mana instead; cooldown recovery and Swift
  make it cheaper by the same figures.

### Everything else that makes a move come sooner, and what “action speed / action cooldown” would name

| Thing | What it does today | Under the new name? |
|---|---|---|
| **Swift in front**, **Swift II**, the **25 melds made with Swift** | above | **Yes: this is the thing he named.** |
| Heavy in front | “25% slower”: 25% more time between uses, the same for a cooldown and for swings | No change needed: it is already one number for both. It is the mirror of Swift (see 4). |
| Frenzied in front (“each use makes the next 8% faster, up to 5 times”) | swings and every cooldown alike, 8% faster a stack | Keeps its own name and numbers. Already one number for both. |
| Red Mist (Warrior's tree) | built into the frenzy's pace: swings and cooldowns | Keeps its name. Reads oddly: its card says only “you swing 8% faster”. |
| Half-Carved Hand (unique), Fervor (meld), Bloodlust (Warlock), Juggernaut (meld) | attacks only | Keep “attack faster”: they are not both. |
| Gear's Attack Speed; Dexterity's 0.5% a point | attacks with no cooldown only | Keep the name Attack Speed. |
| Gear's Cooldown Recovery; Intelligence's 0.25% a point; mana as recovery | moves with a cooldown only (mana cost with the switch on) | Keep the name Cooldown Recovery. |
| Swift burned into gear | Attack Speed on weapon, gloves, ring, amulet; Dodge (once Cooldown Recovery) on off hand, helm, chest, belt; Movement Speed on boots | Keeps: gear has the two stats apart. Reads a little oddly beside a Swift rune that is one number; a later card if he wants gear to follow. |
| Reaping's souls, Headlong, Footwork, Light Feet, the Swift melds' own twists (“each time it heals you, its cooldown shortens a little more”...) | take time off a wait, or end it | Keep: they are events, not a standing number. |
| Swift behind (“of Swiftness”) | faster on his feet and more dodge for 3 s | Not this: it is movement. His “Speed Burst”. |
| Swift on a monster | 1.35 times the pace, its waits 30% shorter | Keeps its own numbers and its text, “Moves and attacks faster.” |
| A monster's chill, Stilling | slow his attacks, his cooldowns | Keep. |

## 2. The rule

**One number for Swift in front. The time between uses of that attack is that much shorter, whether
that time is a cooldown or the time between swings.** At no points it is 20% less time, which is the
same thing as 25% more speed. Swift has that. A meld with Swift in it has Swift's whole number. Swift
II has it half as strong again (30% less time, +43.75% speed, at no points).

### The real choice: how it grows with the attribute

One formula for both must move one of the two from today. Time between uses shorter by, at 0, 20, 50,
100 and 200 points (in brackets, the same thing as speed):

| Points | Today, cooldowns | Today, swings | (a) the cooldown's growth for both | (b) the attack speed's growth for both | (c) in between |
|---|---|---|---|---|---|
| 0 | 20% | 20% (+25%) | 20% (+25%) | 20% (+25%) | 20% (+25%) |
| 20 | 26% | 25.9% (+35%) | 26% (+35.1%) | 25.9% (+35%) | 25% (+33.3%) |
| 50 | 35% | 33.3% (+50%) | 35% (+53.8%) | 33.3% (+50%) | 32.5% (+48.1%) |
| 100 | 47.2% | 41.3% (+70.3%) | 47.2% (+89.3%) | 41.3% (+70.3%) | 42.6% (+74.3%) |
| 200 | 60% | 48.9% (+95.8%) | 60% (+150%) | 48.9% (+95.8%) | 55.4% (+124.3%) |

The formulas: (a) 20% less time + 0.3% a point, 60% at most; (b) +25% speed + 0.5% a point, no most;
(c) 20% less time + 0.25% a point, 60% at most.

What it means in play (Volley's own wait is 5 s; a weapon of one blow a second):

| At 100 points | Volley's wait | Blows a second |
|---|---|---|
| Today | 2.64 s | 1.70 |
| (a) | 2.64 s | 1.89 |
| (b) | 2.94 s | 1.70 |
| (c) | 2.87 s | 1.74 |

- **(a)** Cooldowns as today. Quick attacks get faster than today at high points: 11% more blows at
  100 points, 28% more at 200. The quick attack is every hero's main damage, and it is the heroes built
  on Dexterity (the Ranger, the Brawler, the Tinkerer) who gain, on top of Dexterity's own attack
  speed. That undoes some of the evening-out of 22 Nov 2026. It needs its 60% cap.
- **(b)** Quick attacks exactly as today, so the damage balance checked on 22 Nov holds. Cooldown moves
  of a high-Dexterity hero wait a little longer than today: nothing to speak of up to 50 points (33.3%
  against 35%), about a tenth longer at 100 points (Volley 2.94 s against 2.64 s). It needs no cap at
  all: because points past 50 count for less, it slows down by itself (even 1000 points give only
  about 63% less time). With the mana switch on, mana costs fall a little less than today at high
  points, by the same figures.
- **(c)** A little of both: quick attacks 2% faster than today at 100 points and 14% faster at 200;
  cooldowns a little longer than today. Keeps the 60% cap.

**My pick: (b).** No attack gets stronger than today, nothing needs a cap (his word of 22 Nov 2026:
“I don't like a cap”), and at the points most heroes have it is the same as today to within two in a
hundred. As “action speed” it is also the simplest thing to say: +25%, and half a percent more for
each point.

**Swift II** under the rule: the same number half as strong again. Built as “a further 15% speed” for
both kinds of move, it is 30.4% less time at no points; today it is 32% on a cooldown and 30.4% on
swings. So a cooldown under Swift II is about 2% longer than today, and swings are as today.

**Swift and Heavy together (the meld Charge, “no slower to use”):** still exactly true at no points
(25% faster, 25% slower), and a little faster than that as its attribute grows, as today.

## 3. The mana switch, and what flies

- **Mana.** With the switch on, a move that would wait is held back by its mana, not by a clock. The
  one number comes off its mana cost, as today: 20% less time between uses becomes 20% less mana. That
  keeps the description true where it matters: with mana coming back at a steady pace, a move that
  costs 20% less can be used 25% more often, which is the same 20% less time between uses. The short
  fixed moment between uses (half a second) stays as it is: it is a floor, like the slowest swing, and
  shortening it would let a hero with a full pool pour a move out. On the move's page in that mode the
  line says so (see 4). No choice for him here.
- **What flies.** The 30% faster flight is not time between uses. It stays its own thing, a flat 30%,
  and the move's page should say it, which it does not today. No choice for him here.

## 4. The words

His two phrases, and what the same Swift would show in each:

| Form | On the Swift rune | What the number means | Could it be misread? |
|---|---|---|---|
| **“action speed”** (his, of Onrush) | “+25% action speed” | uses come 25% more often | No: more is better, like Attack Speed on gear. |
| **“action cooldown”** (his, of Swift) | “20% action cooldown” | 20% less time between uses | Yes: it can be read as 20% more cooldown, and beside Heavy it reads wrong way round. |
| “less action cooldown” (his phrase with one word added) | “20% less action cooldown” | the same | No, but it is longer, and a number that grows while the thing shrinks. |

The two numbers are one thing said two ways: 20% less time between uses is +25% speed; 33% less is
+50%; 50% less would be +100%.

**My pick: “action speed”.** It cannot be read backwards, the bigger number is the better one, it
grows evenly (half a percent a point under pick (b)), and it sits well beside Heavy (“25% slower”) and
Frenzied (“8% faster”). The cost: the number on Swift is 25, not the 20 he said, though it is the same
Swift.

How it reads, with “action speed” (and, in brackets, with “action cooldown”):

- **On the rune (Swift, in front):** “+25% action speed.” (“20% action cooldown.”) One short line more
  where the Lexicon has room: “Cooldowns and attacks alike come sooner.”
- **On a move's page, Swift in front, at 20 points:**
  - Strike: “Swift: +35% action speed.” (“Swift: 26% action cooldown.”)
  - Whirlwind: “Swift: +35% action speed.” (“Swift: 26% action cooldown.”): the same line and the same
    number on both, which is the point.
  - Shot: “Swift: +35% action speed; its arrow flies 30% faster.”
  - Whirlwind with the mana switch on: “Swift: +35% action speed: costs 26% less mana.”
    (“Swift: 26% action cooldown: costs 26% less mana.”)
- **Swift II:** the same line with its own number, named “Swift II”.
- **In a meld's description:** the base word's effect with no number, as he wrote it for Onrush:
  “increased action speed”. The number is on the Swift rune and on the move's page.
- **Heavy, beside it** (not in his words, so not changed here): today “25% slower”. If he wants the
  pair to match later, it would be “20% less action speed” (or “25% more action cooldown”).

## 5. The choices left for him

Two. The second is easier to answer after the first.

**Question 1. What should we call it?**
You have used two names for the one number on Swift. Which one goes in the game?

1. **“Action speed”: Swift shows “+25% action speed” (Recommended).** When you play: a bigger number
   is always better, and it can't be read backwards. It is the same Swift as your 20%: 20% less time
   between uses is 25% more uses.
2. **“Action cooldown”: Swift shows “20% action cooldown”.** When you play: your first wording and
   your number, but some will read it as more cooldown, not less.
3. **“Less action cooldown”: Swift shows “20% less action cooldown”.** When you play: can't be
   misread, but longer on a small rune.

Why the pick: it is the one form nobody can misread, and it is the one you used last.

**Question 2. How should it grow with the attribute?**
Today Swift speeds cooldowns up a bit more than swings as Dexterity grows. One number for both means
one of them has to move a little.

1. **Keep swings as they are; cooldowns follow (Recommended).** When you play: every quick attack is
   exactly as fast as today. Moves with a cooldown come back a touch later at very high Dexterity
   (Volley at 100 Dexterity: 2.9 s, not 2.6 s). No cap needed.
2. **Keep cooldowns as they are; swings follow.** When you play: cooldown moves are as today. Quick
   attacks get faster at high Dexterity (about a tenth more blows at 100 Dexterity), so Dexterity
   heroes hit harder than now, and it needs a cap.
3. **Meet in the middle.** When you play: swings a hair faster than today, cooldowns a hair slower.
   Still needs a cap.

Why the pick: nobody's main attack changes, so the damage balance we set on 22 Nov stays put, and it
needs no cap.

Not asked, because his words or the rule already answer it: that it is one number for both (his
“Yes, one number for both (Recommended)”); that Swift's is 20% less time, the same as +25% speed (his
“SWIFT has 20% action cooldown”); that a meld's description gives it without a number (his Onrush
text); the mana switch and what flies (section 3); Swift II (section 2).

## 6. What comes next

### Build

With his two answers (written here for the picks, (b) and “action speed”):

1. `godot/scripts/words.gd`, `resolve`, the Swift block: one figure, `fast = 25 + 0.5 x points`. A
   move with no cooldown: speed x (1 + fast/100), as today. A move with a cooldown: its wait divided
   by (1 + fast/100), in place of the cut of 20 + 0.3 a point, 60 at most; with the mana switch on, its
   mana cost divided by the same. The flight's 30% as it is.
2. The line on the move's page (the same block): one wording for all three cases, as in section 4,
   with the flight named where the move sends something and the mana named where the switch is on.
   (If he picks “action cooldown”: the number shown is 100 x (1 - 1/(1 + fast/100)).)
3. `godot/scripts/melds52.gd`, `_rank`, `"swift2"`: the wait divided by 1.15, in place of x 0.85; the
   speed x 1.15 as it is.
4. Put it behind a switch in `words.gd`, as every change of the Godot game's own is (WORDS_ADD and the
   rest), and turn that switch off in `godot/checks/words_check.gd` `_init`, so that check still holds
   the words against the old game's numbers and texts.
5. Checks that hold these numbers today:
   - `godot/checks/words_check.gd`: holds every number and line against the old game; stays true with
     the switch off (step 4).
   - `godot/scripts/main.gd`, the words walk (the lines that say “Swift's cut”): they hold the wait
     in the fight against what `resolve` gives and ask only that it is under the move's own; they
     stay true. Their printed wording (“Swift's cut”) may be left.
   - The damage check (`godot/scripts/check_dmg.gd`, the report of 22 Nov): under pick (b) no quick
     attack changes, so its figures stand; under (a) or (c) it must be run again for the Dexterity
     heroes.
6. A check to add, small and of its own: for a move with a cooldown and one without, the same hero,
   Swift in front, at 0, 50 and 100 points: (wait with Swift / wait without) equals (speed without /
   speed with) to six places; at 0 points it is 0.8; with the mana switch on the mana cost falls by
   the same share; the same for Swift II (0.8 / 1.15) and for Onrush at the same points; and the two
   moves' page lines show the same number.
7. Nothing here changes how the game looks, beyond a line of text.

### Story

The texts that speak of Swift's part. The data files are made by tools from their sources, so the
change goes in at the source, with Build.

- `godot/assets/words/words.json`: Swift's `frontText`, “Faster to use again.”
- `godot/assets/words/melds52.json`, `words`: 25 texts that begin “Faster to use again” (Flurry,
  Second Wind, Quickfuse, Quickdraw, Blur, Windward, Tailwind, Blink, Gale, Onrush, Hornet, Glide,
  Firewalk, Quicksilver, Riptide, Scatter, Whisper, Timeslip, Lasso, Dart, Lacerate, Wraithstep, Coup,
  Rush, and Swift II: “Faster to use again, half as much again.”); and Charge, “Hits much harder and
  stuns, but is no slower to use; ...”. The same phrase is 8 times more in the same file's `redo`
  (the texts of the melds that were redone, shown in place of the first).
- In a meld: no number, his form, “increased action speed” (or the name he picks). On Swift and
  Swift II: the number.
- The move's page lines are made in code (`words.gd`: “Swift: ... shorter cooldown.”, “Swift: +...
  attack speed.”, “Swift: costs ... less mana.”): Build's, to the wording Story settles.
- Left as they are: gear's “Attack Speed” and “Cooldown Recovery”; Swift behind (“Each use gives you
  a burst of speed.”); Swift on a monster (“Moves and attacks faster.”).
- Reads oddly beside it, for a later look: Red Mist's card says “you swing 8% faster” though it
  quickens cooldowns too; twists that say “its cooldown shortens” on an attack that may have no
  cooldown (Second Wind, Quickfuse, Quickdraw).

### The line proposed for the gameplay rulebook, once he has answered

(Not put there: the rulebook is his and changes only with his yes. Written for the picks; the name
and the growth follow his answers.)

> - **Swift is action speed (the Godot game, 29 Nov 2026):** your words, “lets make faster to use again
>   a single descriptor that affects cooldown and attack speed equally”, and “Yes, one number for both
>   (Recommended)”. Swift in front gives an attack +25% action speed, and half a percent more for each
>   point of its attribute, with no cap: the time between its uses is shorter by the same share whether
>   that time is a cooldown or the time between swings (+25% is 20% less time). A meld made with Swift
>   has the whole of it; Swift II half as much again. With the mana switch on, an attack that costs
>   mana costs that share less instead. What it sends still flies 30% faster. Gear's Attack Speed and
>   Cooldown Recovery, Heavy and Frenzied keep their own names and numbers.
