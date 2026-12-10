# The move texts, rewritten in the new style

The Story chat's record for the queue card `rewrite-the-move-texts-in-the-new-style` (branch
`story/rewrite-the-move-texts-in-the-new-style`). His pick, 10 Dec 2026, asked what the story lane should write next: "The
move texts (Recommended)". NOTHING HERE IS IN THE GAME YET.

ALL SET BY HIM, 10 Dec 2026: every class's group, "All good (Recommended)". Style as `talent_texts.md`; numbers from words.json
`skills`, heroes/clips.json `tune`, heroes/warlock.gd W and CURSE_CARD (CURSE_RANGED on; DEMON2 off), talents.json `swapTune`.

FOR BUILD: each text is the move's `desc` (the first line of its move card, words.gd resolve); the lines the words add under it
stay as they are. Where code puts its own desc over words.json, set it there instead: heroes/warlock.gd CURSE_CARD (Curse);
heroes/tinkerer_builds.gd SKILL (Bomb Toss, Contraption). THE DEMON MADE HEAVIER (DEMON2) is on since his yes of 10 Dec 2026 (release/10-dec), so the demon's three (rake, damning,
demonstep) take their texts from warlock.gd _demon2_data: set these three there. Mended to the heavier demon's numbers and set
by him: "All good (Recommended)".


## Warrior

| Move (id) | New text |
|---|---|
| Strike (`strike`) | Hit one enemy in front of you for 100% damage. |
| Whirl (`whirl`) | Spin once, hitting every enemy within 2 tiles for 140% damage. |
| Whirlwind (`whirlwind`) | HOLD to spin for 2.4 seconds, hitting every enemy within 2 tiles every 0.3 seconds for 55% damage. You pass through enemies. |
| Lunge (`leap`) | Dive at a spot up to 6 tiles away. You cannot be hurt while diving. On landing, hit enemies within 1.6 tiles for 50% damage. |
| Cleave (`cleave`) | Hit every enemy in a wide arc in front of you for 90% damage. |
| Axe Throw (`axethrow`) | Throw your axe up to 6 tiles for 120% damage. The axe pierces enemies, then returns to you and hits them again. |
| Leaping Chop (`chop`) | Leap at a spot up to 6 tiles away. You cannot be hurt while leaping. On landing, hit enemies within 1.6 tiles for 90% damage. |
| Smash (`smash`) | Bring the maul down in front of you for 125% damage. Applies Stagger. A second Smash soon after stuns. |
| Earthquake (`quake`) | Spin, then bring the maul down: enemies within 2 tiles in front of you take 130% damage and are stunned for 0.6 seconds. |
| Shoulder Charge (`charge`) | Charge at a spot up to 6 tiles away, hitting every enemy in your way for 60% damage. You cannot be hurt while charging. |

## Ranger

| Move (id) | New text |
|---|---|
| Shot (`shot`) | Shoot an arrow at one enemy for 100% damage. |
| Volley (`volley`) | Arrows rain within 2.2 tiles of where you aim for 2.4 seconds, for 70% damage. |
| Trap (`trap`) | Roll up to 3.4 tiles. You cannot be hurt while rolling. Leaves a trap where you started that bursts when an enemy steps on the trap, hitting enemies within 2 tiles for 120% damage. Holds 2 charges. |
| Snare (`snare`) | Throw a Snare up to 7 tiles. Lasts 10 seconds, up to 3 at once. When an enemy steps on a Snare, enemies within 1.3 tiles are stunned for 2 seconds, then the Snare bursts for 90% damage. |
| Snipe (`snipe`) | HOLD to draw for up to 1.5 seconds, then release: an arrow that pierces all enemies and knocks them back. The longer you draw, the harder, wider and faster the arrow. |
| Rally (`rally`) | Your companions gain 30% increased attack speed and deal 30% more damage for 5 seconds. |

## Mage

| Move (id) | New text |
|---|---|
| Wave (`wave`) | Swing the staff: a wave of force that pierces every enemy in its path for 65% damage. |
| Orb (`orb`) | An Orb appears where you aim and sends out a wave of force every 1 second for 5 seconds, hitting enemies within 2.2 tiles for 60% damage. Up to 2 Orbs at once. |
| Warp (`warp`) | Teleport to a spot up to 6 tiles away, hitting enemies within 1.6 tiles of where you appear for 50% damage. |
| Ball (`ball`) | A comet that bursts on the first enemy hit, for 90% damage to enemies within 1.6 tiles. |
| Spear (`spear`) | A crystal lance that pierces every enemy in its line for 80% damage. |
| Beam (`beam`) | HOLD: a beam toward your finger for 2 seconds, hitting every enemy in its line every 0.2 seconds for 50% damage. |

## Warlock

| Move (id) | New text |
|---|---|
| Hellfire Bolt (`hellbolt`) | Hurl a bolt of hellfire at one enemy for 80% damage. The enemy also takes 50% of the bolt's damage as fire damage per second for 4 seconds. |
| Curse (`curse`) | Throw chains of smoke up to 9 tiles. Every enemy within 4.5 tiles of where they land is Cursed. Curse: Take 40% of attack damage per second for 6 seconds. When a Cursed enemy dies, every burn on that enemy spreads to enemies nearby. |
| Smoke Step (`smokestep`) | Turn to smoke and streak up to 6 tiles. You cannot be hurt. Enemies you pass through take 40% damage and are Cursed. |
| Claw Rake (`rake`) | Sweep both claws through every enemy in a wide arc up to 2.6 tiles in front of you for 170% damage. Enemies hit are Cursed and take 50% of the rake's damage as fire damage per second for 4 seconds. |
| Damning (`damning`) | Every enemy within 6 tiles takes 80% damage, is knocked back 2.4 tiles and Staggered. Every burn on a Cursed or Burning enemy deals 150% of its remaining damage at once. |
| Smoke Step (Demon Form) (`demonstep`) | Tear along the floor as smoke up to 6 tiles. Enemies you pass through take 100% damage and are Cursed. Where you stop, burst within 2.4 tiles for 100% damage, knock enemies back 1.2 tiles and stun them for 0.5 seconds, and leave Burning Ground for 3 seconds. Burning Ground: Enemies within Burning Ground take 35% of attack damage as fire damage per second. |

## Tinkerer

| Move (id) | New text |
|---|---|
| Bomb Toss (`vialtoss`) | Throw a bomb up to 6.5 tiles. The bomb explodes where it lands, hitting enemies within 1.1 tiles for 75% damage. |
| Golem (`golem`) | Whistle your Golem out: the Golem follows you and shoots its cannon at enemies. Whistle again and HOLD to charge the Golem's big shot; release to fire. |
| Blast Jump (`blastjump`) | Blast yourself to a spot up to 6 tiles away, knocking away enemies within 1.6 tiles for 80% damage. |
| Contraption (`contraption`) | Set down a mortar up to 6 tiles away that throws bombs at nearby enemies for 55% damage. Up to 3 at once. |

## Brawler

| Move (id) | New text |
|---|---|
| Punch (`vpunch`) | TAP: punch for 100% damage and fill a green globe. Your combo goes jab, cross, hook, spinning elbow. |
| Kick (`vkick`) | HOLD: kick for 100% damage and fill an orange globe. Round kick, then push kick. |
| Jump (`vjump`) | SWIPE: a dodging jump. SWIPE then TAP or HOLD for a fire move: Flying Uppercut, Flying Knee or Spinning Jump Kick. |
