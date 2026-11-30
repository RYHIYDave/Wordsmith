# Onrush behind a move: action speed for each stack of Might

Design card `change-onrush-behind-action-speed-per-might`, 29 Nov 2026. A design and the one choice
left for him; no game code is changed here. Nothing below is in the game until Build has built it.

## His words

In the dispatcher's chat, 29 Nov 2026, by 16:42 (his clock), as his correction of what the meld
Onrush (Swift and Power) says behind a move:

> “Onrush, behind: On use, gain Speed Burst and Might.  While affected by Speed Burst, gain 3% action speed per stack of Might.”

Told that this is a new effect and not what the meld does today, and asked by pop-up what he wants:
“Change the meld to mine (Recommended)”. Asked whether Might then comes from the use or from hits
that land: “From hits, as Power does now (Recommended)”.

His names, settled the same day, for things already in the game:

- **Speed Burst**: what Swift gives behind a move. Today: faster on his feet (+15%, and a little more
  for each point of the attribute) and dodge (+45 at no points) for 3 seconds after each use.
- **Might**: Power's stacking bonus behind a move. Today: each hit that lands adds a stack of more
  damage for 5 seconds, up to 5 stacks.
- **Action speed**: Swift's one number in front of a move (`docs/gameplay/action_cooldown.md`, on the
  branch `design/make-action-cooldown-one-number-for-both`). His answers there: the name is “action
  speed”; the number shown is the share of time taken off between uses (Swift: 20%, every use comes
  20% sooner, on a cooldown or on a swing); it grows as today's swing speed grows.

## 1. What Onrush behind does today

All read from the Godot game's code (folder `godot/`).

### On the hero

| What | Where |
|---|---|
| **Swift's part: Speed Burst on each use.** +15% movement speed + 0.2% for each point (Dexterity, the meld's attribute), and 3 dodge for each 1% of it, for 3 s. Not weakened inside the meld. | `scripts/words.gd` `resolve` (“behind: the wake”, the Swift block, `r["haste"]`); given in `scripts/hero.gd` `_boons`; the dodge in `hero.gd` (the line with `SWIFT_DODGE`); the feet in `walk_pace` |
| **Power's part: Might from each blow that lands.** One stack a blow (a Whirlwind's turn through five enemies is one), 5 stacks at most, 5 s from the last. A stack is +4.5% damage + 0.1% for each point: three quarters of plain Power's 6%, as each half of every meld is. | `words.gd` `resolve` (the Power block behind, `r["might"]`; the three quarters is `MELD_PART`); built in `hero.gd` `_landed_on`; runs out in `hero.gd` `_process` (“his might and his haste run out”) |
| **Its own, 1: the hold.** While Speed Burst is on him, his Might does not run out. | `scripts/melds46_rules.gd` `step`, the block “ONRUSH behind” (about line 755); tells `onrush:hold` |
| **Its own, 2: the bowling aside.** While Speed Burst is on him, each enemy within 0.8 of him is thrown a pace to the side, no damage, once every 0.8 s an enemy. | `scripts/meldsredo2.gd` `step`, the block “Onrush behind, Tailwind, Windward in front” (about lines 363 to 381); tells `onrush:bowl` |

The words on the rune today (`godot/assets/words/melds52.json`, made by `tools/melds52/make.py` from
`tools/melds52/docs_last110.txt` and `tools/meldsredo/redo.txt`): “Each use gives you a burst of
speed; while it lasts Power's damage bonus doesn't fade, and enemies you run into are bowled aside.”

### What shows and sounds

| Effect | What shows | Where |
|---|---|---|
| The hold | a small coral glow on him, half a second, about every 0.6 s while it holds | `scripts/fx_m52p_last110.gd`: `LONG` (`"onrush:hold": 0.5`) and the shared branch that draws `"onrush:hold"` with the others |
| The bowling aside | the melds' shared “push” look on the enemy thrown | `scripts/fx_m52p_redo.gd` `MOMENTS`: `"onrush:bowl": ["push", ""]` |
| (not one of the two, but Onrush behind's) his Speed Burst drawn in Onrush's colour: a coral band of wind circling his feet while it lasts | `fx_m52p_last110.gd` `paint_floor_more` (“Onrush behind: a coral band of wind circling his feet”) |

Sounds: neither effect has a sound of its own. `scripts/sfx.gd` names no meld's moment, and no other
script names `onrush` (searched: every `.gd` and `.json` under `godot/`).

### On a monster that carries Onrush

A monster has one side, not a front and a behind. Its text: “Moves and attacks faster; hits harder
and has more life. Its first blow after running at you hits half again as hard, coming in a headlong
rush that bowls you over.”

| What | Where |
|---|---|
| Swift's and Power's own on a monster (faster; hits harder, more life) | `scripts/monster.gd` (`word_share`) |
| Its first blow after 2 s without striking hits half again as hard | `scripts/foe_melds46.gd` `harder` (tells `onrush:foe`) |
| From 1.8 to 5 tiles away, every 4 s, it dashes at him; a blow within 1.5 s of that dash knocks him back and holds him 0.3 s | `scripts/foe_meldsredo.gd` `tick` (the dash, tells `onrush:rush`) and `after_blow` (the knock, tells `onrush:bowl`) |

### The checks that hold it

- `scripts/check_redo.gd`: the table of each redone meld's moments has
  `"onrush": {"front": ["rush"], "behind": ["bowl"], "foe": ["rush"]}`; its set-up gives him a Speed
  Burst and stands an enemy beside him for the behind film. **This one fails when the bowling goes.**
- `scripts/check_melds52.gd`: Onrush is in `HASTE` (he is given a Speed Burst for its films); for
  behind it asks only the name and the line of text, no moment.
- `scripts/main.gd`, the words walk (“buff told”): Power's and Swift's own buffs, not Onrush.
- Nothing checks `onrush:hold`.

## 2. The new rule

**Behind a move, Onrush gives Speed Burst on each use and Might on each hit that lands, each exactly
as its base word does today. Its own effect: while Speed Burst is on him, each stack of Might he has
gives him 3% action speed.** The hold and the bowling aside go.

“3% action speed” is his own measure from the action speed card: 3% of the time between uses taken
off. So at 5 stacks, with Speed Burst on, every use comes 15% sooner.

### What his words leave open, and how each is settled

**Which moves are sped: every move of his (my pick; the one question for him, section 4).** The
buffs are on him, not on the move, and his words say he gains the speed (“gain 3% action speed”).
Might already adds to every hit of his, and Speed Burst is his feet. There is also a plain reason
from the numbers: Speed Burst lasts 3 s, so behind a move with a long cooldown (Volley, 5 s) a bonus
that sped only that move would be over before its wait is.

**How it adds to other action speed: one after another, and no cap.** The stacks add among
themselves, as his words say (3% a stack: 5 stacks, 15%). That share then comes off whatever time is
left after everything else, the way Frenzied, Heavy and Swift II already work beside Swift. It can
never bring a wait to nothing, so it needs no cap (his word of 22 Nov 2026: “I don't like a cap”).
The stacks are their own cap: 5, so 15%. One case more: Momentum behind another move lets Might
reach 7 stacks, so 21%.

Time between uses, both buffs up the whole time, at no attribute points. Swift in front is 20%.

| Stacks of Might | Strike, one blow a second | Volley (5 s) | Strike, Swift in front | Volley, Swift in front |
|---|---|---|---|---|
| 0 | 1.00 s | 5.00 s | 0.80 s | 4.00 s |
| 1 | 0.97 s | 4.85 s | 0.78 s | 3.88 s |
| 3 | 0.91 s | 4.55 s | 0.73 s | 3.64 s |
| 5 | 0.85 s | 4.25 s | 0.68 s | 3.40 s |

(Had the shares been summed instead, the last row with Swift would be 0.65 s and 3.25 s. Summing is
the one that would one day need a cap.) A wait is sped only while both buffs are on him: if Speed
Burst runs out part-way through Volley's wait, the rest runs at the plain pace (5 stacks, a burst of
3 s: 4.47 s, not 4.25 s).

**With the mana switch on:** as the action speed card settled for Swift, a move that costs mana
costs that share less at the moment it is used (5 stacks: 15% less mana), and the short fixed moment
between uses is left alone. Quick attacks are sped as always.

**Does the 3% grow with the attribute: no, flat.** Every meld's own number is flat today (they are
plain figures in `tools/melds52/tune.json`). The growing is already there: each stack of Might is
bigger with Dexterity, and so is Speed Burst.

**What the stacks are:** his Might at that moment, whatever gave it: Power behind another move, a
meld made with Power, the melds that give Might on a kill or an orb. It is the count his Might buff
shows. In the same way Speed Burst counts whatever gave it (another move's Swift behind, the unique
Afterimage, the fox). Onrush need only be behind one of his three moves.

**Is it worth having beside today's:**

- **He loses** the push: enemies that touched him in a burst were thrown aside for free, which kept a
  melee hero from being boxed in. That was the meld's safety. And the hold: his Might stayed up
  between packs for as long as a burst lasted, a small thing.
- **He gains** speed on everything: at 5 stacks every attack and every cooldown comes 15% sooner,
  which is 17.6% more uses a second (1 stack: 3.1%; 3 stacks: 9.9%). On top of Might's own damage
  that is, at 5 stacks and no points, 1.225 x 1.176 = 44% more damage a second from this one rune
  while both are up, against 22.5% from its Might alone today.
- **So:** clearly stronger for damage, weaker for safety, and it asks more of the player: it pays
  only while he keeps hitting (Might) and keeps using the Onrush move (Speed Burst). Behind his quick
  attack both stay up through a fight. Behind a slow move it pays for 3 s after each use. It is not
  out of line: Frenzied in front gives 8% faster a stack, 5 stacks, for swings and cooldowns alike,
  from uses alone. The push is not lost to the game: by his own correction of Onrush in front, “Attacks
  dash through enemies, pushing them aside”, it lives there.

**The monster's side: stays as it is.** A monster has no front or behind; what it does (faster,
harder, the rush, the heavy first blow that bowls him over) is the front of the meld, which he has
kept. His words were about behind a move only.

## 3. What goes

- **The hold:** the block “ONRUSH behind” in `melds46_rules.gd` `step`, with its variable
  `_hold_told`. Its look, `onrush:hold`, is then sent by nothing: its entry in `LONG` and its name in
  the two lists of the shared draw branch in `fx_m52p_last110.gd` may be taken out or left unused.
- **The bowling aside by the hero:** in `meldsredo2.gd` `step`, the `rush_b` flag and the block
  `if rush_b and h.haste_t > 0.0`. The same block's Tailwind and Windward parts stay.
- **Stays:** `"onrush:bowl": ["push", ""]` in `fx_m52p_redo.gd`: the monster's side still sends
  `onrush:bowl` when it bowls him over. The coral band of wind round his feet stays too: it is his
  Speed Burst with Onrush behind, which the new effect is about.
- **Sounds:** none to take out.
- **Other melds:** none leans on Onrush behind. (Searched every script for `onrush`, `_hold_told`,
  `rush_b`.) Onrush in front reads his Speed Burst (`melds46_rules.gd` `more`, `_hasted`) and is not
  touched by this card.
- **Art and Sound: nothing to make.** The Might and Speed Burst buffs already show. No new look, so
  nothing for him to see pictures of first.

## 4. The choice left for him

One.

**Question. When Onrush is behind one of your moves, which moves get faster?**
While Speed Burst is on you, each stack of Might makes you 3% faster to act. Is that all three of
your moves, or only the one Onrush is on?

1. **All of your moves (Recommended).** When you play: put Onrush behind any one move, and while
   you have Speed Burst and Might your quick attack and both other moves all come sooner, up to 15%
   at 5 stacks.
2. **Only the move Onrush is behind.** When you play: just that one move comes sooner. Behind a
   quick attack it works well; behind a move with a long cooldown it does very little, because Speed
   Burst lasts 3 seconds and is gone before the move is ready again.

Why the pick: Speed Burst and Might are on you, not on the move, and Might already helps every hit
you make; and option 2 makes the rune weak behind two of your three moves.

Not asked, because his words or a rule already answer it: that the old effects go (“Change the meld
to mine (Recommended)”); that Might comes from hits (“From hits, as Power does now (Recommended)”);
what 3% means (his action speed answer: the share of time taken off); how it adds and that it has no
cap; that it is flat; which stacks count; the mana switch; the monster's side (all in section 2).

## 5. What comes next

### Build

Written for the pick, every move. (For option 2: the same factor, but only on move `i` where
`bid(i) == "onrush"`: the quick attack's in `rate` and `_use_basic`, a cooldown move's own wait
only.)

1. `tools/melds52/tune.json`, `onrush`: add `"quick": 0.03` (then `tools/melds52/make.py` to remake
   `godot/assets/words/melds52.json`).
2. `godot/scripts/hero.gd`: a function for his stacks of Might, the count his buff shows. Might is
   kept as a percentage and is written in many places (`hero.gd` `_landed_on`; `melds52_rules.gd`
   Berserk and Bloodlust; `meldscity_rules.gd`; `meldsreap_rules.gd`), so either keep the size of
   one stack beside it wherever it is given, or a count; 0 when Might is 0; never above
   `m52.might_most` (5; 7 with Momentum).
3. `godot/scripts/melds46_rules.gd`: a function, say `onrush_k()`: 1.0 unless Onrush is behind one
   of his three moves (`p.any_has("onrush", false)`), `h.haste_t > 0.0` and he has stacks; then
   `1.0 - quick x stacks` (the share of time left). Take out the block “ONRUSH behind” and
   `_hold_told`; mend the file's head line about Onrush. Hand it up through `melds52_rules.gd`.
4. `hero.gd`: `attack_pace()` divided by `onrush_k()` (that reaches `rate`, `heroes/kit.gd`
   `_use_basic`, the Brawler's `_pace`, and the damage and speed checks, which all read
   `attack_pace`). `cd_pace()` divided by it too, but only with the mana switch off (`by_mana()`
   false). With the switch on: the mana a move takes times `onrush_k()` wherever a move's mana is
   taken or asked for (`hero.gd`: the lines that read `r["mana"]` to spend it or to ask whether he
   has enough, and the function under `by_mana`; `heroes/kit.gd`: the same, about lines 347, 440 and
   530).
5. `godot/scripts/meldsredo2.gd` `step`: take out `rush_b` and its block.
6. The texts (with Story, below): Onrush's behind text in `tools/melds52/docs_last110.txt` and in
   `tools/meldsredo/redo.txt` (the redone text is the one shown), then `make.py`. The move's page
   gets its lines from `words.gd` for Speed Burst and Might already; add one line for the meld's own
   where the melds' lines are made.
7. Checks to change:
   - `scripts/check_redo.gd`: `"onrush"`'s `"behind": ["bowl"]` (to the new moment if the rule
     tells one, say `onrush:quick`, with nothing drawn for it; or to none), and the behind set-up
     (the enemy stood beside him is no longer needed; give him stacks of Might instead).
   - `scripts/check_melds52.gd`: nothing but the text it matches, which comes from the data.
8. A check to add, small and in a file of its own: Onrush behind the quick attack, at 0, 1, 3 and 5
   stacks with Speed Burst on: the time between swings and a cooldown move's wait are 1.00, 0.97,
   0.91 and 0.85 of the plain ones; with Speed Burst off, or with no Might, 1.00; with Swift in
   front too, 0.8 times those; with Momentum's 7 stacks, 0.79; with the mana switch on, the wait
   unchanged and the mana taken 0.85 of the plain cost at 5 stacks; Might from Power behind another
   move counts; his Might now runs out in a Speed Burst (the hold is gone); an enemy beside him in a
   Speed Burst is not thrown (the bowling is gone); a monster with Onrush still rushes and bowls him.
9. The damage check need not be run whole: one line of it for a hero with Onrush behind his quick
   attack, to see the 17.6% at 5 stacks.

### Story

The description behind, in his pattern (short sentences; the base words' effects named with no
numbers; the meld's own effect with its number; buffs by name). His own first sentence says Might is
gained on use; his pick was that it comes from hits. So, true to both:

> On use, gain Speed Burst. Hits that land give Might. While affected by Speed Burst, gain 3% action
> speed per stack of Might.

The exact wording is Story's, on the card of the meld descriptions, and his to pass. The monster's
text does not change for this card.

### The line proposed for the gameplay rulebook, once it is built

(Not put there: the rulebook is his and changes only with his yes.)

> - **Onrush behind a move (the Godot game, 29 Nov 2026):** your words, “Onrush, behind: On use, gain
>   Speed Burst and Might.  While affected by Speed Burst, gain 3% action speed per stack of Might.”
>   Each use gives Speed Burst and each hit that lands gives Might, as Swift and Power do. While
>   Speed Burst is on you, each stack of Might you have takes 3% off the time between uses of all
>   your moves (15% at 5 stacks), after any other action speed, with no cap. It no longer holds
>   Might or pushes enemies aside.
