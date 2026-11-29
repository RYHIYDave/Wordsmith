# Power in front: its 25% raises physical damage only

The Design lane's answer to the card `change-power-in-front-physical-damage-only`, 29 Nov 2026. A design and the choices
left for him: no code is changed by it. The game is the Godot game (`godot/`).

## His words

In the Story chat, 29 Nov 2026, by 17:27 (his clock), correcting the text of the base word Power in front:

> “Power, in front: 25% increased physical damage, 20% increased AOE.  Single Target attacks hit nearby enemies for 50”, then
> “50% damage.”

Told that in the game today Power in front raises the whole hit by 25%, whatever kind of damage the attack does, and asked
by pop-up which he means: “Physical only, change it”.

(The card's title is a reading of his words, not his words. Both quotes are from the card in the queue, read 29 Nov 2026.)

## The short of it

- THE RULE: Power in front makes an attack's PHYSICAL damage 25% bigger (more with Strength). Fire, frost and lightning
  damage get nothing from it. Its bigger size and its splash stay on every attack, whatever its damage.
- Every hero's every attack is physical until a word turns it, so Power in front still works for every class.
- None of the builds of the 22 Nov damage check loses anything. What loses is one kind of build the check never picked:
  Power in front of an attack that something else has turned to fire, frost or lightning (most often a word BEHIND it).
- Power II and the melds made with Power follow by the game's own rule for melds. Eruption, Avalanche and Thunder hit as
  hard as today. Power behind is not touched.
- ONE choice is left for him (section 4).

---

## 1. What the game does today

### The four kinds of damage

There are four: physical (`"phys"`), fire, frost, lightning. Poison is not a kind of its own today (see the end of this
section). Where a monster takes harm (`monster.gd _take`) no kind is withstood more than another: the kind matters for what
the hero's gear adds, for burning's own bonus on fire, and for a few talents and uniques.

### What kind each hero's each move does

No move has a kind of its own in the game's tables (`godot/assets/words/words.json`, `skills`: none carries an element).
Every move's hit is made by one function, `hero.gd hit_monster`, with the kind the move's words give it (`words.gd resolve`,
the key `element`), and that starts as physical. So:

| Hero | Moves | Kind with no word on them |
|---|---|---|
| Warrior | Strike, Whirl, Lunge; the axe's Cleave, Axe Throw, Leaping Chop; the maul's Smash, Earthquake, Shoulder Charge (`hero.gd`, `heroes/warrior_arms.gd`) | all physical |
| Ranger | Shot, Volley, Trap (`heroes/ranger.gd`) | all physical |
| Brawler | Punch, Kick, Jump (`heroes/brawler.gd`) | all physical |
| Tinkerer | Vial Toss, Blast Jump; the Golem's cannon (`heroes/tinkerer.gd`: the cannon is a hit of her Golem move, with its words) | all physical |
| | the Golem's tesla coil (`heroes/tinkerer.gd`, about line 920) | always lightning, sized by her Golem move with its words |
| Mage | Wave, Orb, Warp (`heroes/mage.gd`) | all physical (the Wave's own text: “a wide wave of force”) |
| | what her talents add (auras, bolts, burning patches: `heroes/mage.gd`, `hero.gd talent_hit`) | fire, frost or lightning, each its own |
| Warlock | Hellfire Bolt, Curse, Smoke Step; as the demon Claw Rake, Damning, Smoke Step (`heroes/warlock.gd`) | the hit itself physical |
| | his hellfire (`heroes/warlock.gd _hell_on`; `monsters.gd`, about line 379) | fire over time: half of the hit that set it, each second, 4 s |
| | the curse's smoulder (`heroes/warlock.gd _curse_one`; `monsters.gd`, about line 381) | physical over time: four tenths of the hit that cursed, each second, 6 s |
| Companions | a bite (`companions.gd _bite`) | physical, with his gear's Physical Damage, none of his words |

So the card's guess that a Mage's or a Warlock's moves may have no physical damage is not how the game is: her Wave and his
bolt are physical hits until a word turns them. Two uniques turn every hit: the Kindling Rod (all fire) and the Icicle (all
frost) (`uniques.gd after_resolve`).

### How a damage word changes the kind

`words.gd resolve`, where `element` is set (about line 503): the first word on the move that has an element decides, the
words in front looked at first, then those behind.

- FLAME, FROST or LIGHTNING IN FRONT: the whole hit becomes that element. Each also adds to the hit as Power does (+25% at
  rank I, growing with the attribute: `ELEMENT_HIT`) and brings its own burn, chill or arcs.
- AN ELEMENT WORD BEHIND, with none in front: the whole hit becomes that element too, and it hits 30% softer and passes
  through. This matters below.
- A MELD OF TWO KINDS (`words.gd meld_second`; `hero.gd hit_monster`, about line 820; his words of 24 Nov 2026: “It
  should've never been one element that's that whole point of the meld”): the hit is two blows, half of each kind, each
  made more by his gear's bonus to its own kind. Scald, Wildfire, Hailstorm: two elements. ERUPTION, AVALANCHE, THUNDER
  (Power with Flame, Frost, Lightning): half physical, half the element.
- POISON IN FRONT has no element. The hit keeps its kind (physical, unless an element word behind turns it) and is 20%
  softer; each hit adds a dose of poison on top, a share of the hit over 4 s. BLIGHT (Power and Poison) is therefore not a
  meld of two kinds: its hit is all physical, not weakened, with the dose on top.

### How Power's 25% enters the sum

One blow is (`hero.gd hit_monster`, about line 768):

    the weapon's roll  x  the move's share (`dmg_mult`)  x  (1 + (Damage% + the kind's own % + might) / 100)
    x  his talents  x  his uniques  x  a critical

and the move's share (`words.gd resolve`) is

    the move's own  x  (1 + 1% a point of his class's attribute)  x  what weakens it (Poison 0.8, Vast, an element behind 0.7)
    x  (1 + (the best damage word's bonus + Heavy + Precise + Thunder's bolt) / 100)

Power in front (`words.gd resolve`, about line 599):

- its bonus: 25% at rank I, + 0.6% for each point of Strength (in full to 50 points, less and less past them). Power II
  37.5%. Inside a meld 18.75%, growing with the meld's own attribute.
- it goes in with the other words in front, added, not multiplied (`WORDS_ADD`). Of the DAMAGE words in front (Power,
  Flame, Frost, Lightning; a meld's two) only the best one's bonus counts (`ELEMENT_HIT`).
- that sum multiplies the whole hit, whatever its kind. This is what his words change.
- size: +20%, + 0.3% a point of Strength, on everything the move reaches.
- splash: on a move that strikes one enemy (a blade or a shot: Strike, Smash, Shot, Hellfire Bolt, Claw Rake and the like),
  every other enemy within 1.2 tiles (times the move's size) is struck too, for 50% of the hit (`hero.gd`, about line
  1325; `heroes/kit.gd`, about line 692). The splash is a hit of the same move at half strength: the same kind, the same
  bonuses.

### Gear's and talents' figures

- “+X% Damage” on gear (`dmg_pct`): every kind, every blow.
- “+X% Physical Damage” on gear (`phys_pct`; `hero.gd _el_pct`): only blows that are physical: a plain hit, the physical
  half of a two-kind meld, a companion's bite, a unique's own blow. A hit turned to fire gets Fire Damage in its place.
  POWER BURNED INTO GEAR already gives exactly this: “+7 to 14% Physical Damage” (`assets/loot/imbue.json`). His rule makes
  Power in front agree with Power on gear.
- The three are added together with might, in the one bracket above.
- Talents: none gives a percent of damage or of physical damage to his numbers (`assets/talents.json`: every tree's `mods`
  is empty). What talents do to a hit (Executioner, Shatter, Fortune, Dread) multiplies any hit of any kind.
- MIGHT (Power behind, `words.gd` about line 828): each hit that lands adds +6% damage (+0.1% a point of Strength) for 5 s,
  five deep. It is the hero's, not the move's: it sits in the bracket for every kind of damage, every move, his companions
  and his talents' blows too.

### What an attack sets off

His word of 22 Nov 2026 (`hero.gd`, about line 3176): “And make sure the words, talents, and uniques all work together
correctly to augment attacks.  I want things to compound as they are added to attacks or abilities.” So what a move sets
off is sized by the move's hit with its words in it: burning and poison (a share of the hit as it landed), the Warlock's
hellfire, the ground a word behind leaves (`hero.gd avg_hit`), a talent's arc and the Golem's coil (`hero.gd word_k`).

---

## 2. The rule

**Power in front makes the attack's physical damage 25% bigger (more with Strength). It adds nothing to fire, frost or
lightning damage. Its size and its splash are for every attack.**

How much, and where it sits in the sum, stay exactly as today: the same 25%, the same growth with Strength, added up with
Heavy and Precise as today. His words change WHICH damage Power raises, not how much. (Counting it instead with gear's
“Physical Damage”, in the bracket, would make every Warrior's Power weaker too: he did not ask for that.)

Blow by blow:

- A PHYSICAL BLOW gets Power's bonus: a plain hit; the physical half of a two-kind hit.
- A BLOW OF FIRE, FROST OR LIGHTNING gets none: a hit a word has turned; the element half of a two-kind hit; the flat
  fire, frost or lightning his gear adds beside a hit.
- An element word's own bonus (Flame's +25% and the others') stays as today.
- WHAT THE ATTACK SETS OFF IS SIZED BY THE ATTACK, as today (his word of 22 Nov, above). A Power bolt that hits harder
  leaves hellfire that burns harder; Blight's poison is still its share of Blight's hit. Nothing here changes.

### What his words leave open, each settled or handed to him

**A move with no physical damage.** Power gives it its size and its splash, no damage. That is his word (“Physical only”).
Who loses what:

- an attack with Power in front and Flame, Frost or Lightning BEHIND it (and no element word in front): the word behind
  turns the whole hit, so Power's damage goes. This is the one that matters: it is a pairing a new player makes with the
  first words he finds. It is the choice left for him (section 4).
- an attack with Power in front in the hands of a hero carrying the Kindling Rod or the Icicle: every hit is fire or frost,
  so Power's damage goes.
- with the Polyglot's Mantle (two damage words a side), Power beside an element word in front: the hit is the element's,
  so only the element word's bonus counts. Today the better of the two counts, so this loses only where Power's was the
  better (Power II beside a rank I element word).
- NOT the Mage, the Warlock or the Tinkerer as such: their attacks are physical until a word turns them.

**Power and an element together: Eruption, Avalanche, Thunder.** Settled, nothing for him. Since 24 Nov these are half
physical, half the element. Power's part raises the physical half; the element's part raises the element half, as it does
today; and the two parts are the same size (each three quarters of 25%, both growing with the meld's own attribute). So
Eruption's “heavy fire hit” is exactly as heavy as today, and so are Avalanche's and Thunder's. Each meld's own effect
(Eruption's molten pool, Avalanche's shove, Thunder's one bolt 50% harder and its stun) is the meld's and is kept whole.

**Blight (Power and Poison).** Its hit is physical today, so Power's part still raises it, and its poison is still its
share of that hit. Nothing changes here; what the Poison card decides will (section 6).

**Power II.** It is Power, half as strong again: 37.5% physical damage, 30% size. It follows.

**The other melds made with Power.** They follow, by the game's standing rule that a melded word does the work of both
its words: Sunder, Demolition, Blight, and nineteen of the designed melds (Onslaught, Bloodlust, Duelist, Berserk,
Bulwark, Momentum, Haymaker, Cataclysm, Onrush, Maw, Splinter, Doom, Stasis, Shackle, Charnel, Impaler, Gore, Guillotine,
Upheaval). In each, the “more damage” that is Power's part (18.75%, growing with the meld's attribute) is physical damage
only. Each one's OWN effect is not touched and still works on any kind of hit: Onrush's “half again as hard while a burst
of speed is on you”, Berserk's harder with each use, Shackle's harder on a held enemy, Sunder's more on the stunned, and
the rest. None of them carries an element, so all of them hit physical unless a word behind turns the hit (the same case
as above).

**Might (Power behind).** Left as it is: all damage, every move. His words name “in front” only, and every best build of
the 22 Nov check carries Power II behind, the fire and frost ones too. What reads oddly beside the new front: the same word
is the physical word in front and the every-damage word behind, so a fire Mage gets nothing from Power in front and the
whole of it from Power behind. The Story chat should know that when it comes to Power behind's text; whether it changes is
his to say then.

**The splash's 50%.** Of the hit as it lands: the whole hit, of its own kind, with everything in it (a physical hit's
splash carries Power's bonus as the hit did). As today. Where Flame or Frost is on the move too, their bigger splash (1.5
tiles, the whole hit) takes its place, as today.

**On a monster.** A monster carrying Power “hits harder and has more life”. Not his words' subject; not touched.

---

## 3. The balance

Nothing was run for this: these are the code's own sums worked by hand, against the builds and the heroes of the damage
check of 22 Nov (`docs/reports/damage_check_2026-11-22.md`, and its last run, `damage_check_2026-11-22_meld_rank2.txt`).
The check's own numbers for Eruption are from before 24 Nov, when Eruption's hit was all fire; they have not been run since.

Power's bonus for the check's heroes (rank I; the hero's Strength): a new Warrior (14) +33%; the early Warrior (level 10,
59) +60%; the level 50 Warrior (379) +142%; the level 50 Ranger (155) +98%; the level 50 Tinkerer (106) +82%; a Mage with no
Strength (6) +29%.

| Build | Change to its hit |
|---|---|
| Every build of the 22 Nov check with Power in front: Sunder and Swift (the Warrior's best into a pack, the Ranger's and the Tinkerer's Power line); Eruption and Swift or Twin (the Warlock's best, the fire Mage's best into one enemy, the Brawler's and the frost Mage's Power line); each class's Blight and Demolition lines. Behind, all of them: Power II and Fleeting | none |
| Any hero, Power in front of a plain attack (the early Warrior's Power Strike, with or without Power behind) | none |
| Every build with no Power in front (the Ranger's Fire II and Swift, the Tinkerer's Forking and Swift, and the rest) | none |
| Power in front, Flame, Frost or Lightning behind, a new Warrior (Strength 14) | 25% less |
| the same, the early Warrior (level 10, Strength 59) | 38% less |
| the same, the level 50 Warrior (Strength 379), Power alone in front | 59% less |
| the same, with Heavy in front too, or Sunder in front | 36% less |
| the same, the level 50 Ranger / Tinkerer / a Mage with no Strength | 50% / 45% / 22% less |
| Power in front, a two-kind meld behind (“of Eruption”): the hit is half physical, so half as much | level 50 Warrior 29% less |
| Power in front with the Kindling Rod or the Icicle | as the rows above for his Strength |
| Polyglot's Mantle: Power II beside a rank I element word in front, a Strength hero (for a hero whose element word grows faster than his Power, none) | 5% to 9% less |
| Flat fire, frost or lightning on gear, beside a Power hit | that added blow alone loses Power's share; the hit does not |

Reading it:

- NO CLASS IS LEFT WITHOUT A USE FOR POWER. Every class's attacks are physical until turned; every Power build the check
  found is untouched; the melds that mix Power with an element are untouched; Power behind is untouched.
- The builds that lose were already odd ones: a hit turned to fire gets nothing from “Physical Damage” on gear either, so
  Power in front was the one physical thing on a fire build. After the change such a build wants Eruption (or Avalanche, or
  Thunder) in front, or Power behind.
- The loss is big where it lands (a quarter of the hit for a new hero, more than half for a Strength hero at level 50),
  because Power grows with Strength. That is why the one case a new player is likely to walk into is put to him.

---

## 4. The choice left for him

One. Ready to ask as a pop-up.

**THE QUESTION.** A word behind an attack (Flame, Frost or Lightning) turns the whole attack to its kind of damage today.
So with Power in front and Flame behind, the attack is all fire, and by your new rule Power would add no damage to it.
What should happen there?

1. **Power adds no damage there (Recommended).** When you play: a Power Strike of Flame is a fire Strike that leaves
   burning ground; Power gives it its bigger size and its splash, and no damage. To have Power's damage, keep the attack
   physical, or use Eruption. The attack's page will say so in a line.
2. **A word behind stops changing the attack's own damage.** When you play: a Power Strike of Flame stays a physical Strike
   with Power's 25%, and only the ground it leaves is fire. Every attack with Flame, Frost or Lightning behind it changes
   with it: its hit is no longer fire, frost or lightning. That is a rule of its own, to be designed and checked as a card
   of its own.

Why the first: it is what “Physical only, change it” says, it is the smallest change, and it touches none of the builds the
22 Nov check found best. The second would change every build with an element word behind (Fire Damage on gear would stop
working on those hits).

Settled without him, to be told as news and not asked (each with its reason in section 2): Power II and the melds made
with Power follow; Eruption, Avalanche and Thunder hit as hard as today; what an attack sets off still grows with a Power
hit; the splash is 50% of the hit as it lands; Power behind is not touched.

---

## 5. What comes next

### Build

All of it behind one switch, `Words.POWER_PHYS`, OFF on the game's main line until his answer to section 4 is in and the
checks below pass (`WS_POWER_PHYS=1` for a run). With it off, every number is as today.

1. `godot/scripts/words.gd`, `resolve`:
   - the Power block (about line 599): with the switch on, keep Power's bonus apart (`power_hit`) and leave it out of
     `word_hit`, which then holds the best ELEMENT word's bonus only.
   - where the hit is finished (about line 1119): two sums. `more_el` = the words in front as today without Power (the best
     element word's, Heavy, Precise, Thunder's bolt). `more_phys` = the same with the better of Power's and the best element
     word's in place of the best element word's (so a physical blow is exactly as today).
   - `dmg_mult` takes `more_phys` when the move's `element` is `"phys"`, else `more_el`.
   - a new key, `power_k` = (1 + `more_phys` / 100) / (1 + `more_el` / 100): 1 with no Power on the move, and 1 for
     Eruption, Avalanche and Thunder. `word_k` stays `dmg_mult` over the bare move, so what the move sets off follows its
     hit as today.
   - the move's line: “Power: +N% physical damage, +N% size, splashes nearby enemies.”; and, when the move's damage has no
     physical part, the line the Story chat gives for it (below).
2. `godot/scripts/hero.gd`:
   - `hit_monster` (about line 820): the physical half of a two-kind hit (`el2 == "phys"`) times `power_k`. The flat
     element blows beside a physical hit (`_flat_extras`, about line 896) divided by `power_k`.
   - `avg_hit` (about line 729): the same two.
3. `godot/scripts/uniques.gd`, `after_resolve` (the Kindling Rod, the Icicle): a move that was physical has its `dmg_mult`
   and `word_k` divided by `power_k`, and `power_k` set to 1.
4. If he picks the second answer in section 4: stop, it is a new Design card (what an element word behind does).
5. Not touched: Power behind (`might`); the splash; the size; every meld's own effect (`melds.gd`, `melds52_rules.gd`);
   monsters' words (`foe_words.gd`); the TypeScript game, finished, as it is.

The checks that hold these numbers:

- `godot/checks/words_check.gd` holds `resolve` against the old game with the damage switches off: turn `POWER_PHYS` off
  there with the others (about line 30). It must still differ by 0.
- `--only=words` (`main.gd _w_avg`, about line 5025) and `--only=defuniques` (`check_defuniques.gd`, lines 41 to 43: the
  halves of Hailstorm, Eruption, Scald): run with the switch off and on. Eruption's halves must be the same both ways.
- `godot/scripts/check_dmg.gd` (about lines 189 and 225), `inventory.gd hit_range` (about line 1312, the ATTACKS page's
  figure): both work a hit out as all of the move's first kind. They have not known a two-kind hit's halves since 24 Nov;
  teach them the halves and `power_k`, or the page and the check will read high or low for those moves.
- `check_melds.gd`, `check_melds52.gd`, `check_words610.gd`, `check_talents.gd`, `check_bughunt.gd` name Power or read
  `dmg_mult`: run each once with the switch on.

A check to add (`--only=powerphys`, thirty blows each, the switch on against off):

1. Power Strike, plain: every blow the same as with the switch off; its line says “physical damage”.
2. Power Strike of Flame: every blow fire, and the same as a Strike of Flame with no Power; its size and its splash still
   Power's.
3. Eruption Strike: the physical and the fire halves the same as with the switch off.
4. Power Strike of Eruption: the physical half the same as off, the fire half smaller by Power's share.
5. Power Strike with flat fire on gear: the fire blow the same as with no Power on the Strike.
6. The Kindling Rod with Power in front: the same as with no Power.
7. Power II in front, and one meld of Power with a plain word (Onrush): as 1 and 2.
8. Power behind on a fire hit: might as with the switch off.
9. The splash of a Power Strike: half the hit on each enemy beside it.

And one run of the damage check for two of its builds, off and on (the Warrior's Sunder and Swift; the Warlock's Eruption
and Swift; behind, Power II and Fleeting): the same to within the fight's own noise. One heavy thing at a time.

### The Story chat

- Power in front's text is his sentence, as he wrote it.
- The facts under it: 25% at rank I, growing with Strength; the size 20%, growing with Strength; the splash on attacks
  that strike one enemy only, for 50% of the hit, every enemy within 1.2 tiles (wider with the attack's size).
- A NEW LINE IS NEEDED for an attack's page when its damage has no physical part (Power's damage does nothing there): for
  the Story chat to word. Build shows it only then.
- Power II: “As Power, half as strong again” still holds (37.5%, 30% size).
- The melds made with Power say “More damage and a bigger hit”: that damage is Power's, so it is physical damage now.
- Eruption says “A heavy fire hit”, Avalanche “A heavy cold hit”: since 24 Nov each is half physical, half the element.
  This card changes nothing in them; the texts are for the Story chat to see.
- Power behind (“+6% damage”, all damage) is not changed.
- Power on gear already reads “+N% Physical Damage”.

### The line proposed for his rulebook

Not put there: `docs/gameplay/RULEBOOK.md` is his. Proposed, beside “How words and attributes add up”:

> - **Power in front raises physical damage only (the Godot game, 29 Nov 2026):** your words, correcting Power's text:
>   “Power, in front: 25% increased physical damage, 20% increased AOE.  Single Target attacks hit nearby enemies for 50”,
>   “50% damage.”; asked which you meant, “Physical only, change it”. Power in front makes an attack's physical damage
>   bigger (25%, more with Strength; Power II half as strong again) and adds nothing to fire, frost or lightning damage; its
>   size and its splash are for every attack. Power II and the melds made with Power follow. Power behind is as it was.

---

## 6. What the Poison card should know

The card `change-poison-in-front-convert-damage-to-poison`; his words there: “have it convert just like every other  damage
word”.

1. POISON IS NOT A KIND OF DAMAGE TODAY. There are four kinds (physical, fire, frost, lightning). A poison tick is dealt as
   physical with a poison mark on it (`monsters.gd`, about line 359). “Poison Damage” on gear acts on the dose, not on a
   hit (`monster.gd dose`). To convert “like every other damage word” the game needs a fifth kind, with its own place in
   `hero.gd _el_pct` and `base_for`.
2. HOW THE OTHERS CONVERT, exactly: the whole hit becomes the element; the word adds to the hit (+25% at rank I, as Power
   does); only the best damage word's bonus counts; and AN ELEMENT WORD BEHIND TURNS THE HIT TOO when none is in front.
   Does Poison behind (“of Venom”) then turn the hit as well? His answer to section 4 here bears on it.
3. WITH THIS CARD'S RULE, POWER GIVES A POISON HIT NOTHING. If a Poison attack's hit becomes poison damage, Power in front
   beside it adds size and splash only, like beside fire.
4. BLIGHT (Power and Poison) BECOMES A MELD OF TWO KINDS the moment Poison has a kind: `words.gd meld_second` would make
   its hit half physical, half poison, by itself. Power's part would raise the physical half. The poison half would have no
   bonus of its own unless Poison is given the +25% the other three have; today Poison takes 20% OFF the hit instead, and
   Blight's own effect is “the hit is not weakened”. All of that has to be decided together.
5. FUMES, FROSTBITE AND CONTAGION (an element and Poison) would become two-kind melds the same way: half the element, half
   poison.
6. WHAT THE DOSE IS A SHARE OF. Today a dose is a share of the hit as it landed, without the hit's own gear bonus, with
   Damage and Poison Damage added (`POISON_ADD`). This card keeps that: on Blight the dose still grows with Power's part,
   because the hit is physical. Once the hit itself is poison damage, “Poison Damage” on gear would act on the hit AND on
   the dose unless that is settled: the doubling he had mended on 22 Nov (“Yes both”).
7. THINGS THAT READ THE HIT'S KIND and would see a new one: the Rot Axe (a physical hit poisons instead: `uniques.gd rot`),
   the Kindling Rod and the Icicle (they wipe a move's poison), flat poison on gear (`hero.gd`, about line 942), the Brawler's
   Viper Jab and Poison Stance (`heroes/brawler.gd`, about line 905), the Tinkerer's Mad Mixture.
8. HIS READING THAT POISON IS THE STRONGEST BUILD: the last runs of the 22 Nov check, after poison was mended, found poison
   no hero's first choice (`damage_check_2026-11-22.md`, “Poison mended, and the heroes evened again”). Worth showing him
   before anything is made weaker.
9. BUILD ORDER: both cards change `words.gd resolve` and `hero.gd hit_monster` at the same lines. This card's `power_k`
   is made so that a fifth kind needs no second change to Power: a blow that is not physical gets none of it.

---

## How this was checked

- Read, in the game's code: `godot/scripts/words.gd` (whole), `melds52.gd`, `loadout.gd`, `hero.gd` (the hit, the talents'
  hits, the splash), `monster.gd` and `monsters.gd` (harm taken, the dose, the ticks), `uniques.gd` (the uniques that turn a
  hit), each hero's kit under `heroes/`, `companions.gd`, `loot.gd` (gear's figures); and the tables
  `assets/words/words.json`, `assets/words/melds52.json`, `assets/loot/imbue.json`, `assets/loot/items.json`,
  `assets/talents.json`.
- The balance: the damage check's report and its runs, read; Power's share worked by hand from `resolve`'s own sums for the
  check's heroes. Godot was not run. The numbers in section 3 are shares of a hit, not damage a second in a fight.
- His words: from the two cards in the queue, read 29 Nov 2026; the older ones from where the code and the docs record
  them (`words.gd`, `hero.gd`, `docs/mockups/defence_uniques/README.md`).
