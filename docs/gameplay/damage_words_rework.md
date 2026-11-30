# The damage words, reworked to his new descriptions

Power, Flame, Frost, Lightning, Poison: in front of an attack, behind it, the grounds they leave and the states they put on
an enemy. The Design lane's answer to the card `rework-the-damage-words-rules` (six cards of the Story chat folded into
one), 30 Nov 2026. ONE design for the whole, and the choices left for him. No code is changed by it. The game is the Godot
game (`godot/`).

It stands on the Power design (branch `design/change-power-in-front-physical-damage-only`, commit 44e567e4,
`docs/gameplay/power_in_front.md`), which is taken whole; where this document changes something in it, it says so.

## His words

All from the Story chat, 29 Nov 2026, his clock, as the two cards in the queue record them (read 30 Nov 2026). The cards'
titles are readings of his words, not his words.

1. POWER IN FRONT, by 17:27: “Power, in front: 25% increased physical damage, 20% increased AOE.  Single Target attacks hit
   nearby enemies for 50”, then “50% damage.” Asked which he meant: “Physical only, change it”.
2. A WORD BEHIND, by 19:50, asked what should happen with Power in front and Flame, Frost or Lightning behind: “A word
   behind leaves the damage alone”.
3. POISON IN FRONT, by 18:20: “oh and we need to say something about the attack damage being converted to poison damage”.
   Told that Poison does not convert today, by 18:23: “well that might explain why poison damage is always the strongest
   build for classes.  have it convert just like every other  damage word”.
4. FLAME, FROST AND LIGHTNING BEHIND, by 18:33: “behind, i think it doesnt need the pierce.  is the damage reduction due to
   fire being too strong?  we need to figure out the correct wording for "______ Ground"”. Asked whether the passing through
   goes out of the game or only out of the text: “Out of the game, all three (Recommended)”.
5. FROST'S GROUND, by 18:53: “i dont think frost needs the damage over time, the slow is enough.”
6. THE GROUNDS, by 19:00: “everything looks good.  why arent we just doing enemies within frozen ground are chilled?  or
   burned for burning ground?” Asked whether the grounds should simply apply the named effect: “Yes, grounds apply the effect
   (Recommended)”. Then, by 19:06: “thats fine i think.  its a trade off to leave a big aoe ground effect that applies a
   damage status”. (Offered Poison Cloud too, he did not pick it: the cloud keeps its own numbers.)
7. LIGHTNING, by 19:11: “On hit, applies Shock.  Shocked enemies periodically arc bolts to other shocked enemies for 40%
   damage.  thats a little wordy.  can we word that better”. Told this is a new effect, and asked which he wants: “Change
   the game to my Shock (Recommended)”. Asked whether Shocked Ground should apply Shock: “Yes, it applies Shock
   (Recommended)”.

## The short of it

- ONE RULE FOR POSITION. A word IN FRONT of an attack changes its damage. A word BEHIND never does: it only leaves
  something where the attack lands. Nothing behind makes an attack pass through enemies any more.
- FIVE KINDS OF DAMAGE. Poison becomes a kind of its own, beside physical, fire, frost and lightning. Poison in front turns
  the attack's damage into poison damage, exactly as Flame turns it into fire.
- THREE GROUNDS, THREE STATES. Burning Ground Burns, Frozen Ground Chills, Shocked Ground Shocks: the same Burn, Chill and
  Shock, with the same numbers, that the word gives in front. Frozen Ground does no damage. Poison Cloud and Cracked Ground
  are as they are.
- SHOCK is a state that stays. Every Shocked enemy, on a shared beat, sends a bolt to another Shocked enemy for 40% of
  attack damage. Today's arcs at the moment of the hit are gone.
- WHAT THE RECORD SAYS, against two things he said:
  - Poison is NOT the strongest build today. Since it was mended on 22 Nov it is no hero's first choice (the last runs of
    22 Nov and the run of 25 Nov), and by this document's sums Poison alone in front is the weakest of the five by far: an
    attack with it does about as much as the same attack with no word at all.
  - The 30% softer hit behind was never set because fire was too strong. It came with the passing through, in the game's
    first design, and no balance check ever set it.
- THE BALANCE, in one line each: every best single-target build of the 22 and 25 Nov checks is untouched; Lightning's
  clearing of packs with a tap attack is what changes most (it was the fastest of every hero, by the arcs that now go);
  words behind stop being a loss on one enemy.
- FOUR CHOICES are left for him (part 6): how hard a Poison attack hits; whether the softer hit behind goes; whether a
  Lightning attack on one enemy also hits those beside it, as Flame's and Frost's do; how fast Shock beats.

---

## 1. What the game does today

The Power design's part 1 is the account of the four kinds of damage, of what kind each hero's each attack does (all
physical until a word turns them), of how a word's bonus enters the sum, and of gear's figures. It was checked against the
code for this card and holds, with ONE CORRECTION: it says a word behind hits softer and passes through “with none in
front”. In the code an element word behind makes the attack 30% softer and makes it pass through WHATEVER is in front
(`words.gd resolve`, the loop over the words behind, about line 879, and `softer`, about line 1004); only the change of
kind waits on there being no element word in front.

What follows is what that part does not hold: each word's state, its ground, and both sides of each word.

### In front (`godot/scripts/words.gd resolve`, about lines 618 to 752; `hero.gd hit_monster`, line 753)

A = the attribute the word grows with, counted as the game counts it (in full to 50 points, less and less past them).
Flame, Frost and Lightning set alone grow with the attack's own attribute (the hero's class's); Power with Strength; Poison
with Dexterity in any word. Rank II: the word's own figure half as strong again, the attribute on top. In a meld: each word
three quarters of its own figure.

| Word | The hit | What it puts on the enemy | More |
|---|---|---|---|
| Power | +25% +0.6% A, all kinds of damage | nothing | +20% +0.3% A size; an attack on one enemy also hits all within 1.2 tiles for 50% |
| Flame | all fire; +25% +0.6% A | BURNING: 30% +0.8% A of the hit, over 3 s | an attack on one enemy also hits all within 1.5 tiles for 100% |
| Frost | all frost; +25% +0.6% A | CHILL: slowed 30% +0.3% A (70% at most), 2.5 s; a second chilling hit FREEZES | the same 1.5 tiles for 100% |
| Lightning | all lightning; +25% +0.6% A | nothing that stays but a mark (below) | ARCS at once: to the 2 nearest within 3.5 tiles (+1 for every 40 A), each 40% +0.5% A of the hit |
| Poison | keeps its kind; 20% SOFTER (not in Blight) | a DOSE: 20% +0.4% A of the hit, over 4 s; 4 doses add up (8 for a Ranger with Venom) | nothing for a second enemy |

Of the damage words in front, only the best one's bonus to the hit counts (`ELEMENT_HIT`).

The states, as they sit on a monster:

- BURNING (`monster.gd set_alight`, line 1748; the bites, `monsters.gd _dots`, line 346): one burning at a time. A new one on
  a burning enemy: as hard as the harder of the two, and its 3 s begin again. It bites twice a second, as fire damage. A
  burning enemy takes a quarter more from every hero's fire HITS (double from a Mage with Hearth), not from the burning
  itself (`words.gd burn_more`; `monster.gd _take`, about line 1426).
- CHILL AND FREEZE (`monster.gd chill_by`, line 1787; `slow`, line 1567): the chill is the deeper of what it has and the new
  one, 2.5 s from now; it slows its steps and its charge whole, its wind-ups by two fifths of it. A chilling hit on an
  enemy already chilled freezes it: 1.1 s (an elite 0.6 s, a boss never), and it cannot be frozen again for 4 s.
- LIGHTNING'S ARCS (`monsters.gd arcs`, line 266; `hero.gd`, about line 1016): only a hit in full arcs (in an area attack
  the first three enemies struck; a splash never). Each arc then JUMPS ON, enemy to enemy, as many times more as the hit
  had arcs less one (`_jump`, his pick of 12 Nov 2026, “Arcs keep jumping (Recommended)”): 2 arcs strike 4 enemies, 6 arcs
  (a level 50 hero) 36. The Mage's talent Forking adds 2 arcs. An arc is plain lightning damage; nothing of the attack's
  words goes with it.
- “SHOCKED” EXISTS ALREADY, AS A MARK ONLY (`monster.gd shock_t`, line 233; `hero.gd`, about line 902): a lightning hit, an
  arc, and several talents' and melds' bolts leave an enemy “shocked” for 2 s (`assets/talents.json`, `shockSecs`). It does
  nothing by itself. What reads it: the Mage's Overload (a shocked enemy that dies passes it on), the melds Jolt and
  Tempest, the unique Prism.
- POISON (`monster.gd dose`, line 1801; the bites, `monsters.gd _dots`): each dose adds to the poison's strength, up to 4;
  every new dose starts the whole poison's 4 s again; past 4 the poison is no weaker than four of the new dose. A dose is
  its share of the hit as it landed, WITHOUT the hit's own kind's bonus from gear, WITH Damage and Poison Damage added
  together (`POISON_ADD`, his “Yes both” of 22 Nov 2026). It bites twice a second, as PHYSICAL damage with a poison mark:
  poison is not a kind of damage today.
- STAGGER (`monster.gd stagger_from`, line 1883) is Heavy's cracked ground's: not touched by this card.

### Behind (`words.gd resolve`, about lines 865 to 913 and 1004; `hero.gd _wake`, line 1194; `wakes.gd`)

| Word | The hit | What it leaves |
|---|---|---|
| Power | not changed | MIGHT: each hit that lands, +6% +0.1% A damage for 5 s, 5 deep |
| Flame | all fire if no element word is in front; 30% softer; passes through | burning ground, 4 s: 25% +0.6% A of the hit a second |
| Frost | all frost, the same; 30% softer; passes through | ice, 4 s: slows 40% +0.3% A (75% at most), and 10% +0.2% A of the hit a second |
| Lightning | all lightning, the same; 30% softer; passes through | a storm, 4 s: every half second lightning strikes ONE enemy in it for 30% +0.6% A of the hit |
| Poison | not changed | a cloud, 5 s: poisons for 25% +0.5% A of the hit a second, and for 2 s after leaving; one dose, never more |

- “The hit” a ground is sized by is the attack's AVERAGE hit as the hero's numbers stand, no critical (`hero.gd avg_hit`,
  line 729). So today's ground is sized by the softened hit: burning ground is in truth 17.5% of the attack's own hit a
  second.
- PASSING THROUGH is a shot's (an arrow, a bolt, a wave: `heroes/kit.gd`, about line 633): it flies on through every enemy
  in its path, laying its ground along its flight every 0.8 tiles. A blade does not pass through; it only hits softer.
- THE GROUNDS (`wakes.gd add_ground`, line 51; `_bite`, line 511): no smaller than a tile round (a cloud a tile and a half).
  They bite first 0.2 s after they are laid, then every half second, by themselves: burning ground does NOT set an enemy
  Burning (it harms it directly; nothing that waits on “burning” sees it), ice sets a chill that lasts only 0.7 s (it wears
  off once off the ice) and does its own harm, and the ice never freezes anyone by itself. Laid again where one lies, the
  one lying begins its time again: they do not pile up. One element's ground to an attack.
- Gear: the ground is sized by the attack's hit, which the word behind has turned to its element, so Fire Damage on gear
  makes burning ground more. The cloud is sized by the attack's hit as it is; Poison Damage on gear does not reach it.

### Gear's figures (`loot.gd derive`, about line 587; `assets/loot/imbue.json`; `hero.gd _el_pct`, `base_for`, `_flat_extras`)

Gear already treats poison as it treats the three elements: “+N% Poison Damage”, “Adds X-Y Poison Damage”, “+N% Poison
Resistance”, beside the same three for fire, frost and lightning; Power gives “+N% Physical Damage”. What they do today:

- “+N% Fire / Frost / Lightning / Physical Damage”: every blow of that kind.
- “Adds X-Y Fire / Frost / Lightning Damage”: inside a hit of that kind; beside any other hit, a blow of its own kind (his
  words of 24 Nov 2026: “Yes, of course make flat elemental damage add to every hit”).
- “+N% Poison Damage”: the doses only. “Adds X-Y Poison Damage”: a dose of that much on every hit.
- Resistances are the HERO's (against monsters). No monster withstands one kind more than another.

### On a monster that carries the word (`monster.gd element`, line 1264; `hero.gd hurt_by`, line 2066)

| Word | What the monster does to the hero |
|---|---|
| Power | hits harder and has more life |
| Flame | its blows are fire damage; they set him burning: 30% of the blow, over 3 s |
| Frost | frost damage; he is chilled: slowed 30% for 2 s |
| Lightning | lightning damage; he is “shocked” for 3 s: every blow on him a fifth harder |
| Poison | the blow keeps its kind; most of the blow again (60%) as poison over 4 s, less his Poison Resistance; not adding up |

The melds' own sides on monsters are in `foe_words.gd` and the `foe_melds*.gd` files.

---

## 2. The new rules, in plain words

Each line is marked: HIS WORDS (quoted in “His words” above), FOLLOWS (from his words, with the reason), AS TODAY, or FOR HIM
(one of the four choices of part 6; the pick given is this design's).

### The rules that hold for all five

1. **Only a word in front changes an attack's damage.** HIS WORDS (“A word behind leaves the damage alone”). The first
   damage word in front that has a kind decides it; with none, the attack is physical. A word behind, a meld too, never
   turns the hit: “of Flame” behind a Strike leaves a physical Strike.
2. **Nothing behind makes an attack pass through.** HIS WORDS (“Out of the game, all three (Recommended)”). A shot with
   Flame, Frost or Lightning behind stops on the first enemy it strikes, as any shot does. It still lays its ground along
   the way it flew and where it ends: AS TODAY (his words do not touch the trail). The word Piercing and its melds pass
   through as they always did: not this card's.
3. **The softer hit behind (30% today).** FOR HIM (choice 2). This design's pick: it goes.
4. **There are five kinds of damage: physical, fire, frost, lightning, poison.** FOLLOWS from “have it convert just like
   every other  damage word”: the others convert to a kind, so poison must be one. Monsters withstand none of the five more
   than another: AS TODAY.
5. **Flame, Frost, Lightning and Poison in front all work one way:** the attack's whole damage becomes the word's kind; the
   word makes that damage bigger; each hit puts the word's state on the enemy. HIS WORDS for the converting; how much
   bigger a Poison attack is, FOR HIM (choice 1).
6. **A ground applies its word's state, and nothing else.** HIS WORDS (“Yes, grounds apply the effect (Recommended)”).
   - HOW OFTEN: on the ground's own clock, AS TODAY: first 0.2 s after it is laid, then every half second, to every enemy
     within it.
   - ADDS UP OR REFRESHES: it refreshes. Burn, Chill and Shock never add up (his rulebook: “burning does not add up”). While
     an enemy stands in the ground the state does not run out; when it leaves, the state lasts its own full time (Burn 3 s,
     Chill 2.5 s, Shock its own). FOLLOWS: that is what the named state is.
   - A GROUND NEVER LENGTHENS A STRONGER STATE. If the enemy already carries a hotter Burn, a deeper Chill or a harder Shock,
     the ground leaves it alone until that one has run out. (A rule added so that a cheap ground cannot keep a big hit's
     Burn alive for seconds on end.)
   - HOW STRONG: the word's own state, with the numbers the word would give it IN FRONT of that same attack: its rank, its
     attribute, a meld's three quarters. HIS WORDS (“enemies within frozen ground are chilled”, “burned for burning ground”:
     the named effects). So Flame II behind leaves a ground whose Burn is Flame II's.
   - WHAT “ATTACK DAMAGE” IS FOR A GROUND: the attack's average hit, no critical: AS TODAY.
7. **A state's damage is of the state's own kind, and takes that kind's bonus from gear once.** AS TODAY, said as one rule:
   a Burn laid by the ground of a physical attack is fire damage, made more by Fire Damage on gear IN PLACE OF the attack's
   own Physical Damage, never both. (Today the ground gets there by the word behind turning the hit to fire; a poison dose
   off another kind's hit has worked so since 22 Nov.) So Fire Damage on gear still makes Burning Ground hotter, and
   Lightning Damage makes Shock's bolts harder.
8. **Poison Cloud and Cracked Ground are not touched.** HIS WORDS (his pick left the cloud out; Cracked Ground is set).

### Word by word

**POWER.**
- In front: 25% increased physical damage (more with Strength), nothing to the other four kinds; +20% size; an attack on
  one enemy also hits those within 1.2 tiles for 50%. HIS WORDS; the Power design, whole.
- Behind: Might, as it is. AS TODAY.
- What changes in the Power design: its one loss (Power in front, a word behind that turned the hit) is gone. A Power
  Strike of Flame is a physical Strike with all of Power's damage, and only its ground is fire. Beside a POISON attack
  Power in front gives size and splash and no damage, as beside fire. Its build step 4 (“stop, it is a new card”) is this
  card.

**FLAME.**
- In front: all as today. Converts the attack's damage to fire; 25% increased fire damage; each hit applies BURN (30% of
  attack damage as fire damage over 3 seconds); an attack on one enemy also hits those within 1.5 tiles for 100%. AS TODAY
  (his description is set to it: “flame is good”).
- Behind: leaves BURNING GROUND for 4 seconds; enemies within it are Burned. HIS WORDS. No passing through: HIS WORDS. The
  attack's damage is not changed: HIS WORDS. The ground does no harm of its own any more: FOLLOWS.
- Its state, BURN: 30% of attack damage over 3 s (more with the attribute: +0.8% a point); one at a time, the hotter wins,
  a new one from a HIT starts the 3 s again. AS TODAY.
- What the ground's Burn comes to: a tenth of the attack's damage a second (30% over 3 s) while the enemy stands in it and
  for 3 s after it leaves. Today: a quarter of the softened hit a second, only while it stands in it.
- NEW, AND WORTH KNOWING: an enemy Burned by the ground IS burning. Everything that waits on a burning enemy now sees it:
  fire hits do more to it (a quarter; the Mage's Hearth, double), the Mage's Searing spreads it, a kill of it feeds
  Cauterize and Powderkeg. FOLLOWS.

**FROST.**
- In front: all as today. Converts to frost; 25% increased frost damage; each hit applies CHILL (slowed 30% for 2.5 s); a
  Frost hit on a Chilled enemy FREEZES it (1.1 s; then not again for 4 s; an elite 0.6 s, a boss never); an attack on one
  enemy also hits those within 1.5 tiles for 100%. AS TODAY (set: “everything looks good”).
- Behind: leaves FROZEN GROUND for 4 seconds; enemies within it are Chilled. HIS WORDS. It does no damage. HIS WORDS (“the
  slow is enough”). No passing through, no change of the attack's damage: HIS WORDS.
- What the ground's Chill comes to: slowed 30% (more with the attribute, 70% at most), lasting 2.5 s after the enemy
  leaves. Today: 40% (75% at most), gone 0.7 s after it leaves.
- CAN THE GROUND FREEZE? Not by itself: it Chills, again and again, and never freezes. FOLLOWS from his text of Frost
  (“Hitting a Chilled enemy applies Freeze”: Freeze comes from a hit), and AS TODAY. A Frost HIT on an enemy the ground has
  Chilled freezes it at once, as on any Chilled enemy: AS TODAY (today's ice chills too).

**LIGHTNING.**
- In front: converts to lightning; 25% increased lightning damage. AS TODAY. Each hit applies SHOCK. HIS WORDS. The arcs at
  the moment of the hit are gone, and their jumping on with them. HIS WORDS (“Change the game to my Shock (Recommended)”;
  this takes the place of his pick of 12 Nov, “Arcs keep jumping (Recommended)”).
- Whether an attack on one enemy also hits those beside it, as Flame's and Frost's do: FOR HIM (choice 3). This design's
  pick: yes, within 1.5 tiles for 100%.
- Behind: leaves SHOCKED GROUND for 4 seconds; enemies within it are Shocked. HIS WORDS. Its own lightning strikes are gone.
  HIS WORDS (“Yes, it applies Shock (Recommended)”). No passing through, no change of the attack's damage: HIS WORDS.
- Its state, SHOCK:
  - WHAT IT DOES: a Shocked enemy sends a bolt to another Shocked enemy for 40% of attack damage, as lightning damage.
    HIS WORDS. “Attack damage” is the hit that Shocked it, as it landed (as Burn's share is): FOLLOWS.
  - HOW OFTEN (his “periodically”) AND HOW LONG: FOR HIM (choice 4). This design's pick: every 2 seconds, and Shock lasts
    4 seconds: two bolts from each Shock.
  - ON ONE BEAT. The beat is one clock for the whole fight: every Shocked enemy sends its bolt at the same instant. That is
    what makes it readable: the Shocked crackle between beats, and on the beat the whole web flashes at once, with one
    crack of sound. Settled here (a clock for each enemy would scatter the bolts into noise).
  - TO WHOM: the nearest other Shocked enemy. HOW FAR: 3.5 tiles, the reach of today's arcs. Settled here: AS TODAY's reach.
  - A LONE SHOCKED ENEMY: nothing happens. FOLLOWS from his words (“to other shocked enemies”). It is also AS TODAY: today's
    arcs do nothing on a lone enemy either. So on a boss alone Lightning is its 25% and no more, until a second enemy is
    Shocked.
  - A BOLT IS NOT A HIT: it carries none of the attack's words, and it does not Shock or lengthen the Shock of the one it
    strikes (or a pack would stay Shocked for ever). AS TODAY's arcs.
  - SHOCKED AGAIN while Shocked: the harder of the two, and its time begins again; the beat is not disturbed. As Burn.
  - WHAT THE ATTRIBUTE ADDS, now that the count of arcs is gone: the bolt's damage, +0.5% a point, as today's arcs have it,
    and nothing else. Settled here: the count was the part that ran away (2 arcs at the start, 36 strikes at level 50), and
    his rule of 22 Nov is that attributes give less and less, not more and more. Where more bolts belong is the Mage's
    lightning tree (below): what is one class's own is in its tree.
  - WHATEVER ELSE SHOCKS AN ENEMY gives it this same Shock: bolts of 40% of the blow that Shocked it. That is every place
    that leaves the old 2-second mark today: the Mage's Stormcaller, Charged and Storm Warp, the Prism, the melds' own
    bolts. FOLLOWS: there is one Shock in the game, not two.
- What Shocked Ground comes to: every enemy within it is Shocked, again every half second, and stays Shocked 4 s after
  leaving; on each beat each of them sends a bolt of 40% of attack damage (the average hit of the attack that left the
  ground). One enemy alone in it: nothing.

**POISON.**
- In front: converts the attack's damage to poison damage. HIS WORDS. How hard the hit is (20% softer today, where the
  other three are 25% harder): FOR HIM (choice 1). This design's pick: as the other three, 25% increased poison damage
  (growing with Dexterity, as all of Poison does), and the 20% softer hit goes.
- Each hit applies POISON: 20% of attack damage as poison damage over 4 seconds, 4 deep (8 for a Ranger with Venom). AS
  TODAY (his text is set to it).
- Nothing for a second enemy: Poison in front gives an attack on one enemy no hit on those beside it. AS TODAY, and it is
  what sets Poison apart: his rulebook has poison “for the long fight on one enemy”.
- Behind: leaves a Poison Cloud, as it is. HIS WORDS (his pick). It never changed the attack's damage and still does not.
- WHAT CONVERTING MEANS:
  - FOR THE HIT: all of it is poison damage. On gear “+N% Poison Damage” makes it more, in place of Physical Damage; “Adds
    X-Y Poison Damage” is inside it; Power in front adds nothing to it (physical only).
  - FOR THE DOSE: its share of the hit as it landed, as now. Poison Damage on gear reaches the dose ONCE, through the hit.
    Nothing is counted twice: the rule of 22 Nov (“Yes both”) already gives exactly this when the hit is poison.
  - FOR GEAR'S OTHER LINE: “Adds X-Y Poison Damage” works as the other three's flat damage does: inside a poison hit;
    beside any other hit, a small blow of poison damage of its own. (Today it is a dose over 4 s on every hit.) FOLLOWS.
  - FOR THE BITES: poison's bites are poison damage (today physical with a mark). No number moves: nothing withstands it.
  - FOR RESISTANCES: none new. Monsters withstand no kind; the hero's Poison Resistance is against monsters' poison, as it
    is.

### As one table

| Word | In front | Behind | Its state | Its ground |
|---|---|---|---|---|
| Power | 25% increased physical damage only; +20% size; one-enemy attacks hit those within 1.2 tiles for 50%. HIS WORDS | Might: +6% damage a hit landed, 5 s, 5 deep. AS TODAY | Might (on the hero) | none |
| Flame | converts to fire; 25% increased fire damage; applies Burn; one-enemy attacks hit those within 1.5 tiles for 100%. AS TODAY | leaves Burning Ground, 4 s. No passing through, the attack's damage unchanged: HIS WORDS. Softer hit: FOR HIM | BURN: 30% of attack damage as fire over 3 s; one at a time. AS TODAY | BURNING GROUND: enemies within are Burned; no harm of its own. HIS WORDS |
| Frost | converts to frost; 25% increased frost damage; applies Chill; a hit on a Chilled enemy Freezes; the same 1.5 tiles for 100%. AS TODAY | leaves Frozen Ground, 4 s. The same three lines as Flame | CHILL: slowed 30%, 2.5 s. FREEZE: 1.1 s, then not for 4 s. AS TODAY | FROZEN GROUND: enemies within are Chilled; no damage; never freezes by itself. HIS WORDS |
| Lightning | converts to lightning; 25% increased lightning damage (AS TODAY); applies Shock, no arcs at once (HIS WORDS); hits those beside a one-enemy attack: FOR HIM | leaves Shocked Ground, 4 s. The same three lines as Flame | SHOCK: on the beat, a bolt to the nearest other Shocked enemy within 3.5 tiles for 40% of attack damage (HIS WORDS); the beat and its length FOR HIM (pick: every 2 s, 4 s) | SHOCKED GROUND: enemies within are Shocked; no strikes of its own. HIS WORDS |
| Poison | converts to poison (HIS WORDS); how hard: FOR HIM (pick: 25% increased poison damage, no softer hit); applies Poison | leaves Poison Cloud, 5 s. AS TODAY | POISON: 20% of attack damage as poison over 4 s, 4 deep (the Ranger's Venom, 8). AS TODAY | POISON CLOUD: 25% of attack damage a second, and 2 s after leaving. AS TODAY (his pick) |

Every number above is rank I before attributes. What grows: every “25% increased” by 0.6% a point; Burn 0.8%; Chill 0.3%
(70% at most); Shock's bolt 0.5%; Poison's dose 0.4%; the cloud 0.5%; Might 0.1%. All AS TODAY.
