# Six new heroes: DESIGN NOTES, A DRAFT (not shown to him)

His words, 10 Dec 2026: “I want to start developing 6 new characters.  One for each of the base stat points, the one for each
hybrid.  I have necromancer, assassin, and cannoneer for int, dex, str.  Gladiator for str/dex.  And after that I don't really
know.” His picks after it: STR+INT “Templar”, DEX+INT “Spellslinger”.

THE SAME DAY HE CHANGED THE ORDER: “First I want 10 rough sketches of each class.  I'll pick one for each, then they get their
idle stance in 30fps.  Then we'll start designing moves and traits”. So these notes on moves and mechanics are PARKED, not
finished and not shown to him. They are kept for when the moves are designed, after his picks of looks and the idle stances.
The sketches: docs/mockups/heroes6_sketches/.

## What today's six take (checked in the code, 10 Dec 2026)

- Attributes (godot/assets/words/words.json `classes`): Warrior STR, Ranger DEX, Mage INT, Warlock STR+INT, Tinkerer DEX+INT,
  Brawler STR+DEX. A pure hero starts 14/8/6, a hybrid 11/11/6; a hybrid's moves grow with the two added, less 8
  (`hybridLess`). So every new hero shares his attribute(s) with one of today's: Cannoneer with the Warrior, Assassin with the
  Ranger, Necromancer with the Mage, Gladiator with the Brawler, Templar with the Warlock, Spellslinger with the Tinkerer.
- What each attribute feeds (godot/assets/loot/items.json `attr`; loot.gd derive): Strength 3 life a point and his moves'
  damage (1% a point for a Strength hero); Dexterity 0.5% attack speed and 0.1% critical chance a point, and dodge (with dodge
  on gear); Intelligence 3 mana and 0.04 mana back a second a point, 0.25% cooldown recovery a point (60% at most, with gear),
  and barrier (with barrier on gear). Points count whole to 50, then less and less, never capped.
- Their own mechanics: the Warrior's three weapon kits; the Ranger's traps, companions, held Snipe and wall Ricochet; the Mage's
  three elements, orbs and Aura; the Warlock's pact meter and demon form, his curses and burns; the Tinkerer's Golem, turrets
  (Contraptions), bombs and Blast Jump, and gold; the Brawler's three globes (tap punch, hold kick, swipe jump) and their order.
- Owned effects not to repeat: bleeding (Warrior), poison deep (Ranger's Venom), burning (Mage's Hearth), curse and burns
  (Warlock), gold (Tinkerer), knockdown and launch (Brawler). The word Reaping behind already raises Spirits (up to 3).
- The controls: TAP the quick move (level 1), HOLD the slow one (level 2), SWIPE the evasive one (level 5).

## First ideas, parked (each to be worked out with him after the looks)

- NECROMANCER (INT): the shepherd of the dead. Own mechanic, our pick: THE RISEN, the enemies he kills rise again as what they
  were (a raised Boneward still throws its spear), for a while, cyan-eyed. TAP a soul shot; HOLD Raise; SWIPE swap places with
  one of his dead, which bursts. Words in front of Raise go to every Risen; behind, what they leave when they fall again. Alts: a
  ring of bones he throws; a lantern of souls let loose as a host. Near: the Tinkerer's Golem and the Ranger's companions (his
  are the dead, many, brief, counted by kills); the Warlock (no curses or burns of his).
- ASSASSIN (DEX): the quiet killer. Own mechanic, our pick: PLANTED KNIVES, thrown knives stay where they stick (in an enemy or
  the floor), and his swipe flits from knife to knife, cutting along each line, calling them home. Hits from behind certain
  criticals. TAP quick knife cuts; HOLD throw knives; SWIPE Flit. Alts: vanishing on a kill; one marked contract. Near: the
  Ranger (Keen Eye), the Warlock's Smoke Step.
- CANNONEER (STR): one heavy gun. Own mechanic, our pick: HEAT, each shot heats the barrel, hotter shots hit harder, the swipe
  vents it in a blast that slides him along the floor. Each shot kicks him back (recoil). TAP cannonball; HOLD grapeshot cone;
  SWIPE recoil slide and vent. Before level 5 (no swipe) the barrel cools by itself. Alts: three kinds of shot; a cannon set down
  as a battery. Near: the Tinkerer (bombs, Golem's cannon, Blast Jump), the Brawler's talent Cannon Kick.
- GLADIATOR (STR+DEX): a net and a trident. Own mechanic, our pick: THE NET, a cast net catches a pack, the hold hauls it in, the
  swipe hurls the whole catch. Alts: Glory (the crowd's favour, the crowd throws in a weapon); a ring of sand he fights in.
  Near: the Brawler (same pair; the Brawler hits one up close in combos, the Gladiator moves packs at a trident's reach).
- TEMPLAR (STR+INT): a great hammer and a shield of light. Own mechanic, our pick: LIGHT, blows taken on the held shield are
  stored as light, paid out in the hammer's Smite and in healing. His light is CYAN-WHITE, never gold (gold glows are the
  enemy's). Near: the Warrior's warhammer kit, the Warlock's meter (his fills by blocking, spent at once, no change of form).
- SPELLSLINGER (DEX+INT): two wands drawn like pistols. Own mechanic, our pick: SHOTS AND RELOAD, a few shots a wand, a spin
  reload, a well-timed one loading a hot round; HOLD a trick shot that bounces from enemy to enemy, its path shown; SWIPE a dive
  firing both wands, reloading on landing. Alts: two wands of two elements that combine; a loaded special round. Near: the
  Ranger (Ricochet off walls, quick shots), the Mage (elements).
