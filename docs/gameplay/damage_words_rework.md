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
- THE BALANCE, in one line each: the best single-target builds of the 25 Nov check are untouched, and those of 22 Nov but
  for two (Eruption a little less; Fumes by choice 1); Lightning's clearing of packs with a tap attack is what changes
  most (it was the fastest of every hero, by the arcs that now go); words behind stop being a loss on one enemy.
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
  had arcs less one (`_jump`, his pick of 12 Nov 2026, “Arcs keep jumping (Recommended)”): 2 arcs strike up to 4 enemies,
  6 arcs (a level 50 hero) up to 36. The Mage's talent Forking adds 2 arcs. An arc is plain lightning damage; nothing of
  the attack's words goes with it.
- “SHOCKED” EXISTS ALREADY, AS A MARK ONLY (`monster.gd shock_t`, line 233; `hero.gd`, about line 902): a lightning hit, an
  arc, and several talents' and melds' bolts leave an enemy “shocked” for 2 s (`assets/talents.json`, `shockSecs`). It does
  nothing by itself. What reads it: the Mage's Overload (a shocked enemy that dies passes it on) and the melds Jolt and
  Tempest. The unique Prism leaves it too.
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

---

## 3. Rank II, and the melds made with these five

### Rank II

A ranked word is its word, its own figures half as strong again, the attribute on top: AS TODAY. So each follows:

| Word | In front | Behind |
|---|---|---|
| Power II | 37.5% increased physical damage; +30% size | Might +9% a hit |
| Flame II | 37.5% increased fire damage; Burn 45% over 3 s | Burning Ground whose Burn is 45% over 3 s |
| Frost II | 37.5% increased frost damage; Chill 45% (70% at most) | Frozen Ground whose Chill is 45% |
| Lightning II | 37.5% increased lightning damage; Shock's bolts 60% | Shocked Ground whose bolts are 60% |
| Poison II | by choice 1 (the pick: 37.5% increased poison damage); doses 30% over 4 s | a cloud of 37.5% a second |

What rank does not change: the times (Burn's 3 s, Chill's 2.5 s, Shock's and the grounds' 4 s), Shock's beat, the freeze,
how deep doses add up, how far a splash reaches.

### The melds: what the standing rule does by itself

A melded word does the work of both its words, each at three quarters of its figure, and has a twist of its own in front
and behind. 115 melds are made with at least one of the five: 25 with each, the ten made of two of them counted once
(`assets/words/words.json`, `assets/words/melds52.json`). By the standing rule every one of them takes the new rules for
its words WITHOUT being touched:

- its Power: physical damage only (the Power design);
- its Flame or Frost in front: nothing changes;
- its Lightning in front: Shock, with bolts of 30%, in place of 2 arcs at once of 30%;
- its Poison in front: poison damage; how hard, by choice 1;
- a meld of two kinds of damage is half of each (his words, 24 Nov 2026: “It should've never been one element that's that
  whole point of the meld”): Eruption, Avalanche, Thunder, Scald, Wildfire, Hailstorm as today; and, now that poison is a
  kind, BLIGHT half physical and half poison, FUMES half fire and half poison, FROSTBITE half frost and half poison,
  CONTAGION half lightning and half poison;
- behind: it does not turn the hit, does not pass through, and is as soft as choice 2 leaves it; its ground is the named
  ground.

No meld's own twist reads the passing through (the two that say “Passes through” in their text, Rekindle and Flashfreeze
behind, say it of their word, not of their twist), and none depends on the word behind turning the hit, but for Fervor,
flagged below. What is left is what each one's OWN twist does, by kind.

**Kind A. In front, nothing of its own is touched.**
- Power's 25, as the Power design has them: Eruption, Avalanche, Thunder, Blight, Demolition, Sunder, Onslaught, Bloodlust,
  Duelist, Berserk, Bulwark, Momentum, Haymaker, Cataclysm, Onrush, Maw, Splinter, Doom, Stasis, Shackle, Charnel,
  Impaler, Gore, Guillotine, Upheaval. One thing better than the Power design had it: none of them loses anything to a
  word behind any more.
- Flame's: Scald, Powderkeg, Cauterize, Fervor, Anvil, Bloodboil, Brand, Brimstone, Cinderbrood, Cinderward, Cremate,
  Embers, Firetrap, Firewalk, Firewhirl, Flashfire, Nova, Rekindle, Slowburn, Sunspear. (Wildfire is in kind B; Fumes
  with Poison's.) Three leave fire on the floor by their twist in front, Eruption (its molten pool), Inferno (burning
  enemies set the ground alight) and Smoulder (smouldering ground where one dies): that fire is Burning Ground now (kind
  D).
- Frost's: Avalanche, Scald, Frostbite, Shatter, Shiver, Rime Ward, Blizzard, Coldblood, Coldcut, Coldsnap, Drift,
  Flashfreeze, Frostlock, Glacier, Glide, Hoarfrost, Icebound, Icebreaker, Icelance, Permafrost, Rimeblood, Sleet,
  Whiteout, Wintergrave. (Hailstorm is in kind B.)
- Poison's: they deal poison damage now, and their twists, which are all about doses and clouds, are as they were: Fumes,
  Frostbite, Rupture, Siphon, Bloat, Bogborn, Canker, Fever, Gangrene, Hemlock, Hornet, Miasma, Mire, Needle, Nightshade,
  Pestilence, Plague, Spore, Stagnation, Stinger, Strangler, Sump, Viper. (Contagion is in kind B; Blight is flagged.)

**Kind B. In front, a twist that rides Lightning's arcs: it rides Shock's bolts instead, bolt for arc.** Wherever a meld's
twist says what happens to an enemy that an arc strikes, it now happens to an enemy that a bolt of this attack's Shock
strikes. Twelve: Wildfire (it is set burning), Hailstorm (chilled; a frozen one passes the bolt on), Contagion (poisoned),
Conduit (he is healed), Seeker (the bolts go to the Shocked enemy with the least life, and can be critical), Quicksilver
(a little speed), Fulgurite (stunned a moment), Lodestone (dragged toward the sender), Jinx (cursed), Stormglass (the bolt
hangs on a slowed enemy), Galvanic (it bleeds), Smite (culled). In the code all twelve hang on the same three hooks,
which the new bolts must call (part 7). The bolts come on the beat and only among the Shocked, so these twists come less
often and to fewer enemies than today: that is the change he asked for, not a fault.

**Kind C. In front, bolts of the meld's own make: they stay as they are.** Forking (its own fork to a second enemy, at
once), Chain Reaction (an explosion's arcs), Fractal (its copies' forks), Static (its shield's arcs), Stormlance,
Stormwake (its souls' bolts), Tether (arcs between held enemies), Thunderclap. Their Lightning still becomes Shock. Where
one of these bolts leaves the old “shocked” mark today, it leaves Shock.

**Kind D. Behind, fire, ice or a storm on the floor: it is the named ground, whoever laid it.** One rule for all the fire,
ice and storm the hero leaves, a meld's and a talent's too: FOLLOWS from his naming (a named thing means one thing
everywhere; his “Yes, name it (Recommended)” to Cracked Ground). Each keeps its own size and time and what its meld does
to it:
- FIRE is Burning Ground: it Burns, as hard a second as it burned a second, and does no harm of its own. Rekindle (flares
  up once more), Flashfire (hotter and shorter), Smoulder (three times as long), Inferno (spreads), Slowburn, Bloodboil,
  Cremate, Embers, Nova, Sunspear, Powderkeg, Firewalk's footprints, Wildfire, and the three of kind A.
- ICE is Frozen Ground: it Chills as Frost's does, and does no damage. Permafrost (lasts the fight), Glacier (creeps
  outward), Coldsnap (melts fast and freezes as it goes), Flashfreeze (a second sheet that freezes), Coldblood, Coldcut,
  Icelance, Sleet, Glide.
- A STORM is Shocked Ground: it Shocks, its bolts as big as its strikes were, and strikes nothing by itself. Tempest (twice
  as long), Stormfront (wider, drifting), Conduit, Smite, Thunderclap, Jinx, Hailstorm.

**Kind E. Behind, an effect of the meld's own that never was the ground's bite: unchanged.** All the rest: every meld of
Poison (clouds are not touched), every meld of Power, and the fire, frost and lightning melds that set burning, chill,
freeze or strike by themselves (Anvil, Cinderward, Firetrap, Firewhirl, Brimstone; Drift, Frostlock, Hoarfrost, Icebound,
Icebreaker, Blizzard, Rimeblood; Fulgurite, Static, Lodestone, Stormglass, Galvanic, Stormlance, Quicksilver, Overcharge,
Fractal, Tether, Stormwake, Forking, Chain Reaction, Thunder, and the like). Seeker behind (lightning goes to the marked
enemy first) rides the bolts, as kind B.

### The flagged ones: what would break, go empty, or change in a way worth his eye

For each, what Build does so that nothing breaks. None is redesigned here: each comes up by itself when the Story chat
reaches that meld's description with him, and is a card for Design if he then changes what it does.

| Meld | What happens | Until he says otherwise |
|---|---|---|
| Blight, in front | “The hit is not weakened” says nothing once Poison's softer hit is gone (choice 1, its first two answers). Its other two effects stand | its text loses the phrase |
| Thunder, in front | “One big bolt instead of arcs”: with no arcs, it is instead of Shock | Thunder applies no Shock; its bolt 50% harder and its stun as today |
| Overcharge, in front | “adds one more arc, up to five”: there is no count of arcs to add to. EMPTY | each step of its frenzy sends each of its Shock's bolts to one more Shocked enemy, up to five more |
| Tempest, in front | half of it is Lightning's own now: “arcs keep leaping between them” is what Shock does | its Shock lasts twice as long (its “stay shocked longer”); its own web of arcs goes |
| Stormfront, in front | its links (lightning flicking between everything one hit struck, 4 s) are Shock under another name: it does one thing twice | its links stay as they are, beside Shock |
| Jolt, in front | reads “shocked”: a hit on a Shocked enemy is a jolt of 150%, and the Shock is spent. It works, and now costs something: the jolt ends the Shock and its bolts | as today |
| Jolt, behind | “lets loose all its bolts in one moment” is sized by the storm's strikes, which are gone | its burst as big as today's |
| Frostbite, behind | “The ice on the ground poisons what crosses it”: its poison is sized by the ice's damage, which is gone. EMPTY | the ice's old figure (10% of attack damage a second, growing as it did) stays as Frostbite's own, for its poison |
| Fumes, behind | lays Burning Ground and a Poison Cloud on one spot, and its cloud “explodes when anything burning enters it”. Once the ground Burns, the cloud would set itself off at every use | only a Burn from a hit sets the cloud off, not the Burn of a ground (so it plays as today) |
| Wildfire, behind | its sparks are sized by what the burning ground does a second, which is smaller now | the sparks keep today's size |
| Contagion, behind | “The poison cloud shocks whatever stands in it”: a bolt of its own. Whether “shocks” should now mean Shock is a question for its description | unchanged |
| Eruption, in front | its molten pool is Burning Ground: an enemy burning from the hit and standing in the pool burns ONCE, as hard as the hotter of the two. Today both burn it | a small loss (part 5) |
| Permafrost, behind | ice that lasts the whole fight did 10% a second all that time. Now it Chills only | a real loss of damage; his words |
| Fervor, behind | “your fire a little”: the word behind no longer makes the attack fire, so its hotter fire helps only fire he does some other way | as it falls out |
| Scald, behind | its steam “hurts and hides”: the hurting is its own twist, not the ice's | the steam keeps its harm; its slow is Chill |
| Hailstorm, behind | “A storm of ice that slows and strikes.”: the striking was the storm's own | Shocked Ground that also Chills |

---

## 4. The trees, the uniques, and the monsters' side

### The trees (`assets/talents.json`; `heroes/mage.gd`, `heroes/brawler.gd`)

What is a class's own is in its tree, and stays there. What touches these words:

- THE MAGE'S LIGHTNING PATH. FORKING (“Lightning arcs to two more enemies.”): each bolt of her Shock goes to the THREE
  nearest other Shocked enemies, not one. FOLLOWS, so that the talent keeps its meaning; and it is where his rule of 12 Nov
  lives on (“I want things to compound on each other as you get further and further into your build.  Same kind of thing
  with all the jumping lightning bolts if you focused really hard into lightning as a mage.”). OVERLOAD (“A shocked enemy
  that dies passes its shock on to the three nearest.”): it passes on the real Shock now, bolts and all, so a web spreads
  to enemies not yet Shocked. STORMCALLER, CHARGED, STORM WARP: their bolts leave Shock.
- THE MAGE'S FIRE PATH. KINDLING's burning patch is Burning Ground, and its own text (“whatever stands in it burns”) is now
  exactly true. But Kindling waits on her fire HITTING: with Flame only behind, her attack is no longer fire. SEARING,
  HEARTH and INFERNO see an enemy Burned by a ground as burning.
- THE MAGE'S FROST PATH. RIME (the patch shatters when an enemy dies on the ice Frost leaves): as it is, on Frozen Ground.
- THE RANGER'S VENOM (eight doses deep; a poisoned enemy that dies bursts in a cloud): as it is.
- THE BRAWLER'S STANCES, VIPER JAB AND THUNDER KNEE, THE TINKERER'S MAD MIXTURE AND COIL: the tree's own poison and
  lightning, not the words': as they are. Where their lightning left the mark, it leaves Shock.

### The uniques (`uniques.gd`)

- THE KINDLING ROD AND THE ICICLE make every hit fire or frost whatever the words, and wipe a Poison word's doses: as they
  are.
- THE ROT AXE changes by the conversion: it works on PHYSICAL hits (no harm of their own; they poison instead). A Poison
  attack is no longer physical, so with the Rot Axe it hits as any poison attack and the axe adds nothing to it. Today the
  two work together. To be told to him as news.
- THE PRISM (what fire, frost or lightning hits burns, is chilled and is shocked): its shock is the real Shock now.
- THE POLYGLOT'S MANTLE (two damage words a side): the first word in front that has a kind decides the attack's kind, as
  today; beside Poison in front, Power adds size and splash only.

### The monsters' side: all five STAY

| Word on a monster | Stays or follows | Why |
|---|---|---|
| Power | stays | not his words' subject (the Power design) |
| Flame | stays | it already burns the hero by Burn's numbers (30% of the blow over 3 s) |
| Frost | stays | slowed 30% for 2 s (the hero's Chill on a monster is 2.5 s) |
| Lightning | stays | the hero is “shocked” 3 s: every blow on him a fifth harder. THIS IS NOT THE NEW SHOCK: one name, two things (part 8) |
| Poison | stays | the blow keeps its kind and the poison comes on top. Converting it would change how hard poison monsters hit against armour and against Poison Resistance: a card of its own if he wants it |

No monster passes through, hits softer or leaves the hero's three grounds: the monsters' own grounds (`foe_words.gd`) are
not this card's.

---

## 5. The balance

(30 Nov 2026, after Build's damage check with all five on: whether Poison became every hero's best, and what to do, is
`damage_words_poison.md` beside this. In short: no poison number moves; the check's own sum counted Poison Damage twice on a
meld of two kinds, and mended, Poison stands among the other words.)

### How this was worked

By hand: the code's own sums (`words.gd resolve`, `monster.gd`, `wakes.gd`), put through a small script, for the heroes
of the 22 Nov damage check (their attributes and attack speeds from its own output, `damage_check_2026-11-22_even.txt`).
The game was not run. The sums were held against the check's own “worked out” lines for a level 10 hero and agree: Power
in front 1.60 times here, 1.58 there; Lightning in front (the Tinkerer) 1.32 and 1.31; Poison in front (the Ranger) 1.16
and 1.18. They are shares of an attack, with no gear and no talents unless said: they show which way and about how far,
not damage a second in a real fight. What needs the damage check run is listed at the end of this part.

The sums, so that anyone can do them again (r = attacks a second; A = the word's attribute as the game counts it: in full
to 50, then 50 + 100 x ln(1 + the rest / 100)): the hit with a damage word, 1 + (25 + 0.6 A) / 100; burning a second,
(30 + 0.8 A) / 3 % of the hit, one at a time, and a quarter more from fire hits on a burning enemy; poison a second with
n doses up, n x (20 + 0.4 A) / 4 % of the hit; an arc or a bolt, (40 + 0.5 A) % of the hit; today's arcs, 2 + one for
every 40 A, each jumping on as many times less one; today's grounds a second, 25 + 0.6 A, 10 + 0.2 A and (a strike) 30 +
0.6 A % of the hit, the hit 30% softer; Might, 6 + 0.1 A % a step, five deep.

### In front, on one enemy

A word alone in front of the quick attack, rank I, no gear. Damage a second as a multiple of the same attack with no word.
The enemy lives long enough for the doses to build and the burning to stay lit. Flame's figure has burning's own quarter in
it (a burning enemy takes a quarter more from fire hits).

| Hero | Power | Flame | Frost | Lightning | Poison TODAY | Poison, the pick (+25%) | Poison, converts and no more | Poison, 20% softer kept |
|---|---|---|---|---|---|---|---|---|
| a new Warrior (Strength 14) | 1.33 | 1.84 | 1.33 | 1.33 | 0.98 | 1.58 | 1.22 | 0.98 |
| level 10 Warrior (Strength 59) | 1.60 | 2.36 | 1.60 | 1.60 | 0.96 | 1.56 | 1.20 | 0.96 |
| level 10 Ranger (Dexterity 59, Venom) | 1.30 | 2.21 | 1.60 | 1.60 | 1.16 | 2.32 | 1.45 | 1.16 |
| level 10 Mage (Intelligence 59) | 1.29 | 2.39 | 1.60 | 1.60 | 0.97 | 1.58 | 1.22 | 0.97 |
| level 50 Warrior (Strength 379, Dexterity 116) | 2.42 | 3.95 | 2.42 | 2.42 | 1.10 | 2.54 | 1.37 | 1.10 |
| level 50 Ranger (Dexterity 394, Venom) | 1.98 | 3.58 | 2.44 | 2.44 | 1.35 | 4.11 | 1.68 | 1.35 |
| the same Ranger without Venom | 1.98 | 3.58 | 2.44 | 2.44 | 1.07 | 3.28 | 1.34 | 1.07 |
| level 50 Tinkerer (Dexterity 403, Intelligence 111) | 1.82 | 2.50 | 1.84 | 1.84 | 1.05 | 3.22 | 1.31 | 1.05 |
| level 50 Mage (Intelligence 351, Dexterity 116) | 1.73 | 3.75 | 2.38 | 2.38 | 1.06 | 2.45 | 1.32 | 1.06 |

(The Mage with Hearth: Flame 5.54.)

Reading it:

- TODAY POISON IN FRONT IS THE WEAKEST WORD BY FAR, and for a hero without Dexterity it is worse than no word (0.96 to
  0.98). The reason is in the record: on 22 Nov the three elements were given Power's bonus to the hit (+25% and growing),
  the dose was spread over its 4 s (a quarter as much a second) and held to four deep, and Poison kept its 20% softer hit.
  The other four words are now 1.7 to 4 times an attack at level 50; Poison is 1.05 to 1.35.
- So his words, “poison damage is always the strongest build for classes”, are not what the game is today. The last run of
  the 22 Nov check (`damage_check_2026-11-22_meld_rank2.txt`): every hero's best words with Poison are below his best
  words without, but for the Brawler's Fumes and Precise (a meld of Flame and Poison, his best into one elite, 372,466 a
  second). The run of 25 Nov with every meld on (`damage_check_2026-11-25.html`): no meld of Poison is any hero's best
  words; the Ranger's best of his own kind, Blight, 281,600 a second, where the Tinkerer's best is 561,201. Nothing has
  been run since.
- CONVERTING, BY ITSELF, DOES NOT MAKE POISON WEAKER OR STRONGER on a hero without gear. With gear it changes WHICH bonus
  the hit takes: Poison Damage in place of Physical Damage. A hero geared for poison gains (one figure now serves the hit
  and the dose; the dose still gets it only once); a Strength hero leaning on Physical Damage loses.
- THE THREE ANSWERS TO CHOICE 1. With the pick, Poison stands with the others: below Flame for the Warrior and the Mage
  (whose Dexterity is low), the best word on ONE enemy for the two Dexterity heroes (the Ranger with Venom about 15% over
  Flame, the Tinkerer more, because her Flame grows with her low Intelligence). And only on one enemy: Poison gives
  nothing against a pack, where Flame, Frost and (by choice 3) Lightning hit everything beside the target. That is the
  place his rulebook gives it: “for the long fight on one enemy”. With either other answer Poison stays at the bottom of
  the five for nearly every hero, as it is today: at level 50 about half of Flame or less, and with nothing for a pack.

Poison and gear, two worked cases (the 22 Nov check's level 50 heroes as they were geared, both with Physical and Poison
Damage on their gear):

| Case | The hit's bonus from gear, today | New | The dose's |
|---|---|---|---|
| the Ranger (Damage +54%, Physical +323%, Poison +282%), Poison in front | x4.77 | x4.36, 91% of today's | the same as today |
| the Warrior (Physical +405%, Poison +241%), Blight: half physical, half poison | x5.05 | x4.23, 84% of today's | the same as today |

So a Strength hero's Blight loses about a sixth of its hit to the conversion on that gear (and more by choice 1 if Poison
gets no bonus of its own for its half); a hero who gears for poison alone loses nothing.

### Lightning in front: packs

This is where the game changes most. A pack of six in a knot; the word alone in front, rank I, no gear.

A TAP ATTACK (it strikes one enemy). Damage a second on the whole pack, as a multiple of the bare tap attack on one enemy:

| Hero | Power | Flame | Frost | Lightning TODAY | Shock, his words alone | Shock, and it hits those beside for 100% (the picks) | the same at 50% | 100%, beat of 1 s |
|---|---|---|---|---|---|---|---|---|
| a new Warrior | 4.7 | 11.1 | 8.0 | 3.8 | 1.3 | 9.8 | 5.7 | 11.6 |
| level 10 Warrior | 5.6 | 14.2 | 9.6 | 7.2 | 1.6 | 12.5 | 7.3 | 15.4 |
| level 10 Ranger | 4.5 | 13.3 | 9.6 | 7.2 | 1.6 | 11.3 | 6.6 | 13.0 |
| level 50 Warrior | 8.5 | 23.7 | 14.5 | 19.1 | 2.4 | 20.7 | 12.1 | 26.8 |
| level 50 Ranger | 6.9 | 21.5 | 14.7 | 19.5 | 2.4 | 18.2 | 10.6 | 21.7 |
| level 50 Tinkerer | 6.4 | 15.0 | 11.0 | 10.0 | 1.8 | 12.5 | 7.3 | 14.0 |
| level 50 Mage | 6.1 | 22.5 | 14.3 | 18.4 | 2.4 | 19.4 | 11.3 | 24.6 |

(Today's Lightning is counted to the five other enemies of this pack; in a bigger pack it goes on to 36 strikes a hit at
level 50, where the others stop at what stands beside the target.)

- BY HIS WORDS ALONE, A LIGHTNING TAP ATTACK DOES NOTHING TO A PACK. The hit Shocks the one enemy it strikes; nothing else
  is Shocked; no bolt flies. Flame, Frost and Power all make an attack on one enemy hit those beside it; Lightning's way of
  doing that was the arcs at once, which go. On the attack a hero uses most, the word would be its 25% and no more. That is
  “plainly useless” beside Flame and Frost, and it is choice 3.
- WITH THE PICKS (it hits those beside for 100%, as Flame and Frost; a beat of 2 s) Lightning lands between Frost and
  Flame for every hero. With a beat of 1 s it passes Flame for most.

AN AREA ATTACK that hits all six. Damage on the whole pack for each use, in hits of the bare attack on one enemy (the
attack with no word is 6.0):

| Hero | Used every | Flame | Lightning TODAY | Shock, 2 s beat, 4 s (the pick) | Shock, 1 s beat, 3 s |
|---|---|---|---|---|---|
| a new Warrior | 0.3 s (a Whirlwind's cuts) | 10.3 | 15.5 | 8.6 | 9.1 |
| | 1 s | 11.1 | 15.5 | 9.9 | 11.8 |
| | 4 s (a cooldown) | 11.3 | 15.5 | 15.5 | 19.3 |
| level 50 Warrior | 0.3 s | 20.9 | 64.6 | 17.5 | 20.6 |
| | 1 s | 27.2 | 64.6 | 24.6 | 34.6 |
| | 4 s | 41.7 | 64.6 | 54.6 | 74.7 |
| level 50 Mage | 0.3 s | 20.5 | 62.4 | 17.2 | 20.1 |
| | 1 s | 26.5 | 62.4 | 23.9 | 33.5 |
| | 4 s | 40.2 | 62.4 | 52.7 | 72.0 |

- Today's Lightning is the top of every row: that is the record's “Lightning clears packs fastest for every hero” (25 Nov).
- Shock does not grow with how fast he attacks (it refreshes; it does not add up), so it is worth most on a big slow hit
  and least on a fast one: the reverse of today's arcs.
- With the pick (2 s, 4 s) Shock is a little under Flame on fast attacks and about a third over it on slow ones: the same
  league. With 1 s and 3 s it is over Flame nearly everywhere, by up to four fifths.
- At the start of the game a slow area attack's Shock does exactly what today's arcs do (15.5); at level 50 it does less
  (54.6 against 64.6), because the count of arcs no longer grows.

### Behind

ONE ENEMY that stays in the ground a tap attack leaves. The whole attack with the word behind, as a multiple of the same
attack with nothing behind:

| Hero | Flame behind TODAY | Frost TODAY | Lightning TODAY | Flame, softer hit gone (the pick) | softer by 15% | softer by 30%, as today |
|---|---|---|---|---|---|---|
| a new Warrior | 0.92 | 0.79 | 1.21 | 1.13 | 0.96 | 0.79 |
| level 10 Warrior | 1.07 | 0.83 | 1.49 | 1.22 | 1.04 | 0.86 |
| level 10 Ranger | 0.92 | 0.78 | 1.17 | 1.13 | 0.96 | 0.79 |
| level 50 Warrior | 1.31 | 0.91 | 1.97 | 1.38 | 1.17 | 0.97 |
| level 50 Ranger | 1.05 | 0.82 | 1.42 | 1.22 | 1.03 | 0.85 |
| level 50 Tinkerer | 0.88 | 0.76 | 1.08 | 1.11 | 0.94 | 0.78 |
| level 50 Mage | 1.22 | 0.88 | 1.77 | 1.32 | 1.12 | 0.93 |

(Frost and Lightning behind, new, on one enemy alone: 1.00, 0.85 or 0.70 by the same three answers. Frost adds its Chill;
Lightning a Shock with no one to send a bolt to.)

- TODAY A WORD BEHIND IS OFTEN A LOSS ON ONE ENEMY: Frost behind always, Flame behind for a new hero. The 30% softer hit
  costs more than the ground gives back; it pays only when the shot passes through several or several stand in the ground.
- With the passing through gone and the grounds weaker (both his words), keeping any of the softer hit makes all three
  words behind worse than an empty slot on one enemy, at every level. That is the case for letting it go (choice 2).
- LIGHTNING BEHIND LOSES ITS PLACE AGAINST ONE ENEMY. Today's storm strikes one enemy twice a second, so against a lone
  enemy it is the best of the three (1.21 to 1.97). Shocked Ground does nothing to a lone enemy. His words; to be told.

SIX ENEMIES that stay in the ground a tap attack leaves. What the ground adds a second on all six together, in hits of the
attack; beside it, what Might at five deep adds on the one he hits:

| Hero | Burning Ground, today | new | Frozen Ground, today | new | Shocked Ground, today | new, 2 s beat | new, 1 s beat | Might |
|---|---|---|---|---|---|---|---|---|
| a new Warrior | 1.40 | 0.82 | 0.54 | none | 0.54 | 1.41 | 2.82 | 0.39 |
| level 10 Warrior | 2.53 | 1.54 | 0.91 | none | 0.91 | 2.08 | 4.16 | 0.68 |
| level 50 Warrior | 5.98 | 3.73 | 2.06 | none | 2.06 | 4.13 | 8.27 | 2.08 |
| level 50 Ranger | 6.07 | 3.79 | 2.09 | none | 2.09 | 4.19 | 8.37 | 2.65 |
| level 50 Mage | 5.81 | 3.62 | 2.01 | none | 2.01 | 4.03 | 8.07 | 1.32 |

- Burning Ground does about two fifths less a second than today (his words: “its a trade off”), but its Burn goes on 3 s
  after an enemy leaves, where today's ground stops at its edge. An enemy that stands the whole 4 s takes about the same in
  all as today (65% of the attack's hit against 70%); one that only runs through takes far more than today.
- Shocked Ground goes from the best ground against one enemy to the best against a pack, and nothing against one.
- On a full pack that stays put, a ground adds more than Might; on a boss, or anything that walks out, less. Might stays
  the word behind for every fight; the grounds are for crowds. Neither is plainly best. With a beat of 1 s Shocked Ground
  would be three times Might and more on a full pack at level 50: too much; another reason for the pick.

### The checks' builds: who gains, who loses

| Build (which check found it best) | What changes | About how much |
|---|---|---|
| Behind, in every best build of both checks: Power II and Fleeting; Haymaker; Momentum | nothing | none |
| The best into one elite: Fire II and Swift (Ranger); Rekindle (Ranger, Tinkerer, Brawler, 25 Nov); Anvil and Twin, Sunder, Shiver (Warrior); Scald (the Mages, the Warlock, 25 Nov); Brand, Brimstone | nothing: Flame, Frost and Power in front are not changed, and none of these builds carries a word behind that changes | none |
| Eruption and Swift (the Warlock's and the fire Mage's best into one elite, 22 Nov) | its molten pool no longer burns on top of the hit's own Burn: only the hotter | by hand about a tenth less on an enemy that stands in the pool; none on one that does not |
| Fumes and Precise (the Brawler's best into one elite, 22 Nov) | half fire, half poison; by choice 1 its 20% softer hit goes (the pick) or stays | the pick: about a quarter more on the hit; 20% softer kept: about as today, half of it now poison |
| Blight (the Ranger's best of his own kind, 25 Nov; the Warrior's poison line) | half physical, half poison; each half takes its own bonus from gear | a Dexterity hero, the pick: about a fifth more; a Strength hero: a sixth to a quarter less |
| Forking and Swift (the Tinkerer's best of all, 22 Nov; the fastest through a pack for the Tinkerer, the Ranger and the Brawler, 25 Nov: 1.8 to 2.7 s) | Lightning's arcs at once go; its own fork stays; Shock on what its two shots strike | one enemy: none. A pack: most of its clearing goes by his words alone; with choice 3's pick it is in Flame's league again. Needs the check |
| Wildfire (the fastest through a pack for the Mages, the Warlock and the Brawler: 2.6 to 4.0 s) | its Flame still hits those beside the target, so they are all Shocked and Burned; its arcs' burning rides the bolts | less than today (no 36 strikes), still among the fastest by hand. Needs the check |
| Jolt, Seeker (the Tinkerer's first and third of her own kind into one elite, 25 Nov) | one enemy: Jolt's jolt as today; Seeker's arcs never mattered on one enemy | none on one enemy |
| A new player's first pairings: a word in front, Flame, Frost or Lightning behind | no softer hit (the pick), no passing through, a ground that sets a state | one enemy: from a loss (0.79 to 0.92) to even or a gain (1.00 to 1.13); Power in front with Flame behind: from 0.93 to 1.33 of the bare attack for a new Warrior |
| Poison alone in front (no check picked it) | converts; by choice 1 | the pick: from the weakest word (about 1.0) to among the others (1.6 to 4.1) |

### Plainly best, plainly useless

- PLAINLY USELESS, IF NOT ANSWERED: Lightning in front of a tap attack by his words alone (choice 3); Poison in front if it
  converts and gets nothing (choice 1: it already is today); Flame, Frost or Lightning behind if any of the softer hit
  stays (choice 2).
- PLAINLY BEST, TO WATCH: none by hand with the picks. The two to watch in the check: Poison II in front for the Ranger
  with Venom on one enemy (4.11 at rank I here, the top of its row), and Shocked Ground under a tap attack in a tight pack.
- NOTHING ON A LONE ENEMY: Shock, in front and as a ground. On a boss alone Lightning is its 25%. As today in front; new
  for the ground.

### What needs the damage check run (`--only=dmg`, `check_dmg.gd`), not hand sums

1. Each hero's best words found afresh, into the elite and into the tough pack, switches off and on: above all the pack
   times of the lightning builds (Forking, Wildfire), which no hand sum can give.
2. Poison II and the poison melds for the Ranger with Venom and for the Tinkerer, gear chosen afresh for Poison Damage:
   whether the pick of choice 1 makes poison any hero's best into one enemy by more than a little.
3. Eruption, with its pool as Burning Ground.
4. A Strike and a Shot with each of the three words behind, into one enemy and into the pack: the hand sums of “Behind”.

One heavy thing at a time on the machine.

---

## 6. The choices left for him

Four. Each ready to ask as a pop-up, in this order; none waits on a later one.

**CHOICE 1. HOW HARD A POISON ATTACK HITS.** Poison in front will now turn the attack's damage into poison damage, as you
asked. Today a Poison attack also hits 20% softer, where Flame, Frost and Lightning each hit 25% harder: how hard should a
Poison attack hit?

1. **25% harder, like the other three (Recommended).** When you play: Poison reads and works as Flame, Frost and Lightning
   do: it converts, it is 25% increased poison damage, it applies Poison. A good word against one tough enemy; still
   nothing against a crowd.
2. **Neither softer nor harder.** When you play: it converts and poisons, with nothing added to the hit. It stays at the
   bottom of the five damage words, as it is today.
3. **Still 20% softer.** When you play: as today, only the damage is now poison damage. An attack with it does about as
   much as the same attack with no word.

Why the first: your words were “convert just like every other  damage word”, and the other three all come with the 25%. And
poison is not the strongest today: since it was mended on 22 Nov it is no hero's best in the damage checks, and on one
enemy it is the weakest of the five by far (part 5).

**CHOICE 2. THE SOFTER HIT BEHIND.** You asked whether an attack with Flame behind hits 30% softer because fire was too
strong. The record says no: the softer hit came with the passing through, as its price, in the game's first design, and
no balance check ever set it. Now that the passing through is gone, should the softer hit go too, for Flame, Frost and
Lightning behind alike?

1. **It goes (Recommended).** When you play: the attack hits as hard as with nothing behind it, and leaves its ground.
   Against one enemy a Strike of Flame does about an eighth more than a plain Strike; today it does a little less.
2. **Half of it stays: 15% softer.** When you play: about even with a plain Strike against one enemy; ahead only against a
   crowd.
3. **It stays: 30% softer.** When you play: behind any attack, Flame, Frost or Lightning is worse than an empty slot
   unless several enemies stand in the ground: about a fifth worse against one enemy, now that the grounds are weaker.

Why the first: what it paid for has gone, and with the weaker grounds (your pick) any softer hit makes a word behind a
loss.

The record, for whoever asks him: `docs/DESIGN_NOTES.md`, section 1, “Power words”, has as his decision at the game's
start (the notes' wording, not a quotation of him): “position matters. Flame Orb = a large projectile that explodes in a
fire area on contact. Orb of Flame = passes through enemies, less damage, leaves a trail of burning ground.” The figure is
the first build's (the same notes, section 3: “of Flame”: fire, -30% hit, projectiles pierce and leave a trail). The code's
own note is only “an element behind: it passes through, and hits softer”. Nothing anywhere says fire was too strong.

**CHOICE 3. A LIGHTNING ATTACK ON ONE ENEMY.** With your Shock, a Lightning attack that strikes one enemy Shocks only that
one, so no bolt ever flies and against a pack the word does nothing (today its arcs did that work). Flame and Frost make
such an attack hit the enemies beside its target as well: should Lightning do the same?

1. **Yes, as Flame and Frost do (Recommended).** When you play: a Lightning Strike or Shot also hits the enemies beside
   its target for 100%, and Shocks them all, so the bolts begin. Against a pack Lightning sits between Frost and Flame.
2. **Yes, but for 50%, as Power does.** When you play: those beside the target are hit half as hard, and are still all
   Shocked. Against a pack Lightning sits between Power and Frost.
3. **No.** When you play: Lightning is the word for attacks that already hit many (a Whirlwind, a Volley, an Orb) and for
   its ground. In front of a tap attack it is 25% more damage and nothing else.

Why the first: Power, Flame and Frost each give an attack on one enemy a hit on those beside it; without it Lightning
would be the only one that does nothing more for the attack you use most (part 5, the table of tap attacks).

**CHOICE 4. SHOCK'S BEAT.** How often should Shocked enemies send their bolts, and how long should Shock last? They all
send on the same beat, so the whole web flashes at once.

1. **Every 2 seconds, lasting 4 (Recommended).** When you play: two bolts from each Shock, a slow heavy crack. Lightning is
   in Flame's league: a little under it on fast attacks, about a third over it on big slow ones.
2. **Every second, lasting 3.** When you play: three bolts from each Shock, livelier and busier. Lightning becomes the
   hardest-hitting of the three against packs, by up to four fifths on big slow attacks.

Why the first: at 40% a bolt, two bolts give a pack what today's lightning gives it from an area attack at the start of
the game; three put Lightning on top, and its ground well over every other word behind.

### Settled without him: to be told as news, not asked

Each with its reason in parts 2 to 4.

- A word behind never changes an attack's damage (his answer of 19:50), so the Power design's one question is closed and
  its one loss is gone.
- Poison is a fifth kind of damage. Poison Damage on gear now makes poison HITS bigger too; the dose gets it once, not
  twice; “Adds X-Y Poison Damage” works as the other three's do.
- Blight, Fumes, Frostbite and Contagion are half one kind and half poison, as his rule of 24 Nov has every meld of two
  kinds.
- The grounds apply their state every half second; states refresh and never add up; a ground never lengthens a stronger
  state; the state's numbers grow as the word's do in front.
- Frozen Ground never freezes by itself; a Frost hit on an enemy it has Chilled does, as today.
- Every fire, ice and storm the hero leaves is the named ground, a meld's and a talent's too.
- Shock: one beat for all; the nearest other Shocked enemy within 3.5 tiles; nothing on a lone enemy; the attribute adds to
  the bolt's damage only; whatever Shocks an enemy gives it this Shock.
- The Mage's Forking sends each bolt of her Shock to three; her Overload passes on the real Shock.
- Rank II follows. The monsters' side stays, all five.
- The Rot Axe no longer works together with a Poison attack.
- Lightning behind does nothing to a lone enemy any more; Permafrost's ice no longer does damage.
- The sixteen flagged meld effects wait for their turn in the wording, each with a default that keeps it working.

---

## 7. What Build does next

No code is changed by this document. The whole is built behind switches that are OFF on the game's main line until his
yes; with all of them off, every number is as today (`checks/words_check.gd` must still differ by 0).

### The switches (`godot/scripts/words.gd`, beside `POWER_PHYS`; each with a `WS_…=1` for a run, as the Power design has)

| Switch | What it turns on |
|---|---|
| `POWER_PHYS` | the Power design, as written |
| `BEHIND_PLAIN` | a word behind neither turns the hit nor passes through; the softer hit by his answer (`BEHIND_SOFT`: 1.0, 0.85 or 0.7) |
| `POISON_KIND` | poison a fifth kind; Poison in front converts; its hit by his answer (`POISON_HIT`: +25, 0 or -20) |
| `SHOCK` | Lightning in front applies Shock; no arcs at once; `SHOCK_BEAT` and `SHOCK_SECS` by his answer (2 and 4, or 1 and 3); `SHOCK_REACH` 3.5; the hit on those beside by his answer (`LIGHT_SPLASH`: 1.0, 0.5 or none) |
| `GROUND_STATES` | Burning, Frozen and Shocked Ground apply Burn, Chill and Shock; ice does no damage (Shocked Ground needs `SHOCK`) |

One switch to a rule, so that each step is checked alone against today; for his look at it, all five on.

### The steps, in an order that can be built and checked one at a time

1. **`POWER_PHYS`.** The Power design's part 5, steps 1 to 3 and 5, as written. Its step 4 is answered by this card. Its
   `power_k` already treats every blow that is not physical alike, so the fifth kind needs no second change to it.
2. **`BEHIND_PLAIN`** (`words.gd resolve`).
   - The kind is read off the words in front only (about line 526: `front`, not `front + behind`).
   - The loop over the words behind (about 879 to 905): `r["pierce"]` is not set; `softer` multiplies by `BEHIND_SOFT`
     (about 1004); the lines lose “passes through”.
   - Nothing to do in `heroes/kit.gd`: a shot reads `r["pierce"]`, and lays its trail and its end's ground as today.
3. **`POISON_KIND`.**
   - THE TABLES, in code as they are loaded (`words.gd data()`, after `Melds52.add_to`), NEVER by running
     `tools/godot_words.ts`: the kind (`element`) “poison” for `poison`, `poison2`, Blight, Rupture, Siphon and the 19
     designed melds of Poison with a shaping word. Fumes, Frostbite and Contagion keep theirs; `meld_second` then finds
     poison as their other half by itself, and “phys” as Blight's.
   - `words.gd resolve`: the Poison block (about 743): no `dmg_mult *= 0.8` and its bonus (25 x rank + 0.6 x Dexterity)
     into `word_hit`, by `POISON_HIT`; the line of two kinds (about 532) must know “poison”.
   - `hero.gd`: `_el_pct` (690) gives `poison_pct` for poison; `base_for` (703) adds `poison_min` and `poison_max`;
     `_flat_extras` (713) has poison as a fourth flat kind; in `hit_monster` the flat poison's dose (about 942 to 947)
     goes, being in `_flat_extras` now; the dose (949) stays as it is: with the hit's kind poison, `monster.gd dose` (1801)
     already gives the share of the hit as it landed.
   - `monsters.gd _dots` (about 359): the poison's bite is of kind “poison”.
   - EVERYTHING THAT READS A KIND OFF A FIXED LIST must learn the fifth: `hero.gd` 1365 and `heroes/mage.gd` 185 (the sound
     of what an area strikes), `inventory.gd hit_range` (1314), `main.gd _w_avg` (5025), `fx.gd` (about 1233, 1322, 1366),
     `check_dmg.gd`. A search for `"lightning"` finds them all.
   - THE MELDS' DOSES that pass the word “poison” for the hit's kind (`o.dose(…, "poison")` in `melds52_rules.gd` and
     `meldscity_rules.gd`) must pass the attack's own kind (`r["element"]`): today “poison” there falls through to Physical
     Damage, which is right only while a poison attack is physical.
   - `uniques.gd rot` (598) is left as it is (physical hits only): that is the Rot Axe's change, to be told.
4. **`SHOCK`.**
   - `monster.gd`: beside `shock_t` (233), what a bolt does (`shock_dmg`), whose it is (`shock_skill`) and its meld; one
     way in, `shock_by(dmg, secs, skill, from_ground)`: the harder of the two, its time begins again (a ground's never over
     a harder one); gone in `clear_afflictions`.
   - `monsters.gd`: one clock for the beat, beside `_dots` (346). On the beat, for every Shocked enemy: the nearest other
     Shocked enemy within reach (not shut in, not rising, not chained), struck for `shock_dmg` as lightning, an `arc` told,
     and THE THREE HOOKS TODAY'S ARCS CALL, so that kind B of part 3 follows by itself: `hero.m52.arc_pick` (Seeker),
     `hero.m52.arc_struck` (Conduit, Quicksilver, Fulgurite, Lodestone, Jinx, Stormglass, Galvanic, Smite) and
     `hero.melds.arc` (Wildfire, Contagion, Hailstorm). One sound a beat, not one a bolt. A hit no longer calls `arcs`
     (266) nor `_jump` (322); both stay for the switch off. The Mage's Forking: three targets, not one
     (`assets/talents.json`, `tune.forking`).
   - `words.gd resolve`, the Lightning block (719): no arcs; `r["shock"]` = (40 x rank + 0.5 x A) / 100; by `LIGHT_SPLASH`,
     the splash as Flame's block sets it; Thunder (about 1017): no Shock.
   - `hero.gd hit_monster`: on EVERY hit, a splash's and the fourth of an area's too (“On hit”), the Shock, sized by the
     hit as it landed, in place of the mark (about 902) and of the call to `monsters.arcs` (1016); LASTING and FLEETING as
     for Burn.
   - EVERY OTHER PLACE THAT SETS `shock_t` gives Shock, 40% of the blow that did it, for its own time: `monsters.gd` 284;
     `heroes/mage.gd` 451, 490, 507, 543, 561, 660; `hero.gd` 856 (the Prism); `melds52_rules.gd` 454; `meldscity_rules.gd`
     537, 633, 708, 803, 875, 911, 972.
   - The flagged melds' defaults of part 3: Overcharge (`melds52_rules.gd`, about 214), Tempest (451 and 853), Thunder.
5. **`GROUND_STATES`.**
   - `words.gd resolve`, the loop behind: the ground carries the state's figures: fire, a second: (30 x rank + 0.8 x A) / 3;
     ice: the Chill, 30 x rank + 0.3 x A, 70 at most, and no damage; a storm: a bolt's share, 40 x rank + 0.5 x A.
     Hailstorm's storm and Scald's steam (about 1089 to 1104) keep their own.
   - `hero.gd avg_hit` (729): a way to ask for the attack's average hit with ANOTHER kind's gear bonus in place of its own
     (rule 7), for `_wake` (1194) and a shot's trail (`heroes/kit.gd`, about 639) to size a ground by.
   - `wakes.gd _bite` (511): fire: `set_alight` with the ground's figure, 3 s, unless a hotter burn is on the enemy; no
     damage. Ice: the Chill for 2.5 s, set directly and NOT through `chill_by` (which is what freezes), unless a deeper one
     is on it; no damage. Steam: as today, its harm its own. A storm: `shock_by`, no strike, no thunder.
   - Fire, ice and storms laid by `add_patch` and by the melds' own ways (`meldshigh_rules.gd ground`, about 277) go
     through the same bite, so they follow.
   - The flagged melds' defaults: Frostbite (`wakes.gd _meld_zone`, about 440: its poison from a figure kept for it), Fumes
     (about 421: a Burn that came from a ground does not light its cloud), Wildfire's sparks (409), Jolt's burst
     (`melds52_rules.gd _ended`, about 1068), Rekindle's flare (1050), Flashfire's hotter ground (785).
6. **The words on the page.** The lines `resolve` writes for a move's page, and the runes' texts in the tables, are the
   Story chat's, when he has passed them (part 8). Until then the lines say the new rule plainly.
7. Not touched: Power behind; Poison Cloud; Cracked Ground; Flame's and Frost's effects in front; every meld's own effect
   but the defaults named; the monsters' words (`foe_words.gd`, `foe_melds*.gd`, `hero.gd hurt_by`); the TypeScript game.

### The checks that hold today's numbers

Each is run with the switches off (nothing may move) and on; where a line holds a number this card changes, the line
changes with the rule.

- `godot/checks/words_check.gd` holds `resolve` against the old game: every new switch off there with the others (about
  line 30). 0 differ.
- `--only=words`, the first seven words' cases (`main.gd`): `_w_strike_front` (about 5254: Lightning's “arcs … at once”,
  the chain, “arc told 5”; Poison's dose and its eight bites; Frost's freeze), `_w_arcs` (5064), `_w_strike_behind` and
  `_w_ground` (5372, 5463: the 0.7, the passing through, burning ground's bites, the ice's 0.7 s of chill and its bite,
  the storm's strikes), `_w_whirl_case` and `_w_lunge_case` (5541, 5599), `_w_more` (5652), `_w_chilled` (5751), `_w_avg`
  (5025).
- `--only=words --cases=meld` (`check_melds.gd`): the arcs of Wildfire, Hailstorm and Contagion, Scald's steam,
  Hailstorm's storm, Frostbite's ice, Contagion's cloud, the hits of Blight and Fumes.
- `--only=words --cases=m52` (`check_melds52.gd`): one case to a designed meld: every Lightning one, every one with a
  ground, every Poison one's kind.
- `--only=talents` (`check_talents.gd`: Kindling about 1228, Rime 1238, Forking and Overload 1263, Venom 1411).
- `--only=defuniques` (`check_defuniques.gd`, 41 to 43: the halves of Hailstorm, Eruption and Scald; 628), the Prism's line
  in `check_glows.gd` (1817), the bug hunt (`check_bughunt.gd`, 176).
- `check_high.gd`, `check_redo.gd`, `check_reap5.gd`, `check_city.gd`, `check_words610.gd`, `check_bbuilds.gd` name
  `shock_t`, the doses or the burning: each once with the switches on.
- `check_dmg.gd` and `inventory.gd hit_range`: as the Power design says of them, and the fifth kind.

### A check to add (`--only=damagewords`; thirty blows wherever a number is held; the switches on against off)

1. A Strike of Flame: every blow physical, as hard as a plain Strike (or softer by his answer). A Shot of Flame stops on
   the first enemy, and leaves its ground along its way and where it ends.
2. A Power Strike of Flame: physical, with all of Power's bonus.
3. Burning Ground: an enemy in it burns, as hard as Flame in front of that Strike would burn it, and takes nothing else
   from the ground; it stops burning 3 s after it steps out; a hotter Burn on it is neither replaced nor lengthened.
4. Frozen Ground: an enemy in it is Chilled by Chill's figure, takes no damage, and is never frozen by the ground; it is
   Chilled 2.5 s after it steps out; a Frost Strike on it then freezes it at once.
5. A Lightning Strike at one of three enemies: who is Shocked (the one, or all three, by his answer); no arc flies at
   the moment of the hit; on the beat each Shocked enemy sends one bolt, 40% of the hit that Shocked it, to the nearest
   other; a lone Shocked enemy sends none; a bolt Shocks no one; the bolts are as many as his answer gives; they stop when
   the Shock runs out.
6. Shocked Ground: one enemy in it, nothing in 4 s but its Shock; three in it, three bolts a beat; no strike of the storm.
7. A Poison Strike: every blow poison damage, made more by Poison Damage on gear and not by Physical Damage; as hard as
   his answer; its dose 20% of the hit over 4 s, Poison Damage in it once; four deep (a Ranger with Venom, eight); flat
   poison from gear inside the hit; a plain Strike with flat poison carries a blow of poison beside it and no dose.
8. Blight, Fumes, Frostbite, Contagion: two blows, each half its own kind; Power's part on Blight's physical half only.
9. Rank II of each of the five, in front and behind: half as strong again.
10. One meld of each kind of part 3: Conduit (a bolt heals), Wildfire (a bolt sets burning), Forking (its fork as today),
    Permafrost (ice for the fight, no damage), Smoulder, Tempest; and each flagged one's default.
11. The Mage: Forking (three bolts from each Shocked enemy), Overload (the Shock passed on, bolts and all), Kindling (her
    patch Burns).
12. A monster carrying each of the five words: every number on the hero as with the switches off.

And the damage check's four runs of part 5.

### What must be shown or heard anew

PICTURES FIRST: nothing of this shows in the game until he has seen it and said yes.

ART must make:
1. A SHOCKED ENEMY: a state that stays 4 s and reads at a glance beside burning, chilled and poisoned, which have their
   looks (`fx_figures.gd`). Nothing exists for it. What could be its start: the crackle Tempest already puts on what it
   shocks (`fx_m52p_last.gd`, about 427).
2. SHOCK'S BEAT: the bolts between Shocked enemies, all at one instant. The arc drawn today (`fx.gd`, the `arc` telling,
   with the melds' tints of it) could serve as it is; whether the beat wants a flash of its own is Art's.
3. SHOCKED GROUND: today's storm ground (`fx_wakes.gd`: the floor under a thundercloud, a rim that flickers, arcs that
   jump about) with no bolt coming down out of the cloud any more. To be looked at: does it still read?
4. A POISON ATTACK: wherever a look goes by the kind of damage (the number rising off a hit, a burst's or a shot's tint),
   poison needs its own. Poison's colour and the word Poison's own looks exist.
5. If he says yes to choice 3: a Lightning attack bursting on those beside its target. The burst is drawn already for
   lightning's other uses.
6. Burning Ground, Frozen Ground, Poison Cloud, Cracked Ground: their looks stand.

SOUND must make (the sound rulebook is retired; the sound chat is writing new rules):
1. SHOCK'S BEAT: one sound for the beat, however many bolts fly. `zap`, played today once for a hit's arcs, could stand in.
2. SHOCKED GROUND: each of the storm's strikes plays `thunder` today; with the strikes gone the ground is silent between
   beats. Whether it wants a sound while it lies is Sound's to say.
3. Nothing else: burning, ice, poison and the hits sound as they do.

---

## 8. What the Story chat must know

### Each description he has set or holds, against these rules

| Word and place | The text set or held with him, as the Story chat's card has it | Do these rules make it true? |
|---|---|---|
| Power, in front | “25% increased physical damage, 20% increased AOE. Single Target attacks hit nearby enemies for 50% damage.” | True as written. “Nearby” is within 1.2 tiles |
| Power, behind | “On hit, gain Might. Might: 6% increased damage for 5 seconds. Stacks up to 5 times.” | True as written. All damage, not physical only |
| Flame, in front | “Converts attack damage to fire damage. 25% increased fire damage. On hit, apply Burn. Burn: Apply 30% of attack damage as fire damage over 3 seconds. Single Target attacks hit nearby enemies for 100% damage.” | True as written. “Nearby” is within 1.5 tiles |
| Flame, behind | “Leaves Burning Ground for 4 seconds. Burning Ground: Enemies within Burning Ground are Burned.” | True as written. The line “30% reduced damage” held before it: by choice 2 (the pick: no such line) |
| Frost, in front | “Converts attack damage to frost damage. 25% increased frost damage. On hit, apply Chill. Chill: Slowed by 30% for 2.5 seconds. Hitting a Chilled enemy applies Freeze. Freeze: Cannot act for 1.1 seconds, then cannot be frozen again for 4 seconds. Single Target attacks hit nearby enemies for 100% damage.” | True, with two things it does not say: it is a hit that Chills (a Frost attack) that freezes a Chilled enemy, not any hit; an elite is frozen 0.6 s, a boss never |
| Frost, behind | “Leaves Frozen Ground for 4 seconds. Frozen Ground: Enemies within Frozen Ground are Chilled.” | True as written |
| Lightning, in front (held) | “Converts attack damage to lightning damage. 25% increased lightning damage. On hit, apply Shock. Shock: Arcs to another Shocked enemy for 40% of attack damage every X seconds.” | X is 2 by the pick (choice 4). It needs Shock's time said: 4 seconds by the pick. By choice 3's pick it ends with the same last sentence as Flame's and Frost's. “Another” is the nearest, within 3.5 tiles |
| Lightning, behind | “Leaves Shocked Ground for 4 seconds. Shocked Ground: Enemies within Shocked Ground are Shocked.” | True as written. The earlier draft with a strike every half second is dead |
| Poison, in front (held) | “20% reduced damage. On hit, apply Poison. Poison: Apply 20% of attack damage as poison damage over 4 seconds. Stacks up to 4 times.” | The Poison sentence is true. The line on converting is to be added in the others' words. “20% reduced damage”: by choice 1 (the pick puts “25% increased poison damage” in its place). A Ranger with Venom stacks 8 |
| Poison, behind (draft) | “Enemies within Poison Cloud take 25% of attack damage as poison damage per second, and for 2 seconds after leaving.” | True as written; the cloud lies 5 seconds |

NUMBERS THAT MUST CHANGE in a text he has SET: none. In the texts he HOLDS: Poison's “20% reduced damage” (choice 1),
Lightning's “X” and Shock's time (choice 4), the behind line “30% reduced damage” (choice 2).

### What else it must know

1. “ATTACK DAMAGE” for what a ground does is the attack's average hit, no critical. For Burn, Poison and Shock off a hit it
   is that hit as it landed.
2. THE GROUNDS' STATES are weaker a second than the old grounds and outlast them: Burn goes on 3 s after an enemy leaves
   Burning Ground, Chill 2.5 s, Shock 4 s by the pick.
3. BURNING GROUND DOES NOT ADD TO A BURN. An enemy burns once, as hard as the hotter of the two.
4. ONE NAME, TWO THINGS. On a monster, Lightning “shocks you”: the hero takes a fifth more from every blow for 3 s. That
   is not Shock. Either that one gets another name in the monsters' texts, or a card asks him whether it should follow.
5. POISON IS A KIND OF DAMAGE NOW: “poison damage” in his texts is exactly so, and “Poison Damage” on gear makes poison
   attacks bigger, not only doses.
6. THE BASE WORDS' SHORT TEXTS in the tables are untrue under these rules: Flame's, Frost's and Lightning's behind
   (“Passes through, hits softer, leaves …”), Lightning's in front (“Arcs to nearby enemies.”), Poison's in front (“A
   weaker hit that poisons.”, by choice 1).
7. THE MELDS' TEXTS these rules make untrue, for its pass over the melds:
   - “A weaker hit” in seventeen melds of Poison (Bloat, Canker, Fever, Gangrene, Hemlock, Hornet, Miasma, Needle,
     Nightshade, Pestilence, Plague, Spore, Stagnation, Stinger, Strangler, Sump, Viper), by choice 1.
   - “Passes through” in Rekindle and Flashfreeze behind.
   - every “arcs to nearby enemies” and “that arcs” of a Lightning meld in front: it applies Shock; what the meld does to
     “every enemy an arc strikes” it does to every enemy a bolt of its Shock strikes.
   - “a storm that strikes” and “its bolts” where the storm is the word's own (Conduit, Smite, Jinx, Lodestone, Tempest,
     Stormfront, Thunderclap, Hailstorm behind): it is Shocked Ground.
   - “ice that slows” is Frozen Ground and “burning ground” Burning Ground, wherever a meld says them.
   - Eruption's “A heavy fire hit” and Avalanche's “A heavy cold hit”: half physical, half the element, since 24 Nov.
   - the sixteen flagged effects of part 3: each is his to settle when its description comes up, and a card for Design if
     he changes what it does.
8. TWO TALENTS OF THE MAGE read on in spirit: Forking (“Lightning arcs to two more enemies.”: each bolt of her Shock goes
   to three) and Overload (“A shocked enemy that dies passes its shock on to the three nearest.”: the real Shock). Kindling's
   text is truer than before.
9. THE ROT AXE's text may want a line: it does nothing for a Poison attack.

---

## 9. The lines proposed for his rulebook

Not put there: `docs/gameplay/RULEBOOK.md` is his. Proposed, in “Wordsmithing and power”, after “Burning and poison
differ”, once he has answered the four choices (the picks are written in; each changes with his answer):

> - **In front changes the damage; behind only leaves something (the Godot game, 29 Nov 2026).** Your words: “A word
>   behind leaves the damage alone”; and of the passing through, “Out of the game, all three (Recommended)”. A damage word
>   in front of an attack turns its damage to the word's kind and makes it bigger; a word behind never changes the attack,
>   and no word behind makes it pass through enemies. An attack with Flame, Frost or Lightning behind hits as hard as
>   without.
> - **Five kinds of damage (29 Nov 2026):** physical, fire, frost, lightning and poison. Your words: “have it convert just
>   like every other  damage word”. Poison in front turns the attack's damage to poison, is 25% increased poison damage as
>   the other three are of theirs, and applies Poison, four doses deep (the Ranger's Venom, eight). Power in front raises
>   physical damage only (“Physical only, change it”).
> - **Three grounds, three states (29 Nov 2026).** Your words: “why arent we just doing enemies within frozen ground are
>   chilled?  or burned for burning ground?”, “Yes, grounds apply the effect (Recommended)”, and of the ice, “i dont think
>   frost needs the damage over time, the slow is enough.” Burning Ground Burns, Frozen Ground Chills, Shocked Ground
>   Shocks: the word's own state with its own numbers, laid on again every half second, never adding up, lasting its own
>   time after an enemy leaves. No ground does harm of its own; Frozen Ground never freezes by itself. Poison Cloud and
>   Cracked Ground are as they were.
> - **Shock (29 Nov 2026).** Your words: “On hit, applies Shock.  Shocked enemies periodically arc bolts to other shocked
>   enemies for 40% damage.”; “Change the game to my Shock (Recommended)”. Shock lasts 4 seconds. Every 2 seconds, on one
>   beat for all, each Shocked enemy sends a bolt to the nearest other Shocked enemy within 3.5 tiles for 40% of attack
>   damage (more with the attribute; Lightning II 60%). A lone Shocked enemy does nothing. Lightning's arcs at the moment
>   of the hit, and their jumping on (12 Nov), are gone; more bolts are the Mage's lightning path's (Forking, Overload). A
>   Lightning attack on one enemy also hits those beside it, as Flame's and Frost's do.

---

## How this was checked

- READ, in the game's code, for this card: `godot/scripts/words.gd` (whole), `wakes.gd` (whole), `melds.gd` (whole);
  `hero.gd` (the hit, the average hit, what a move leaves, the blade and the area, a blow on the hero); `monster.gd` (harm
  taken, the states and how they run down, burning, chill and freeze, the dose, stun and stagger); `monsters.gd` (the
  arcs, the bites); `heroes/kit.gd` (a shot's passing through, its trail, its splash); `heroes/mage.gd` (her lightning
  talents); `melds52_rules.gd`, `meldscity_rules.gd`, `melds46_rules.gd`, `meldshigh_rules.gd`, `mh_bleed.gd`, `mh_cull.gd`
  (where a meld rides the arcs, lays a ground or reads “shocked”); `uniques.gd` (the uniques that turn a hit); and the
  tables `assets/words/words.json`, `assets/words/melds52.json`, `assets/loot/imbue.json`, `assets/talents.json`.
- THE POWER DESIGN's part 1, against the same code: it holds, with the one correction at the head of part 1 here.
- THE MELDS: all 115 listed from the two tables by a script (25 with each word); each one's kind in part 3 by its text and
  by a search of the rules files for what it reads (the three hooks of the arcs, the kinds of ground, a ground's figure,
  `shock_t`, the passing through). Not every line of every rules file was read: a meld's effect that reads one of these in
  a way the search did not show would be found by Build's step-by-step checks.
- THE BALANCE: the damage check's report and its runs of 22 and 25 Nov, read; the sums of part 5 by a script of the code's
  own formulas, held against the check's “worked out” lines. Godot was not run; nothing was fought.
- THE RECORD for his question on the softer hit: `docs/DESIGN_NOTES.md` (sections 1 and 3), `src/game/words.ts` and
  `words.gd` (the code's own note), searched for the softer hit, the passing through and their reasons.
- HIS WORDS: from the two cards in the queue (`rework-the-damage-words-rules`, `shorten-meld-descriptions-so-they-say-what-each`),
  read 30 Nov 2026, copied letter for letter; the older ones from where the code and his rulebook record them
  (`words.gd`, `hero.gd`, `docs/gameplay/RULEBOOK.md`).
