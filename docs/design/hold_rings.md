# Three rings that change the hold

The queue card "Three unique rings from the final boss that change the hold". His words, 3 Dec 2026:

“I want two unique items that drop from the final boss.  They are rings.  One changes the player's hold to a move called RUNIC
SLAM.  The other changes the player's hold to a move called RUNE BLAST.  Okay maybe three unique rings.  I figure slam scales with
str, blast is a projectile so it scales with Dex and then we need one for int.  They only take one word, and the attack is augmented
by that word.  It's crazy strong, and the word is sacrificed.  I guess we'd want to be able to stack words into it so you wouldn't
have to go into your inventory every time you use it.  This is like late late late game stuff.  Where you can craft a bunch of the
same meld and stick it into this really strong attack.”

On 11 Dec 2026 he asked for everything in the queue to be worked on. This is the design, then the build (Godot, branch
`build/hold-rings`), all of it behind one switch that is OFF until he has seen the pictures: `hold_rings.gd ON`, `--holdrings=1`.

## In one look

| Ring | Its move | Grows with | What the move does |
|---|---|---|---|
| The Anvil Signet | RUNIC SLAM | Strength | A rune slammed into the ground round him: 900% damage to every enemy within 3.2 tiles. |
| The Arrow Signet | RUNE BLAST | Dexterity | A rune fired up to 12 tiles: 700% damage to every enemy in its path, then it bursts, 500% within 2.4 tiles. |
| The Storm Signet | RUNE STORM | Intelligence | Runes rain where he aims, up to 8 tiles away: six runes of 200% within 1.4 tiles, then a last of 600% within 2.8 tiles. |

Each one: **while the ring holds a word, the hold IS the ring's move**, and every use burns one word. The word works on that blow
**in front and behind, at three times its strength**.

## The third ring, for Intelligence: THE STORM SIGNET, RUNE STORM

His two named moves are a melee blow (RUNIC SLAM, Strength) and a projectile (RUNE BLAST, Dexterity). The third is the caster's:
a spell that comes down from above on a place he chooses, as the Mage's Volley and Orb do. Its name keeps his pattern (RUNE + a
word of what it does): **RUNE STORM**. A circle of runes is written on the floor where he aims; a moment later the runes fall out
of the air onto it one after another, and the last and biggest comes down in the middle. It reaches further than the slam and hits
a wider place than the blast, but its blows come over a second and a half, so it is the one to throw ahead of a pack.

The rings are named for what a signet does: it stamps its mark. THE ANVIL SIGNET (the slam, the smith's blow), THE ARROW SIGNET (the
blast) and THE STORM SIGNET (the storm). All three are THE WARPED WORDSMITH's: he is the wordsmith gone wrong, and these are his own
rings of runes.

## The numbers: crazy strong, late game

A move's damage is a share of his weapon's hit, as every move's is (the Whirl is 140%, the Whirlwind 55% a turn). These are many
times any hold in the game, and each grows with its own attribute as a class's own moves do (Words.resolve with the ring's
attribute, the Warlock's way of naming one):

- RUNIC SLAM: 900% within 3.2 tiles. Wind-up 0.3 s. (The Whirl: 140% within 2.)
- RUNE BLAST: 700% along a line of 12 tiles, piercing all; 500% more where it bursts, within 2.4 tiles. Wind-up 0.25 s; it flies 22
  tiles a second.
- RUNE STORM: six runes of 200% within 1.4 tiles each, at random over a circle of 2.6 tiles, a fifth of a second apart; then 600%
  within 2.8 tiles. Up to 8 tiles away. Wind-up 0.35 s.
- Ready again 1.2 s after each use (the word is the price, so the wait is short; one press is one use, so a word is never burned by
  a thumb left down).
- THE WORD AT THREE TIMES ITS STRENGTH: what the word gives (its damage, its burning, its chill, its arcs, its leech, its might,
  what it leaves on the floor, a meld's twist) is three times what it gives in a slot. A meld or a rank II word goes in as one
  word and works whole.
- The ring itself: +its attribute (4 + 0.9 a level of the boss's) and +life (2.2 a level), as a ring of that depth.

As measured by the check (a Warrior at level 60, 120 of each attribute, no gear): a RUNIC SLAM of FLAME is 4328% of his hit,
where a hit of his own hold, the Whirlwind, is 168%; the ATTACKS page reads 308 to 484 a hit, where his Strike reads 24 to 37.
The Flame's burning on it is 1.72 against 1.12 in a slot, and it leaves its burning ground.

None of this is in the hands of a new hero: the rings fall only from the last boss of endless mode, with the four shards set.

## How a word augments each blow

The ring's move is made, for that blow, as if the word were set in front of it AND behind it (the game's own rules for a word
in a slot: loadout.gd, Words.resolve), with the word three times as strong:

- In front, the hit: Flame's fire and burning, Frost's chill and freeze, Lightning's arcs, Poison's dose, Power's harder hit and
  wider area, Leech's life back, Volatile's explosions, Twin's second blow, and so on.
- Behind, what it leaves: Flame's burning ground, Frost's ice, a Poison cloud, Heavy's cracked ground, Volatile's rune, Guarding's
  ward circle, Pulling's vortex, and so on.
- A melded word does the work of its two words and its own twist, on both sides.
- The word's look is its own look (every word's burst, colours and ground as they are in slots), and the word's NAME rises off the
  blow in its colour as it is burned: the brightest thing on the screen for that moment (Art rulebook, Words in the world 5).

## The stack

- A ring holds ONE kind of word at a time, up to 50 of it: any word, melded word or rank II word that may go on an attack (the Rim's
  door words may not).
- It is loaded on the gear screen's ATTACKS page: while he wears one, a fourth line, THE RING, under his three moves: the ring's
  socket, its move, how many it holds, and three buttons: +1, ALL and EMPTY.
  - A word picked (or dragged) onto the socket: one of it goes in. The word stays in hand, so each press puts in one more.
  - ALL: every one he holds of that word goes in (up to 50).
  - EMPTY: every word in the ring goes back to his words.
  - A different word onto a ring that holds words: the ones in it go back to his words, and the new one goes in.
- The words are kept IN THE RING (the piece remembers them): taken off, stashed or dropped, it keeps them; sold, they come back to
  his words first. Nothing loaded is ever lost but by using it.
- Each hold burns one, as the blow lands. The hold's plate on the screen reads RUNIC SLAM with the word's rune and how many are left
  ("x7"); the ring's card says what it holds.

## When the stack is empty: the normal hold

With no word in the ring, the hold is his own hold again, as if the ring were not worn. Picked because:

- the ring is never a trap: running dry in a fight never leaves him with no hold at all, in the middle of a boss;
- he does not have to take the ring off to play normally between loads, and the ring's stats still count;
- the plate tells him at once: it says his own move's name again, so he knows the ring is empty.

(The other way, nothing at all, would make an empty ring a punishment for using it; his rings are a reward.)

## Which "final boss"

There is no final floor (the rulebook: the hero goes on down), but endless mode has its final boss: **THE WARPED WORDSMITH**, at the
bottom of the shaft below the Rim, reached only with the four shards set in the bench, and his tablet used up each time it is
beaten. He already drops the two "final" uniques (the Third Word, the Ghostwriter: one kill in four). The rings are his too: a
wordsmith's rings, the latest drop in the game.

## The drop

- On each kill of the Warped Wordsmith, a roll of its own, beside his other unique's: **one kill in five, one of the three rings**.
- HIS CLASS'S OWN FIRST: half the time the ring of his class's own attribute (the Warrior's Strength, the Ranger's Dexterity, the
  Mage's Intelligence, a class of two either of its two), else any of the three. (As his pick of 4 Dec 2026 for weapons, “Every
  class finds its own more (Recommended)”.)
- Made at the depth he was fought at, as his other drops are.
- LOOT ONLY. Never at a vendor, never in the stranger's gamble, never for money: his rule, “money never buys power”.

## Things decided for him (to ask with the pictures)

- The third ring and its move: THE STORM SIGNET, RUNE STORM.
- The rings' names (THE ANVIL SIGNET, THE ARROW SIGNET).
- The numbers above, and the word at three times its strength, in front and behind.
- Empty: the normal hold.
- 50 words to a ring; one press, one use; 1.2 s between uses.
- One kill in five; his class's ring half the time.

## How it is built (Godot)

- `godot/scripts/hold_rings.gd`: the switch (`ON`, `--holdrings=0/1`), the rings, their moves, the drop, the stack, the hold, the
  effects (rune circles, the bolt, the falling runes, drawn in pixels in the friend's cyan with the word's own colour), the icons
  (painted in code). With it off, none of it is made: no ring drops, no ring's move, no fourth line, no plate changes.
- `loadout.gd`: a ring's word for move 1 for the moment of the blow (`hold_ring`).
- `hero.gd`, `heroes/kit.gd`: the hold given to the ring while it holds a word (no change to the gesture itself).
- `loot.gd`: the drop from the Warped Wordsmith; a ring sold gives its words back.
- `inventory.gd`: THE RING line on the ATTACKS page.
- `hud.gd`: the hold's plate reads the ring's move and its count.
- The check: `--only=holdrings` (`check_hold_rings.gd`), run with `--holdrings=1` (52 lines) and `--holdrings=0` (6 lines).
