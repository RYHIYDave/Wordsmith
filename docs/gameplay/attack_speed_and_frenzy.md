# Attack speed, Frenzy on hit, and Frenzied in front

Design card `add-attack-speed-and-change-frenzy`, 30 Nov 2026. A design and the choices left for him;
no game code is changed here. Nothing below is in the game until he has answered and Build has built
it. The game is the Godot game (folder `godot/`).

## His words

In the Story chat, 29 Nov 2026 (his clock), while correcting the base word Frenzied. He was shown the
draft: in front “On use, gain Frenzy. Frenzy: 8% increased action speed for 3 seconds. Stacks up to 5
times.”; behind “On kill, gain Frenzy.”

- By 19:30: “I think Frenzy behind should stack just like Might.  And it should just be attack speed, not action speed.  But frenzy in front needs its own thing.”
- Asked where the stacks of Frenzy behind come from: “On hit, as Might (Recommended)”.
- Asked what attack speed should speed up: “does attack speed increase the speed at which an attack animation is played?  like attack speed would speed up how fast the earthquake animation plays so it hits faster?”
- Told that today it does not, and asked whether attack speed should be that new thing, by 19:37:
  “yes a new stat, but action speed would encompass that as well.  if i increase my attack speed, you better believe i want my attacks to come out faster”
- Asked whether he has Frenzied in front's own thing in mind: “Design brings me ideas (Recommended)”.

Already settled, and standing over everything here:

- **Action speed** is his name for what Swift gives in front (`docs/gameplay/action_cooldown.md`; on
  in the game since 29 Nov, `godot/scripts/words.gd` `ACTION_SPEED`). The number shown is the share
  of time taken off between uses: Swift is 20%, every use comes 20% sooner. His answers, as that
  switch records them: “lets use action speed but keep it 20%”, “Same strength as today
  (Recommended)”, “Swings stay, cooldowns follow (Recommended)”.
- **Might** (Power behind) and **Speed Burst** (Swift behind) are his names for things in the game.
- **Onrush behind**, his rewrite, in the game's main line since 30 Nov (`b780d95a`, as this was
  written): while Speed Burst is on him, each stack of Might takes 3% off the time between uses of
  every move.
- His pattern for a named buff: “On hit, gain X. X: what it does, with its number and its time.
  Stacks up to N times.”
- 22 Nov 2026, of how attributes scale: “I like the additive bonus to words, but maybe just have attributes have diminishing returns on scaling.  I don't like a cap”.

## The short of it

1. **Attack speed** becomes one stat that plays every attack faster: its wind-up, its blow, its
   follow-through, and the spin of a held attack. It never touches a cooldown. Gear's Attack Speed
   and Dexterity are already this stat for tap attacks; from now they speed the big moves too.
2. **Action speed takes it in.** Swift's 20% then takes 20% off the attack itself as well as off the
   wait. Swift's number stays 20: the change makes “every use comes 20% sooner” exactly true for
   every kind of attack (today it is only true of a tap attack), and no tap attack gets stronger.
3. **Frenzy** comes from Frenzied behind, on each blow that lands, as Might does: 8% attack speed a
   stack, 5 stacks, 5 seconds. It no longer shortens cooldowns and no longer comes from uses or
   kills.
4. **Frenzied in front** gets one of three ideas (section 5); my pick: hits much harder, and for a
   moment he is hit harder too.
5. **The 25 melds made with Frenzied** follow; their own effects still read his Frenzy, wherever it
   came from. Eight texts lean on what changes (section 6). **Frenzied on a monster stays.**
6. **Four choices for him** (section 7).

---

## 1. What the game does today

All read from the code. A hero's attacks are of four kinds: a **tap attack** (no cooldown: Strike,
Shot, Wave), a **big move** (a cooldown, or mana with the mana switch on: Earthquake, Volley), a
**held move** (Whirlwind, Beam, Snipe) and an **evade** (Lunge, the roll, the jump).

### 1.1 How an attack's time is made up

| Part of the time | What sets it today | Does any speed shorten it today? | Where |
|---|---|---|---|
| **A tap attack: time between blows** | 1 / (blows a second). Blows a second = the weapon's own x (1 + gear's Attack Speed + 0.5% a counted point of Dexterity) x Swift in front (x1.25 and more with points) / Heavy in front (1.25) x Swift II; then x everything in `attack_pace` (the frenzy, Red Mist, the Half-Carved Hand, Fervor, Juggernaut); slower while chilled. Never fewer than 0.3 a second; no most. | **Yes, all of it.** This is the only thing “attack speed” does today. | `loot.gd` `derive` (`aps`); `words.gd` `resolve` (`rate`); `hero.gd` `rate`, `attack_pace`; `heroes/kit.gd` `_use_basic` |
| **A tap attack: wind-up** (press to blow) | The move's own (Strike 0.333 s, Smash 0.433, Shot 0.333, Wave 0.16...), but never more than two fifths of the time between blows. Haymaker and Whipcrack shorten it. | **Only when he is already fast:** Strike's stays 0.333 s until he passes 1.2 blows a second. | `hero.gd` `_strike_windup`; `kit.gd` `_use_basic` (`wind`) |
| **A tap attack: follow-through** | The move's own (0.3 to 0.4 s). It only decides how long the swing's pictures go on; the next blow may begin when the time between blows is up. | No. | `hero.gd` `STRIKE`; `kit.gd` `_begin` (`attack["t"]`) |
| **A big move: wind-up** | The move's own, fixed: Earthquake 0.633 s, Volley 0.4, Axe Throw 0.367, Curse 0.3, Damning 0.3, Rally 0.3, Golem 0.28, Orb 0.26; the Warrior's one-spin Whirl cuts 0.2 s in. | **No. Nothing.** | `assets/words/words.json` `skills`; `kit.gd` `_use_skill`; `hero.gd` `WHIRL1` |
| **A big move: follow-through** | Its own, fixed (Earthquake 0.4 s, Volley 0.36...). He cannot tap-attack until all but the last 0.12 s of it is over. So an Earthquake holds him 0.91 s. | No. | `kit.gd` `_act` (`busy`, `attackCut`) |
| **A big move: its wait (cooldown)** | Its own (Earthquake 4 s) x (1 - cooldown recovery) / Swift in front x Heavy 1.25 / Swift II. It then runs down faster with the frenzy and Red Mist, slower under a monster's Stilling. It begins as the move lands, so the time from one landing to the next is the wait plus the wind-up. | Yes: cooldown recovery, Swift (action speed), the frenzy, Red Mist. | `words.gd` `resolve` (`cooldown`); `hero.gd` `cd_pace`; `kit.gd` `_tick`, `_release` |
| **A held move** | Whirlwind: wind-up 0.12 s, then up to 2.4 s, a cut every 0.3 s (8 cuts), then its wait (3.5 s). Beam: 0.14 s, up to 2 s, every 0.2 s (10), wait 4 s. Snipe: held up to 3 s to draw, wait 3 s. | Only Lasting and Fleeting (length, and Fleeting's cuts closer together, “as many in all”). No speed. | `hero.gd` `WHIRL`, `_spin`; `kit.gd` `_update_channel` |
| **An evade** | No wind-up. Lunge: a flight of 0.26 s and 0.03 s a tile. Leaping Chop: a crouch of 0.17 s first; Shoulder Charge 0.2 s and a run of 0.5 s. Its wait as a big move's. | The wait only. | `hero.gd` `_begin_lunge`; `heroes/warrior_arms.gd` `_use_evasive` |
| **What it sends and leaves** | An arrow, a wave, an axe fly at their own speed (Swift in front: 30% faster). Volley's arrows fall 0.45 s after the loose and rain 2.4 s. Twin's second blow 0.13 s on; an echo 0.8 s on; Tremors' shakes. | Flight: Swift only. The rest: no. | `kit.gd` `_step_shots`; `clips.json` `tune` |
| **The Brawler** | He is the one hero already built the way he asks. Every punch and kick is the art's own frames, played at 30 a second x his pace: his attack speed against his weapon's (between half and twice), x `attack_pace`. Wind-up, blow and wind-down all come sooner together. | **Yes, the whole move.** | `heroes/brawler.gd` `_pace`, `_play` |

So what he was told is right: today a speed makes a tap attack come more often and a cooldown come
back sooner, and nothing makes a big move's own swing faster. The Earthquake's hammer takes 0.633 s
to come down whatever he wears.

### 1.2 How the pictures are timed to it

The heroes' attack pictures are baked frames with their own times in
`godot/assets/heroes/clips.json`: almost all at 30 pictures a second, each clip with a `hit` time,
the moment in the clip where the blow is. The hammer's Earthquake: 50 pictures (1.67 s), the blow at
0.633 s. The Warrior's Strike: 37 pictures, the blow at 0.333 s.

- **Every hero with a kit** (all but the greatsword Warrior; the axe and hammer Warrior too):
  `heroes/kit.gd` `attack_frame` already squeezes or stretches the clip's wind-up so that its `hit`
  picture falls exactly when the rules land the blow, then plays the rest at the clip's own pace
  until the follow-through is over and the clip is cut. So **these pictures can simply be played
  faster: shorten the wind-up in the rules and the pictures follow by themselves.** Only the part
  after the blow needs to be told the pace.
- **The greatsword Warrior** (`hero.gd` `_show`): his Strike is played at a fixed 30 a second from
  the press, whatever his speed. Past 1.2 blows a second the blow already lands before the picture
  of it (at 2 blows a second the blow lands on picture 6; the blow is drawn on picture 10), and the
  next Strike starts the clip again. **Here playing faster needs Build**, to clock his Strike,
  Whirl and Whirlwind the way the kit does. No new pictures.
- **The Brawler**: already played by his pace.

Where faster would look or sound wrong:

1. **Past twice as fast, pictures are skipped.** The clips are drawn at 30 a second and a phone shows
   60 a second, so up to twice as fast every picture drawn is still shown, each for one screen
   frame. Past that the game must drop pictures: at four times as fast only every second one of the
   Earthquake's 19 wind-up pictures is shown, in a sixth of a second. It stops reading as a swing.
   This is where the floor of section 2 comes from.
2. **The greatsword Warrior**, until Build clocks him (above).
3. **Things timed in seconds beside the attack** keep their own time and are right to: an arrow's
   flight, Volley's fall and rain, Twin's second blow, an echo, Tremors' shakes, what is left on the
   floor. The Starbreaker's meteor falls for exactly the wind-up it is handed
   (`warrior_arms.gd` `_begin`), so it follows by itself. One place reads a move's own wind-up
   straight from the table and must be given the faster one: where Volley is aimed ahead of a
   running enemy (`kit.gd` `_aim`).
4. **Sounds** are one-shot recordings fired by the same events (the swing as the blow lands, the
   whirl at each cut, the slam as the quake lands: `sfx.gd` `play`), so they move with the attack by
   themselves. The bow's draw (`bowDraw`, played as the draw begins) is a recording of fixed length:
   under a short draw its tail runs on under the loose. Twelve sounds can play at once; a very fast
   attack cuts off the oldest sooner, as a fast tap attack does today.
5. **The scarves, feathers and braids** are moved by the game, not baked (`tails.gd`): they whip
   harder on a faster swing by themselves.

### 1.3 Frenzied today

| | What it does | Numbers | Where |
|---|---|---|---|
| **In front** | Each use of that attack adds a stack of the frenzy. The frenzy is on him, not on the attack: each stack makes his tap attack faster **and every cooldown of his run down faster**. It fades all at once. | 8% a stack, 5 stacks at most, 3 s after the last use (`words.json` `frenzy`: each 0.08, max 5, hold 3). At 5: 40% more blows, cooldowns 29% shorter. Flat: it does not grow with an attribute. | `words.gd` `resolve` (`r["frenzy"]`); `hero.gd` `_boons`, `frenzy_pace`, `attack_pace`, `cd_pace` |
| **Behind** | Each kill by that attack adds a stack and holds the frenzy 3 s longer, to 9 s at most. | the same stacks | `words.gd` `resolve` (`r["frenzy_feed"]`); `hero.gd` `killed` |
| **Frenzied II** | In front, the frenzy is held half as long again (its rune says “each step half as big again”; the code lengthens the hold). | x1.5 | `melds52.gd` `_rank` (`frenzy_k`); `hero.gd` `_boons` |
| **On a monster** | The more it is hurt, the faster it moves and the sooner it attacks again: up to half again as fast near death. **Its wind-up, the warning he reads, is not shortened.** | `frenzy.monster` 0.5 | `monster.gd` `frenzy`, `rage` |
| **Also in the frenzy's pace** | Red Mist (the axe Warrior's tree): each kill 8% faster for 4 s, up to 5. Its card says “you swing 8% faster”; in the code it rides inside `frenzy_pace`, so it shortens his cooldowns too. The Tinkerer's turrets shoot faster with the frenzy. | | `hero.gd` `frenzy_pace`; `heroes/tinkerer.gd` |

**The melds made with Frenzied: 25, and Frenzied II** (from `assets/words/words.json` `melds.of` and
`assets/words/melds52.json` `of`): Fervor (with Flame), Berserk (Power), Fever (Poison), Whiteout
(Frost), Overcharge (Lightning), Blur (Swift), Juggernaut (Heavy), Tempo (Twin), Feeding Frenzy
(Leech), Mayhem (Volatile), Rapier (Precise), Shieldwall (Guarding), Fury (Lasting), Spree
(Fleeting), Rampage (Vast), Whirlpool (Pulling), Riot (Splitting), Delirium (Hexing), Quickening
(Stilling), Mauler (Binding), Barrage (Piercing), Bloodrage (Bleeding), Macabre (Reaping), Massacre
(Culling), Crescendo (Surging). Every one but Fervor builds the frenzy by uses in front and by kills
behind (most say so in the same words: “Each use makes the next faster...”, “Kills keep the frenzy
going...”), and its own effect reads the one frenzy on him (`melds52_rules.gd` and its fellows read
`h.frenzy`). Section 6 goes through them.

### 1.4 What speeds a monster

- Its walk is in its own numbers; its attacks are a wind-up (the warning), the blow, a recovery, and
  a wait before the next (`monster.gd`).
- **Swift on it**: its waits 30% shorter, and it moves faster. **Frenzied on it**: its walk and its
  waits up to half again as fast as it is hurt (a boss's waits too: `chained.gd`, `amalgam.gd`,
  `fleshmancer.gd`). The melds' monsters add their own (Tempo, Blur, Spree, Fever).
- **Its wind-up is fixed.** Only a chill lengthens it (by two fifths of the chill). One thing
  shortens it today: a monster carrying the meld Haymaker winds up in 40% of the time. That is not
  this card's, but it is the one place a monster's warning shrinks.
- The Warlock's Withering and Dread slow all of it.

---

## 2. Attack speed, the new stat

### The rule

**Attack speed is how fast his attacks are played. More attack speed, and every attack of his comes
out and lands sooner: its wind-up, its blow and its follow-through. It never shortens a cooldown.**

| | With attack speed |
|---|---|
| **A tap attack** | As today it comes that much more often (nothing changes there: this is what the stat has always done). New: its wind-up is its own divided by his pace, so the blow lands sooner after the press at every speed, not only once he is fast. Today's guard stays: never more than two fifths of the time between blows. |
| **A big move** | Its wind-up and its follow-through are divided by his pace. The Earthquake at 40% attack speed lands 0.45 s after the press, not 0.63 s, and lets him go 0.62 s after it, not 0.91 s. Its cooldown is untouched. |
| **A held move** | It is played faster whole: the same number of cuts, closer together, and over sooner. The Whirlwind at 40%: its 8 cuts in 1.7 s, not 2.4 s. The Snipe draws to full that much sooner. (The Millstone's endless Whirlwind simply cuts that much more often.) This is how Fleeting already works on it. |
| **Not sped** | A cooldown, a mana cost. An evade (the Lunge's flight, a roll, a jump, the crouch before a leap): that is movement, and its safe moment stays what it is. What flies (it has its own speed) and what is left behind. Twin's second blow, echoes, Tremors. How long a buff lasts. |

**His pace for an attack** is everything that is attack speed, multiplied, as the game multiplies
them today: (1 + gear's Attack Speed + Dexterity's) x Frenzy x the other attack speed buffs x the
action speed of the words in front of that attack (section 3).

### Where it comes from

Already attack speed in all but reach, and now carrying the name and speeding every attack:

| Source | Today | From now |
|---|---|---|
| **Gear's Attack Speed** (and Swift burned into a weapon, gloves, ring, amulet) | tap attacks only (and all of the Brawler's moves) | every attack's play |
| **Dexterity**: half a percent a counted point | the same | the same |
| **Frenzy** (section 4) | taps, and every cooldown | attack speed only |
| **Red Mist** (the axe Warrior's tree) | says “you swing 8% faster”; also shortens cooldowns, unsaid | attack speed only, as its card says. **A quiet loss:** his Axe Throw and Leaping Chop no longer come back up to 29% sooner on a killing spree. |
| **The Half-Carved Hand** (below half life, 30%), **Fervor** (the meld), **Bloodlust** (the demon's rakes), **Juggernaut**'s catching up | tap attacks only | attack speed (the demon's rakes are a tap attack; nothing more to do) |
| **The Tinkerer's turrets** | shoot faster with the frenzy | the same |
| **A chill on him** (a monster's Frost) | slows his tap attack by half the chill | the same, and nothing more: it does not slow his big moves |

Not attack speed, and keeping their names: gear's Cooldown Recovery, Intelligence's, mana as
recovery (cooldowns only); Reaping's souls, Headlong, Footwork, Light Feet (they end a wait);
Haymaker's, Whipcrack's and Switch Kick's shorter wind-up (their own effect, multiplied on top);
Stilling on him (his cooldowns only).

### How it is counted

Attack speed is counted as gear has always counted it: 8% increased attack speed is 8% more attacks
in the same time. Stacks of Frenzy add to each other (5 stacks: 40%); different sources multiply.
Action speed is counted his way, as time taken off: Swift's 20% action speed is 20% less time, which
in attack speed's count is 25%. One thing in two counts is a wart; it is there today (gear's Attack
Speed beside Swift's 20%), and changing either count would change numbers he has just set. Left
alone.

### The floor

Whose fairness is at stake: only the look of the hero. A hero's wind-up is his own risk (he is
committed while it lasts); no monster reads it or dodges it. So a shorter one is never unfair to
anyone. And nothing here touches a monster's wind-up, the warning a new hero must be able to read:
**no speed word shortens a monster's wind-up**, as today.

What needs guarding is that a heavy move still looks like one, and that the pictures are shown at
all (1.2). So:

- **A big or held move's speed counts in full up to twice as fast; past that each bit more counts
  for less and less, never stopping: no cap.** It is the same curve as his rule for attribute
  points, which count in full up to 50 and for less after (`words.gd` `eff_attr`), with its knee at
  twice as fast: pace p up to 2 counts as p; above, as 2 + 0.5 x ln(1 + (p - 2) / 0.5). So 3 times
  as fast counts as 2.55, 4 as 2.8, 6 as 3.1, 10 as 3.4. The Earthquake:

| His attack speed for it | Earthquake lands after | Volley looses after | Whirlwind's 8 cuts take |
|---|---|---|---|
| a new Warrior (Dexterity 8: 4%) | 0.61 s | 0.38 s | 2.31 s |
| +20% from gear and Dexterity | 0.53 s | 0.33 s | 2.0 s |
| +50% | 0.42 s | 0.27 s | 1.6 s |
| +100% (twice as fast) | 0.32 s | 0.20 s | 1.2 s |
| +100%, and Swift in front (2.5 times: counts 2.35) | 0.27 s | 0.17 s | 1.02 s |
| +100%, Swift, and 5 stacks of Frenzy (3.5 times: counts 2.69) | 0.24 s | 0.15 s | 0.89 s |
| 6 times as fast (counts 3.1), further than any hero gets | 0.20 s | 0.13 s | 0.77 s |

- **A tap attack is left as it is today:** how often it comes has no limit (he has none today, and a
  limit would take away speed players already have), and its wind-up is the lesser of its own
  divided by his pace (softened the same way) and two fifths of the time between blows.
- **The Brawler** keeps his own rule (between half and twice from gear and words, then the buffs on
  top): it is the same idea, already his, and his checks hold it.

This floor is the first choice for him (section 7).

---

## 3. Action speed takes it in

His words: “action speed would encompass that as well”. So action speed is attack speed and the
wait, at one figure: **the words in front of an attack that give action speed (Swift, Swift II,
the 25 melds made with Swift) also play that attack faster, by the same share; and Onrush behind's
3% a stack plays every attack of his faster, by the same share.**

Swift's k is 1.25 at no points (20% less time). Tomorrow the attack's own wind-up and
follow-through are divided by the same 1.25 that today divides only its wait.

### What a player would feel differently tomorrow: Swift in front (no attribute points, no other speed, a weapon of one blow a second)

| Attack | Today, with Swift | Tomorrow, with Swift | What is felt |
|---|---|---|---|
| **Strike** (tap) | 1.25 blows a second; the blow lands 0.32 s after the press | 1.25 blows a second; lands 0.27 s after | The same damage. A touch snappier. |
| **Earthquake** (big, slow) | wait 3.2 s; lands 0.63 s after the press; holds him 0.91 s; 15.7 uses a minute | wait 3.2 s; lands 0.51 s after; holds him 0.71 s; 16.2 uses a minute | The hammer comes down an eighth of a second sooner, and he is free to Smash again a fifth of a second sooner. |
| **Volley** | wait 4 s; looses 0.40 s after; 13.6 a minute | wait 4 s; looses 0.32 s after; 13.9 a minute | A quicker draw. |
| **Axe Throw** | wait 2 s; thrown 0.37 s after; 25.4 a minute | wait 2 s; thrown 0.29 s after; 26.2 a minute | A quicker throw. |
| **Whirlwind** (held) | wait 2.8 s; 8 cuts in 2.4 s; 90 cuts a minute | wait 2.8 s; 8 cuts in 1.92 s; 100 cuts a minute | He spins visibly faster, is done sooner and can spin again sooner. The biggest change of all. |
| **Beam** (held) | wait 3.2 s; 10 ticks in 2 s | wait 3.2 s; 10 ticks in 1.6 s | The same. |

### What it is worth in damage a second

More uses of the attack than with no Swift at all:

| Attack | Swift today | Swift tomorrow |
|---|---|---|
| A tap attack (Strike, Shot, Wave) | +25.0% | +25.0% |
| Earthquake | +20.9% | +25.0% |
| Volley | +22.7% | +25.0% |
| Axe Throw | +21.1% | +25.0% |
| Orb, Curse | +23.5%, +23.3% | +25.0% |
| Whirlwind | +13.2% | +25.0% |
| Beam | +15.0% | +25.0% |

A whole fight, the hammer Warrior: Earthquake whenever it is ready, Smash in between (damage a
second against no Swift): Swift in front of the Earthquake alone, today +0.6%, tomorrow +6.1% (the
gain is the time he gets back for Smashing); Swift in front of both, today +19.1%, tomorrow +25.8%.

**Should Swift stay 20? Yes.** “20% action speed: every use comes 20% sooner” is today exactly true
only of a tap attack. A big move gets 21 to 23.5% more uses, not 25, because its swing is not sped;
a held move only 13 to 15%, because its spin is not. Tomorrow every kind of attack gets exactly the
25% more uses the number promises. The tap attack, every hero's main damage, gains nothing, so the
damage balance set on 22 Nov stands for it; a big move gains 1 to 4 in a hundred; a held move gains
a tenth over today. Lowering the 20 to pay for that would make every tap attack weaker than he just
set it (“keep it 20%”, “Same strength as today (Recommended)”), to take back a gain that only makes
the number honest. So: 20 stays, and how it grows stays (+25% speed and half a percent a counted
point, no cap; past twice as fast the big moves' play softens as in section 2, their wait does not).

### Onrush behind's 3% a stack (while Speed Burst is on him)

Today it takes 3% a stack off the time between tap attacks and off every wait (`hero.gd`
`attack_pace`, `cd_pace`).
Tomorrow it also plays every attack that much faster.

| Stacks of Might | Strike: blow lands after | Earthquake: wait, and lands after | Earthquake with Swift in front too |
|---|---|---|---|
| 0 | 0.33 s | 4.00 s, 0.63 s | 3.20 s, 0.51 s |
| 1 | 0.32 s | 3.88 s, 0.61 s | 3.10 s, 0.49 s |
| 3 | 0.30 s | 3.64 s, 0.58 s | 2.91 s, 0.46 s |
| 5 | 0.28 s | 3.40 s, 0.54 s | 2.72 s, 0.43 s |

Its tap attacks come no more often than its design already has them (0.85 s apart at 5 stacks); its
big moves land up to a tenth of a second sooner. No number of Onrush's changes.

### Heavy is the mirror

Heavy in front reads, in the text the Story chat took through him on 29 Nov
(`docs/story/word_wording.md`, on its branch), “25% reduced action speed”. Today that is 25% more
time between uses and nothing else. If action speed is also
how fast the attack is played, then for the line to mean on Heavy what it means on Swift, a Heavy
attack is played slower too:

| Heavy in front | Today | As Swift's mirror |
|---|---|---|
| Strike | 0.8 blows a second; lands 0.33 s after the press | 0.8 blows a second; lands 0.42 s after |
| Earthquake | wait 5 s; lands 0.63 s after; holds him 0.91 s; 17.8% fewer uses | wait 5 s; lands 0.79 s after; holds him 1.17 s; exactly 20% fewer |

Damage a second of a tap attack is the same either way. It is a felt change to a word he did not
name on this card, so it is the second choice for him (section 7). Juggernaut (“at a full frenzy it
is no slower at all”) and Charge (“no slower to use”) then give back the slower swing too.

### With the mana switch on

Nothing new: a big move still costs that share less mana. The short fixed moment between uses stays.
An attack is played faster in either mode.

---

## 4. Frenzy: from behind, on hit, and attack speed

### The rule

**Frenzied behind an attack: each blow of that attack that lands on an enemy gives him a stack of
Frenzy. Frenzy: 8% increased attack speed for 5 seconds. Stacks up to 5 times.**

- **On hit, as Might:** one stack for each blow that lands, however many enemies it catches (a
  Whirlwind's turn through five skeletons is one stack), counted in the same place Might is
  (`hero.gd` `_landed_on`). A blow that hits nothing gives nothing. Kills give nothing more.
- **It is on him:** the stacks speed every attack of his, whichever attack gave them, as today.
- **Attack speed only:** his cooldowns no longer run down faster with it.
- **All the stacks last 5 seconds from the last one given, then go together,** as Might's do.
  Lasting and Fleeting stretch and shrink it as they do Might.
- **Flat:** 8% whatever his Strength, as today. Frenzied II: each stack half as big again (12%).
  Inside a meld it is whole, as the frenzy is today.

### Beside Might, and beside today

| | Might (Power behind) | Frenzy today | Frenzy proposed |
|---|---|---|---|
| Gained | each blow that lands | in front, each use; behind, each kill | each blow that lands |
| A stack | 6% damage, and a tenth of a percent a counted point of its attribute | 8% faster: tap attacks and every cooldown | 8% attack speed, flat |
| Most | 5 | 5 | 5 |
| Lasts | 5 s from the last | 3 s from the last use (kills: to 9 s) | 5 s from the last |
| At 5 stacks | +30% damage on every hit of his | taps +40%; cooldowns 29% shorter | attack speed +40% |

### What it is worth (5 stacks, kept up)

| | Might | Frenzy today | Frenzy proposed |
|---|---|---|---|
| A tap attack's damage a second | +30% | +40% | +40% |
| Earthquake: uses a minute | (the same uses, each +30%) | +32.7% | +4.1%; it lands in 0.45 s, not 0.63 s |
| Volley: uses a minute | (each +30%) | +36.0% | +2.2%; loosed in 0.29 s, not 0.40 s |
| Whirlwind: cuts a minute | (each +30%) | +19.9% | +13.6%; its 8 cuts in 1.7 s |
| A whole fight, the hammer Warrior (Earthquake when ready, Smash between) | +30.0% | +29.6% | +40.1% |

Read plainly: **the new Frenzy is the tap attacker's buff.** For a hero who lives on his tap attack
it is worth more than Might and a third more than today's Frenzy in the same fight (today's spends
part of itself on more Earthquakes, which for one enemy are worth less than the Smashes they
replace). For a hero who lives on a big move it is worth a small part of today's (the Earthquake:
4% more uses, against 33%): it makes the move snappier, not more frequent. That is what “just attack speed, not action speed” asks, and it is why
the stack stays at 8 and is not brought down to Might's 6: at 6% a stack the same fight comes to
+30.1%, the twin of Might where taps lead and far behind it everywhere else. (Might also grows with
its attribute, 11% a stack at 50 points, where Frenzy stays flat; but Might is added to the same
pile as gear's damage bonus, and Frenzy multiplies everything. At 8 they sit level through the
middle of the game.)

**Why 5 seconds and not today's 3.** “Stack just like Might” is read whole: the same trigger, the
same 5 stacks, the same 5 seconds. And 3 seconds would make Frenzy behind a slow attack worthless:
behind the Earthquake (4 s apart) each stack would be gone before the next blow, never more than
one; with 5 seconds it builds, slowly, as Might does there. Behind a tap attack either figure holds
through a fight; 5 seconds carries it between two packs a little more often. (The Story chat's held
wording says 3 seconds, today's figure: it changes to 5.)

### What a Frenzied player feels tomorrow

- **Frenzied in front of his tap attack today:** the stacks no longer come from there. He moves the
  word behind (or sets a second), and they come from blows that land: as fast as before on a tap
  attack that hits, not at all from swings at the air. His cooldowns stop coming back faster.
- **Frenzied behind today:** stacks come from every hit, not only kills, so against one tough enemy
  (a boss) it now builds, where today it does nothing until something dies.
- **The axe Warrior with Red Mist:** his swings as fast as before; his Axe Throw and Leaping Chop no
  longer come back sooner on a spree.

---

## 5. Frenzied in front: three ideas

Each is one line a player reads on the rune, fits a word of rage, gives no stacks of Frenzy, works
alone on any attack, and can be built from what the game has. The names are the Story chat's to
give; the numbers are at no attribute points.

**Idea 1 (my pick): he hits much harder, and for a moment he is hit harder.**
“40% increased damage. On use, take 20% increased damage for 3 seconds.”
Rage as recklessness. Always on, on any attack. On a tap attack the price is always being paid; on
a big move it is a 3 second opening after each use. Built from: the bonus is one more of the words'
bonuses in front, added into the same pile as Power's and Heavy's (`words.gd` `resolve`); the price
is a timer on him read where his harm is worked out, the way a monster's shock on him already makes
every blow a fifth harder (`hero.gd`, `shock_t`). It grows as Heavy's and Precise's do (half a
percent of damage a point of Strength); the 20% stays flat.

**Idea 2: the more hurt he is, the harder he hits.**
“Up to 60% increased damage, the lower your life.”
(+30% at half life, +60% at the last of it, nothing at full.) It is the same idea Frenzied already
is on a monster (“Speeds up as it is hurt.”), so one thought would name the word on both sides.
Built from: his life against his most, read as the hit is made, exactly as `monster.gd` `frenzy`
reads the monster's. To know before choosing it: this was the idea called Vengeful on his words
page, where he wrote (5 Oct 2026, between 19:58 and 22:02, as kept in `docs/NEXT_VERSION.md`): “Very
cool if we can figure out a way to get the player to force themselves to be on lower life. Some sort
of reservation mechanic or self damage, don't know”. Nothing in the game does that yet, so a careful
player at full life would get nothing from the rune, and a hero with a barrier (which takes harm
before his life does) least of all. Taking it for Frenzied also uses the idea up.

**Idea 3: kills feed it.**
“On kill, gain Wrath for 4 seconds. Wrath: 40% increased damage with this attack.”
(“Wrath” stands in for a name.) His own pattern of a named buff. It does not stack; each kill by
that attack starts the 4 seconds again. In a pack it is nearly always up; against one boss it does
nothing until something dies. Built from: the same moment a kill feeds the frenzy today (`hero.gd`
`killed`), a timer for that attack, and the bonus read with the words' other bonuses.

### What each is worth beside the other words in front

Damage a second of the attack it is on, at no points:

| In front | Damage a second | And | Its price |
|---|---|---|---|
| Power | +25% | 20% bigger; a single-target attack splashes | none |
| Swift | +25% (20% action speed) | what it sends flies 30% faster | none |
| Precise | +30% | | 30% smaller area |
| Heavy | +20% (50% harder, 25% slower) | stuns 0.8 s | slower |
| Twin | +10% (two blows at 55%) | everything on hit, twice | |
| Frenzied today | up to +40% on taps, cooldowns 29% shorter, on **all** his attacks, once 5 uses deep | | fades in 3 s |
| **Idea 1** | **+40%, always** | | **he takes 20% more damage for 3 s after each use** |
| Idea 2 | 0 at full life, +30% at half, +60% near death | | none, but he must be hurt |
| Idea 3 | +40% while kills keep coming; 0 on a lone boss | | none |

**Why idea 1.** It works the moment the rune is set, on every kind of attack and in every fight,
bosses too. Its price is the one price no other word asks, and the only one that can get him
killed: that is what makes it rage and not a second Power. It fits the game's climb: early, when
every blow counts, 20% more harm is a real choice; late, a hero who mows packs down shrugs it off and
keeps the 40%. It leaves the low-life idea free to be its own word one day. And it is the cheapest
to build and to show. Its bonus is the biggest plain number among the words in front on purpose,
because it is the only one paid for in safety; if a playtest finds it too much, 35 is the next step
down.

Whichever he picks, the three do not touch Frenzy's stacks, so sections 2 to 4 stand as written.

---

## 6. The melds made with Frenzied, and Frenzied on a monster

### The rule: the melds follow

A meld does its two words' work and adds an effect of its own. So with the base word:

- **In front,** each of the 25 gives Frenzied's new effect in front (the idea he picks) in place of
  “each use makes the next faster, up to five times”.
- **Behind,** each gives Frenzy on each blow that lands, in place of “kills keep the frenzy going”.
- **Its own effect stays,** and reads the Frenzy he has, whichever of his attacks gave it. This is
  how his Onrush already works: in front it is stronger “if affected by Speed Burst”, and Speed
  Burst comes from a word behind.

**What that means in play, and it is the thing to know:** a Frenzied meld in front no longer builds
the frenzy its own effect feeds on. Berserk's red shockwave “at a full frenzy” needs a Frenzy word
(Frenzied, or any of these melds) behind one of his three attacks. That is a build to make, not a
rune that does it all alone. It is his third choice (section 7).

### The 25, one by one

“Reads” = its own effect only reads how much Frenzy he has: it works unchanged. “Adds” = its own
effect gives a stack on some event of its own: it stays, as an event of its own. **“Leans”** = its
own effect is about the very thing that changes, and its text and rule must be thought again when
the Story chat reaches it; a reading is offered.

| Meld | In front | Behind |
|---|---|---|
| Fervor (Flame) | Its own thing (kills make him attack faster and burn hotter): not the frenzy at all. Stays. “Attack faster” is attack speed. | Stays. |
| Berserk (Power) | Reads (harder for each stack; the shockwave at 5). | Its kill effects are its own (Might, the roar): stay. |
| Fever (Poison) | Reads (a dose more for each stack; the haze at 5). | **Leans:** “a poisoned enemy dying holds it twice as long”. Reading: a poisoned enemy dying gives a stack (its green pulse stays). |
| Whiteout (Frost) | Reads (“the faster you are, the harder it slows”: by stacks). | Stays (kills freeze those near). |
| Overcharge (Lightning) | Reads (an arc more for each stack). | Stays (a kill throws a bolt). |
| Blur (Swift) | Reads (at 5: faster on his feet, dodge, afterimages). | Stays. |
| Juggernaut (Heavy) | Reads (“at a full frenzy it is no slower at all”). If Heavy becomes Swift's mirror (section 3), this gives back the slower swing too. | Reads. |
| Tempo (Twin) | **Leans:** “both blows add to the frenzy, so it builds twice as fast”: uses no longer build it. Reading: drop that clause in front; keep the fifth blow on the beat. | **Leans:** “the repeat's kills keep the frenzy going too”. Reading: the repeat's blows give Frenzy too (here “twice as fast” comes back, honestly). |
| Feeding Frenzy (Leech) | Reads. | Reads (at 5, the orbs fly to him). |
| Mayhem (Volatile) | Adds (each explosion a stack). | Reads. |
| Rapier (Precise) | Reads. | Adds (a critical kill, two stacks). |
| Shieldwall (Guarding) | Reads (the shield grows with the stacks). | **Leans:** “kills inside it keep the frenzy going twice as long”. Reading: inside the Ward Circle his Frenzy does not fade. |
| Fury (Lasting) | Reads, and changes how it fades (a stack at a time): works on any Frenzy. | **Leans:** “Kills keep the frenzy going twice as long”. Reading: Frenzy lasts twice as long (the embers stay). |
| Spree (Fleeting) | **Leans:** “each step twice as big, but the frenzy fades in half the time”: in front it gives no steps now. Reading: while this attack is set, each stack is twice as big and Frenzy lasts half as long. | **Leans:** “Each kill adds two steps”. Reading: each blow that lands gives two stacks; Frenzy lasts half as long. |
| Rampage (Vast) | Reads. | Reads. |
| Whirlpool (Pulling) | Reads. | Reads. |
| Riot (Splitting) | Reads (five copies at 5). | **Leans:** “each shard that kills adds a step”. Reading: each shard that hits gives a stack. |
| Delirium (Hexing) | Adds (a hit on a cursed enemy), and reads. | Reads (in the circle the frenzy does not fade), and its kill's shriek is its own. |
| Quickening (Stilling) | Reads. | Reads (“builds twice as fast” in the bubble: two stacks a blow there). |
| Mauler (Binding) | Adds (a hit on a held enemy), and reads. | Adds (a snared enemy). |
| Barrage (Piercing) | Reads. | Reads. |
| Bloodrage (Bleeding) | Reads (bleeding enemies near keep it from fading). | Reads. |
| Macabre (Reaping) | Adds (each soul), and reads. | Reads. |
| Massacre (Culling) | Adds (each cull, two), and reads. | Reads. |
| Crescendo (Surging) | Reads. | Reads. |
| **Frenzied II** | The picked idea, half as strong again (idea 1: 60% for the same 20%). | **Leans:** “Kills keep the frenzy going, half as long again”. Reading: each stack half as big again (12%). |

So: Fervor is its own thing and stays; 18 melds follow with nothing but Frenzied's part of their
text changed; **6 melds have 8 texts that lean** (Fever behind, Tempo both sides, Shieldwall behind,
Fury behind, Spree both sides, Riot behind), and Frenzied II behind. None of the 25 breaks. All of them that say “faster” of the frenzy mean attack speed from
now: none of their own effects is about a cooldown.

### Frenzied on a monster: stays

“Speeds up as it is hurt.”: its walk and the waits between its attacks, up to half again as fast
near death. It never shortened a wind-up and still does not, so the warning stays readable. A
monster has no front and behind, and his words were about the hero's two sides. The 25 melds'
monster sides stay too.

---

## 7. The choices left for him

Four, in an order where no answer waits on a later one.

**Question 1. How fast may a big move get?**
Attack speed will make every attack play faster. A big move like the Earthquake has to stop
somewhere, or it lands the instant you press.

1. **Full speed up to twice as fast, then less and less (Recommended).** When you play: the
   Earthquake's 0.63 s wind-up comes down to 0.32 s at full value; past that, more speed still
   helps, a little less each time (three times as fast counts as two and a half), so a very fast
   hero's Earthquake lands in about a quarter of a second. No hard stop.
2. **No limit.** When you play: with enough speed the hammer is down the moment you press. Past
   twice as fast the game has to skip pictures of the swing, so it stops looking like a swing.
3. **A hard stop at twice as fast.** When you play: simple to say, but any attack speed past that
   does nothing for your big moves.

Why the pick: it is your own rule for attribute points (full to 50, then less, no cap), and twice as
fast is exactly as far as every picture drawn for the swing can still be shown.

**Question 2. Should a Heavy attack be played slower, as a Swift one is played faster?**
Heavy says “25% reduced action speed”. Once action speed is also how fast the attack itself plays,
Heavy's line only means the same as Swift's if its swing is slower too.

1. **Yes, Heavy mirrors Swift (Recommended).** When you play: a Heavy Strike lands 0.42 s after you
   press, not 0.33 s; a Heavy Earthquake 0.79 s, not 0.63 s. It looks heavier. Damage a second of a
   Heavy tap attack is the same as today.
2. **No, Heavy only makes the wait longer, as today.** When you play: Heavy feels exactly as it does
   now, but “action speed” then means one thing on Swift and another on Heavy.

Why the pick: one word for one thing, on both runes; and a heavy blow that winds up longer is what
the word promises.

**Question 3. What should Frenzied do in front of an attack?**
You asked for ideas. Three, none of them Frenzy's stacks.

1. **Hits much harder, and you are hit harder for a moment (Recommended).** “40% increased damage.
   On use, take 20% increased damage for 3 seconds.” When you play: the biggest plain damage of any
   word in front, always on, and the only word that can get you killed.
2. **The more hurt you are, the harder you hit.** “Up to 60% increased damage, the lower your life.”
   When you play: nothing at full life, +30% at half, +60% on your last legs. The same idea Frenzied
   is on a monster. (It is the Vengeful idea from your words page.)
3. **Kills feed it.** “On kill, gain Wrath for 4 seconds. Wrath: 40% increased damage with this
   attack.” When you play: nearly always up in a pack, nothing against a boss alone.

Why the pick: it works in every fight the moment you set the rune, its price is one no other word
asks, and it leaves the low-life idea free to be a word of its own.

**Question 4. Should the 25 melds made with Frenzied change with it now?**
Nearly every one of them builds Frenzy the old way: “each use makes the next faster” in front,
“kills keep the frenzy going” behind.

1. **Yes, all of them with it (Recommended).** When you play: in front each gives Frenzied's new
   effect; behind each gives Frenzy on hit. Their own effects stay and use whatever Frenzy you have,
   so a meld like Berserk in front wants a Frenzy word behind one of your attacks to reach its “full
   frenzy” effect.
2. **Not yet: each one when its text is rewritten.** When you play: until then the melds still build
   Frenzy the old way (uses in front, kills behind), so there are two ways to get the one buff, and
   the old way is the easier (a use counts even when it hits nothing).

Why the pick: one buff, one way to get it, from the first day; and it is how your Onrush already
works (in front it wants the Speed Burst a word behind gives).

**Not asked, because his words or the rule already answer it** (say so if any should be asked):

- That attack speed is a new stat and what it speeds (his words, 29 Nov).
- That action speed takes it in, and that Swift stays 20 (his “encompass that as well”; his “keep it
  20%”; section 3 shows the 20 becomes exactly true, and no tap attack changes).
- That Frenzy comes from behind, on hit, and is attack speed (his words). Its numbers: 8%, 5 stacks,
  **5 seconds** (3 today): “just like Might” read whole. If he would rather keep 3, it is one
  number.
- That gear's Attack Speed and Dexterity now speed big moves too: his “if i increase my attack
  speed, you better believe i want my attacks to come out faster”.
- That a held move is played faster whole (the same cuts, sooner), not “more cuts in the same
  spin”: the second would make Swift on a Whirlwind worth +42%, against +25% on every other
  attack.
- That evades are not sped, and that Red Mist becomes attack speed only, as its card already says.
- That Frenzied on a monster stays.

---

## 8. What each lane does next

### Build

Two switches in `godot/scripts/words.gd`, both **off until his yes**, each turned off in
`godot/checks/words_check.gd` `_init` as `ACTION_SPEED` is. With both off, every number, line and
check is as today.

**Switch A, `ATTACK_SPEED` (sections 2 and 3).** No new art. He should see a short film before it
goes on (below).

1. `words.gd` `resolve`: give every move one new figure, the action speed of the words in front of
   it as a pace (Swift's k; Swift II's; Heavy's 1 / 1.25 if he says yes to question 2), whether or
   not the move waits. (Today Swift's k goes into `rate` only for a move that does not wait.)
2. `hero.gd`: one function for an attack's pace: (1 + (gear's Attack Speed + Dexterity's) / 100) x
   that figure x `attack_pace()` (which already holds the frenzy, Red Mist, the Hand, Fervor,
   Juggernaut, and Onrush's); and the softening past 2 (section 2), per his answer to
   question 1. For a tap attack the pace is its blows a second over the weapon's own.
3. `heroes/kit.gd`: `_use_basic`, the wind-up the lesser of own / pace and 0.4 / rate; `_use_skill`
   and `_begin`, wind-up and follow-through divided by the pace; `attack_frame` (and the places that
   repeat it: `warrior_arms.gd` `_own_picture`), the pictures after the blow by the pace too;
   `_update_channel`, the length and the time between bites divided by the pace, the Snipe's full
   draw too; `_aim`, Volley's lead from the faster wind-up.
4. `hero.gd`, the greatsword Warrior: `_strike_windup` and `STRIKE` follow; `WHIRL` wind-up, length
   and tick; `WHIRL1` hit and follow; and `_show`, his Strike, Whirl and Whirlwind pictures clocked
   as the kit's are (the `hit` picture on the blow), which they are not today.
5. Not touched: every cooldown and mana cost; `cd_pace` (but see switch B); evades; flight; the
   Brawler's `_pace`; the Tinkerer's turrets; a chill on him.
6. A film for him, pictures first: the Earthquake, the Whirlwind and Volley at 1, 1.25, 1.4, 2 and 3
   times, side by side. It shows him the floor of question 1 as it is.

**Switch B, `FRENZY_ON_HIT` (sections 4 to 6).** Needs his answer to question 3 and, for its looks,
Art (below); off until both.

1. `hero.gd` `_landed_on`: a move with Frenzied behind gives a stack there (most 5; 5 s x Lasting or
   Fleeting, as Might's line beside it). `_boons`: the stack on use goes. `killed`: the stack and the
   hold on a kill go.
2. `hero.gd` `cd_pace`: the frenzy's pace comes out of it (Stilling stays). Red Mist with it.
3. `assets/words/words.json` `frenzy` (made by the tools from their source: change it at the
   source): hold 3 becomes 5.
4. Frenzied in front: the idea he picks. Idea 1: its bonus with the words' other bonuses in front
   (`resolve`, the pile Heavy's and Precise's go into); a timer on him set in `_boons`, read where
   his harm is worked out.
5. `melds52.gd` `_rank` `frenzied2`: the stack half as big again, and the front idea's number.
6. The 25 melds: their fronts and behinds follow by themselves where they read `h.frenzy`. The
   “leans” of section 6 wait for the Story chat's text of each, then are Build's; until then they
   keep their own effect as it is (Tempo's, Spree's and Riot's own adds by use or kill stay as
   events of their own).
7. The lines on the move's page (`words.gd`: “Frenzied: each use makes the next ... faster...”, “of
   Frenzy: each kill adds a stack...”), to the Story chat's wording.

**Checks that hold today's numbers and must change with the switches on** (and stay as they are with
them off):

- `godot/scripts/check_words610.gd`: the cases `["frenzied", "front"]` (one use: a stack for 3 s,
  1.08 times as fast, the next blow that much sooner) and `["frenzied", "behind"]` (a kill: a stack,
  `frenzyFed` told once).
- `godot/scripts/check_bughunt.gd`: “Guarding and Frenzied in front of the quick attack, Swift
  behind” counts a frenzy from each hero's uses.
- `godot/scripts/check_talents.gd`: Red Mist (two kills, 1.16 times as fast): true of his swings
  still; add that a wait does not run faster.
- `godot/scripts/main.gd`, the words walk: the Swift case holds the Strike's wind-up as “the lesser
  of 0.333 and 0.4 / rate”; the Heavy case beside it.
- `godot/scripts/check_action_speed.gd`: holds the wait's share equal to the swing time's; add the
  wind-up's.
- `godot/scripts/check_melds52.gd` (its lists `FRENZY` and `KILL_BEHIND`) and `check_redo.gd`: the
  melds' films set his frenzy by hand, which still works; the moments behind that were “a kill's”
  for the frenzy become a hit's.
- `godot/checks/words_check.gd`: holds the old game's numbers; both switches off in its `_init`.
- `godot/scripts/check_dmg.gd` (the damage check of 22 Nov): tap attacks do not change; run it again
  for the held moves (Whirlwind, Beam) with gear's Attack Speed and Swift, and for a Frenzy build.
- Onrush behind's own check: its tables gain the faster swing.

**A check to add, of its own file** (`check_attack_speed.gd`), each class's tap attack, big move and
held move at paces 1, 1.25, 1.4, 2 and 3:

- the blow lands at its own wind-up divided by the pace (softened past 2), to a frame;
- **the picture shown as the blow lands is the clip's `hit` picture, to one picture, at every pace**
  (the greatsword Warrior too): this is the one that proves the pictures are in time;
- a wait is the same length whatever his attack speed and his Frenzy;
- with Swift in front, the time from one landing to the next is 0.8 of the time without, for a tap
  attack, a big move and a held move alike; with Heavy, 1.25;
- a held move gives the same number of cuts at every pace;
- an evade's flight and what flies are unchanged;
- Frenzy: one stack a blow landed however many it catches, none from a miss or a kill, 5 at most,
  5 s from the last, all gone together; 5 stacks, 1.4 times the attack speed;
- both switches off: every one of these as today.

### Art

- **For attack speed: nothing to draw.** The pictures are the ones there are, played by the game's
  clock; up to twice as fast every one of them is still shown. Art is asked only to look at Build's
  film (above) and say if any swing reads badly fast.
- **For Frenzied, yes, two small things, pictures first:** (1) a look for Frenzied in front's new
  effect, after his pick (idea 1 wants a mark on him that he can read for the 3 seconds he is open);
  (2) the frenzy's own look moves: its sparks rise today on each use in front (`fx_words610.gd`,
  the event `frenzy`) and a spark leaps to him from each kill behind (`fx_m52kit.gd`,
  `frenzyFed`); from now a stack comes with a blow that lands. The same pictures at a new moment,
  but it is how the game looks, so it is Art's to say and his to see. His rule holds: what glows on
  a friend is cyan.

### Sound

- **Nothing must be re-timed by hand:** every attack sound is fired by the attack's own events and
  moves with them.
- To listen to once Build's film exists: the bow's draw under a short draw (its tail under the
  loose); the Whirlwind's 8 cuts in half the time; a very fast big move with the slam.
- Frenzy has no sound of its own today (`sfx.gd` names none), and neither would Frenzied in front's
  new effect. Whether either wants one is Sound's to offer him.

### The Story chat

- **Frenzied behind:** “On hit, gain Frenzy. Frenzy: 8% increased attack speed for 5 seconds. Stacks
  up to 5 times.” (5, where the held wording has 3.)
- **Frenzied in front:** his pick of question 3, in the lines given there.
- **Swift in front** stays “20% increased action speed. 30% increased projectile speed.” The meaning
  of action speed grows, as the pattern's rule 12 already has it: attack speed and the cooldown.
- **Heavy in front** stays “25% reduced action speed”; with a yes to question 2 it is true of the
  swing as well.
- **Attack speed** wherever a text says “faster” of an attack: Red Mist's card (“Each kill: you
  swing 8% faster for four seconds, up to five kills.”), the Half-Carved Hand, Fervor, Bloodlust,
  Juggernaut, Rally. Gear's “Attack Speed” keeps its name.
- **The 25 melds and Frenzied II:** the two lead phrases change in each (Frenzied's part in a few
  words, no number); the 8 texts that lean, and Frenzied II's, as read in section 6, each for his
  eye when its turn comes.
- **Frenzied on a monster** and the melds' monster sides: no change.
- The lines on a move's page are made in code: Build's, to the Story chat's wording.

---

## 9. The lines proposed for the gameplay rulebook, once he has answered

(Not put there: the rulebook is his. Written for the picks; they follow his answers.)

> - **Attack speed (the Godot game, 30 Nov 2026):** your words, “if i increase my attack speed, you
>   better believe i want my attacks to come out faster”. Attack speed is how fast your attacks are
>   played: the wind-up, the blow and the follow-through of every attack, and the spin of a held
>   one. It comes from gear, from Dexterity, from Frenzy and from the buffs that say so. It never
>   shortens a cooldown. A tap attack has no limit, as before; a big or held move speeds in full up
>   to twice as fast, and past that by less and less, with no cap. Evades and what flies are not
>   sped. No speed shortens a monster's wind-up.
> - **Action speed takes in attack speed (30 Nov 2026):** your words, “action speed would encompass
>   that as well”. Swift's 20% takes 20% off the attack itself as well as off its wait, so every use
>   of every kind of attack comes 20% sooner. Heavy is its mirror: 25% slower, swing and wait alike.
> - **Frenzy (30 Nov 2026):** your words, “I think Frenzy behind should stack just like Might.  And it should just be attack speed, not action speed.  But frenzy in front needs its own thing.”
>   Frenzied behind an attack gives a stack of Frenzy for each blow that lands: 8% attack speed a
>   stack, 5 stacks, 5 seconds from the last. Frenzied in front: 40% more damage, and for 3 seconds
>   after each use you take 20% more. A meld made with Frenzied has both, and its own effect uses
>   whatever Frenzy you have. On a monster, Frenzied is as it was.

## 10. How this was checked

- Every “today” line was read in the code named beside it, on `origin/main` at `afae0a10`; Onrush
  behind from its branch `build/change-onrush-behind-action-speed-per-might`, which reached main
  (`b780d95a`) while this was written, the same two functions in `hero.gd`.
- The moves' times are printed from `godot/assets/words/words.json` (`skills`, `frenzy`), the
  pictures' from `godot/assets/heroes/clips.json`, the Brawler's from
  `godot/assets/heroes/veteran.json`; the 25 melds from the `of` tables of `words.json` and
  `melds52.json`, their texts from `melds52.json` (`words`, and `redo` where a meld was redone).
- The tables are arithmetic on those numbers, done by a script, not by hand: time from one landing
  of a big move to the next = its wait + its wind-up; a held move's = its wind-up + its length + its
  wait; a tap attack's wind-up = the lesser of its own and 0.4 / blows a second; he is held in a big
  move for its wind-up + its follow-through - 0.12 s. The fight is the hammer Warrior against one
  enemy, a weapon of one blow a second, Smash 1.25 and Earthquake 1.3 of the weapon.
- Nothing was run in the game: no build, no Godot.
- His words are copied from the card's notes, from `words.gd`, from the rulebook and from
  `docs/NEXT_VERSION.md`, each as written there.
