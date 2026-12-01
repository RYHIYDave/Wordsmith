# Bosses and the Barrier: let a boss get through it

The Design lane's answer to the card `let-bosses-attack-again-before-the-barrier-refil`, 1 Dec 2026. ONE doc: what the
Barrier and the bosses do today, why it reads as he says, one new rule with every number set, what Build does, and the
one choice left for him. No code is changed by it; nothing below is in the game until he has said yes and Build has built
it. The game is the Godot game (`godot/`), read at `main` ecb4f773.

**His words** (the queue's drop box, 30 Nov 2026, 12:12 his clock): “Bosses don’t really attack fast enough to get
through barrier.  By the time they attack again it’s filled back up.” (The card's title is the page's reading of his
words, not his words.)

Each line of the new rule is marked HIS WORDS, FOLLOWS (from his words, with the reason), AS TODAY, or FOR HIM (the choice
at the end; the pick given is this design's).

## The short of it

| | |
|---|---|
| What makes it so | The Barrier starts filling **3 s** after the last thing that hurt him and is full **2 s** later (half of it a second). A boss's ordinary blow takes about a fifth of a usual Barrier. So a hero who is struck no oftener than **once every 4 s** never loses his Barrier to any boss but the Warped Wordsmith: each gap is long enough for all of it to come back. A boss fight is built on dodging (his rulebook), so the blows that land come about that far apart. |
| Not what makes it so | The bosses are not slow: standing in reach, 18 of the 22 strike every 1.3 to 3.2 s, faster than the 3 s wait. Their blows are not too small to matter one at a time: it is that each gap gives the whole Barrier back. |
| The new rule (pick) | **While a boss is fighting him, his Barrier waits 6 s after he was last hurt, then fills a tenth of itself a second** (empty to full in 10 s). Everywhere else, as today. |
| What it does | Struck once every 6 s, a usual Barrier now breaks after 4 to 10 of a boss's blows (a cloth hero's after 4 to 14) where today it never breaks. Struck once every 10 s it still never breaks: dodging well still keeps it. Ordinary monsters, elites, packs and the town are untouched. |
| For him | One choice: this in boss fights only (pick), or the same slower Barrier in every fight. |

---

## a. Today

### The Barrier

- **What it is** (`loot.gd`, the THREE DEFENCES, lines 61 to 76; on since his yes of 22 Nov 2026): a second life in front
  of his life, taking every harm first, no less for armour once armour has cut the blow (`hero.gd hurt_by`, line 2448).
  Burning, poison, Frostbite and Bleed ticks go through it too (`hero.gd dots`, lines 2622 to 2660).
- **When it fills** (`hero.gd`, lines 251 to 261 and 1673 to 1677): `BARRIER_WAIT` 3.0 s after the last harm of any kind
  (every harm sets the wait again, `_through_barrier`, line 566, even with the Barrier already gone), then `BARRIER_FILL`
  0.5 of its most a second. **From empty: full 5 s after the last hit.** A blow that took a quarter of it is back 3.5 s
  after.
- **Where it comes from** (`loot.gd derive`, lines 610 to 641):
  - CLOTH gear (Linen, Silk, Velvet: robe, gloves, sash): Barrier in place of its armour, 1.5 times a heavy piece's
    armour of that level (`BARRIER_K` 2 x `LEATHER_K` 0.75). A unique may carry Barrier as its own defence (`udef`): Prismheart,
    Shortcut, Halo, and the levelling ones (Paper Charm, Starched Robe, Windsock, House of Cards, Walking Stick).
  - INTELLIGENCE: the gear's Barrier 0.5% more a counted point (`INT_BARRIER`), and **2.5 Barrier a point of its own**
    (`EVEN_INT_BARRIER`, his “Fix the balance (Recommended)” of 26 Nov), only with some Barrier on the gear (his words of
    27 Nov). The second is most of it: a Mage's Barrier is about as big as her life.
  - The Glazier's Ring: his armour turned to Barrier, 1.5 a point (`uniques.gd armour_as_barrier`).
  - Guarding burned into gear: its old chance to block made Barrier, 10 a point.
  - TALENTS (`talents.gd`, lines 77 to 112): Ice Shell (Mage), +20% of life as Barrier. Warding Warp (Mage), each warp
    fills a quarter of it (`heroes/mage.gd`, line 516). Soul Ward (Warlock), a cursed one dying fills a tenth, up to half
    again past full (`heroes/warlock.gd`, line 898).
  - GUARDING IN FRONT (`hero.gd _boons`, line 1272; words.json `guard.shield` 0.1): each use of the move tops the Barrier up
    by 10% of his life (to 20% with Strength), at once, whatever the wait.
  - UNIQUES: Quickglass, the wait 1.5 s in place of 3 (`uniques.gd barrier_wait`, line 416; `tune.quick.wait`). The Decanter,
    a flask drunk fills it (line 439). Shatterglass bursts as it breaks; Shieldwall and Ice Shell do something as it breaks.
- **Who has one:** only the hero. No ally has life (the Golem, companions, spirits, decoys: nothing can harm them; see
  `docs/gameplay/seven_small_rule_changes.md`, part 1). No monster has a Barrier: Guarding on a monster is a shield.
- **How big it is**, worked from the level select's test heroes (`assets/loot/trials.json`, the game's own heroes made
  ready for each floor: level, attributes, gear), by the formulas above (a short script, by hand; nothing run in Godot).
  Every class's test hero wears a Velvet or Silk Sash, cloth, so every class has some:

| Floor | Hero level | Mage: life / Barrier | Mage in a cloth robe, gloves and sash: Barrier | Warrior: life / Barrier |
|---|---|---|---|---|
| 2 | 2 | 90 / 92 | 115 | 129 / 58 |
| 5 | 8 | 189 / 150 | 223 | 273 / 78 |
| 10 | 15 | 297 / 255 | 411 | 441 / 128 |
| 15 | 20 | 381 / 330 | 570 | 555 / 174 |
| 20 | 21 | 402 / 386 | 711 | 591 / 214 |

  At the top (`docs/tests/speed_tank_2026-11-26.txt`), the toughest builds carry 1767 to 1994 Barrier on 2142 to 2258 life.

### The bosses

Every boss is a run of acts: each has its length, then a short wait (`after`, rolled 0.9 to 1.15 times), and his big moves
each wait their own cooldown; while he is in reach the basic blow fills the time between (`act1/act1.gd` line 303,
`headsman.gd` 239, `chained.gd` 462; each boss's `ACTS`). The Warden is an ordinary monster's moves (`monster_moves.gd`).
**Blow every** below is his basic blow, over and over, while the hero stands in reach; **his blow** is its average after a
test Mage's armour (about 30% off at every floor, physical; elements are cut by resistances instead); **Barrier** the test
Mage's; **back before the next?** whether the 3 s wait and the fill give it back before his next blow.

| Floor | Boss | His basic blow | Blow every | His blow | Biggest move | Barrier | A blow takes | Back before the next? | Blows in a row to break it (test Mage / cloth Mage) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Warden | swing | 2.3 s | 13 | lockdown, 16 | 92 | 14% | no | 8 / 10 |
| 2 | Headsman | lunge | 1.9 s | 30 | vault, 53 | 92 | 32% | no | 4 / 4 |
| 3 | Chained One | lash (3 blows an act) | 1.3 s | 19 | ball, 32 | 125 | 16% | no | 7 / 9 |
| 4 | Ossuary Amalgamation | fan | 3.1 s | 26 | devour, 48 | 159 | 17% | 6% of it | 9 / 13 |
| 5 | Fleshmancer | shards (2 an act, from afar) | 1.8 s | 17 | rings, 35 | 150 | 11% | no | 10 / 14 |
| 6 | The Unfinished | slam | 3.2 s | 40 | stomp, 52 | 171 | 23% | 11% of it | 8 / 22 |
| 7 | Carrion Queen | rake | 2.2 s | 37 | dive, 59 | 189 | 20% | no | 6 / 8 |
| 8 | Cantor | strike | 2.7 s | 42 | rockfall, 42 | 199 | 21% | no | 5 / 8 |
| 9 | Hollow Stag | gore | 2.3 s | 47 | charge, 71 | 215 | 22% | no | 5 / 8 |
| 10 | Drowned Eye | tentacle slams (2 or 3 arms) | about 2 s | 60 | the maw's snap, 151 | 255 | 24% | no | 5 / 7 |
| 11 | Crier | toll (from afar) | 4.6 s | 48 | proclaim, 64 | 260 | 19% | **yes, full** | **never** |
| 12 | Rat King | bite | 2.6 s | 55 | roll, 77 | 282 | 20% | no | 6 / 9 |
| 13 | Scraper | snap | 1.6 s | 66 | strip, 145 | 303 | 22% | no | 5 / 8 |
| 13 | Quill | stab | 1.8 s | 56 | lines, 50 | 303 | 18% | no | 6 / 10 |
| 14 | Physician | rap | 2.7 s | 65 | operate, 129 | 309 | 21% | no | 5 / 9 |
| 15 | Censor | slash | 2.3 s | 72 | strike, 108 | 330 | 22% | no | 5 / 8 |
| 16 | Princess | lash | 2.5 s | 79 | leap, 79 | 352 | 22% | no | 5 / 8 |
| 17 | Prince | thrust | 2.3 s | 86 | dance, 121 | 360 | 24% | no | 5 / 8 |
| 18 | Queen | comb | 1.9 s | 93 | shatter, 150 | 369 | 25% | no | 4 / 8 |
| 19 | King | charge | 3.6 s | 106 | weight, 149 | 377 | 28% | **yes, full** | **never** |
| 20 | Moth | ghost wing (her moves begin and end on her 2.4 s wingbeat) | 4.5 s | 116 | eclipse, 151 | 386 | 30% | **yes, full** | **never** |
| End | Warped Wordsmith | the boar's charge, gore, stomp; his words | about 3.3 s | 215 | avalanche, 296 | 386 | 56% | 15% of it | 3 / 6 |

Notes to the table:
- Floor 9's two side bosses (the Troll Chieftain, smash every 3.7 s; the Mist Wolf, bite every 2.1 s) are elites in the
  game's files, not bosses. The floors' bosses on an endless level are these same bosses, their blows grown with the
  level; the hero grows too, so the shares hold.
- The Drowned Eye: phase 1, two arms, each slamming every 3 to 4.5 s; phase 2, three arms with the water slams every 7 to
  9 s and his body's moves every 5 to 7 s; phase 3, his eye's gaze and slam 0.6 to 1.2 s apart after each, the siege's
  bolts every 2.6 s (`act1/colossus_fight.gd`, its head).
- The Warped Wordsmith: one move at a time, 0.45 to 0.95 s apart; after the boar's charges, WINDED 3.2 s; on foot, below
  half his life, SPENT 3 s after each meld (`act3/wsboss.gd`, its head; `assets/act3/wsboss.json`).
- **Frenzied** on a boss (floors 2 to 5's and others') brings his acts sooner as he is hurt, up to half again as fast near
  death (`monster.gd rage`, `frenzy`; words.json `frenzy.monster` 0.5). **Swift** on a boss shortens his waits by 30%.

### The rules now live that touch it

- **Attack speed** (his, now live: `Words.ATTACK_SPEED`): the hero's moves play faster. It does not touch the Barrier,
  except that a hero with Guarding in front uses his move more often, so tops the Barrier up more often.
- **Still slows actions only** (`Words.STILL_ACTIONS`, live): on a boss at half strength (`monster.gd time_of`; words.json
  `city.still.boss` 0.5): Still 40% makes his blows come 20% slower, a Time Bubble 30%. So today Stilling a boss **stretches
  his gaps past the 3 s wait**: the Cantor's 2.7 s becomes 3.4, the Amalgamation's 3.1 becomes 3.9. It makes what he says
  more so.
- **Chill slows feet only** (`Words.CHILL_FEET_ONLY`, live): it no longer slows a boss's wind-ups, so it changes none of
  the gaps above.

## Why it reads as he says

The table is a boss **standing in reach and striking every blow home**. Then, for 19 of the 22, the Barrier does break:
after 4 to 10 blows in a row. But nobody fights a boss that way: his rulebook makes a boss's fight long “from what you
dodge” (rulebook, “Bosses: long fights from what you dodge”, his yes of 23 Oct), and the bosses are built on openings of
about 3 s (the Wordsmith's Winded and Spent; the Moth's beat; the Crier's long toll; the King's charge).

So the blows that land come apart. And the numbers say: **a hero struck once every 4 s, or less often, never loses his
Barrier to any boss but the Warped Wordsmith**, the test hero's or the cloth one's. Once every 6, 8 or 10 s: never, not even
to him (the cloth Barrier). Each boss blow takes about a fifth of it; the 3 s wait and the 2 s fill give all of it back
before the next blow lands.

Which part does it, plainly:
1. **The wait before the refill is too short** for a boss fight: 3 s is about the length of one of a boss's own openings.
2. **The refill is too quick:** half the Barrier a second, so once the wait is over a broken Barrier is whole again in 2 s,
   before the boss's next move.
3. Not the bosses' speed: in reach they strike every 1.3 to 3.2 s, faster than the wait. And not their blows alone: one
   blow at a fifth of the Barrier is a fair bite; it is that the bite never stays.

## b. The new rule

1. **While a boss is fighting him, his Barrier waits 6 s after he was last hurt (twice today's 3), then fills 10% of its
   most a second (a fifth of today's half): from empty, full 16 s after the last hit; a blow that took a quarter of it,
   back 8.5 s after.** FOLLOWS: his words, “By the time they attack again it’s filled back up”: the Barrier must not be
   back before the boss's next blow lands; both the wait and the fill are what give it back (above), so both change. Set
   so that being struck once every 6 s breaks it (one of a boss's blows in two or three), and once every 10 s does not:
   good dodging still keeps it.
2. **A boss is fighting him** while any boss (a monster the floor's files mark `boss`: every floor's boss, floor 13's
   pair, the Warped Wordsmith, and the floors' bosses on the endless levels), or one of floor 9's two side bosses (the Troll
   Chieftain, the Mist Wolf), is awake, not dead, and within 16 tiles of him. FOLLOWS: his card is about bosses; floor 9's
   two are his “side bosses” (his words of 13 Nov 2026: “I need two side bosses”) and are fought as bosses.
3. **Everything that hurts him while a boss is fighting him** holds the wait: the boss's blows, his adds' (the Warden's
   dead, the Queen's call, the Fleshmancer's raised), the floor's hazards, burning and poison ticks. AS TODAY (any harm sets
   the wait), only the wait is longer.
4. **Everywhere else, as today:** 3 s, then half a second. Ordinary monsters, packs, elites, guardians, the Bells, the
   altar rooms, the practice room. AS TODAY. FOR HIM: the other way is the same slower Barrier in every fight (the choice at
   the end).
5. **Quickglass:** its wait is **half the usual**: 1.5 s out of a boss fight (as today), 3 s in one. Its fill as everyone's.
   FOLLOWS: today it makes the wait half of 3; kept as half, it keeps what it is worth beside the rest (as a flat 1.5 s it
   would undo the rule for whoever wears it).
6. **What fills the Barrier at once is not changed:** Guarding in front (10% of his life a use), Warding Warp (a quarter a
   warp), Soul Ward (a tenth a cursed one's death, past full), the Decanter (full on a flask). AS TODAY. They become a
   Barrier hero's way to keep it up in a boss fight, which is what they are for.
7. **How big the Barrier is is not changed:** cloth, Intelligence, the uniques, Ice Shell. AS TODAY.
8. When the boss dies (or he leaves the 16 tiles, or the boss falls asleep again), the usual wait and fill take over at
   once, counted from his last hit. FOLLOWS.

## c. What it is worth

By hand, from the test heroes above (a short script of the formulas; no fight run). **Blows to break the Barrier when one
of the boss's blows lands every so many seconds** (test Mage / cloth Mage; "-" never):

| One lands every | Today (3 s, then 50% a second) | New, in a boss fight (6 s, then 10% a second) |
|---|---|---|
| 4 s | never, every boss but the Wordsmith (9 / never) | 4 to 10 / 4 to 14; the Wordsmith 2 / 4 |
| 6 s | never, every boss | 4 to 10 / 4 to 14; the Wordsmith 2 / 4 |
| 8 s | never, every boss | test Mage: the Headsman 7, the Wordsmith 3, the Moth 8, the King 10, the Queen 15, floors 6, 9, 10, 13 (the Scraper), 15, 16 and 17 21 to 45, the rest never. Cloth: the Headsman 15, the Wordsmith 8, the rest never |
| 10 s | never, every boss | never, but the Wordsmith (4 / never) |

Standing in reach and struck by every blow: as today for the 19 that already broke it (no gap ever reaches 3 s, let alone
6), and now the Crier (6 / 9 blows), the King (4 / 7) and the Moth (4 / 7) break it too.

- **For every class.** A Warrior, Ranger, Tinkerer or Brawler has a small Barrier (the sash: a Warrior's is a third of his
  life); for them the change is small and their armour, dodge and life are untouched. A Mage or Warlock built on
  Intelligence and cloth feels it most, and those two have the tools to fill it mid-fight (Ice Shell, Warding Warp, Soul
  Ward, Guarding in front). A boss stays a fight for each: a careful dodger keeps the Barrier; a careless one now loses it
  in 20 to 60 s of a fight, then life.
- **The tank builds** (Barrier about 1800, armour taking 70%) take a boss blow of about 3% of their Barrier: still 30 and
  more blows to break it. The change does not make them fragile; that is their build.
- **Ordinary monsters, elites, packs:** no change (rule 4). Between packs the Barrier is back as today.
- **Allies:** none has a Barrier or life, nothing changes. **Monsters:** none has a Barrier, nothing changes.
- **Gear that grows the Barrier:** worth what it is today everywhere but boss fights; in a boss fight a big Barrier still
  takes more blows to break (the cloth column). Quickglass, the Decanter, Warding Warp, Soul Ward and Guarding in front are
  worth more in a boss fight than now.
- **Seen while reading, not changed by this card (worth his look another day):** Guarding in front tops the Barrier up by
  10% of his life **every use**, hit or miss, at once. On a fast quick attack (more so now, with attack speed) that is about
  20% of his life a second: more than today's refill, and more than any boss takes. A Barrier hero with Guarding in front
  on his quick attack will keep his Barrier through a boss fight under this rule too. It is his word, set so on 22 Nov; this
  doc does not change it.

## d. What Build does

- **Switch `BOSS_BARRIER`, off** (`hero.gd`, beside `BARRIER_WAIT`): off, everything as today.
- `hero.gd`: two constants, `BOSS_BARRIER_WAIT := 6.0` and `BOSS_BARRIER_FILL := 0.1`.
  - `_through_barrier` (line 564): the wait it sets is `BOSS_BARRIER_WAIT` while a boss is fighting him (switch on), else
    `BARRIER_WAIT`; `uniques.barrier_wait(usual)` is given that one.
  - The refill (line 1673): `BOSS_BARRIER_FILL` while a boss is fighting him, else `BARRIER_FILL`.
  - When the fight ends (rule 8): what is left of the wait is cut to what the usual 3 s would have left
    (`_barrier_wait = maxf(0, _barrier_wait - (BOSS_BARRIER_WAIT - BARRIER_WAIT))`, once, as the fight ends).
- `monsters.gd`: one function, `boss_fighting(hero) -> bool`: any monster with `boss` (or of kind `warchief` or
  `mistwolf`), not dead, its state neither `sleep` nor `rise`, within 16 tiles of him. Asked by the hero at most four times
  a second (kept between).
- `uniques.gd barrier_wait` (line 416): Quickglass `usual * 0.5` in place of `minf(usual, tune.quick.wait)` (the same 1.5
  out of a boss fight).
- Holds today's numbers (must still pass, switch off and on, as none is in a boss fight): `--only=defence`
  (`check_defence.gd`, line 83: “nothing touching her for 3 s, her barrier full again”); `--only=defuniques`
  (`check_defuniques.gd`, lines 252 to 259: Quickglass's wait 1.5 against 3); `--only=deftal` (Ice Shell, Warding Warp, Soul
  Ward); `--only=barrierlook`.
- **A check to add** (`--only=bossbarrier`, a file of its own): a Mage with a Barrier on floor 8; with no boss awake, struck,
  the Barrier begins to fill at 3 s and is full by 5 s (as today); the Cantor woken and within 16 tiles, struck, nothing at
  5.9 s, filling at 6 s, 10% a second, full by 16 s; Quickglass in the fight, filling at 3 s; the Cantor killed mid-wait,
  the usual wait takes over; the Troll Chieftain awake on floor 9 counts as a boss fight. Short: no whole fight is played.
- No other file changes. The texts: none of the game's cards or lines tells the 3 s today, so no text changes.

## e. Art and Sound

Nothing. The Barrier's look (round his life globe, its line over his life, his glow: his yes of 27 Nov) already shows it
filling; it simply fills slower in a boss fight. No sound plays for the Barrier filling.

---

## The choice for him

**Where the slower Barrier applies.**
- **In boss fights only (Recommended).** What he said was about bosses; ordinary fights, where blows come every second
  or two from many monsters, already get through it, and the three defences were evened on 26 and 27 Nov with today's
  Barrier: this leaves that balance alone outside boss fights.
- **In every fight.** The same 6 s and 10% a second everywhere: elites and big packs get through the Barrier too, and
  between fights it takes up to 16 s to come back. Barrier builds become weaker beside armour and dodge everywhere, and
  the 26 Nov balance would want checking again.

Settled without him, to be told as news: the numbers (6 s, 10% a second), floor 9's side bosses counted, Quickglass at half
the wait, Guarding and the Barrier talents left as they are.

## The line proposed for his rulebook

Not written into `docs/gameplay/RULEBOOK.md`: it is his. Proposed, for his yes, once the switch is on, after “Bosses: long
fights from what you dodge”:

> **A boss gets through the Barrier.** While a boss (or a side boss) is fighting you, your Barrier waits 6 seconds after
> you were last hurt, then fills a tenth of itself a second; elsewhere it waits 3 seconds and fills half a second. Dodge
> well and it holds; get hit often and it breaks.

---

## How this was checked

- THE CARD: his words as the brief gives them, with their day and time; the title is the page's.
- THE CODE, read at `main` ecb4f773; nothing was run (a Build agent had the machine). Read: `hero.gd` (the Barrier, its
  wait and fill, `hurt_by`, `dots`, Guarding in front), `loot.gd` (the three defences, `derive`), `uniques.gd` (Quickglass,
  the Decanter, the Glazier's Ring, Shatterglass), `talents.gd`, `heroes/mage.gd`, `heroes/warlock.gd`, `monster.gd`
  (`setup`, the attack cycle, `rage`, `frenzy`, `time_of`, `slow`), `monster_moves.gd`, `act1/act1.gd`, and the `ACTS` and
  heads of every boss: `headsman.gd`, `chained.gd`, `amalgam.gd`, `fleshmancer.gd`, `act1/unfinished.gd`, `queen.gd`,
  `cantor.gd`, `stag.gd`, `warchief.gd`, `mistwolf.gd`, `colossus_fight.gd`, `act2/crier.gd`, `ratking.gd`, `scraper.gd`,
  `quill.gd`, `physician.gd`, `censor.gd`, `act3/princess.gd`, `prince.gd`, `gqueen.gd`, `gking.gd`, `moth.gd`,
  `wsboss.gd`; and the tables `assets/act3/moth.json`, `assets/act3/wsboss.json`, `assets/words/words.json`,
  `assets/loot/items.json` (tune, uniques' tune), `assets/loot/trials.json`, every floor's `monsters.json` (each boss's
  damage). The switches `STILL_ACTIONS`, `CHILL_FEET_ONLY`, `ATTACK_SPEED`, `DEFENCE_LAYERS`, `DEFENCE_EVEN`,
  `DEFENCE_WORDS` read as on.
- THE SUMS by a short script of the formulas above (the test heroes' life, Barrier and armour; each boss's blow, its
  rhythm; the Barrier struck once per gap and filling between): not the game run. Simplified: every blow taken as
  physical (cut by armour; an element's is cut by resistance instead), a boss's basic blow alone, his act's wait at its
  middle roll, dodge left out (it makes fewer blows land: the same as a longer gap). Wanted before a yes on balance, once
  built: the check above, and a boss fight or two played by the autopilot with the switch on.
