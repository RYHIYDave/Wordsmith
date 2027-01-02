## THE WORDS ON A MOVE (game/words.ts resolveSkill; game/defs.ts WORDS, SKILLS, SLOT_OPENS, MOVE_OPENS). One rule covers every
## pairing: A WORD IN FRONT OF A MOVE CHANGES THE HIT; A WORD BEHIND IT CHANGES WHAT THE MOVE LEAVES BEHIND.
##
## The words here are those a Warrior can come by on floors 1 to 10: the prison's six (Power, Poison, Frost, Flame, Lightning,
## Swift) and Heavy, the armourer's reward; and the nine more found from floor 6 down (Twin, Leech, Volatile, Precise,
## Frenzied, Guarding, Lasting, Fleeting, Vast). The city's words (floor 11) and the last words (floor 16) are not here yet.
## WORDMELDING (game/melds.ts, melds8.ts): and THE WORDS MELDING MAKES at the wordsmith after the Meldstone (`made`): the ten
## melds of two damage words, Volatile's five, the eight across the groups, the five damage words at rank II. A MELDED WORD does
## the work of both its words (partsOf: so for every rule here it is both of them) and a twist of its own, in front and behind
## (`meld`, `meld_behind`; the fight does the twists: melds.gd); one with a damage word in it takes its side's one damage-word
## place (is_damage); both its words grow
## with the melded word's own attribute (ATTR_SPLIT.melds). A RANKED WORD is its word, its own figure half as strong again
## (RANK_TUNE), what the attribute adds on top, its rank named in the move's lines ("Power II: ..."). Neither melds again.
##
## Every table and number is the game's own, taken out of it by tools/godot_words.ts into assets/words/words.json: the words
## (their names in front and behind, the attribute each grows with, its element), his three moves (Strike, Whirlwind, Lunge),
## Heavy's and the poison's numbers, when a move and its slots open. What is written here is only the rule itself, word by
## word as resolveSkill has it, in its order. `godot --headless --path godot -s res://checks/words_check.gd` holds it
## against what the game's own resolveSkill makes of 32163 loadouts (tools/godot_words.ts check): every number, name and
## line of text the same.
##
## WHAT A MOVE WITH ITS WORDS COMES TO (`resolve`; the game's Resolved), the keys the fight reads:
##   id, name      the move, and its name with its words ("Flame Strike of Venom")
##   element       "phys", "fire", "frost" or "lightning": the element word in front decides, failing that the one behind
##   dmg_mult      one hit's share of the weapon's damage (the move's own, his Strength, the words)
##   size          how many times as far it reaches and as wide it lands
##   rate          blows a second, for a move that has no wait (Strike)
##   cooldown      its wait, seconds (Whirlwind, Lunge)
##   splash, splash_dmg   a one-enemy move's splash round what it strikes (tiles, before `size`), and its share of the hit
##   pierce        (a shot's: it goes on through; set by an element behind)
##   ignite        FLAME in front: what it strikes burns for this share of the hit more, over 3 s
##   chill         FROST in front: what it strikes is slowed by this share; a second hit on a chilled one freezes it
##   arcs, arc_dmg LIGHTNING in front: so many more enemies the hit jumps to, each for this share of it
##   poison        POISON in front: each hit adds a dose of this share of the hit a second
##   stun          HEAVY in front: seconds what it strikes is stunned
##   might         POWER behind: each hit that lands adds so many % damage for 5 s (five times at most)
##   haste         SWIFT behind: so many % faster on his feet for 3 s after each use
##   zone          an element behind: the ground it leaves, {kind: "burn" | "ice" | "storm", element, dps, slow, dur}; null
##   cloud         POISON behind: a cloud left that poisons for this share of the hit a second
##   cracks        HEAVY behind: seconds of cracked ground left; an enemy walking onto it is staggered
## FLOORS 6 TO 10'S WORDS:
##   count, count_dmg  TWIN in front: so many of each hit (2), each for this share of it
##   echo          TWIN behind: the move repeats a moment later for this share
##   leech         LEECH in front: life back for each enemy hit
##   orb_chance    LEECH behind: the chance an enemy it kills drops a life orb
##   volatile      VOLATILE in front: an enemy it kills explodes for this share of its life
##   rune          VOLATILE behind: it leaves a rune that goes off for this share of the hit
##   precise       PRECISE in front (the hit harder and the area smaller: in dmg_mult and size)
##   mark          PRECISE behind: the first enemy each use hits is marked; his next hit on it is a certain critical
##   frenzy        FRENZIED in front: each use adds a stack of the frenzy (each a share faster: Strike, and every wait)
##   frenzy_feed   FRENZIED behind: each kill adds a stack, and holds the frenzy longer
##   shield        GUARDING in front: each use gives him a shield of this share of his life
##   ward          GUARDING behind: it leaves a ward circle; inside it he takes this share less harm
##   last, pace    LASTING, FLEETING: how long what it makes and gives lasts, as a share of its own time; how fast it ticks
##   boost         FLEETING: how much stronger the boosts it gives are (already in might, haste and shield)
##   wide          VAST in front: how many times as wide its area is for the word (already in size)
##   vast          VAST behind: each hit splashes this share of itself onto every enemy near what it hits
##   lines         what it does, in the game's own words, for its card
## WORDMELDING:
##   pull, vortex  PULLING in front and behind, a city word here only for Implode, the meld it is part of: how far it drags, how
##                 long its vortex lasts (numbers and lines only: neither is in the fight)
##   meld          the melded word in front, or null: the twist its hit does (Thunder's here already: its one harder bolt, no arcs,
##                 its stun)
##   meld_behind   the melded word behind, or null: the twist of what it leaves (Scald's steam and Hailstorm's storm of ice are
##                 here already, in `zone`)
extends RefCounted

const FILE := "res://assets/words/words.json"
const Melds52 := preload("res://scripts/melds52.gd")
const DoorWords := preload("res://scripts/door_words.gd")
const FreeWords := preload("res://scripts/free_roll_words.gd")
const AttackNames := preload("res://scripts/attack_names.gd")

## HOW HARD ATTRIBUTES AND WORDS ADD UP (his words, 22 Nov 2026, after the damage check showed a min/max hero's quick attack at
## millions a second, a word in front and one behind three times the damage early on: “I like the additive bonus to words, but
## maybe just have attributes have diminishing returns on scaling.  I don't like a cap”; docs/reports/damage_check_2026-11-22.md):
##   WORDS_ADD   what the words in front add to the hit (Power, Heavy, Precise, Thunder's bolt) is ADDED UP and made one
##               bonus, not each a multiple of the others (+60% and +80% are +140%, not x2.88). What weakens a hit (Poison's
##               20%, Vast's, an element behind) still takes its share.
##   ATTR_CURVE  an attribute's points count in full up to ATTR_KNEE; past it each counts for less the more there are (at
##               ATTR_KNEE + ATTR_SPAN, half; at twice that, a third), and never stops counting: there is no cap. What reads it so:
##               a move's own bonus from its attribute, what every word on it grows by, and Dexterity's attack speed and
##               critical chance (loot.gd derive). His life, mana and cooldowns from his attributes are as they were.
## Both off, every number is the game's own resolveSkill's (checks/words_check.gd turns them off to hold it against the game).
##   POISON_SPREAD  his word after that change's check (the poison was left doing millions: “Yes” to its share being of the
##               hit over the whole of the poison's time, not each second of it): a dose is the same share of the hit, spread over
##               its 4 s (a quarter as much a second); its doses still add up, eight deep, and what gear adds to poison is as it was.
##   THE CLASSES EVENED (his “Yes” after the same check found the Warrior at about 5.7 times the fire Mage: “Frost is a bit more
##   defensive so it having lower dps makes sense, but a warrior should not be 7x stronger.  Especially if str is also adding bonus
##   health for waaaay more survivability than the mage”):
##   EVEN_BASE    every class's quick attack as hard a second before its words as the Warrior's Strike with his greatsword
##                (EVEN: what its share of the weapon's hit is made, for its own weapon's speed and damage: the bow's Shot, the
##                staff's Wave, the wrench's Vial Toss, the tome's Hellbolt; the Brawler's wraps are the greatsword's already).
##   ELEMENT_HIT  Flame, Frost and Lightning in front add to the hit as Power does, each besides its own burn, chill or arcs; of
##                the damage words in front (a melded word's two among them), only the best one's. FROST as much as the rest (his
##                word: “I don't think frost should be less damage, I just think it doesn't have the damage talent tree points or
##                extra damage through burns or bolts.  It has an extra defensive layer of chilling or freezing.  That's the trade
##                off.  Less extra top-end damage for more survivability”): FROST_HIT 1.
##   EVEN_GEAR_ATTR (loot.gd imbue_options) a ranked word burned into gear gives no more Strength, Dexterity or Intelligence than
##                its plain word: no attribute stacks faster than another.
static var WORDS_ADD := true
static var ATTR_CURVE := true
static var POISON_SPREAD := true
static var EVEN_BASE := true
static var ELEMENT_HIT := true
static var EVEN_GEAR_ATTR := true
##   DEFENCE_WORDS (his “Yes to both”, 22 Nov 2026, to the three defences' words): GUARDING the barrier's word, in front each use
##                tops up his barrier (a hero with none has it as a shield a while, as before), on gear barrier in place of a
##                chance to block; SWIFT the dodge's, behind its haste is dodge too (SWIFT_DODGE a point of haste), on the pieces
##                that keep him dodge in place of cooldown recovery; a chance to block gone (loot.gd imbue_options, derive).
static var DEFENCE_WORDS := true
const SWIFT_DODGE := 3.0
##   ACTION_SPEED (his words, 29 Nov 2026: “lets make faster to use again a single descriptor that affects cooldown and attack speed
##                equally.  something like "action cooldown".  so lets say SWIFT has 20% action cooldown.”; “Yes, one number for both
##                (Recommended)”; the name, “lets use action speed but keep it 20%”; what the 20% is, “Same strength as today
##                (Recommended)”; how it grows, “Swings stay, cooldowns follow (Recommended)”; docs/gameplay/action_cooldown.md):
##                SWIFT in front is one figure, the swings' own (+25% speed and 0.5% a counted point of its attribute, no cap). A
##                move that does not wait is as fast as it was; one that waits has its wait divided by the same (in place of the
##                cut of 20% + 0.3% a point, 60% at most); with the mana switch on, its mana. Swift II a further SWIFT2_FAST of
##                the same (melds52.gd _rank). The number on the move's page is the share of the time between uses taken off
##                (action_share: 20% at no points), the same for both; what flies 30% faster is said there too. OFF: every number
##                and line as it was. OFF UNTIL HIS YES (a wait is a little longer at high Dexterity).
static var ACTION_SPEED := true
## ATTACK SPEED, AND FRENZY ON HIT (docs/gameplay/attack_speed_and_frenzy.md; the card add-attack-speed-and-change-frenzy). His words,
## 29 Nov 2026, by 19:37: “if i increase my attack speed, you better believe i want my attacks to come out faster”; and of action
## speed, “action speed would encompass that as well”. TWO SWITCHES, BOTH ON, AT HIS YES, 30 Nov 2026 (with both off every number, line and
## blow is the game's as it was; `WS_ATTACK_SPEED=1`, `WS_FRENZY_ON_HIT=1` turn one on for a run, `_static_init`):
##   ATTACK_SPEED  ATTACK SPEED IS HOW FAST HIS ATTACKS ARE PLAYED: every attack's wind-up, its follow-through and the pictures after
##                 its blow, and a held move whole (the same cuts, closer together, over sooner; the Snipe drawn to full sooner), are
##                 divided by his pace for it (hero.gd play_pace): gear's Attack Speed and Dexterity's (loot.gd derive `as_k`), x the
##                 action speed of the words in front of that attack (`act_k`, below: Swift's figure, Swift II's further 1.15; Heavy's
##                 1 / 1.25, his answer 2, “Yes, Heavy mirrors Swift (Recommended)”), x attack_pace (the frenzy, Red Mist, the Hand,
##                 Fervor, Juggernaut, Onrush's). A tap attack comes as often as it did; its wind-up is the lesser of its own over his
##                 pace and two fifths of the time between blows. NOT sped: a cooldown, a mana cost, an evade, what flies, what is left
##                 behind, the Brawler (his own pace already), a monster's wind-up. His answer 1, how fast a big move may get: “No limit.
##                 If things get weird we'll pull it back”: no softening (PLAY_KNEE, below, is the pull back: 0, none).
##   FRENZY_ON_HIT FRENZIED BEHIND an attack: each blow of it that lands gives him a stack of Frenzy (hero.gd _landed_on, where Might is
##                 given): FRENZY_EACH attack speed a stack, 5 at most, FRENZY_SECS from the last (x Lasting or Fleeting), all gone
##                 together. Frenzy no longer comes from a use or a kill, nor shortens a wait (hero.gd cd_pace; Red Mist with it).
##                 FRENZIED IN FRONT, his answer 3, “The more hurt you are, the harder you hit”: up to RAGE_MOST increased damage the
##                 lower his life, none at full life, half of it at half (hero.gd rage_k, read as each hit is made). Frenzied II: the
##                 stack half as big again, in front the most half as big again (melds52.gd _rank). His answer 4, “Yes, all of them with
##                 it (Recommended)”: the 25 melds made with Frenzied give the same, in front and behind; their own effects as they were.
static var ATTACK_SPEED := true
static var FRENZY_ON_HIT := true
## CHARNEL IN FRONT'S BONE BURST, ITS LOOK (the card change-ten-melds-to-his-new-descriptions; docs/gameplay/ten_meld_changes.md,
## part 7e: “Comes, for Bone Burst: a burst of bone from the dead and the shove (Art; a picture to him first).”). ON, at his yes,
## 30 Nov 2026, by pop-up after the pictures: “Yes, looks good (Recommended)”. Art's part only, the LOOK (fx_bone_burst.gd): the dead one bursts into bone (a short bone-white flash, the floor cracked
## under it, splinters, ribs and chips tumbling out to land within the reach, the floor's grit kicked out in a jagged front to the
## reach, dust billowing), and on each it hits, shards striking it and the shove (scuffs ploughed behind its feet, speed lines;
## a boss struck and holding). What it reads, for Build (who makes the rule under its own switch, CHARNEL_NEW): a telling
## {"t": "boneBurst", "x", "y", "r"} at the dead one's place (r the reach, tiles), with "to", the enemies it hit (the monsters
## themselves), and "far", how far they are thrown. With it off, nothing of it is read or drawn: the game is drawn exactly as before.
static var CHARNEL_BONE_LOOK := true
## THE MIRROR STANDS (the card change-the-shape-words-rules; docs/gameplay/seven_small_rule_changes.md, part 5): Mirroring behind
## leaves one Mirror for 6 s that repeats every attack he makes. ON, at his yes, 30 Nov 2026. Art's part only so far, the LOOKS
## (fx_words7.gd, "THE MIRROR STANDS"): with it on, a repeat lights the Mirror and leaves it whole (`mirrorCast`), its 6 s begun
## again shimmers up it (`mirrorStand`), it cracks in its last second and breaks once (`mirrorBreak`). Build makes the rule under
## this same switch (last_words.gd cast). With it off, the Mirror is drawn exactly as before.
static var MIRROR_STANDS := true
## THE SEVEN SMALL RULE CHANGES, TO HIS NEW DESCRIPTIONS (docs/gameplay/seven_small_rule_changes.md; the card
## change-the-shape-words-rules; his words, 29 Nov 2026, in each part of the design). TEN SWITCHES, ONE TO A RULE, ALL ON, AT HIS
## YES, 30 Nov 2026 (MIRROR_STANDS, above, is the fifth part's): with all ten off every number, line and blow is the game's as it was
## (check_shape_words_dump.gd and check_damage_words_dump.gd, written before and after: the same to the byte). `WS_<NAME>=1` turns
## one on for a run (`_static_init`); a check turns one on and off with `shape`. The check: check_shape_words.gd (--only=shapewords).
##   WARD_ALLIES      Guarding behind, his words: “You and Allies within Ward Circle take 30% less damage.”: the ward's share at a
##                    spot is one function (wakes.gd ward_at), which a blow on him asks and anything that one day harms an ally
##                    asks too. No ally can be harmed today: the line says “you and your allies”, the numbers are the same.
##   STILL_ACTIONS    Stilling, his pick, “Still slows actions, Chill slows movement (Recommended)”: a Still and a Time Bubble slow
##                    what an enemy DOES (its wind-ups, blows, recoveries and waits: its whole clock, as before) and not its feet:
##                    every step it takes is its pace over that clock (monster.gd slow), and its walking pictures run on the real
##                    clock. A boss by half, as before.
##   CHILL_FEET_ONLY  Chill slows movement only: its two fifths on a wind-up go (monster.gd wind_chill, act1.gd).
##   BUBBLE_SHOTS_FLY Inside a Time Bubble, his answer, 29 Nov 2026, 22:31: “No, shots fly at full speed (Recommended)” (monsters.gd
##                    _fly).
##   THORNS_BLEED     Bleeding behind, his “Just apply Bleed (Recommended)”: Thorns cut no more; every half second each enemy within
##                    them is set Bleeding with Bleeding's own figure (15% of the attack's average hit a second, more with Strength,
##                    30% at most, 4 s, twice while moving), never over a harder Bleed (last_words.gd _step_zones). A meld's thorns
##                    that are a share of the plain ones keep that share of the Bleed (`bleed_k` 1); those with a figure of their own
##                    keep the Bleed half of it (Harrow's row, Thornspray's roots, Bloodhex's).
##   PLUNDER_PULL     Plundering behind, his “Gimme the pull but add like 25% more gold”: a quarter of a full drop more, dropped
##                    where the enemy fell (0.25% a counted point of Dexterity, 50% at most), and every piece of gold that kill
##                    drops flies to him from wherever it lies (loot.gd kill_fly, the drop's `fly`): its own, Plundering in front's,
##                    a Plundering monster's stolen gold; Gold Find and the door's gold count as it reaches him, as for any gold.
##   DOOR_ROLL        The door words, his “Make them a roll.  100-200% more” and “Roll when the door opens (Recommended)”: each door
##                    word burned in rolls a whole number from 100 to 200 as the door opens (main.gd _burn_plan, door_rolls), and
##                    brings 1 + that many hundredths times its encounter, rounded (door_words.gd more); strongholds 6 at most; the
##                    rune says the range, “Burned in” the roll.
##   SUNDER_STAGGER   Sunder, his “Yes, Sunder should work on staggered enemies too” and “Sunder is good, take the crack out”: its
##                    three places ask held_still() (stunned or staggered) in place of a true stun; Sunder behind's own crack in the
##                    ground is gone (meldsredo2.gd).
##   ONE_STAGGER      One Stagger in the game, following his “Cracked Ground applies Stagger (Recommended)”: Cracked Ground and
##                    everything that staggers through it (the Smash, the melds) hold as a lesser stun's stagger holds: 0.5 s, an
##                    elite 0.25 s, a boss never, not over a stun, not again for 1.5 s after (monster.gd stagger_from).
static var WARD_ALLIES := true
static var STILL_ACTIONS := true
static var CHILL_FEET_ONLY := true
static var BUBBLE_SHOTS_FLY := true
static var THORNS_BLEED := true
static var PLUNDER_PULL := true
static var DOOR_ROLL := true
static var SUNDER_STAGGER := true
static var ONE_STAGGER := true
## (the ten, in the design's order)
const SHAPE := ["WARD_ALLIES", "STILL_ACTIONS", "CHILL_FEET_ONLY", "BUBBLE_SHOTS_FLY", "THORNS_BLEED", "PLUNDER_PULL", "MIRROR_STANDS",
	"DOOR_ROLL", "SUNDER_STAGGER", "ONE_STAGGER"]
## (their numbers, the design's: the Mirror's 25%, 0.1% a counted point of Intelligence, 40% at most, 6 s, renewed within a tile;
## Plundering behind's 25%, 0.25% a point of Dexterity, 50% at most; the door's roll; the one Stagger)
const MIRROR_STAND := {"share": 0.25, "grow": 0.001, "most": 0.4, "life": 6.0, "near": 1.0}
const PLUNDER_PULLED := {"gold": 0.25, "grow": 0.0025, "most": 0.5}
const DOOR_ROLL_FROM := 100
const DOOR_ROLL_TO := 200
const STAGGER_SECS := 0.5

## THE TEN MELDS TO HIS NEW DESCRIPTIONS (docs/gameplay/ten_meld_changes.md; the card change-ten-melds-to-his-new-descriptions,
## ten cards of the Story chat folded into one, and the card change-fronts-leave-nothing-on-the-floor with them; his words in each
## part of the design). ELEVEN SWITCHES, ONE TO A PART, ALL ON, AT HIS YES, 30 Nov 2026, by pop-up, the whole card with the film:
## “Yes, switch them on (Recommended)” (and Art's look for Bone Burst, CHARNEL_BONE_LOOK, above: “Yes, looks good (Recommended)”):
## with all eleven off every number, line and blow is the game's as it was (check_ten_melds_dump.gd, written before any rule was
## touched and after: the same to the byte). `WS_<NAME>=0` turns one off for a run (`_static_init`); a check turns one with `ten`. The check: check_ten_melds.gd (--only=tenmelds). Each
## switch carries the Story chat's held texts of its melds (TEN_TEXT, below): off, the old ones show.
##   ERUPTION_SWAP     his “Swap the heat buildup and molten ground” and “every 5th attack”: IN FRONT every 5th use of the move erupts
##                     round the enemy its first hit strikes (150%, 2 tiles), one that strikes nothing on the next that does; no
##                     pool. BEHIND its Burning Ground's Burn deals TEN_TUNE eruptionBurn more; no heat, no word “HEAT” (melds.gd).
##   THUNDER_SWAP      his “Swap the thunder clap.  Allow it to shock.  Behind, Have shocked enemies hit by bolts stagger” and
##                     “Both go (Recommended)”: IN FRONT all of Power and Lightning (Shock, the splash), and every 4th use a
##                     Thunderclap round him (80%, 2.4 tiles); no harder bolt, no stun, no bolt out of the sky. BEHIND every Shock bolt
##                     of his Staggers what it strikes (the one Stagger; needs ONE_STAGGER) while a move of his has it behind.
##   BLIGHT_NO_CLOUD   his “take off the poison cloud on the front”: no venom where a poisoned enemy it killed falls.
##   DEMOLITION_RUNES  his “Drop both”: behind, a rune on every attack, the normal 1.2 s, TEN_TUNE demolition 50% wider and harder.
##   BLOODLUST_NO_SPRAY his “at full life, deal 100% increased damage is enough for the front”: no spray at full life.
##   BERSERK_NEW       his “Knockback when hurt (Recommended)”; “On hit, gain Might and Frenzy.  On kill, gain Might and Frenzy.  Kills
##                     can add two extra stacks to Might and Frenzy.”; “Kills can go 2 past the cap (Recommended)”; “It goes
##                     (Recommended)”: IN FRONT below half his life his hits throw back those near (as the full Frenzy's did); no 6% a
##                     stack, no red marks. BEHIND a kill a stack of Might and of Frenzy, up to 2 past the most, kept 5 s from the
##                     last kill; a hit never lowers them; no roar.
##   CHARNEL_NEW       his pick, 30 Nov 2026, “Switch to Bone Burst (Recommended)”, the design's Bone Burst: “Enemies it kills burst
##                     into bone, hitting enemies within 1.5 tiles for 50% of attack damage and knocking them back.”: in place of the
##                     Might, what Charnel in front kills bursts (meldsreap_rules.gd front_kill): those within 1.5 tiles struck for
##                     half the move's average hit, physical, and thrown 0.8 tiles (a boss never); what the burst kills does not burst
##                     again, and leaves its soul as any kill does. Told `boneBurst` {x, y, r} at the dead one's place, for Art's look.
##   UPHEAVAL_AT_MOST  his “have surge go off when you hit. Maximum might stacks.”, “Yes, spends all 5 (Recommended)” and “No, not at
##                     5.  At maximum”: behind, no surge on his dodge; when a hit of it brings his Might to his most, all of it is
##                     spent in a Surge round him, TEN_TUNE upheavalEach of attack damage a stack (mh_surge.gd upheaval_spend).
##   FUMES_FEED        his “Burn and Poison feed each other”: in front no cloud; while a move of his has it in front, a Burning enemy
##                     takes 25% more poison damage of his, a Poisoned one 25% more fire damage of his, hits and over time
##                     (monster.gd _take).
##   HEAVY_STAGGER     his “Work on Stagger, can lengthen it (Recommended)”: Bedrock's ring, Daze's stars, Burden's weight, Mangle's
##                     tear wait on a Stagger as on a stun; Bedrock, Gravity, Standstill, Anchor stretch it by their share, never past
##                     1 s (an elite half), never multiplied, the 1.5 s before another from its end; Daze's 0.25 s, again after 0.75 s
##                     (monster.gd rare_stagger, stretch). Needs ONE_STAGGER.
##   FRONTS_LEAVE_NOTHING his “Again, I don't really want a behind mechanic on a front.  Behind is good tho”: what fourteen fronts leave
##                     on the floor goes, the rest of each stays: Stinger's venom, Gangrene's rot, Smoulder's coals, Inferno's trail,
##                     Glide's ice, Spearwall's row, Bastion's walls, Aftermath's smoke, Longspear's line, Resonance's ring, Quietus'
##                     mark, Thornspray's roots, Bloodhex's drips, Tangle's snares (each at its place: `Words.FRONTS_LEAVE_NOTHING`).
static var ERUPTION_SWAP := true
static var THUNDER_SWAP := true
static var BLIGHT_NO_CLOUD := true
static var DEMOLITION_RUNES := true
static var BLOODLUST_NO_SPRAY := true
static var BERSERK_NEW := true
static var CHARNEL_NEW := true
static var UPHEAVAL_AT_MOST := true
static var FUMES_FEED := true
static var HEAVY_STAGGER := true
static var FRONTS_LEAVE_NOTHING := true
## (the eleven, in the design's order, the fronts' last)
const TEN := ["ERUPTION_SWAP", "THUNDER_SWAP", "BLIGHT_NO_CLOUD", "DEMOLITION_RUNES", "BLOODLUST_NO_SPRAY", "BERSERK_NEW", "CHARNEL_NEW",
	"UPHEAVAL_AT_MOST", "FUMES_FEED", "HEAVY_STAGGER", "FRONTS_LEAVE_NOTHING"]
## (their numbers, the design's: Eruption every 5th use, its ground's Burn 100% more; Thunder every 4th; Demolition's rune 50% wider
## and harder, 1.2 s; Berserk below half life, 2 past the most for 5 s; Charnel's bone burst, 1.5 tiles, 50%, thrown 0.8; Upheaval a third of
## Surging's surge a stack (20%, to 30% with Intelligence); Fumes 25%; a stretched Stagger 1 s at most, Daze's half and its wait
## half)
const TEN_TUNE := {"eruptionEvery": 5, "eruptionBurn": 1.0, "thunderEvery": 4, "demolitionWide": 1.5, "demolitionHard": 1.5,
	"demolitionWait": 1.2, "berserkHurt": 0.5, "berserkOver": 2, "berserkOverSecs": 5.0, "boneR": 1.5, "boneHit": 0.5,
	"boneThrow": 0.8, "upheavalEach": 1.0 / 3.0, "fumesFeed": 0.1, "staggerMost": 1.0, "dazeAgain": 0.5}
## THE STORY CHAT'S TEXTS HELD FOR THESE (docs/story/meld_texts.md, RULE and FLAG marks; docs/story/word_wording.md, “IN THE GAME”),
## by switch: shown while it is on, the old ones while it is off. X filled from the design (Eruption 100, Demolition 50, Fumes 25);
## Eruption's front without Heat and Upheaval's behind, the design's lines; Charnel's front, his pick's line.
const TEN_TEXT := {
	"ERUPTION_SWAP": {"eruption": {"frontText": "Converts 50% of attack damage to physical damage and 50% to fire damage. 19% increased damage, 15% increased AOE, applies Burn (22.5% of attack damage). Every 5th attack erupts for 150% of attack damage to nearby enemies.",
		"behindText": "On hit, gain Might (4.5% increased damage). Leaves Burning Ground (Burn: 22.5% of attack damage). Burn from this Burning Ground deals 100% increased damage."}},
	"THUNDER_SWAP": {"thunder": {"frontText": "Converts 50% of attack damage to physical damage and 50% to lightning damage. 19% increased damage, 15% increased AOE, applies Shock (30% of attack damage). Every 4th attack releases a Thunderclap around you for 80% of attack damage.",
		"behindText": "On hit, gain Might (4.5% increased damage). Leaves Shocked Ground (Shock: 30% of attack damage). Shock bolts apply Stagger."}},
	"BLIGHT_NO_CLOUD": {"blight": {"frontText": "Converts 50% of attack damage to physical damage and 50% to poison damage. 19% increased damage, 15% increased AOE, applies Poison (10% to 30% of attack damage). Poison deals up to 100% increased damage based on the enemy's missing life.",
		"behindText": "On hit, gain Might (4.5% increased damage). Leaves a Poison Cloud (19% of attack damage per second). Poisoned enemies take 20% more damage. Hitting a Poisoned enemy spreads Poison to up to 3 enemies within 1.3m."}},
	"DEMOLITION_RUNES": {"demolition": {"behindText": "On hit, gain Might (4.5% increased damage). Leaves a Volatile Rune. Volatile Rune has 50% increased AOE and damage."}},
	"BLOODLUST_NO_SPRAY": {"bloodlust": {"frontText": "19% increased physical damage, 15% increased AOE, heals 1 life per enemy hit. At full life, deal 100% increased damage."}},
	"BERSERK_NEW": {"berserk": {"frontText": "19% increased physical damage, 15% increased AOE, up to 60% increased damage, the lower your life. Below 50% life, hits knock nearby enemies back.",
		"behindText": "On hit, gain Might (4.5% increased damage) and Frenzy. On kill, gain Might and Frenzy. Stacks from kills can exceed the maximum by 2."}},
	"CHARNEL_NEW": {"charnel": {"frontText": "19% increased physical damage, 15% increased AOE, kills reduce all cooldowns by 1 second. Enemies killed burst into bone, hitting enemies within 1.5m for 50% of attack damage and knocking nearby enemies back."}},
	"UPHEAVAL_AT_MOST": {"upheaval": {"behindText": "On hit, gain Might (4.5% increased damage). At maximum Might, consume all Might to release a Surge around you for 20% of attack damage per stack consumed."}},
	"FUMES_FEED": {"fumes": {"frontText": "Converts 50% of attack damage to poison damage and 50% to fire damage. 19% increased poison and fire damage, applies Poison (5% to 14% of attack damage) and Burn (11% of attack damage). Burning enemies take 10% increased poison damage. Poisoned enemies take 10% increased fire damage."}},
	"HEAVY_STAGGER": {
		"bedrock": {"frontText": "50% increased damage, 25% reduced action speed, applies Stagger, effects last 50% longer. Stagger lasts 50% longer. Hitting a Staggered or Stunned enemy knocks back enemies within 1.3m.",
			"behindText": "Leaves Cracked Ground. Effects last 50% longer. Cracked Ground lasts 60 seconds. Every 1.5 seconds, a stone Staggers an enemy within Cracked Ground and deals 30% of attack damage."},
		"daze": {"frontText": "50% increased damage, 25% reduced action speed, applies Stagger, effects are 33% shorter, Buffs are 33% stronger. Stagger lasts 50% shorter. Hits on Staggered and Stunned enemies deal 30% increased damage and Stagger up to 3 nearby enemies.",
			"behindText": "Leaves Cracked Ground. Effects are 33% shorter, Buffs are 33% stronger. Cracked Ground Staggers every 0.35 seconds."},
		"gravity": {"frontText": "50% increased damage, 25% reduced action speed, applies Stagger, pulls enemies up to 1.1m. Pulls every enemy within 2.6m of the blow. Stagger lasts 50% longer on pulled enemies.",
			"behindText": "Leaves Cracked Ground and a Vortex (2.25 seconds). Every 0.8 seconds, Vortex Staggers the enemies inside."},
		"burden": {"frontText": "50% increased damage, 25% reduced action speed, applies Stagger and Hex (15% more damage taken). Hex lasts 100% longer on Staggered and Stunned enemies. When a Hexed enemy's Stagger ends, the enemies beside the Hexed enemy are Staggered.",
			"behindText": "Leaves Cracked Ground and a Hex Circle (enemies deal 19% less damage) in the same place. Enemies Staggered within Hex Circle are Hexed and Bound for 0.8 seconds."},
		"standstill": {"frontText": "50% increased damage, 25% reduced action speed, applies Stagger and Still (30% reduced action speed). Staggered enemies are Stilled. Stagger lasts 50% longer.",
			"behindText": "Leaves Cracked Ground and a Time Bubble (45% reduced action speed). Every 0.8 seconds, Time Bubble Staggers the enemies inside."},
		"anchor": {"frontText": "50% increased damage, 25% reduced action speed, applies Stagger and Bind (1.05 seconds). Stagger lasts 100% longer on Bound enemies.",
			"behindText": "Leaves Cracked Ground and a Snare (Bound for 1.35 seconds). Snare Staggers the caught enemy."},
		"mangle": {"frontText": "50% increased damage, 25% reduced action speed, applies Stagger and Bleed. When Stagger ends, Bleed deals 200% increased damage for the enemy's first steps.",
			"behindText": "Leaves Cracked Ground and Thorns. Staggered enemies within Thorns take 30% of attack damage."}},
	"FRONTS_LEAVE_NOTHING": {
		"stinger": {"frontText": "Converts attack damage to poison damage. 19% increased poison damage, applies Poison (15% to 45% of attack damage), pierces enemies. Each enemy pierced gains 1 more stack of Poison than the enemy before. After 0.8 seconds, the last enemy pierced bursts, applying Poison to nearby enemies.",
			"behindText": "Leaves a Poison Cloud (19% of attack damage per second). A Lance strikes along the attack's path for 80% of attack damage. The Lance leaves a Poison Cloud along the path for 4 seconds."},
		"gangrene": {"frontText": "Converts attack damage to poison damage. 19% increased poison damage, applies Poison (15% to 45% of attack damage) and Bleed. Bleed deals 15% more damage per stack of Poison. Enemies that die Poisoned and Bleeding spread Bleed to nearby enemies.",
			"behindText": "Leaves a Poison Cloud (19% of attack damage per second) and Thorns. Thorns leave a Poison Cloud."},
		"smoulder": {"frontText": "Converts attack damage to fire damage. 19% increased fire damage, applies Burn (22.5% of attack damage), effects last 50% longer. Burn lasts 100% longer.",
			"behindText": "Leaves Burning Ground (Burn: 22.5% of attack damage). Effects last 50% longer. Burning Ground lasts 200% longer."},
		"inferno": {"frontText": "Converts attack damage to fire damage. 19% increased fire damage, applies Burn (22.5% of attack damage), 11% reduced damage. 110% increased AOE.",
			"behindText": "Leaves Burning Ground (Burn: 22.5% of attack damage). On hit, deal 25% of attack damage to nearby enemies. Burning Ground spreads outward."},
		"glide": {"frontText": "Converts attack damage to frost damage. 19% increased frost damage, applies Chill (Slowed by 22.5%), 20% increased action speed. Hitting a Chilled enemy grants 15% increased movement speed for 1 second.",
			"behindText": "Leaves Frozen Ground (Slowed by 22.5%). On use, gain Speed Burst. While within Frozen Ground, gain 30% increased movement speed, and enemies you pass are Chilled and knocked back."},
		"spearwall": {"frontText": "On use, gain 10% of your maximum life as Barrier. Pierces enemies. Each enemy pierced adds 2% of your maximum life to the Barrier.",
			"behindText": "Leaves a Ward Circle. A Lance strikes along the attack's path for 80% of attack damage. The Lance leaves a wall of light along the path that stops enemy projectiles."},
		"bastion": {"frontText": "On use, gain 10% of your maximum life as Barrier. Every 3rd use releases a Shockwave for 80% of attack damage. Shockwave adds to your Barrier for each enemy hit.",
			"behindText": "Leaves a Ward Circle. On dodge, release a Surge for 60% of attack damage. Where your dodge lands, leaves a Ward Circle and knocks the enemies inside out of the circle."},
		"aftermath": {"frontText": "Effects last 50% longer, 11% reduced damage. 110% increased AOE.",
			"behindText": "Effects last 50% longer. On hit, deal 25% of attack damage to nearby enemies. The damage to nearby enemies lingers for 1 second, hitting enemies that step in."},
		"longspear": {"frontText": "Effects last 50% longer, pierces enemies. Pierces 50% farther.",
			"behindText": "Effects last 50% longer. A Lance strikes along the attack's path for 80% of attack damage. The Lance stays for 1.5 seconds, hitting enemies that cross the Lance."},
		"resonance": {"frontText": "Every 3rd use releases a Shockwave for 80% of attack damage. Effects last 50% longer.",
			"behindText": "Effects last 50% longer. On dodge, release a Surge for 60% of attack damage. The Surge strikes again each second for 3 seconds where you dodged from, for 30% of attack damage."},
		"quietus": {"frontText": "Effects are 33% shorter, Buffs are 33% stronger, kills enemies below 15% life.",
			"behindText": "Effects are 33% shorter, Buffs are 33% stronger. Leaves a Reaper's Mark. Reaper's Mark lasts 33% shorter but is not spent: the Mark culls every enemy below 30% life that steps in."},
		"thornspray": {"frontText": "Splits into 3 copies for 30% damage each, applies Bleed. Copies apply Bleed, and make a Bleed already on the enemy 30% stronger.",
			"behindText": "Releases 6 Shards for 19% of attack damage each. Leaves Thorns. Each Shard leaves a patch of Thorns 0.5m wide on landing."},
		"bloodhex": {"frontText": "Applies Hex (15% more damage taken) and Bleed. Bleed does not end while the enemy is Hexed.",
			"behindText": "Leaves a Hex Circle (enemies deal 19% less damage) and Thorns in the same place. An enemy that dies inside leaves a new Hex Circle on the spot."},
		"tangle": {"frontText": "Applies Bind (1.05 seconds). Every 3rd use releases a Shockwave for 80% of attack damage.",
			"behindText": "Leaves a Snare (Bound for 1.35 seconds). On dodge, release a Surge for 60% of attack damage. Surge Binds every enemy hit."}},
}
## (the texts each held one replaced, kept the first time it is put on: what shows again with it off)
static var _ten_was := {}


## One of the eleven turned on or off (a check's; a run's): its texts among the words with it. A hero's moves are made afresh by
## whoever turns it (loadout.gd refresh).
static func ten(name: String, on: bool) -> void:
	match name:
		"ERUPTION_SWAP":
			ERUPTION_SWAP = on
		"THUNDER_SWAP":
			THUNDER_SWAP = on
		"BLIGHT_NO_CLOUD":
			BLIGHT_NO_CLOUD = on
		"DEMOLITION_RUNES":
			DEMOLITION_RUNES = on
		"BLOODLUST_NO_SPRAY":
			BLOODLUST_NO_SPRAY = on
		"BERSERK_NEW":
			BERSERK_NEW = on
		"CHARNEL_NEW":
			CHARNEL_NEW = on
		"UPHEAVAL_AT_MOST":
			UPHEAVAL_AT_MOST = on
		"FUMES_FEED":
			FUMES_FEED = on
		"HEAVY_STAGGER":
			HEAVY_STAGGER = on
		"FRONTS_LEAVE_NOTHING":
			FRONTS_LEAVE_NOTHING = on
	if not _data.is_empty():
		_ten_texts(_data)


## (“5th”, “4th”: as the Story chat's texts count attacks)
static func _nth(n: int) -> String:
	return "%d%s" % [n, "st" if n == 1 else ("nd" if n == 2 else ("rd" if n == 3 else "th"))]


## Whether one of the eleven is on, by its name.
static func ten_on(name: String) -> bool:
	match name:
		"ERUPTION_SWAP":
			return ERUPTION_SWAP
		"THUNDER_SWAP":
			return THUNDER_SWAP
		"BLIGHT_NO_CLOUD":
			return BLIGHT_NO_CLOUD
		"DEMOLITION_RUNES":
			return DEMOLITION_RUNES
		"BLOODLUST_NO_SPRAY":
			return BLOODLUST_NO_SPRAY
		"BERSERK_NEW":
			return BERSERK_NEW
		"CHARNEL_NEW":
			return CHARNEL_NEW
		"UPHEAVAL_AT_MOST":
			return UPHEAVAL_AT_MOST
		"FUMES_FEED":
			return FUMES_FEED
		"HEAVY_STAGGER":
			return HEAVY_STAGGER
		"FRONTS_LEAVE_NOTHING":
			return FRONTS_LEAVE_NOTHING
	return false


## The held texts among the words (`D`: data): each switch's on while it is on, the words' own while it is off. Nothing is touched
## while none was ever on.
## (A meld of the 52 has its text in melds52.json's own table too, read for its line behind a move, melds52.gd behind_text: that one
## follows the switch as well, where it is not the same table.)
static func _ten_texts(D: Dictionary) -> void:
	var t52: Dictionary = Melds52.T()["words"]
	for sw in TEN_TEXT:
		var on := ten_on(sw)
		for id in TEN_TEXT[sw]:
			var tables: Array = [["D", D["words"].get(id)]]
			if t52.has(id) and not is_same(t52[id], D["words"].get(id)):
				tables.append(["T", t52[id]])
			for tw in tables:
				var w = tw[1]
				if w == null:
					continue
				for key in TEN_TEXT[sw][id]:
					var k := "%s:%s/%s" % [tw[0], id, key]
					if on and not _ten_was.has(k):
						_ten_was[k] = str(w[key])
					if on:
						w[key] = TEN_TEXT[sw][id][key]
					elif _ten_was.has(k):
						w[key] = _ten_was[k]



## One of the ten turned on or off (a check's; a run's). A hero's moves are made afresh by whoever turns it (loadout.gd refresh).
static func shape(name: String, on: bool) -> void:
	match name:
		"WARD_ALLIES":
			WARD_ALLIES = on
		"STILL_ACTIONS":
			STILL_ACTIONS = on
		"CHILL_FEET_ONLY":
			CHILL_FEET_ONLY = on
		"BUBBLE_SHOTS_FLY":
			BUBBLE_SHOTS_FLY = on
		"THORNS_BLEED":
			THORNS_BLEED = on
		"PLUNDER_PULL":
			PLUNDER_PULL = on
		"MIRROR_STANDS":
			MIRROR_STANDS = on
		"DOOR_ROLL":
			DOOR_ROLL = on
		"SUNDER_STAGGER":
			SUNDER_STAGGER = on
		"ONE_STAGGER":
			ONE_STAGGER = on


## Whether one of the ten is on, by its name.
static func shape_on(name: String) -> bool:
	match name:
		"WARD_ALLIES":
			return WARD_ALLIES
		"STILL_ACTIONS":
			return STILL_ACTIONS
		"CHILL_FEET_ONLY":
			return CHILL_FEET_ONLY
		"BUBBLE_SHOTS_FLY":
			return BUBBLE_SHOTS_FLY
		"THORNS_BLEED":
			return THORNS_BLEED
		"PLUNDER_PULL":
			return PLUNDER_PULL
		"MIRROR_STANDS":
			return MIRROR_STANDS
		"DOOR_ROLL":
			return DOOR_ROLL
		"SUNDER_STAGGER":
			return SUNDER_STAGGER
		"ONE_STAGGER":
			return ONE_STAGGER
	return false
## (FRENZY_ON_HIT's numbers, the design's: 8% a stack, as today; 5 seconds, “just like Might”; idea 2's 60%)
const FRENZY_EACH := 0.08
const FRENZY_SECS := 5.0
const RAGE_MOST := 0.6
## (ATTACK_SPEED: the pull back his answer 1 leaves room for. 0: none, his answer. Above 0, a big or held move's pace counts in full
## up to this and less and less past it, never stopping (the design's own pick, section 2: 2.0))
static var PLAY_KNEE := 0.0


## (ATTACK_SPEED) A big or held move's pace as it is counted: in full, or softened past PLAY_KNEE.
static func play_soft(p: float) -> float:
	if PLAY_KNEE <= 0.0 or p <= PLAY_KNEE:
		return p
	return PLAY_KNEE + 0.5 * log(1.0 + (p - PLAY_KNEE) / 0.5)


## (what a move sends, as Swift's line names it flying faster)
const SENDS :={"shot": "the arrow", "snipe": "the arrow", "scattershot": "the arrows", "wave": "the wave", "hellbolt": "the bolt", "axethrow": "the axe", "ball": "the ball", "spear": "the spear"}


## ACTION SPEED AS IT IS SHOWN: the share of the time between uses that so many times the speed (`k`) takes off, in hundredths
## (1.25 times the speed: 20).
static func action_share(k: float) -> float:
	return 100.0 * (1.0 - 1.0 / k)


## THE DAMAGE WORDS REWORKED TO HIS NEW DESCRIPTIONS (docs/gameplay/damage_words_rework.md, and for Power
## docs/gameplay/power_in_front.md; the card rework-the-damage-words-rules; his words, 29 Nov 2026, each with its switch below).
## FIVE SWITCHES, ONE TO A RULE, ALL ON, at his yes, 30 Nov 2026 (the rules, the pictures, the sounds; his four choices within them
## are answered, below): with all five off every number, every line and every blow is the game's as it was before them
## (check_damage_words_dump.gd, written from the branch and from the main line: the same to the byte).
## `WS_POWER_PHYS=1` and the like turn one on for a run (`_static_init`, below); a check turns one on and off with `turn`.
##   POWER_PHYS    “Physical only, change it”: Power in front makes the attack's PHYSICAL damage bigger (its 25%, more with Strength,
##                 as it was) and adds nothing to a blow of any other kind; its size and its splash are every attack's. In `resolve`
##                 the words in front come to two sums, one for a physical blow (Power's bonus or the best other damage word's,
##                 whichever is more: a physical blow is exactly as it was) and one for any other (Power left out); the move's share
##                 is its own kind's, and `power_k` is the one over the other, for the blows beside it that are not of its kind
##                 (hero.gd hit_monster, avg_hit: the physical half of a two-kind hit, the flat fire, frost and lightning of his gear).
##   BEHIND_PLAIN  “A word behind leaves the damage alone”; of the passing through, “Out of the game, all three (Recommended)”: the
##                 attack's kind is read off the words IN FRONT only; Flame, Frost and Lightning behind no longer make it pass through;
##                 the softer hit behind is BEHIND_SOFT. What the word leaves is sized by the attack's hit with ITS OWN kind's bonus
##                 from his gear in place of the attack's (hero.gd avg_hit `as_el`), as it was while the word behind turned the hit.
##   POISON_KIND   “have it convert just like every other  damage word”: poison is a fifth kind of damage ("poison"). The tables are
##                 patched in code as they are loaded (`_poison_tables`: Poison, Poison II and every meld of Poison that had no kind
##                 of its own; Fumes, Frostbite and Contagion keep theirs and become half and half by `meld_second`, Blight half
##                 physical); Poison in front adds POISON_HIT to the hit; gear's Poison Damage makes a poison hit bigger and its flat
##                 poison is in a poison hit, a blow of poison beside any other; poison's bites are poison damage.
##   SHOCK         “Change the game to my Shock (Recommended)”: Lightning in front applies SHOCK (`shock`: a bolt's share of the hit),
##                 no arcs at once and none jumping on; every Shocked enemy sends its bolt on one beat to the nearest other Shocked
##                 enemy within SHOCK_REACH (monster.gd shock_by, monsters.gd _shock_beat); whatever left the old mark leaves Shock.
##   GROUND_STATES “Yes, grounds apply the effect (Recommended)”; “i dont think frost needs the damage over time, the slow is enough.”;
##                 “Yes, it applies Shock (Recommended)”: Burning, Frozen and Shocked Ground apply Burn, Chill and Shock with the
##                 word's own numbers in front, again every half second, never adding up and never over a stronger one, and do no harm
##                 of their own (wakes.gd _bite). Shocked Ground needs SHOCK on too.
static var POWER_PHYS := true
static var BEHIND_PLAIN := true
static var POISON_KIND := true
static var SHOCK := true
static var GROUND_STATES := true
## HIS FOUR CHOICES (the design's part 6), EACH ANSWERED BY HIM, 29 Nov 2026 (his clock), by pop-up, as the dispatcher passed his
## answers on to this build; each is the design's pick. EACH IS ONE LINE HERE AND NOWHERE ELSE: to give another of the answers that
## were offered, change its one line (check_damage_words.gd proves each: `--only=damagewords`).
## CHOICE 1, how hard a Poison attack hits now that it converts (POISON_KIND). HIS: “25% harder, like the other three
## (Recommended)”: 25.0. The other answers that were offered: 0.0 (neither softer nor harder), -20.0 (still 20% softer, not in
## Blight).
static var POISON_HIT := 25.0
## CHOICE 2, the softer hit behind now that the passing through is gone (BEHIND_PLAIN): what is left of the hit. HIS: “It goes
## (Recommended)”: 1.0. The other answers that were offered: 0.85 (half of it stays), 0.7 (it stays).
static var BEHIND_SOFT := 1.0
## CHOICE 3, a Lightning attack on one enemy also hits those beside its target (SHOCK), for this share of the hit, within Flame's
## and Frost's 1.5 tiles. HIS: “Yes, as Flame and Frost do (Recommended)”: 1.0, for 100%. The other answers that were offered: 0.5
## (as Power does), 0.0 (no).
static var LIGHT_SPLASH := 1.0
## CHOICE 4, Shock's beat (SHOCK): [seconds between beats, seconds Shock lasts]. HIS: “Every 2 seconds, lasting 4 (Recommended)”:
## [2.0, 4.0]. The other answer that was offered: [1.0, 3.0].
static var SHOCK_BEAT_SECS := [2.0, 4.0]
## (settled by the design, not his to choose: how far a bolt reaches, today's arcs' reach; how far Lightning's splash, Flame's;
## and what a bolt is of the blow that Shocked, for whatever Shocks an enemy but the word in front itself, which has its own figure:
## “for 40% damage”)
const SHOCK_REACH := 3.5
const LIGHT_SPLASH_R := 1.5
const SHOCK_SHARE := 0.4
## (the five, in the design's order)
const REWORK := ["POWER_PHYS", "BEHIND_PLAIN", "POISON_KIND", "SHOCK", "GROUND_STATES"]


static func _static_init() -> void:
	for k in REWORK:
		if preload("res://scripts/test_switches.gd").env("WS_" + k) == "1":
			turn(k, true)
	# (ATTACK SPEED, AND FRENZY ON HIT: on for a run, for a film or a phone build to try)
	if preload("res://scripts/test_switches.gd").env("WS_ATTACK_SPEED") == "1":
		ATTACK_SPEED = true
	if preload("res://scripts/test_switches.gd").env("WS_FRENZY_ON_HIT") == "1":
		FRENZY_ON_HIT = true
	# (THE SEVEN SMALL RULE CHANGES, all on: WS_<NAME>=0 turns one off for a run, as for the dump of the game as it was)
	for k in SHAPE:
		if preload("res://scripts/test_switches.gd").env("WS_" + k) == "1":
			shape(k, true)
		elif preload("res://scripts/test_switches.gd").env("WS_" + k) == "0":
			shape(k, false)
	# (and the four choices' other answers, for a run of the damage check: WS_POISON_HIT=0, WS_BEHIND_SOFT=0.85, WS_LIGHT_SPLASH=0.5,
	# WS_SHOCK_BEAT_SECS=1,3)
	if preload("res://scripts/test_switches.gd").has_env("WS_POISON_HIT"):
		POISON_HIT = float(preload("res://scripts/test_switches.gd").env("WS_POISON_HIT"))
	if preload("res://scripts/test_switches.gd").has_env("WS_BEHIND_SOFT"):
		BEHIND_SOFT = float(preload("res://scripts/test_switches.gd").env("WS_BEHIND_SOFT"))
	if preload("res://scripts/test_switches.gd").has_env("WS_LIGHT_SPLASH"):
		LIGHT_SPLASH = float(preload("res://scripts/test_switches.gd").env("WS_LIGHT_SPLASH"))
	if preload("res://scripts/test_switches.gd").has_env("WS_SHOCK_BEAT_SECS"):
		var bs := preload("res://scripts/test_switches.gd").env("WS_SHOCK_BEAT_SECS").split(",")
		SHOCK_BEAT_SECS = [float(bs[0]), float(bs[1])]
	# (THE TEN MELDS, all on: WS_<NAME>=0 turns one off for a run, as for the dump of the game as it was)
	for k in TEN:
		if preload("res://scripts/test_switches.gd").env("WS_" + k) == "1":
			ten(k, true)
		elif preload("res://scripts/test_switches.gd").env("WS_" + k) == "0":
			ten(k, false)


## One of the five turned on or off (a check's; a run's): the tables follow POISON_KIND at once. A hero's moves are made afresh
## by whoever turns it (loadout.gd refresh).
static func turn(name: String, on: bool) -> void:
	match name:
		"POWER_PHYS":
			POWER_PHYS = on
		"BEHIND_PLAIN":
			BEHIND_PLAIN = on
		"POISON_KIND":
			POISON_KIND = on
			if not _data.is_empty():
				_poison_tables(_data)
		"SHOCK":
			SHOCK = on
		"GROUND_STATES":
			GROUND_STATES = on


## Whether one of the five is on, by its name.
static func is_on(name: String) -> bool:
	match name:
		"POWER_PHYS":
			return POWER_PHYS
		"BEHIND_PLAIN":
			return BEHIND_PLAIN
		"POISON_KIND":
			return POISON_KIND
		"SHOCK":
			return SHOCK
		"GROUND_STATES":
			return GROUND_STATES
	return false


## One of the four choices by its name, read and set (a check's, for the other answers that were offered).
static func choice(name: String):
	match name:
		"POISON_HIT":
			return POISON_HIT
		"BEHIND_SOFT":
			return BEHIND_SOFT
		"LIGHT_SPLASH":
			return LIGHT_SPLASH
		"SHOCK_BEAT_SECS":
			return SHOCK_BEAT_SECS
	return null


static func set_choice(name: String, v) -> void:
	match name:
		"POISON_HIT":
			POISON_HIT = float(v)
		"BEHIND_SOFT":
			BEHIND_SOFT = float(v)
		"LIGHT_SPLASH":
			LIGHT_SPLASH = float(v)
		"SHOCK_BEAT_SECS":
			SHOCK_BEAT_SECS = [float(v[0]), float(v[1])]


## Seconds between Shock's beats, and how long a Shock lasts (choice 4).
static func shock_beat() -> float:
	return float(SHOCK_BEAT_SECS[0])


static func shock_secs() -> float:
	return float(SHOCK_BEAT_SECS[1])


## THE KIND OF DAMAGE AS THE LOOKS KNOW IT (POISON_KIND). Poison is a kind of damage now, and as a KIND it has no look of its own
## yet: the number rising off a poison hit, the tint of a burst, a shot, a beam, a plate's rim are ART'S TO MAKE (the design's
## part 7, "what must be shown or heard anew", 4). Until they are, whatever is shown of a poison attack is shown exactly as it was
## while a poison attack was physical (the word Poison's own looks over a physical blow's): the kind told of his moves and their
## blows (hero.gd _tell, monster.gd _take, wakes.gd add_rune) and of every shot, orb, trap and beam (the kits) goes through here.
## ART'S HOOK: with poison's colours in fx_looks.gd EL and hud.json element_ramp, turn POISON_LOOK on and every one of them
## carries "poison". (With POISON_KIND off nothing is changed: what is told as poison today, a monster's poison on him, a summoned
## toad's, is told as it was.)
static var POISON_LOOK := false


static func look_el(el) -> String:
	return "phys" if POISON_KIND and not POISON_LOOK and str(el) == "poison" else str(el)


## How the kinds of damage are said on a move's page.
const KIND_SAID := {"phys": "physical", "fire": "fire", "frost": "frost", "lightning": "lightning", "poison": "poison"}
## (POISON_KIND: the kind each word had in the tables as they were loaded, for turning it off again)
static var _poison_was := {}


## POISON_KIND, THE TABLES (never by tools/godot_words.ts: in code, as they are loaded and whenever the switch is turned): the
## kind "poison" for Poison, Poison II and every melded word made with Poison that has no kind of its own (Blight, Rupture, Siphon
## and the designed melds of Poison with a shaping word). Fumes, Frostbite and Contagion keep fire, frost and lightning, and
## `meld_second` finds poison as their other half by itself, and physical as Blight's. Off: every kind as the tables have it.
static func _poison_tables(D: Dictionary) -> void:
	var W: Dictionary = D["words"]
	for w in W:
		var def: Dictionary = W[w]
		var of = def.get("of")
		var mine: bool = w == "poison" or (D["melds"]["rankOf"].has(w) and D["melds"]["rankOf"][w]["word"] == "poison") \
			or (of is Array and (of as Array).has("poison"))
		if not mine:
			continue
		if not _poison_was.has(w):
			_poison_was[w] = def.get("element")
		if _poison_was[w] != null:
			continue
		if POISON_KIND:
			def["element"] = "poison"
		elif def.get("element") == "poison":
			def["element"] = null
##   BURN_MORE   burning's own (his word, 22 Nov 2026, of what sets burning apart from poison: “Or a burning target takes more total
##               fire damage”; and “Yes” to sizing it by the damage check): a burning enemy takes this much more from every fire hit
##               (not from the burning itself: monster.gd _take). Poison stacks, eight doses deep, for the long fight on one; burning
##               does not, it readies the enemy for fire, and spreads (Searing). Sized by the damage check (a fire Mage, her words
##               held still, level 50: none, +50%, +100%: into one elite 121,648 / 161,765 / 230,125 a second, a tough pack dead in
##               16.5 / 12.3 / 10.2 s; docs/reports/damage_check_2026-11-22.md): +100%. WS_BURN_MORE for a run.
static var BURN_MORE := 1.0
##   BURN_HEARTH burning's own the Mage's and the Warlock's alone (his words, 22 Nov 2026: “Maybe we change some stuff in the mages
##               fire tree for the "burning enemies take more fire damage" cause I don't like that fire is BiS for a str/dex
##               character”; then “It should be good for the mage since she's elemental, and good for the warlock since he's DoT
##               focused.  But not for everyone.”): only fire of a Mage who has taken Hearth, her fire tree's (talents.gd
##               OWN_WORDS, its card; its other half, her mana back the faster, nothing in this port, which has no mana). (The
##               Warlock's for a while, his own, till his words: “If we want something to be for only certain characters, it needs
##               to be built into their tree”: see POISON_TREE.) What burns in his hellfire burns. Off:
##               every hero's fire, on what burns, as it was.
static var BURN_HEARTH := true
##   POISON_TREE what is a class's own is in its tree (his words, 22 Nov 2026: “If we want something to be for only certain
##               characters, it needs to be built into their tree / Like poison stacks 4 times naturally, but up to 8 for the ranger
##               if you take the talent point / And maybe the warlock gets some blanket for Damage over time like it has infinite
##               duration or something.  It can't be the same but the specialization in the tree is the point”): poison's doses add
##               up POISON_MOST deep, eight for a Ranger with Venom. (A Warlock with Pyre, his curses never running out, a while, till
##               his words: “I mean, if he already has the talent he doesn't need another one.”: his burns on what is cursed never
##               going out the Burning Verse's, a unique; his Curse thrown at range in its place, heroes/warlock.gd CURSE_RANGED.)
##               Off: eight for all, as it was.
static var POISON_TREE := true
##   POISON_ADD  poison's own bonus added, not on top (his question, 22 Nov 2026: “Yes why are poison melds so strong for
##               everyone”): a dose is its share of the hit, and the hit is already made more by its element's bonus (Lightning,
##               Fire, Frost, Power on gear) and by damage; then Poison Damage made the dose more again, on top. A poison meld on
##               gear gives both on one piece (Contagion +40% lightning and +40% poison), so the two grew each other. On: a dose is
##               its share of the hit without the hit's element bonus, made more by damage and Poison Damage added together
##               (monster.gd dose, `el` the hit's element; what is not a hit's share, a cloud's, a snake's, as before). Off till
##               his yes; on at his “Yes both”.
static var POISON_ADD := true
##   POISON_DEX  poison grows with Dexterity, in any word (his “Yes both”, 22 Nov 2026, to: Blight's poison growing with Dexterity,
##               poison being Dexterity's; the game's tables have Blight a Strength word, its poison growing with Strength): a
##               Strength hero's Blight has its Power whole and its poison weak. Off: as the game has it.
static var POISON_DEX := true
##   MELD_RANK2  a melded word is a Rank II word's worth (his words, 22 Nov 2026: “Oh I'd like the game to think of a meld as a lvl2
##               word / Since a meld has 2 boosts of 40% and something like power II has 1 boost for 80%”): on gear it is already
##               (two properties of 40% against one of 80%); in a move a Rank II word is its word half as strong again (150%), and a
##               melded word was both its words whole (100% and 100%) and its twist besides. Now each of its two words MELD_PART of
##               its own figure (75% and 75%, 150% in all), what the attribute adds on top as for a ranked word; its twist as it was.
##               Off: both whole, as the game has it.
static var MELD_RANK2 := true
##   THE MELDS' THREE FAULTS (his pick, 15 Dec 2026, by pop-up: “Keep rule, mend faults (Recommended)”; docs/audit/2026-12-15/
##   meld-faults/). MELD_RANK2 and MELD_PART as they are. Each behind its own switch. BOTH ON since 15 Dec 2026: shown each mend's
##   numbers (Avalanche in front of a Strike 0.48x -> 4.92x of a plain Strike; the 22 Vast melds about 4% up, Vast's softer hit in a
##   meld 15% -> 11%) and Avalanche's new card line on a melee attack, his pick for each, by pop-up: “Yes, switch it on
##   (Recommended)”. Flicker was no fault (its blink is its design): nothing built for it.
##   AVALANCHE_REACH  Avalanche's shove on a melee attack goes no farther than the swing reaches, so the next swing still finds what it
##               pushed (melds.gd hit); on any other attack, and the freeze of one stopped short, as before. `--avalanchereach=1`.
##   VAST_PART   Vast in a meld: its softer hit at three quarters, as each of a meld's words is (MELD_PART); Vast alone as it is.
##               `--vastpart=1`.
static var AVALANCHE_REACH := true
static var VAST_PART := true
static var _sw := {}


## (THE MELDS' THREE FAULTS) A switch as this run has it: `name` the switch, `arg` its test switch.
static func fault_on(name: String) -> bool:
	if not _sw.has(name):
		var v: bool = bool({"avalanche": AVALANCHE_REACH, "vast": VAST_PART}[name])
		var arg: String = {"avalanche": "--avalanchereach=", "vast": "--vastpart="}[name]
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with(arg):
				v = a.split("=", true, 1)[1] == "1"
		_sw[name] = v
	return bool(_sw[name])


## (the checks: a switch thrown while the game runs)
static func set_fault(name: String, v: bool) -> void:
	_sw[name] = v
##   EVADE_AT    the evasive move (the Lunge, the roll, the warp, the smoke step...) opens at level 2, with the slow attack, not at 5
##               (his “Start all that”, 22 Nov 2026, to the list's “No evade on floor 1”: all of floor 1 and its boss bring a new hero
##               to about level 3, so the game's 5 left floor 1 played without it). 0: the game's. OFF at his word the same
##               evening: “I don't want the dodge in the first dungeon.  I like it unlocking later.”
static var EVADE_AT := 0
const MELD_PART := 0.75
const POISON_MOST := 4
## POISON IN LINE with the other kinds of damage (his words, 2 Jan 2027: “Poison should stack, so scale it back until it’s in line with
## other damage types.  Balance it”). It stacks as it did and grows with Dexterity as it did, but only so far: nearly all of its lead
## was Dexterity's (the builds' machine: about in line on a Warrior, near twice the others' on a Ranger). A dose in front comes to at
## most POISON_TOP of the hit, a cloud behind to at most CLOUD_TOP a second; the hit's own growth is 0.4 a point (0.6).
static var POISON_TOP := 45.0
static var CLOUD_TOP := 25.0
static var POISON_HIT_GROW := 0.4
## (and of that, two melds whose hit carries more besides: Fumes two kinds of damage, Snakebit its more on who stands alone)
static var POISON_HIT_MELD := {"fumes": 0.5, "snakebit": 0.6}
## (Siphon, which heals and did too little harm: so much more on its hit)
const SIPHON_HIT := 40.0
## (Fumes is a Dexterity meld, so its fire half grew with that too, and hit as the poison half did: so much of it)
const FUMES_HIT := 0.5
## (a meld whose own twist feeds its poison: as much of its dose as its row says)
static var POISON_MELD := {"fumes": 0.3, "blight": 0.667, "frostbite": 0.667, "contagion": 0.667, "snakebit": 0.667, "hornet": 0.667, "rupture": 0.667}
## (the same of a cloud behind)
static var POISON_BACK := {"contagion": 0.4, "blight": 0.8, "frostbite": 0.8, "rupture": 0.6, "viper": 1.3, "needle": 1.3, "stinger": 1.3, "hornet": 1.8, "snakebit": 1.8, "mire": 3.0, "virulent": 1.8, "siphon": 4.0}


static func poison_part(meld) -> float:
	return float(POISON_MELD.get(str(meld), 1.0)) if meld != null else 1.0


## How many doses of poison add up on an enemy poisoned by `hero`.
static func poison_most(hero) -> int:
	if not POISON_TREE:
		return int(data()["poison"]["stacks"])
	if hero != null and is_instance_valid(hero) and hero.cls == "ranger" and hero.has("venom"):
		return int(data()["poison"]["stacks"])
	return POISON_MOST


## (and every other hero's fire a little: his words, “It could still be some %more fire damage to burning enemies so you could
## spec into fire if you wanted to.”; WS_BURN_ALL for a run of the damage check)
static var BURN_MORE_ALL := 0.25


## How much more a burning enemy takes from a fire hit of `hero` (burning's own; while BURN_HEARTH, all of it a Mage's with Hearth,
## every other hero's BURN_MORE_ALL).
static func burn_more(hero) -> float:
	if not BURN_HEARTH:
		return BURN_MORE
	if hero == null or not is_instance_valid(hero):
		return BURN_MORE_ALL
	return BURN_MORE if hero.cls == "mage" and hero.has("fuel") and on_own_fire(hero) else BURN_MORE_ALL


## (Hearth) Whether `hero` stands in burning ground of their own.
static func on_own_fire(hero) -> bool:
	if hero.wakes == null or not is_instance_valid(hero.wakes):
		return false
	for z in hero.wakes.list:
		if z["kind"] == "burn" and hero.world.distance_to(Vector2(z["x"], z["y"])) <= float(z["r"]):
			return true
	return false
## (what Flame and Frost in front of a one-enemy move splash round what it hits, a share of the hit: the game's 1, all of it;
## WS_ELEMENT_SPLASH for a run of the damage check)
static var ELEMENT_SPLASH := 1.0
## (THE MAGE'S OWN, his “Do that.” to bringing her clearing of a pack to within about half again the Warrior's, her one enemy at a
## time left lower: her Wave and her Orb a third and more harder, MAGE_MORE, on top of the Wave's evening)
const MAGE_MORE := 1.35
## (and the Warrior's quick attacks and the Brawler's punches, when poison stopped carrying them: his “Yes both”, 22 Nov 2026, to
## poison's bonus added and growing with Dexterity, and then the heroes evened against each other: WARRIOR_MORE, BRAWLER_MORE)
const WARRIOR_MORE := 1.5
const BRAWLER_MORE := 2.0
const EVEN := {"shot": 1.303, "wave": 1.6 * MAGE_MORE, "vialtoss": 1.72, "hellbolt": 1.635, "orb": MAGE_MORE,
	"strike": WARRIOR_MORE, "cleave": WARRIOR_MORE, "chop": WARRIOR_MORE, "smash": WARRIOR_MORE, "vpunch": BRAWLER_MORE,
	# (and his Whirl and Whirlwind with them, so each keeps its share of a Strike as he set it, 1.4 and 0.55: THE BUG HUNT found them
	# left out; his pick, 24 Nov 2026, “Raise them back (Recommended)”)
	"whirl": WARRIOR_MORE, "whirlwind": WARRIOR_MORE,
	# (and the Brawler's kicks with his punches, as hard again as they: left out, a kick hit half a punch; his pick, 25 Nov 2026,
	# "Raise them (Recommended)")
	"vkick": BRAWLER_MORE}
const FROST_HIT := 1.0
const ATTR_KNEE := 50.0
const ATTR_SPAN := 100.0


## An attribute as the damage reads it (ATTR_CURVE): in full to the knee, then less and less for each point, never capped.
static func eff_attr(a: float) -> float:
	if not ATTR_CURVE or a <= ATTR_KNEE:
		return a
	return ATTR_KNEE + ATTR_SPAN * log(1.0 + (a - ATTR_KNEE) / ATTR_SPAN)

static var _data := {}


## The game's tables (assets/words/words.json).
static func data() -> Dictionary:
	if _data.is_empty():
		_data = JSON.parse_string(FileAccess.get_file_as_string(FILE))
		# (THE 52 DESIGNED MELDS AND THE 11 LEVEL 2 RUNES, melds52.gd: always known, made at the bench only while it is ON)
		Melds52.add_to(_data)
		# (THE DAMAGE WORDS REWORKED, POISON_KIND: poison a kind of damage of its own, the tables patched as they are loaded)
		if POISON_KIND:
			_poison_tables(_data)
		# (EVADE_AT: the evasive move open at this level, not the game's 5)
		if EVADE_AT > 0:
			_data["moveOpens"][2] = EVADE_AT
		# (THE TEN MELDS: the held texts of each switch that is on)
		_ten_texts(_data)
		# (THE WORDS THE PAID HEROES UNLOCK, class_words.gd: Smoking and Charging, with its switch on)
		preload("res://scripts/class_words.gd").add_to(_data)
		# (THE CLASS MELDS, class_melds.gd: Smoking's and Charging's melds, with their switch on)
		preload("res://scripts/class_melds.gd").add_to(_data)
		# (THE MELDS OF THE SIX WORDS AND FINISHER, hero_melds.gd, with the six words' switch on)
		load("res://scripts/hero_melds.gd").add_to(_data)
		# (THE ROLL IS FREE: the words behind that spoke of his dodge)
		if FreeWords.on():
			FreeWords.lay_words(_data["words"])
	return _data


## The words there are to be found, in the game's order.
static func ids() -> Array:
	return data()["ids"]


# --- WORDMELDING (game/melds.ts): the words melding makes ---

## The words melding makes, in the order the game keeps a hero's words in (melds.ts wordIds): the ten, Volatile's five, the eight
## across the groups, the five at rank II. Never found: only made.
static func made() -> Array:
	return data()["made"]


## Is it a melded word (melds.ts isMeld)?
static func is_meld(w) -> bool:
	return w != null and str(word(w)["kind"]) == "meld"


## Is it a ranked word (melds.ts isRank)?
static func is_rank(w) -> bool:
	return w != null and str(word(w)["kind"]) == "rank"


## The words a word does the work of (melds.ts partsOf): a melded word's two, a ranked word's word, or the word itself.
static func parts_of(w: String) -> Array:
	if is_meld(w):
		return data()["melds"]["of"][w]
	if is_rank(w):
		return [data()["melds"]["rankOf"][w]["word"]]
	return [w]


## The words on one side as its rules and looks go by them (melds.ts withParts; game.ts fronts): each melded word and after it
## its two words; a ranked word as its word.
static func with_parts(side: Array) -> Array:
	var out: Array = []
	for w in side:
		if w == null:
			continue
		if is_meld(w):
			out.append(w)
			out.append_array(parts_of(w))
		elif is_rank(w):
			out.append_array(parts_of(w))
		else:
			out.append(w)
	return out


## A word's rank: 2 for a rank II word, 1 for any other (melds.ts rankOf).
static func rank_of(w: String) -> int:
	return int(data()["melds"]["rankOf"][w]["rank"]) if is_rank(w) else 1


## The word one rank up from this one, or "" (melds.ts rankUp): not a damage word, or as high as ranks go for now.
static func rank_up(w: String) -> String:
	var R: Dictionary = data()["melds"]["rankOf"]
	for r in data()["melds"]["ranks"]:
		if R[r]["word"] == w and int(R[r]["rank"]) == rank_of(w) + 1:
			return r
	return ""


## What two words make when melded, or "" (melds.ts meldOf): two of a damage word, its next rank; two different words, the melded
## word of the ten, Volatile's five or the eight that is made of them.
## PLUNDERING NEVER MELDS (his words, 24 Nov 2026: “I think I want plundering to not meld, since it's a gold farming word and should
## have a drawback.”): the bench refuses it with any rune, itself too.
## (and the door words, door_words.gd: only for the Rim's door)
## (THE BRAWLER'S COMBOS: Finisher, his word with them on, melds with nothing: the draft's, heroes/brawler5.gd)
const NO_MELD := ["plundering", "greed", "chains", "siege", "toll", "crown", "smoking", "charging", "finisher", "lurking", "defiant", "dueling", "ruthless", "vengeful", "unholy"]
## GREED, THE BETTER-LOOT WORD (his “Yes build greed”, 24 Nov 2026; his words of before: “I really want a QUALITY word where you get
## better loot”, “Yeah but make it GREED”): in front, what it kills drops better gear (`mf` increased magic find on its drops, more
## for each point of its attribute, `mfMost` at most); behind, what it kills sometimes drops an extra item (`item`, an elite, a
## champion or a boss `eliteItem`: Plundering's, moved to it); on a monster, it carries better loot (an extra item of a hoard's luck
## as it dies) and fights harder for it (`foeHarder`, `foeFaster`). It never melds (NO_MELD), and drops only on endless levels
## (loot.gd ENDLESS_DROPS); on the Rim's door, the level's magic find (loot.gd DOOR_MF).
const GREED := {"mf": 50.0, "mfMost": 100.0, "grow": 0.5, "item": 0.05, "eliteItem": 0.2, "foeHarder": 1.25, "foeFaster": 1.15}


static func meld_of(a: String, b: String) -> String:
	# (THE CLASS MELDS, class_melds.gd, their switch on: Smoking and Charging meld, for an owner of their hero only)
	# (THE MELDS OF THE SIX WORDS AND FINISHER first: Smoking is in seven of them, and those are anyone's: hero_melds.gd)
	var hm: String = load("res://scripts/hero_melds.gd").makes(a, b)
	if hm != "":
		return hm
	var CM := preload("res://scripts/class_melds.gd")
	if CM.on() and (CM.is_base(a) or CM.is_base(b)):
		return CM.makes(a, b)
	if NO_MELD.has(a) or NO_MELD.has(b):
		return ""
	# (THE 52 DESIGNED MELDS AND THE 11 LEVEL 2 RUNES, melds52.gd, while ON)
	if Melds52.ON:
		var n := Melds52.makes(a, b)
		if n != "":
			return n
	if a == b:
		return rank_up(a) if str(word(a)["kind"]) == "damage" else ""
	var M: Dictionary = data()["melds"]
	for m in M["ten"] + M["volt"] + M["eight"]:
		var of: Array = M["of"][m]
		if (of[0] == a and of[1] == b) or (of[0] == b and of[1] == a):
			return m
	return ""


## Why two words cannot be melded, or "" if they can (melds.ts meldProblem, its switches as the game starts: RANK2, VOLT_MELDS,
## MELDS8 on). The game's own words.
static func meld_problem(a: String, b: String) -> String:
	if a == "" or b == "":
		return "The Meldstone takes two words"
	# (THE CLASS MELDS, class_melds.gd, their switch on: Smoking and Charging meld, for an owner of their hero only)
	# (HEXING THE WARLOCK'S ALONE, class_words.gd OWNERS_ONLY: its melds and its Rank II made only by an owner of the Warlock; and so
	# the class melds made with it, Witchsmoke and Hounding, only by an owner of the Warlock too)
	var own: String = preload("res://scripts/class_words.gd").meld_refused(a, b)
	if own != "":
		return own
	if load("res://scripts/hero_melds.gd").makes(a, b) != "":
		return ""
	var CM := preload("res://scripts/class_melds.gd")
	if CM.on() and (CM.is_base(a) or CM.is_base(b)):
		if is_meld(a) or is_meld(b) or is_rank(a) or is_rank(b):
			return "A melded word cannot be melded again"
		return CM.problem(a, b)
	if NO_MELD.has(a) or NO_MELD.has(b):
		return "%s does not meld" % str(word(a if NO_MELD.has(a) else b)["name"])
	if is_rank(a) or is_rank(b):
		return "Rank II is the highest rank for now" if a == b else "A Rank II word cannot be melded again"
	if is_meld(a) or is_meld(b):
		return "A melded word cannot be melded again"
	# (THE 52 DESIGNED MELDS AND THE 11 LEVEL 2 RUNES, melds52.gd, while ON: their two runes meld, two of one its level 2)
	if Melds52.ON and Melds52.makes(a, b) != "":
		return ""
	# (THE EIGHT ACROSS THE GROUPS: their two words meld, whatever their groups)
	var m := meld_of(a, b)
	if m != "" and data()["melds"]["eight"].has(m):
		return ""
	# (VOLATILE'S MELDS: Volatile melds with a damage word too)
	var volt := (a == "volatile" and str(word(b)["kind"]) == "damage") or (b == "volatile" and str(word(a)["kind"]) == "damage")
	if not volt and (str(word(a)["kind"]) != "damage" or str(word(b)["kind"]) != "damage"):
		return "Only damage words and Volatile meld"
	return "" if m != "" else "These two words do not meld"


## The melded word on a side, or null (words.ts meldIn).
## A MELD OF TWO KINDS OF DAMAGE DEALS BOTH (his words, 24 Nov 2026, told an attack with Hailstorm, Frost and Lightning melded,
## dealt frost alone: “It should've never been one element that's that whole point of the meld”; and of one element word set
## alone, “No base elemental words convert damage fully”). A melded word made of two words that each have a kind of damage (an
## element's; Power's, plain) makes its attack half of each: Scald, Wildfire and Hailstorm, two elements; Eruption, Avalanche and
## Thunder, plain and an element. The other kind beside `element` (the word's own), or "" (a meld with one kind, or none: all
## of its element as before; a word that is no meld).
static func meld_second(D: Dictionary, w: String, element: String) -> String:
	var of = D["words"][w].get("of")
	if not (of is Array) or of.size() != 2:
		return ""
	var kinds: Array = []
	for c in of:
		var k = "phys" if str(c) == "power" else (D["words"].get(str(c), {}) as Dictionary).get("element")
		if k != null and not kinds.has(str(k)):
			kinds.append(str(k))
	if kinds.size() != 2 or not kinds.has(element):
		return ""
	return kinds[0] if kinds[1] == element else kinds[1]


static func meld_in(side: Array):
	for x in side:
		if x != null and is_meld(x):
			return x
	return null


## EVERY MELDED WORD ON A SIDE, in its slots' order (TWO MELDS ON ONE SIDE, 2 Dec 2026: since a meld of two shape words takes no
## damage-word place, is_damage, a side may hold two, and the Polyglot's Mantle's two damage words may be two melds; his pick, 1 Dec
## 2026, by pop-up: “Both melds fully work”). A move carries them all, `melds` and `melds_behind` (resolve), each one's own part run
## as it would be alone; `meld` and `meld_behind` stay the first of each.
static func melds_on(side: Array) -> Array:
	var out: Array = []
	for x in side:
		if x != null and is_meld(x) and not out.has(x):
			out.append(x)
	return out


## TWO MELDS ON ONE SIDE, AT WORK: how many times a moment of move `r` (resolve's) is run, once for each melded word on its fuller
## side; 1 with one meld a side or none, as it always was.
static func passes(r: Dictionary) -> int:
	return maxi(1, maxi((r.get("melds", []) as Array).size(), (r.get("melds_behind", []) as Array).size()))


## The move seen through pass `k`: its `meld` the `k`th melded word in front (null past the last), its `meld_behind` the `k`th
## behind, so that every rule that reads one meld a side reads that one, as if it were alone; `lens` marks it. Pass 0 is the move
## as it always is (`unlens`).
static func lens(r: Dictionary, k: int) -> void:
	var f: Array = r.get("melds", [])
	var b: Array = r.get("melds_behind", [])
	r["meld"] = f[k] if k < f.size() else null
	r["meld_behind"] = b[k] if k < b.size() else null
	r["lens"] = k


static func unlens(r: Dictionary) -> void:
	var f: Array = r.get("melds", [])
	var b: Array = r.get("melds_behind", [])
	r["meld"] = f[0] if not f.is_empty() else null
	r["meld_behind"] = b[0] if not b.is_empty() else null
	r.erase("lens")


## A moment of move `r` run once for each pass (`fn`, no arguments), each meld's own part as it would be alone: once, as always, with
## one meld a side; once also within a pass already begun (a rule that calls another), so that no part runs twice.
static func each_meld(r: Dictionary, fn: Callable) -> void:
	var n := passes(r)
	if n <= 1 or r.has("lens"):
		fn.call()
		return
	for k in n:
		lens(r, k)
		fn.call()
	unlens(r)


## Whether move `r` (resolve's) has melded word `id` in front (`has_meld`) or behind (`has_meld_behind`): any of a side's melds; within
## a pass (`lens`), the one it sees, so that a rule asked inside a pass runs its part once.
static func has_meld(r: Dictionary, id: String) -> bool:
	if r.has("lens") or not r.has("melds"):
		return r.get("meld") == id
	return (r["melds"] as Array).has(id)


static func has_meld_behind(r: Dictionary, id: String) -> bool:
	if r.has("lens") or not r.has("melds_behind"):
		return r.get("meld_behind") == id
	return (r["melds_behind"] as Array).has(id)


## The same for a moment that gives a figure back (`fn`, taking the figure so far and giving it back changed): each meld's change made
## on top of the other's (a share multiplied in, a count added to, a choice kept), the first's first.
static func each_meld_v(r: Dictionary, v: Variant, fn: Callable) -> Variant:
	var n := passes(r)
	if n <= 1 or r.has("lens"):
		return fn.call(v)
	for k in n:
		lens(r, k)
		v = fn.call(v)
	unlens(r)
	return v


## The melded word on a side that has `w` among its two words, or null. (A side may hold two melded words since a meld of two shape
## words takes no damage-word place, is_damage: each of its words follows its own meld, three quarters and its attribute, not the
## first meld on the side's.)
static func meld_with(side: Array, w: String):
	for x in side:
		if x != null and is_meld(x) and parts_of(x).has(w):
			return x
	return null


## The attribute a word grows with (defs.ts wordAttr, ATTR_SPLIT on): a melded word's its own; any other word's its own, the same on every hero. FLAME, FROST AND
## LIGHTNING, INTELLIGENCE (his pick, 27 Dec 2026, “Always Intelligence”; before, set alone, by the attribute of whoever set them: “Why would flame scale with strength?”).
static func word_attr(w: String) -> String:
	var D := data()
	if D["melds"]["attr"].has(w):
		return D["melds"]["attr"][w]
	return str(D["words"][w]["attr"])


## THE GROUND OF ONE WORD OF A MELD BEHIND (Scald's, Hailstorm's and Wildfire's second and third, laid with the first: resolve): Burning, Frozen or Shocked Ground with the state the word gives,
## `k` its rank and the meld's three quarters, `a` what it grows with (GROUND_STATES' own figures, as in resolve).
static func _part_ground(w: String, k: float, a: float) -> Dictionary:
	match w:
		"fire":
			return {"kind": "burn", "element": "fire", "dps": (30.0 * k + 0.8 * a) / 300.0, "slow": 0.0, "dur": 4.0}
		"frost":
			return {"kind": "ice", "element": "frost", "dps": 0.0, "slow": minf(70.0, 30.0 * k + 0.3 * a) / 100.0, "dur": 4.0}
	return {"kind": "storm", "element": "lightning", "dps": (40.0 * k + 0.5 * a) / 100.0, "slow": 0.0, "dur": 4.0}


## A word as the game has it: {name, front, behind, attr, element, kind, about, frontText, behindText, monsterText}.
static func word(w: String) -> Dictionary:
	return data()["words"][w]


## One of his moves as the game has it (defs.ts SKILLS): by its id ("strike", "whirlwind", "leap").
static func skill(id: String) -> Dictionary:
	return data()["skills"][id]


## His three moves' ids: the quick attack, the slow one, the evasive one.
static func moves() -> Array:
	return data()["moves"]


## A damage word (Power, Poison, Frost, Flame, Lightning), its rank II, or a melded word one of whose two words is a damage word,
## which takes that place: one of them to a side (melds.ts isDamageWord). A SHAPE WORD IS NEVER ONE, nor its level 2, nor a melded
## word of two shape words (his words, 1 Dec 2026: “Twin is not a damage word”; his yes of 13 Oct 2026 to a melded word taking
## that place, “Yes, it takes that place (Recommended)”, was asked of the ten melds of two damage words, which still take it).
## Before, every melded and ranked word took it (Twin II, Swift II, Flurry): a side filled so stays as it is, the rule only
## allowing more.
static func is_damage(w: String) -> bool:
	var k := str(word(w)["kind"])
	if k == "damage":
		return true
	if k == "meld" or k == "rank":
		for p in parts_of(w):
			if str(word(p)["kind"]) == "damage":
				return true
	return false


## Whether move `i` (0, 1, 2) is open at a level (defs.ts MOVE_OPENS: the quick attack at once, the slow one at 2, the evasive
## one at 5).
static func move_open(i: int, level: int) -> bool:
	return level >= int(data()["moveOpens"][i])


## A NEW WORD SLOT'S MOMENT, ITS LOOK (the card open-the-second-word-slots-later-front-20-behind-30; docs/gameplay/word_slots_later.md
## d 8; the words docs/story/slot_moment.md). His pick, 2 Dec 2026, by pop-up: “Yes, make it a moment (Recommended)”; his words of
## 1 Dec: “i didnt even notice the third slot opening up and finally noticed when the 4th opened.” ON: he has seen its films and
## said yes, 2 Dec 2026, by pop-up: “Yes, looks good (Recommended)” (pictures first). Art's part only, the LOOKS, built as a new move's moment is: (1) NEW WORD SLOT at the
## top of the screen for 3.4 s, a picture of an attack's plate with its new notch lit, IN FRONT or BEHIND written large beside it,
## and the line under it (hud.gd _slot_toast); (2) on each attack's plate on the bottom of the screen the new notch opens out
## from its middle with the new move's flourish, lit cyan while the moment lasts (hud.gd _phrase, _draw_phrase); (3) on the gear
## screen's ATTACKS page the new empty slot marked, a cyan glow and a small NEW, until a word is first set in it (inventory.gd).
## What it reads, for Build (who makes the rule under its own switch, SLOT_MOMENT): main.gd slot_moment(side), called as the slot
## opens, which sets main.slot_toast and main.slot_fresh. With it off, nothing of it is read or drawn: the game is drawn exactly
## as before.
static var SLOT_MOMENT_LOOK := true


## A NEW WORD SLOT'S MOMENT, WHEN IT IS BEGUN (Build's; docs/gameplay/word_slots_later.md d 8): as a level opens a slot among his
## attacks' OWN slots (loot.gd gain_xp: not when the Dog-Eared Page or the practice room has every slot open already), main.gd
## slot_moment(side) is called, for the first behind at 4 as for the seconds; the level-up's offer of a held word waits till the
## moment is over (loot.gd _offer); the new slot stays marked on the gear screen till a word is set in it (loadout.gd `fresh`,
## cleared in loadout.gd put and kept in the save). His pick, 2 Dec 2026, by pop-up: “Yes, make it a moment (Recommended)”; ON,
## with its look, at his yes to its films: “Yes, looks good (Recommended)”.
static var SLOT_MOMENT := true


## THE SECOND SLOTS LATER (the card open-the-second-word-slots-later-front-20-behind-30; docs/gameplay/word_slots_later.md): the
## second in front at 20, the second behind at 30; the first in front with the ring and the first behind at 4 as they were. His
## words, 1 Dec 2026: “id say lvl 20, then maybe the second behind slot at lvl 30 or later.” His pick, 2 Dec 2026, by pop-up:
## “Yes, 20 and 30 (Recommended)”: ON. Off, the words' own table (words.json slotOpens: 1, 15 in front; 4, 20 behind). words.json
## and the first game's defs.ts are left alone (words.json is written from defs.ts, so a re-export cannot undo this).
const SLOTS_LATER := {"on": true, "front": [1, 20], "behind": [4, 30]}
## (`--slotslater=1` / `=0` for the checks, as loot.gd xp_by_level_arg; -1, the switch)
static var slots_later_arg := -1


## Whether the second slots open later (SLOTS_LATER, or the checks' `--slotslater`).
static func slots_later_on() -> bool:
	return slots_later_arg == 1 or (slots_later_arg == -1 and bool(SLOTS_LATER["on"]))


## The levels the slots open at, {front: [...], behind: [...]}: SLOTS_LATER's when it is on, else the words' own table.
static func slot_opens() -> Dictionary:
	if slots_later_on():
		return {"front": SLOTS_LATER["front"], "behind": SLOTS_LATER["behind"]}
	return data()["slotOpens"]


## The level at which every slot is open (20 with SLOTS_LATER off, 30 on): for the checks.
static func every_slot_level() -> int:
	var most := 1
	for side in ["front", "behind"]:
		for lv in slot_opens()[side]:
			most = maxi(most, int(lv))
	return most


## How many slots a move has in front and behind at a level (defs.ts socketCount, by slot_opens(): one in front at once, one behind
## at 4, the second in front at 20 and the second behind at 30 (SLOTS_LATER; off, the words' own table: at 15 and 20)).
static func socket_count(level: int) -> Array:
	var n := [0, 0]
	var opens: Dictionary = slot_opens()
	for lv in opens["front"]:
		if level >= int(lv):
			n[0] += 1
	for lv in opens["behind"]:
		if level >= int(lv):
			n[1] += 1
	return n


## Why a word cannot go into a side's slots (`group`: its words, null where a slot is empty), or "" if it can (socketProblem):
## no free slot; there already; or a damage word where the side has its one (`most`: how many a side holds).
static func socket_problem(group: Array, w: String, most := 1) -> String:
	# (THE DOOR WORDS, door_words.gd: no move takes one)
	if DoorWords.is_door(w):
		return DoorWords.only()
	if not group.has(null):
		return "No free word slot on this side of the attack"
	if group.has(w):
		return "The attack already has the word %s on this side" % str(word(w)["name"]).to_upper()
	if is_damage(w):
		var n := 0
		for x in group:
			if x != null and is_damage(x):
				n += 1
		if n >= most:
			return "Each side of an attack holds two damage words at most" if most > 1 else "Each side of an attack holds one damage word at most"
	return ""


## The move's name with its words (skillName): "Flame Strike of Venom and Swiftness".
static func skill_name(id: String, front: Array, behind: Array) -> String:
	var parts: Array = []
	# (a word in front in the form this attack takes: attack_names.gd)
	for w in AttackNames.in_order(front):
		parts.append(AttackNames.front(w, str(skill(id)["name"])))
	parts.append(skill(id)["name"])
	var name := " ".join(parts)
	var after: Array = []
	for w in behind:
		if w != null:
			after.append(str(word(w)["behind"]).trim_prefix("of "))
	if not after.is_empty():
		name += " of " + " and ".join(after)
	return name


## A number to one place as the game writes it (toFixed(1): "2.1").
static func _fixed1(n: float) -> String:
	return "%.1f" % n


## A share as the game writes it: a whole number of hundredths, a half rounded up ("17%").
static func _pct(n: float) -> String:
	return "%d%%" % int(floorf(n + 0.5))


## A number as the game writes it: whole where it is whole ("4"), else as short as it is ("0.8").
static func _num(n: float) -> String:
	if is_equal_approx(n, roundf(n)):
		return str(int(roundf(n)))
	return String.num(n, 3).rstrip("0").rstrip(".")


## A MOVE WITH ITS WORDS (resolveSkill), for a hero whose numbers are `d`: {str, dex, int, area, aps, cdr} (stats.ts derive).
## `front`, `behind`: the words in its slots, null where one is empty.
## (`bent`, UNIQUE ITEMS: what a unique makes of the move's words, uniques.gd bend: {boost, meld_boost, meld}: how many times its own
## figure each word is, "half as strong again", as RANK II's is for a ranked word, what its attribute adds staying on top; the same
## for a melded word's two alone; a meld given without melding, the Amalgam's Heart's. Left out: every word as it always was.)
static func resolve(id: String, front: Array, behind: Array, d: Dictionary, cls := "warrior", limit := "cooldown", bent := {}) -> Dictionary:
	var D := data()
	var def: Dictionary = D["skills"][id]
	# (WORDMELDING: a melded word does the work of both its words, so for all that follows it is both of them; a ranked word is its
	# word; the melded word's own twist is added after, by `meld` and `meld_behind`)
	var has := func(side: Array, w: String) -> bool:
		for x in side:
			if x != null and (x == w or parts_of(x).has(w)):
				return true
		return false
	var meld = bent["meld"] if bent.get("meld") != null else meld_in(front)
	var meld_behind = meld_in(behind)
	# (TWO MELDS ON ONE SIDE: every melded word on each side, the first `meld` and `meld_behind`; a meld given without melding, the
	# Amalgam's Heart's, first)
	var melds_f: Array = melds_on(front)
	if bent.get("meld") != null and not melds_f.has(bent["meld"]):
		melds_f.push_front(bent["meld"])
	var melds_b: Array = melds_on(behind)
	# (one enemy at a time: a blade. A word that makes "the hit" bigger gives these a splash.)
	var single: bool = def["kind"] in ["melee", "projectile", "summon"]
	# (THE CARDS TELL THE TRUTH, cards_true.gd, its switch off: the move's line with the numbers the game gives)
	var lines: Array = [preload("res://scripts/cards_true.gd").move(id, str(def["desc"]))]
	# (THE HEROES FIRST: what the Mage's casts do now, heroes/mage.gd THIRD)
	if id in ["wave", "nova"] and load("res://scripts/first/first.gd").on("mage"):
		lines[0] = str(lines[0]) + " Every 3rd Wave is 40% wider." if id == "wave" else str(lines[0]).replace("A ring bursts out of you, hitting", "Slam your staff into the ground: a ring bursts out of you, hitting")
	# (THE HEROES FIRST: the Assassin's Deathblow goes through his shadow, first/assassin.gd)
	if id == "aslast" and load("res://scripts/first/first.gd").on("assassin"):
		lines[0] = str(lines[0]).replace("Step behind a marked enemy", "Slip through your shadow behind a marked enemy").replace("With no marks, step behind", "With no marks, slip behind")
	# (the damage's element: the element word in front decides; failing that, the one behind)
	var element := "phys"
	# (A MELD OF TWO KINDS OF DAMAGE DEALS BOTH, meld_second: the other half's kind, "" where the hit is all of one)
	var element2 := ""
	# (BEHIND_PLAIN: only a word in front changes an attack's damage; a word behind, a melded one too, never turns the hit)
	for w in (front if BEHIND_PLAIN else front + behind):
		if w != null and D["words"][w]["element"] != null:
			element = D["words"][w]["element"]
			element2 = meld_second(D, w, element)
			break
	if element2 != "":
		var said_el := KIND_SAID
		lines.append("50%% %s damage, 50%% %s damage." % [said_el[element2] if element2 == "phys" else said_el[element], said_el[element] if element2 == "phys" else said_el[element2]])
	# (what the move grows with: the class's own attribute (the Warrior's Strength, the Ranger's Dexterity, ...); a class of two, the
	# Warlock, their sum less HYBRID_LESS)
	# (`cls` may name an attribute in place of a class: what her tree picks for the Tinkerer's arms grows with it, game.ts refresh)
	var lone: bool = cls in ["str", "dex", "int"]
	var CL: Dictionary = {} if lone else D["classes"][cls]
	var attr: String = cls if lone else str(CL["primary"])
	var prim: float = d[attr]
	if not lone and CL["two"] != null:
		prim = maxf(0.0, float(d[CL["two"][0]]) + float(d[CL["two"][1]]) - float(D["hybridLess"]))
	prim = eff_attr(prim)
	# (HOW MUCH A WORD HERE GROWS, defs.ts ATTR_SPLIT: by the attribute of the melded word it is a part of, on that side; any
	# other word by its own)
	var grows_by := func(side: Array, w: String) -> float:
		var m = meld_with(side, w)
		var a: String = word_attr(m) if m != null else word_attr(w)
		# (POISON_DEX: poison grows with Dexterity, in a meld too)
		if POISON_DEX and w == "poison":
			a = word_attr("poison")
		return eff_attr(float(d[a]))
	# (RANK II: a ranked word on this side is its word half as strong again: the word's own figure grows, what the attribute adds
	# stays on top; and its rank is named in its line)
	var rank_in := func(side: Array, w: String) -> int:
		for y in side:
			if y != null and is_rank(y) and D["melds"]["rankOf"][y]["word"] == w:
				return rank_of(y)
		return 1
	var step: float = D["melds"]["rankStep"]
	var BOOST: float = float(bent.get("boost", 1.0))
	var MB: float = float(bent.get("meld_boost", 1.0))
	var st := func(side: Array, w: String) -> float:
		var part: bool = meld_with(side, w) != null
		var k: float = BOOST
		if part and MB != 1.0:
			k *= MB
		# (MELD_RANK2: each of a melded word's two words three quarters of its own figure, the two a Rank II word's worth)
		if part and MELD_RANK2:
			k *= MELD_PART
		return k
	var rk := func(side: Array, w: String) -> float: return (1.0 + step * (rank_in.call(side, w) - 1)) * st.call(side, w)
	var rn := func(side: Array, w: String) -> String: return ["", "", " II", " III", " IV", " V"][rank_in.call(side, w)]
	var dmg_mult: float = float(def["dmg"]) * (float(EVEN[id]) if EVEN_BASE and EVEN.has(id) else float(def.get("even", 1.0))) * (1.0 + prim * float(D["primaryDmg"]) / 100.0)
	# (what the move comes to with no word in it: `word_k`, below, what its words make of it)
	var dmg_bare: float = dmg_mult
	var size: float = d["area"]
	var rate: float = d["aps"]
	var cooldown: float = float(def["cooldown"]) * (1.0 - float(d["cdr"]))
	# (ABILITIES: MANA, the start screen's and the pause panel's switch: a move that waits costs mana instead, what would have
	# shortened its wait making it cheaper, and needs only a moment between uses: defs.ts MANA_MODE)
	var mana := 0.0
	var by_mana: bool = limit == "mana" and float(def["cooldown"]) > 0.0
	if by_mana:
		var MM: Dictionary = D["manaMode"]
		mana = (float(def.get("mana", 0.0)) * float(MM["cost"]) if float(def.get("mana", 0.0)) > 0.0 else float(MM["evade"])) * (1.0 - float(d["cdr"]))
		cooldown = float(MM["recover"]) if float(def.get("mana", 0.0)) > 0.0 else float(MM["evadeRecover"])
	# (how fast what the move sends flies: an arrow, a wave; Swift in front, faster)
	var proj_speed: float = float(def["speed"])
	var waits: bool = float(def["cooldown"]) > 0.0
	var heavy: Dictionary = D["heavy"]
	var r := {
		"id": id, "name": skill_name(id, front, behind), "element": element, "element2": element2, "dmg_mult": 0.0, "size": 1.0, "rate": 0.0, "cooldown": 0.0, "mana": 0,
		"splash": 0.0, "splash_dmg": 0.0, "pierce": false,
		"ignite": 0.0, "chill": 0.0, "arcs": 0, "arc_dmg": 0.0, "poison": 0.0, "stun": 0.0,
		"might": 0.0, "haste": 0.0, "zone": null, "cloud": 0.0, "cracks": 0.0, "lines": lines,
		# (floors 6 to 10's words)
		"count": 1, "count_dmg": 1.0, "echo": 0.0, "leech": 0.0, "orb_chance": 0.0, "volatile": 0.0, "rune": 0.0, "precise": false, "mark": false,
		"frenzy": false, "frenzy_feed": false, "shield": 0.0, "ward": 0.0, "last": 1.0, "pace": 1.0, "boost": 1.0, "vast": 0.0, "wide": 1.0,
		# (WORDMELDING)
		"meld": meld, "meld_behind": meld_behind, "melds": melds_f, "melds_behind": melds_b, "pull": 0.0, "vortex": 0.0,
		# (THE CITY'S WORDS: in front, Splitting's copies, Hexing's curse, Stilling's slow, Binding's hold; behind, Splitting's shards,
		# Hexing's circle, Stilling's bubble, Binding's snare)
		"split": 0.0, "hex": 0.0, "still": 0.0, "bind": 0.0, "shards": 0.0, "hex_circle": 0.0, "bubble": 0.0, "snare": 0.0,
		# (THE HIGH CITY'S SEVEN LAST WORDS: in front and behind)
		"through": 0.0, "lance": 0.0, "bleed": 0.0, "thorns": 0.0, "reap": 0.0, "spirit": 0.0, "cull": 0.0, "cull_mark": 0.0,
		"surge": 0.0, "dodge_surge": 0.0, "plunder": 0.0, "plunder_burst": 0.0, "mirror": 0.0, "mirror_leave": 0.0, "greed": 0.0, "greed_item": 0.0,
	}
	var frenzy: Dictionary = D["frenzy"]
	var guard: Dictionary = D["guard"]
	# (WORDS_ADD: the bonuses of the words in front, added up, made one at the end)
	var front_more := 0.0
	# (ELEMENT_HIT: the best of the damage words' own bonuses to the hit)
	var word_hit := 0.0
	# (POWER_PHYS: Power's own bonus, kept apart from the other damage words': only a physical blow has it; the two sums are made
	# where the hit is finished, below. Only as the game adds its words up now: WORDS_ADD and ELEMENT_HIT on)
	var phys_only: bool = POWER_PHYS and ELEMENT_HIT and WORDS_ADD
	var power_hit := 0.0
	# (ATTACK_SPEED: the action speed of the words in front, as a pace: how much faster this attack is played; r["act_k"])
	var act := 1.0

	# ----- in front: the hit -----
	if has.call(front, "power"):
		var a: float = grows_by.call(front, "power")
		var k: float = rk.call(front, "power")
		var dmg := 25.0 * k + 0.6 * a
		var big := 20.0 * k + 0.3 * a
		if phys_only:
			power_hit = dmg
		elif ELEMENT_HIT:
			word_hit = maxf(word_hit, dmg)
		elif WORDS_ADD:
			front_more += dmg
		else:
			dmg_mult *= 1.0 + dmg / 100.0
		size *= 1.0 + big / 100.0
		if single:
			r["splash"] = maxf(r["splash"], 1.2)
			r["splash_dmg"] = maxf(r["splash_dmg"], 0.5)
		if phys_only:
			# (the line says the rule plainly until the Story chat's own; and where none of the attack's damage is physical, that)
			var none: bool = element != "phys" and element2 != "phys"
			lines.append("Power%s: +%s physical damage%s, +%s size%s." % [rn.call(front, "power"), _pct(dmg), " (this attack does none)" if none else "", _pct(big), ", splashes nearby enemies" if single else ""])
		else:
			lines.append("Power%s: +%s damage, +%s size%s." % [rn.call(front, "power"), _pct(dmg), _pct(big), ", splashes nearby enemies" if single else ""])
	if has.call(front, "swift"):
		var a: float = grows_by.call(front, "swift")
		act *= 1.0 + (25.0 + 0.5 * a) / 100.0
		if ACTION_SPEED:
			# (ACTION SPEED: one figure for a move that waits and one that does not; with the mana switch on, off its mana)
			var k: float = 1.0 + (25.0 + 0.5 * a) / 100.0
			if not waits:
				rate *= k
			elif by_mana:
				mana /= k
			else:
				cooldown /= k
			# (the number shown: the share of the time between uses taken off, Swift II's with it and named: melds52.gd _rank)
			var two: bool = front.has("swift2")
			var off := action_share(k * (Melds52.SWIFT2_FAST if two else 1.0))
			var said := "%s: +%s action speed" % ["Swift II" if two else "Swift", _pct(off)]
			if by_mana:
				said += ": costs %s less mana" % _pct(off)
			if proj_speed > 0.0:
				said += "; %s flies 30%% faster" % SENDS.get(id, "the shot")
			lines.append(said + ".")
		elif waits:
			var cut := minf(60.0, 20.0 + 0.3 * a)
			if by_mana:
				mana *= 1.0 - cut / 100.0
				lines.append("Swift: costs %s less mana." % _pct(cut))
			else:
				cooldown *= 1.0 - cut / 100.0
				lines.append("Swift: %s shorter cooldown." % _pct(cut))
		else:
			var fast := 25.0 + 0.5 * a
			rate *= 1.0 + fast / 100.0
			lines.append("Swift: +%s attack speed." % _pct(fast))
		proj_speed *= 1.3
	if has.call(front, "twin"):
		# (the owner's rule for words that add: they take something too. Two of everything, each the weaker for it)
		var each := minf(80.0, 55.0 + 0.25 * grows_by.call(front, "twin"))
		r["count"] = 2
		r["count_dmg"] = each / 100.0
		match def["kind"]:
			"projectile":
				lines.append("Twin: two shots, each for %s. An enemy takes only one shot." % _pct(each))
			"wave":
				lines.append("Twin: two waves, fanned apart, each for %s. An enemy takes only one wave." % _pct(each))
			"summon":
				lines.append("Twin: every familiar shoots two bolts, each for %s. An enemy takes only one bolt." % _pct(each))
			"orb":
				lines.append("Twin: every wave comes 2 times, each for %s." % _pct(each))
			"whirl":
				lines.append("Twin: every turn cuts 2 times, each for %s." % _pct(each))
			"volley":
				lines.append("Twin: the arrows come down in pairs, each for %s." % _pct(each))
			"scattershot":
				lines.append("Twin: two fans of arrows, each arrow for %s." % _pct(each))
			"roll":
				lines.append("Twin: a second trap where the roll ends, each for %s." % _pct(each))
			"leap":
				lines.append("Twin: lands with two shocks, each for %s." % _pct(each))
			"warp":
				lines.append("Twin: arrives with two bursts, each for %s." % _pct(each))
			_:
				lines.append("Twin: hits 2 times, each for %s." % _pct(each))
	if has.call(front, "fire"):
		var burn: float = 30.0 * rk.call(front, "fire") + 0.8 * grows_by.call(front, "fire")
		# (POISON IN LINE: Fumes burns half as hard, it poisons besides)
		if meld_with(front, "fire") == "fumes":
			burn *= 0.5
		r["ignite"] = burn / 100.0
		if single:
			r["splash"] = maxf(r["splash"], 1.5)
			r["splash_dmg"] = maxf(r["splash_dmg"], ELEMENT_SPLASH)
		if ELEMENT_HIT:
			var fh: float = 25.0 * rk.call(front, "fire") + 0.6 * (FUMES_HIT if meld_with(front, "fire") == "fumes" else 1.0) * grows_by.call(front, "fire")
			word_hit = maxf(word_hit, fh)
			lines.append("Flame%s: +%s damage, fire damage%s, burns for %s more over 3 s." % [rn.call(front, "fire"), _pct(fh), ", explodes on contact" if single else "", _pct(burn)])
		else:
			lines.append("Flame%s: fire damage%s, burns for %s more over 3 s." % [rn.call(front, "fire"), ", explodes on contact" if single else "", _pct(burn)])
	if has.call(front, "frost"):
		var slow: float = minf(70.0, 30.0 * rk.call(front, "frost") + 0.3 * grows_by.call(front, "frost"))
		r["chill"] = slow / 100.0
		if single:
			r["splash"] = maxf(r["splash"], 1.5)
			r["splash_dmg"] = 1.0
		if ELEMENT_HIT:
			var ch: float = (25.0 * rk.call(front, "frost") + 0.6 * grows_by.call(front, "frost")) * FROST_HIT
			word_hit = maxf(word_hit, ch)
			lines.append("Frost%s: +%s damage, frost damage%s, slows by %s; a second hit freezes." % [rn.call(front, "frost"), _pct(ch), ", bursts on contact" if single else "", _pct(slow)])
		else:
			lines.append("Frost%s: frost damage%s, slows by %s; a second hit freezes." % [rn.call(front, "frost"), ", bursts on contact" if single else "", _pct(slow)])
	if has.call(front, "lightning"):
		var a: float = grows_by.call(front, "lightning")
		var arc: float = 40.0 * rk.call(front, "lightning") + 0.5 * a
		if SHOCK:
			# (SHOCK: each hit applies Shock, its bolts this share of the hit; no arcs at once, and their count with them: the
			# attribute adds to the bolt alone. By LIGHT_SPLASH (choice 3) an attack on one enemy also hits those beside its target,
			# as Flame's block sets it; not Thunder's, which applies no Shock: its twist, below)
			r["shock"] = arc / 100.0
			if single and LIGHT_SPLASH > 0.0 and (not melds_f.has("thunder") or THUNDER_SWAP):
				r["splash"] = maxf(r["splash"], LIGHT_SPLASH_R)
				r["splash_dmg"] = maxf(r["splash_dmg"], LIGHT_SPLASH)
		else:
			r["arcs"] = 2 + floori(a / 40.0)
			r["arc_dmg"] = arc / 100.0
		var lh: float = 25.0 * rk.call(front, "lightning") + 0.6 * a
		if ELEMENT_HIT:
			word_hit = maxf(word_hit, lh)
		# (THUNDER: one big bolt instead of arcs: its twist, below; THUNDER_SWAP: Shock, as any Lightning)
		if melds_f.has("thunder") and not THUNDER_SWAP:
			lines.append("Lightning: %slightning damage." % (("+%s damage, " % _pct(lh)) if ELEMENT_HIT else ""))
		elif SHOCK:
			# (the line says the rule plainly until the Story chat's own)
			lines.append("Lightning%s: %slightning damage%s, applies Shock for %s s: every %s s a Shocked enemy sends a bolt to the nearest other Shocked enemy for %s of the hit." % [
				rn.call(front, "lightning"), ("+%s damage, " % _pct(lh)) if ELEMENT_HIT else "", (", bursts on contact" if single and LIGHT_SPLASH >= 1.0 else (", splashes nearby enemies" if single and LIGHT_SPLASH > 0.0 else "")),
				_num(shock_secs()), _num(shock_beat()), _pct(arc)])
		elif ELEMENT_HIT:
			lines.append("Lightning%s: +%s damage, lightning damage, arcs to %d more enemies for %s." % [rn.call(front, "lightning"), _pct(lh), r["arcs"], _pct(arc)])
		else:
			lines.append("Lightning%s: lightning damage, arcs to %d more enemies for %s." % [rn.call(front, "lightning"), r["arcs"], _pct(arc)])
	# (POISON_KIND: Poison in front adds to the hit as the other three do, by POISON_HIT (choice 1), growing with Dexterity as all
	# of Poison does: among the damage words' bonuses, of which the best one counts)
	var poison_more := 0.0
	if POISON_KIND and POISON_HIT > 0.0 and ELEMENT_HIT and has.call(front, "poison"):
		poison_more = POISON_HIT * rk.call(front, "poison") + POISON_HIT_GROW * float(POISON_HIT_MELD.get(str(meld_with(front, "poison")), 1.0)) * grows_by.call(front, "poison")
		if meld_with(front, "poison") == "siphon":
			poison_more += SIPHON_HIT
		word_hit = maxf(word_hit, poison_more)
	# (ELEMENT_HIT: the best damage word's bonus to the hit, as one of the words in front)
	if ELEMENT_HIT and word_hit > 0.0:
		if WORDS_ADD:
			front_more += word_hit
		else:
			dmg_mult *= 1.0 + word_hit / 100.0
	if has.call(front, "leech"):
		r["leech"] = 1.0 + 0.08 * grows_by.call(front, "leech")
		lines.append("Leeching: heals %s life per enemy hit." % _fixed1(r["leech"]))
	if has.call(front, "poison"):
		# (a weaker hit, and the poison does the work: every hit adds a dose. BLIGHT: the hit is not weakened)
		var dose: float = minf(maxf(POISON_TOP, 20.0 * rk.call(front, "poison")), 20.0 * rk.call(front, "poison") + 0.4 * grows_by.call(front, "poison")) * poison_part(meld_with(front, "poison"))
		r["poison"] = dose / 100.0 / (float(D["poison"]["time"]) if POISON_SPREAD else 1.0)
		if POISON_KIND:
			# (POISON_KIND: the hit is poison damage and applies Poison; how hard it is, by POISON_HIT: harder with the other damage
			# words above, softer where it is below nothing (not in Blight), or neither. The line says the rule plainly)
			var how := "poison damage; poisons"
			if poison_more > 0.0:
				how = "+%s damage, poison damage; poisons" % _pct(poison_more)
			elif POISON_HIT < 0.0 and not melds_f.has("blight"):
				dmg_mult *= 1.0 + POISON_HIT / 100.0
				how = "poison damage, hits %s softer; poisons" % _pct(-POISON_HIT)
			lines.append("Poison%s: %s for %s of the hit over %s s. Up to %s doses add up." % [rn.call(front, "poison"), how, _pct(dose), _num(D["poison"]["time"]), (str(POISON_MOST) + (" (%s with Venom)" % _num(D["poison"]["stacks"]) if cls == "ranger" else "")) if POISON_TREE else _num(D["poison"]["stacks"])])
		elif not melds_f.has("blight"):
			dmg_mult *= 0.8
		if POISON_KIND:
			pass
		elif POISON_SPREAD:
			lines.append("Poison%s: %s for %s of the hit over %s s. Up to %s doses add up." % [rn.call(front, "poison"), "poisons" if melds_f.has("blight") else "hits 20% softer; poisons", _pct(dose), _num(D["poison"]["time"]), (str(POISON_MOST) + (" (%s with Venom)" % _num(D["poison"]["stacks"]) if cls == "ranger" else "")) if POISON_TREE else _num(D["poison"]["stacks"])])
		else:
			lines.append("Poison%s: %s for %s of the hit a second for %s s. Up to %s doses add up." % [rn.call(front, "poison"), "poisons" if melds_f.has("blight") else "hits 20% softer; poisons", _pct(dose), _num(D["poison"]["time"]), _num(D["poison"]["stacks"])])
	if has.call(front, "volatile"):
		var boom: float = 12.0 + 0.2 * grows_by.call(front, "volatile")
		r["volatile"] = boom / 100.0
		lines.append("Volatile: enemies killed explode for %s of the dead enemy's life." % _pct(boom))
	if has.call(front, "heavy"):
		# (slower, much harder, and it stuns)
		var more: float = 50.0 + 0.5 * grows_by.call(front, "heavy")
		if WORDS_ADD:
			front_more += more
		else:
			dmg_mult *= 1.0 + more / 100.0
		if waits and by_mana:
			mana *= float(heavy["slower"])
		elif waits:
			cooldown *= float(heavy["slower"])
		else:
			rate /= float(heavy["slower"])
		r["stun"] = float(heavy["stun"])
		# (ATTACK_SPEED, his answer 2, “Yes, Heavy mirrors Swift (Recommended)”: the attack played slower by the same)
		act /= float(heavy["slower"])
		lines.append("Heavy: +%s damage, %s slower; stuns for %s s." % [_pct(more), _pct((float(heavy["slower"]) - 1.0) * 100.0), _num(heavy["stun"])])
	if has.call(front, "precise"):
		# (more damage, not a critical chance; and a smaller area)
		var more: float = 30.0 + 0.5 * grows_by.call(front, "precise")
		var area: float = D["precise"]["area"]
		if WORDS_ADD:
			front_more += more
		else:
			dmg_mult *= 1.0 + more / 100.0
		size *= area
		r["precise"] = true
		lines.append("Precise: +%s damage, %s smaller area." % [_pct(more), _pct((1.0 - area) * 100.0)])
	if has.call(front, "vast"):
		# (the opposite of Precise)
		var V: Dictionary = D["vast"]
		var wider := minf(float(V["widerMost"]), float(V["wider"]) + 0.001 * grows_by.call(front, "vast"))
		size *= 1.0 + wider
		r["wide"] = 1.0 + wider
		# (VAST_PART: in a meld, its softer hit three quarters of itself, as each of a meld's words is)
		var soft := float(V["softer"])
		if fault_on("vast") and MELD_RANK2 and meld_with(front, "vast") != null:
			soft *= MELD_PART
		dmg_mult *= 1.0 - soft
		lines.append("Vast: %s bigger area, %s less damage." % [_pct(wider * 100.0), _pct(soft * 100.0)])
	if has.call(front, "frenzied") and FRENZY_ON_HIT:
		# (FRENZY_ON_HIT, his answer 3: the more hurt he is, the harder he hits; Frenzied II half as much again, whole in a meld.
		# `frenzy` stays: it says the word is in front, for what reads that, and gives no stack now: hero.gd _boons)
		r["frenzy"] = true
		r["rage"] = RAGE_MOST * (1.0 + step * (rank_in.call(front, "frenzied") - 1))
		lines.append("Frenzied%s: up to +%s damage the lower your life (+%s at 50%% life)." % [rn.call(front, "frenzied"), _pct(r["rage"] * 100.0), _pct(r["rage"] * 50.0)])
	elif has.call(front, "frenzied"):
		r["frenzy"] = true
		lines.append("Frenzied: each use makes the next use %s faster, up to %s times; the speed fades %s s after the last use." % [_pct(float(frenzy["each"]) * 100.0), _num(frenzy["max"]), _num(frenzy["hold"])])
	if has.call(front, "guarding"):
		r["shield"] = minf(0.2, float(guard["shield"]) + 0.001 * grows_by.call(front, "guarding"))
		if DEFENCE_WORDS:
			lines.append("Guarding: each use tops up your barrier by %s of your life (with no barrier, a shield as strong for %s s)." % [_pct(r["shield"] * 100.0), _num(guard["shieldTime"])])
		else:
			lines.append("Guarding: each use gives you a shield of %s of your life for %s s." % [_pct(r["shield"] * 100.0), _num(guard["shieldTime"])])
	# THE CITY'S WORDS IN FRONT (Version 23.8; his doc "Wordsmith: The New Words": the numbers its starting points, each growing a
	# little with its attribute, a tenth of a percent a point, a two-hundredth of a tile for Pulling's drag)
	var C: Dictionary = D.get("city", {"pull": D["pull"]})
	if has.call(front, "pulling"):
		var PU: Dictionary = D["pull"]
		var k: float = rk.call(front, "pulling")
		r["pull"] = minf(float(PU["most"]) * k, float(PU["far"]) * k + 0.005 * grows_by.call(front, "pulling"))
		lines.append("Pulling: drags every enemy hit up to %sm toward the blow." % _fixed1(r["pull"]))
	if has.call(front, "splitting"):
		var SP: Dictionary = C["split"]
		var k: float = rk.call(front, "splitting")
		r["split"] = minf(float(SP["most"]) * k, float(SP["share"]) * k + 0.001 * grows_by.call(front, "splitting"))
		lines.append("Splitting: the first hit breaks into %d copies of %s that fly on to other enemies." % [int(SP["copies"]), _pct(r["split"] * 100.0)])
	if has.call(front, "hexing"):
		var HX: Dictionary = C["hex"]
		var k: float = rk.call(front, "hexing")
		r["hex"] = minf(float(HX["most"]) * k, float(HX["more"]) * k + 0.001 * grows_by.call(front, "hexing"))
		lines.append("Hexing: curses every enemy hit for %s s: a cursed enemy takes %s more damage from everything." % [_num(HX["secs"]), _pct(r["hex"] * 100.0)])
	if has.call(front, "stilling"):
		var SL: Dictionary = C["still"]
		var k: float = rk.call(front, "stilling")
		r["still"] = minf(float(SL["most"]), float(SL["slower"]) * k + 0.001 * grows_by.call(front, "stilling"))
		if STILL_ACTIONS:
			# (STILL_ACTIONS: “On hit, apply Still. Still: 40% reduced action speed for 2 seconds.”)
			lines.append("Stilling: every enemy hit is Stilled for %s s: %s reduced action speed (attacks and waits, not the walk)." % [_num(SL["secs"]), _pct(r["still"] * 100.0)])
		else:
			lines.append("Stilling: every enemy hit is slowed in time for %s s: moves, attacks and shoots %s slower." % [_num(SL["secs"]), _pct(r["still"] * 100.0)])
	if has.call(front, "binding"):
		var BD: Dictionary = C["bind"]
		var k: float = rk.call(front, "binding")
		r["bind"] = minf(float(BD["most"]) * k, float(BD["secs"]) * k + 0.004 * grows_by.call(front, "binding"))
		lines.append("Binding: holds every enemy hit in place for %s s (an elite 50%% shorter, a boss not at all)." % _num(roundf(r["bind"] * 10.0) / 10.0))
	# ----- THE LAST WORDS (8 Nov 2026; defs.ts PIERCE to MIRRORING), in front -----
	var LW: Dictionary = D.get("last", {})
	if has.call(front, "piercing"):
		var PI_: Dictionary = LW["pierce"]
		r["pierce"] = true
		r["through"] = minf(float(PI_["throughMost"]), float(PI_["through"]) + 0.002 * grows_by.call(front, "piercing"))
		lines.append("Piercing: goes through every enemy in the path (a blow goes on through the first enemy, %sm, for %s)." % [_num(PI_["line"]), _pct(r["through"] * 100.0)])
	if has.call(front, "bleeding"):
		var BL: Dictionary = LW["bleed"]
		r["bleed"] = minf(float(BL["dpsMost"]), float(BL["dps"]) + 0.001 * grows_by.call(front, "bleeding"))
		lines.append("Bleeding: every enemy hit bleeds for %s of the hit a second for %s s, %s more while moving." % [_pct(r["bleed"] * 100.0), _num(BL["secs"]), _pct((float(BL["moving"]) - 1.0) * 100.0)])
	if has.call(front, "reaping"):
		var RP: Dictionary = LW["reap"]
		r["reap"] = minf(float(RP["secsMost"]), float(RP["secs"]) + 0.001 * grows_by.call(front, "reaping"))
		lines.append("Reaping: an enemy killed leaves a soul that takes %s s off every cooldown." % _num(roundf(r["reap"] * 10.0) / 10.0))
	if has.call(front, "culling"):
		var CU: Dictionary = LW["cull"]
		r["cull"] = minf(float(CU["underMost"]), float(CU["under"]) + 0.0005 * grows_by.call(front, "culling"))
		lines.append("Culling: an enemy hit and left under %s life dies outright (an elite under %s, a boss never)." % [_pct(r["cull"] * 100.0), _pct(r["cull"] * 50.0)])
	if has.call(front, "surging"):
		var SU: Dictionary = LW["surge"]
		r["surge"] = minf(float(SU["dmgMost"]), float(SU["dmg"]) + 0.001 * grows_by.call(front, "surging"))
		lines.append("Surging: every %srd use releases a shockwave round you for %s of a hit." % [_num(SU["every"]), _pct(r["surge"] * 100.0)])
	if has.call(front, "plundering"):
		var PL: Dictionary = LW["plunder"]
		r["plunder"] = minf(float(PL["goldMost"]), float(PL["gold"]) + 0.005 * grows_by.call(front, "plundering"))
		lines.append("Plundering: an enemy killed drops %s more gold." % _pct(r["plunder"] * 100.0))
	if has.call(front, "greed"):
		r["greed"] = minf(float(GREED["mfMost"]), float(GREED["mf"]) + float(GREED["grow"]) * grows_by.call(front, "greed"))
		lines.append("Greedy: enemies killed drop gear with %d%% increased magic find." % roundi(r["greed"]))
	if has.call(front, "mirroring"):
		var MI: Dictionary = LW["mirroring"]
		r["mirror"] = minf(float(MI["shareMost"]), float(MI["share"]) + 0.001 * grows_by.call(front, "mirroring"))
		lines.append("Mirrored: a reflection of you makes the same attack beside you, for %s." % _pct(r["mirror"] * 100.0))

	# ----- behind: the wake -----
	var softer := false
	if has.call(behind, "power"):
		r["might"] = 6.0 * rk.call(behind, "power") + 0.1 * grows_by.call(behind, "power")
		lines.append("of Power%s: each hit that lands adds +%s damage for 5 s (up to 5 times)." % [rn.call(behind, "power"), _pct(r["might"])])
	if has.call(behind, "swift"):
		r["haste"] = 15.0 + 0.2 * grows_by.call(behind, "swift")
		if DEFENCE_WORDS:
			lines.append("of Swiftness: +%s movement speed and +%d dodge for 3 s after each use." % [_pct(r["haste"]), roundi(r["haste"] * SWIFT_DODGE)])
		else:
			lines.append("of Swiftness: +%s movement speed for 3 s after each use." % _pct(r["haste"]))
	if has.call(behind, "twin"):
		var again := minf(100.0, 40.0 + 0.5 * grows_by.call(behind, "twin"))
		r["echo"] = again / 100.0
		lines.append("of Echoes: the attack repeats 0.8 seconds later for %s of the damage." % _pct(again))
	# (the first element behind, a melded word's in its own words' order)
	var behind_parts: Array = []
	for x in behind:
		if x != null:
			behind_parts.append_array(parts_of(x))
	for w in behind_parts:
		if w != "fire" and w != "frost" and w != "lightning":
			continue
		var a: float = grows_by.call(behind, w)
		var k: float = rk.call(behind, w)
		var tag: String = rn.call(behind, w)
		softer = true
		# (BEHIND_PLAIN: nothing behind makes an attack pass through; what is left of the softer hit, BEHIND_SOFT, said where any is)
		var thru := "passes through, "
		if BEHIND_PLAIN:
			thru = "" if BEHIND_SOFT >= 1.0 else "hits %s softer, " % _pct((1.0 - BEHIND_SOFT) * 100.0)
		else:
			r["pierce"] = true
		# (GROUND_STATES: Burning, Frozen and Shocked Ground apply Burn, Chill and Shock, the word's own state with the numbers the
		# word would give it in front of this same attack: its rank, its attribute, a melded word's three quarters. The ground
		# carries the state's figure in place of its own harm: fire, what the Burn does a second, a third of its share of the hit
		# over 3 s; ice, the Chill, 70 at most, and no damage; a storm, a bolt's share (it needs SHOCK on too). `was`: what the
		# ground did a second before, kept for the melds whose own twist is sized by it: Wildfire's sparks, Frostbite's poison,
		# Jolt's burst. The lines say the rule plainly until the Story chat's own.)
		if w == "fire":
			var dps := 25.0 * k + 0.6 * a
			if GROUND_STATES:
				var burn := 30.0 * k + 0.8 * a
				# (ERUPTION_SWAP: Eruption behind, the Burn from its Burning Ground deals 100% more)
				var hot: float = 1.0 + float(TEN_TUNE["eruptionBurn"]) if ERUPTION_SWAP and melds_b.has("eruption") else 1.0
				r["zone"] = {"kind": "burn", "element": "fire", "dps": burn * hot / 3.0 / 100.0, "slow": 0.0, "dur": 4.0, "was": dps / 100.0}
				lines.append("of Flame%s: %sleaves Burning Ground for 4 s: enemies on the ground are Burned, %s of the hit over 3 s." % [tag, thru, _pct(burn * hot)])
			else:
				r["zone"] = {"kind": "burn", "element": "fire", "dps": dps / 100.0, "slow": 0.0, "dur": 4.0}
				lines.append("of Flame%s: %sleaves ground that burns for %s a second." % [tag, thru, _pct(dps)])
		elif w == "frost":
			var slow := minf(75.0, 40.0 * k + 0.3 * a)
			var dps := 10.0 * k + 0.2 * a
			if GROUND_STATES:
				var chill := minf(70.0, 30.0 * k + 0.3 * a)
				r["zone"] = {"kind": "ice", "element": "frost", "dps": 0.0, "slow": chill / 100.0, "dur": 4.0, "was": dps / 100.0}
				lines.append("of Frost%s: %sleaves Frozen Ground for 4 s: enemies on the ice are Chilled, slowed by %s." % [tag, thru, _pct(chill)])
			else:
				r["zone"] = {"kind": "ice", "element": "frost", "dps": dps / 100.0, "slow": slow / 100.0, "dur": 4.0}
				lines.append("of Frost%s: %sleaves ice that slows by %s." % [tag, thru, _pct(slow)])
		else:
			var zap := 30.0 * k + 0.6 * a
			if GROUND_STATES and SHOCK:
				var bolt := 40.0 * k + 0.5 * a
				r["zone"] = {"kind": "storm", "element": "lightning", "dps": bolt / 100.0, "slow": 0.0, "dur": 4.0, "was": zap / 100.0}
				lines.append("of Lightning%s: %sleaves Shocked Ground for 4 s: enemies on the ground are Shocked, with bolts for %s of the hit." % [tag, thru, _pct(bolt)])
			else:
				r["zone"] = {"kind": "storm", "element": "lightning", "dps": zap / 100.0, "slow": 0.0, "dur": 4.0}
				lines.append("of Lightning%s: %sleaves a storm that strikes for %s." % [tag, thru, _pct(zap)])
		# (one element behind)
		break
	if has.call(behind, "leech"):
		var chance := minf(90.0, 35.0 + 0.4 * grows_by.call(behind, "leech"))
		r["orb_chance"] = chance / 100.0
		lines.append("of Leeching: enemies killed drop a life orb %s of the time." % _pct(chance))
	if has.call(behind, "poison"):
		var dose: float = minf(maxf(CLOUD_TOP, 25.0 * rk.call(behind, "poison")), 25.0 * rk.call(behind, "poison") + 0.5 * grows_by.call(behind, "poison")) * float(POISON_BACK.get(str(meld_with(behind, "poison")), 1.0))
		r["cloud"] = dose / 100.0
		lines.append("of Venom%s: leaves a cloud that poisons for %s of the hit a second." % [rn.call(behind, "poison"), _pct(dose)])
	if has.call(behind, "volatile"):
		var boom: float = 70.0 + grows_by.call(behind, "volatile")
		# (POISON IN LINE: Rupture's rune is the softer for the cloud it leaves)
		if meld_with(behind, "volatile") == "rupture":
			boom *= 0.5
		r["rune"] = boom / 100.0
		lines.append("of Ruin: leaves a rune that detonates for %s." % _pct(boom))
	if has.call(behind, "heavy"):
		r["cracks"] = float(heavy["cracks"])
		lines.append("of Quakes: leaves cracked ground for %s s; an enemy walking onto the cracks is staggered." % _num(r["cracks"]))
	if has.call(behind, "precise"):
		r["mark"] = true
		lines.append("of the Mark: marks the first enemy hit; your next hit on the marked enemy is a certain critical.")
	if has.call(behind, "frenzied"):
		r["frenzy_feed"] = true
		if FRENZY_ON_HIT:
			# (FRENZY_ON_HIT: each blow that lands, a stack, as Might; Frenzied II's half as big again, whole in a meld)
			r["frenzy_each"] = FRENZY_EACH * (1.0 + step * (rank_in.call(behind, "frenzied") - 1))
			lines.append("of Frenzy%s: each hit that lands adds +%s attack speed for %s s (up to %s times)." % [rn.call(behind, "frenzied"), _pct(r["frenzy_each"] * 100.0), _num(FRENZY_SECS), _num(frenzy["max"])])
		else:
			lines.append("of Frenzy: each kill adds a stack and holds the frenzy %s s more." % _num(frenzy["hold"]))
	if has.call(behind, "guarding"):
		r["ward"] = minf(0.5, float(guard["ward"]) + 0.002 * grows_by.call(behind, "guarding"))
		if WARD_ALLIES:
			# (WARD_ALLIES: “You and Allies within Ward Circle take 30% less damage.”)
			lines.append("of Warding: leaves a ward circle for %s s; you and your allies inside take %s less damage." % [_num(guard["wardTime"]), _pct(r["ward"] * 100.0)])
		else:
			lines.append("of Warding: leaves a ward circle for %s s; inside, you take %s less damage." % [_num(guard["wardTime"]), _pct(r["ward"] * 100.0)])
	# THE CITY'S WORDS BEHIND (Version 23.8)
	if has.call(behind, "pulling"):
		r["vortex"] = float(D["pull"]["vortex"]) * rk.call(behind, "pulling")
		lines.append("of the Vortex: leaves a vortex for %s s that keeps drawing enemies in to the middle." % _num(roundf(r["vortex"] * 10.0) / 10.0))
	if has.call(behind, "splitting"):
		var SP: Dictionary = C["split"]
		var k: float = rk.call(behind, "splitting")
		r["shards"] = minf(float(SP["shardMost"]) * k, float(SP["shardShare"]) * k + 0.001 * grows_by.call(behind, "splitting"))
		lines.append("of Shards: at the end, %d shards of %s fly out in every direction." % [int(SP["shards"]), _pct(r["shards"] * 100.0)])
	if has.call(behind, "hexing"):
		var HX: Dictionary = C["hex"]
		var k: float = rk.call(behind, "hexing")
		r["hex_circle"] = minf(float(HX["weakest"]), float(HX["weaker"]) * k + 0.001 * grows_by.call(behind, "hexing"))
		lines.append("of Hexes: leaves a hex circle for %s s; enemies inside deal %s less damage." % [_num(HX["circle"]), _pct(r["hex_circle"] * 100.0)])
	if has.call(behind, "stilling"):
		var SL: Dictionary = C["still"]
		var k: float = rk.call(behind, "stilling")
		r["bubble"] = minf(float(SL["crawlMost"]), float(SL["crawl"]) * k + 0.001 * grows_by.call(behind, "stilling"))
		if STILL_ACTIONS:
			# (STILL_ACTIONS: “Enemies within Time Bubble have 60% reduced action speed.”; their shots by BUBBLE_SHOTS_FLY)
			lines.append("of Stillness: leaves a Time Bubble for %s s; enemies inside have %s reduced action speed%s." % [_num(SL["bubble"]), _pct(r["bubble"] * 100.0), "" if BUBBLE_SHOTS_FLY else ", and enemy shots inside fly as much slower"])
		else:
			lines.append("of Stillness: leaves a bubble for %s s where enemies and enemy shots are %s slower." % [_num(SL["bubble"]), _pct(r["bubble"] * 100.0)])
	if has.call(behind, "binding"):
		var BD: Dictionary = C["bind"]
		var k: float = rk.call(behind, "binding")
		r["snare"] = minf(float(BD["snareMost"]) * k, float(BD["snareSecs"]) * k + 0.004 * grows_by.call(behind, "binding"))
		lines.append("of the Snare: leaves a snare; the next enemy to step in is held in place for %s s." % _num(roundf(r["snare"] * 10.0) / 10.0))
	# ----- THE LAST WORDS, behind -----
	if has.call(behind, "piercing"):
		var PI_: Dictionary = LW["pierce"]
		r["lance"] = minf(float(PI_["lanceMost"]), float(PI_["lance"]) + 0.002 * grows_by.call(behind, "piercing"))
		lines.append("of the Lance: 0.5 seconds later, a lance of light strikes along the attack's path for %s of a hit." % _pct(r["lance"] * 100.0))
	if has.call(behind, "bleeding"):
		var BL: Dictionary = LW["bleed"]
		if THORNS_BLEED:
			# (THORNS_BLEED: “Thorns: Enemies within Thorns are Bleeding.”, with Bleeding's own figure)
			r["thorns"] = minf(float(BL["dpsMost"]), float(BL["dps"]) + 0.001 * grows_by.call(behind, "bleeding"))
			lines.append("of Thorns: leaves Thorns for %s s; enemies within Thorns are Bleeding, %s of the hit a second, %s more while moving." % [_num(BL["thornLife"]), _pct(r["thorns"] * 100.0), _pct((float(BL["moving"]) - 1.0) * 100.0)])
		else:
			r["thorns"] = minf(float(BL["thornsMost"]), float(BL["thorns"]) + 0.001 * grows_by.call(behind, "bleeding"))
			lines.append("of Thorns: leaves thorns for %s s that cut every enemy walking in for %s of a hit a second, and make the enemy bleed." % [_num(BL["thornLife"]), _pct(r["thorns"] * 100.0)])
	if has.call(behind, "reaping"):
		var RP: Dictionary = LW["reap"]
		r["spirit"] = minf(float(RP["spiritDmgMost"]), float(RP["spiritDmg"]) + 0.001 * grows_by.call(behind, "reaping"))
		lines.append("of Spirits: an enemy killed rises as a spirit that fights for you for %s s, for %s of a hit." % [_num(RP["spiritSecs"]), _pct(r["spirit"] * 100.0)])
	if has.call(behind, "culling"):
		var CU: Dictionary = LW["cull"]
		r["cull_mark"] = minf(float(CU["markMost"]), float(CU["markUnder"]) + 0.0005 * grows_by.call(behind, "culling"))
		lines.append("of the Reaper: leaves a reaper's mark; the first enemy under %s life to step in dies." % _pct(r["cull_mark"] * 100.0))
	if has.call(behind, "surging"):
		var SU: Dictionary = LW["surge"]
		r["dodge_surge"] = minf(float(SU["dodgeMost"]), float(SU["dodge"]) + 0.001 * grows_by.call(behind, "surging"))
		lines.append(("of the Surge: your %s releases a surge for %%s of this attack's hit." % ("swipe and hold" if FreeWords.on() else "dodge")) % _pct(r["dodge_surge"] * 100.0))
	if has.call(behind, "plundering"):
		var PL: Dictionary = LW["plunder"]
		if PLUNDER_PULL:
			# (PLUNDER_PULL: “On kill, enemies drop 25% more gold. Gold flies to you.”)
			r["plunder_burst"] = minf(float(PLUNDER_PULLED["most"]), float(PLUNDER_PULLED["gold"]) + float(PLUNDER_PULLED["grow"]) * grows_by.call(behind, "plundering"))
			lines.append("of Plunder: an enemy killed drops %s more gold, and all of the gold flies to you." % _pct(r["plunder_burst"] * 100.0))
		else:
			r["plunder_burst"] = minf(float(PL["burstMost"]), float(PL["burst"]) + 0.005 * grows_by.call(behind, "plundering"))
			lines.append("of Plunder: an enemy killed bursts with gold that flies to you, %s more." % _pct(r["plunder_burst"] * 100.0))
	if has.call(behind, "greed"):
		r["greed_item"] = float(GREED["item"])
		lines.append("of Greed: an enemy killed sometimes drops an extra item (%d%% chance; an elite, a champion or a boss %d%%)." % [roundi(100.0 * float(GREED["item"])), roundi(100.0 * float(GREED["eliteItem"]))])
	if has.call(behind, "mirroring"):
		var MI: Dictionary = LW["mirroring"]
		if MIRROR_STANDS:
			# (MIRROR_STANDS: “Leaves a Mirror for 6 seconds. Mirror: Repeats your attacks from the Mirror for X% of attack damage.”, X 25)
			r["mirror_leave"] = minf(float(MIRROR_STAND["most"]), float(MIRROR_STAND["share"]) + float(MIRROR_STAND["grow"]) * grows_by.call(behind, "mirroring"))
			lines.append("of Mirrors: leaves a Mirror for %s s; the Mirror repeats every attack you make, for %s." % [_num(MIRROR_STAND["life"]), _pct(r["mirror_leave"] * 100.0)])
		else:
			r["mirror_leave"] = minf(float(MI["leaveMost"]), float(MI["leaveShare"]) + 0.001 * grows_by.call(behind, "mirroring"))
			lines.append("of Mirrors: leaves a mirror where you stood; the mirror repeats your next attack for %s of the damage." % _pct(r["mirror_leave"] * 100.0))
	if has.call(behind, "vast"):
		var V: Dictionary = D["vast"]
		r["vast"] = minf(float(V["splashMost"]), float(V["splash"]) + 0.001 * grows_by.call(behind, "vast"))
		lines.append("of the Expanse: each hit splashes %s of the hit onto every enemy within %sm of the enemy hit." % [_pct(r["vast"] * 100.0), _num(V["splashR"])])
	# (THE WORDS THE PAID HEROES UNLOCK, class_words.gd: Smoking and Charging, in front and behind, with its switch on)
	preload("res://scripts/class_words.gd").resolve(r, front, behind, lines, has, grows_by, load("res://scripts/heroes/combos.gd").said(id))
	# (SIX WORDS OF THE HEROES' OWN, Lurking to Unholy: hero_words.gd)
	preload("res://scripts/hero_words.gd").resolve(r, front, behind, lines, has, grows_by, rk)
	# LASTING and FLEETING, the same wherever they sit (his "Well it makes everything connected to lasting last longer")
	var last_front: bool = has.call(front, "lasting")
	if last_front or has.call(behind, "lasting"):
		var LA: Dictionary = D["lasting"]
		var longer := minf(float(LA["longerMost"]), float(LA["longer"]) + 0.001 * grows_by.call(front if last_front else behind, "lasting"))
		r["last"] *= 1.0 + longer
		lines.append("%s: everything the attack makes and gives lasts %s longer; poison and burning as hard, for longer." % ["Lasting" if last_front else "of Ages", _pct(longer * 100.0)])
	if has.call(front, "fleeting") or has.call(behind, "fleeting"):
		var FL: Dictionary = D["fleeting"]
		r["last"] *= 1.0 - float(FL["shorter"])
		r["pace"] /= 1.0 - float(FL["shorter"])
		r["boost"] *= 1.0 + float(FL["stronger"])
		lines.append("%s: effects of the attack are %s shorter and deal the same damage in the shorter time; Buffs are %s stronger." % ["Fleeting" if has.call(front, "fleeting") else "of Moments", _pct(float(FL["shorter"]) * 100.0), _pct(float(FL["stronger"]) * 100.0)])
	# (an element behind: it passes through, and hits softer; BEHIND_PLAIN: it does not pass through, and is as soft as BEHIND_SOFT)
	if softer:
		dmg_mult *= BEHIND_SOFT if BEHIND_PLAIN else 0.7

	# ----- WORDMELDING: each melded word's twist, in front and behind (game/melds.ts, melds8.ts) -----
	var T: Dictionary = D["melds"]["tune"]
	var E: Dictionary = D["melds"]["eightTune"]
	for meld_f in melds_f:
		var said := ""
		match meld_f:
			"eruption":
				said = "the blast leaves a pool of molten ground that burns for %s of the hit a second." % _pct(float(T["eruption"]["poolDps"]) * 100.0)
				# (ERUPTION_SWAP: the Story chat's line, with the design's numbers)
				if ERUPTION_SWAP:
					said = "every %s attack erupts for %s of attack damage to nearby enemies." % [_nth(int(TEN_TUNE["eruptionEvery"])), _pct(float(T["eruption"]["blast"]) * 100.0)]
			"avalanche":
				said = "shoves enemies %sm back; an enemy stopped by a wall or another enemy is frozen." % _num(T["avalanche"]["shove"])
				# (AVALANCHE_REACH: on a melee attack, no farther than the swing reaches)
				if fault_on("avalanche") and str(def["kind"]) == "melee":
					said = "shoves enemies up to %sm back, no farther than the swing reaches; an enemy stopped by a wall or another enemy is frozen." % _num(T["avalanche"]["shove"])
			"thunder":
				# (THUNDER_SWAP: all of Power and Lightning in front, and every 4th attack a Thunderclap round him: melds.gd used)
				if THUNDER_SWAP:
					said = "every %s attack releases a Thunderclap around you for %s of attack damage." % [_nth(int(TEN_TUNE["thunderEvery"])), _pct(float(T["thunder"]["clap"]) * 100.0)]
				else:
					# (one big bolt instead of arcs, and it stuns; SHOCK: instead of Shock)
					r["arcs"] = 0
					r["arc_dmg"] = 0.0
					r.erase("shock")
					if WORDS_ADD:
						front_more += float(T["thunder"]["bolt"]) * 100.0
					else:
						dmg_mult *= 1.0 + float(T["thunder"]["bolt"])
					r["stun"] = maxf(r["stun"], float(T["thunder"]["stun"]))
					said = "one bolt %s harder instead of %s; the bolt stuns for %s s." % [_pct(float(T["thunder"]["bolt"]) * 100.0), "Shock" if SHOCK else "arcs", _num(T["thunder"]["stun"])]
			"blight":
				said = "the hit is not weakened, and the poison bites up to %s harder as the enemy's life runs out." % _pct((float(T["blight"]["most"]) - 1.0) * 100.0)
				# (POISON_KIND: with no softer hit left to Poison, the phrase says nothing)
				if POISON_KIND and POISON_HIT >= 0.0:
					said = "the poison bites up to %s harder as the enemy's life runs out." % _pct((float(T["blight"]["most"]) - 1.0) * 100.0)
			"scald":
				said = "chilling a burning enemy, or burning a chilled enemy, deals %s of the hit as extra damage." % _pct(float(T["scald"]["crack"]) * 100.0)
			"wildfire":
				said = "Shock's bolts set every enemy hit on fire." if SHOCK else "arcs set every enemy hit on fire."
			"fumes":
				said = "an enemy both burning and poisoned gives off a toxic cloud."
				# (FUMES_FEED: the Story chat's line, with the design's number)
				if FUMES_FEED:
					said = "Burning enemies take %s increased poison damage. Poisoned enemies take %s increased fire damage." % [_pct(float(TEN_TUNE["fumesFeed"]) * 100.0), _pct(float(TEN_TUNE["fumesFeed"]) * 100.0)]
			"hailstorm":
				said = "Shock's bolts chill every enemy struck; a frozen enemy passes the bolt on." if SHOCK else "arcs chill every enemy struck; a frozen enemy passes the arc on."
			"frostbite":
				said = "a chilled enemy loses %s of the hit a second, a frozen enemy %s." % [_pct(float(T["frostbite"]["bite"]) * 100.0), _pct(float(T["frostbite"]["bite"]) * 200.0)]
			"contagion":
				said = "every enemy struck by Shock's bolts is poisoned." if SHOCK else "every enemy struck by the arcs is poisoned."
			# (VOLATILE'S MELDS: what Volatile in front does, and more)
			"demolition":
				said = "explosions are %s bigger; an elite or a boss explodes once at 50%% life." % _pct((float(T["demolition"]["bigger"]) - 1.0) * 100.0)
			"powderkeg":
				said = "a burning enemy killed explodes for 50% more damage, and the blast sets nearby enemies burning."
			"shatter":
				said = "a frozen enemy killed bursts into shards that hit nearby enemies for %s of the dead enemy's life." % _pct(float(T["shatter"]["share"]) * 100.0)
			"chainreaction":
				said = "an exploding enemy sends arcs to the %s nearest enemies; enemies the arcs kill explode too." % _num(T["chainreaction"]["arcs"])
			"rupture":
				said = "a poisoned enemy killed bursts, splashing the poison on nearby enemies."
			# (THE EIGHT ACROSS THE GROUPS)
			"siphon":
				said = "your poison heals you %s of the poison's damage." % _pct(float(E["siphon"]["heal"]) * 100.0)
			"cauterize":
				said = "killing a burning enemy heals you %s of your life." % _pct(float(E["cauterize"]["heal"]) * 100.0)
			"forking":
				said = "every hit arcs to the nearest other enemy within %sm for %s of the hit." % [_num(E["forking"]["reach"]), _pct(float(E["forking"]["share"]) * 100.0)]
			"shiver":
				said = "a critical hit freezes the target for %s s." % _num(E["shiver"]["secs"])
			"sunder":
				said = "a stunned enemy takes %s more damage from every hit." % _pct(float(E["sunder"]["more"]) * 100.0)
			"fervor":
				said = "each kill burns %s hotter for %s s, up to %s at once." % [_pct(float(E["fervor"]["burn"]) * 100.0), _num(E["fervor"]["secs"]), _num(E["fervor"]["most"])]
			"rimeward":
				said = "blocking a hit chills the attacker by %s for %s s." % [_pct(float(E["rimeward"]["slow"]) * 100.0), _num(E["rimeward"]["secs"])]
			"implode":
				said = "drags enemies within %sm together, then bursts among the enemies for %s of the hit." % [_num(E["implode"]["reach"]), _pct(float(E["implode"]["share"]) * 100.0)]
		if said != "":
			lines.append("%s: %s" % [word(meld_f)["name"], said])
	for meld_b in melds_b:
		var B: float = E["behind"]
		var said := ""
		# (a line of one of its words that its twist does in another way)
		var drop := func(start: String) -> void:
			for k in lines.size():
				if str(lines[k]).begins_with(start):
					lines.remove_at(k)
					return
		match meld_b:
			"eruption":
				said = "each hit builds heat; at %s, the next hit erupts for %s." % [_num(T["eruption"]["heat"]), _pct(float(T["eruption"]["blast"]) * 100.0)]
				# (ERUPTION_SWAP: the Story chat's line, with the design's number)
				if ERUPTION_SWAP:
					said = "Burn from this Burning Ground deals %s increased damage." % _pct(float(TEN_TUNE["eruptionBurn"]) * 100.0)
			"avalanche":
				said = "every hit on a chilled enemy, %s harder." % _pct(float(T["avalanche"]["chilled"]) * 100.0)
			"thunder":
				said = "every %s hits, a thunderclap bursts around you for %s." % [_num(T["thunder"]["every"]), _pct(float(T["thunder"]["clap"]) * 100.0)]
				# (THUNDER_SWAP: the Story chat's line)
				if THUNDER_SWAP:
					said = "Shock bolts apply Stagger."
			"blight":
				said = "a poisoned enemy takes %s more damage from everything." % _pct(float(T["blight"]["more"]) * 100.0)
			"scald":
				# (fire meeting ice on the ground: steam, in place of either)
				drop.call("of Flame:")
				var a: float = grows_by.call(behind, "fire")
				# (the two grounds lie under it, as each word's own does in a meld: `with`, wakes.gd add_ground)
				var under: Array = [r["zone"], _part_ground("frost", rk.call(behind, "frost"), grows_by.call(behind, "frost"))] if GROUND_STATES else []
				for g in under:
					g["dur"] = float(T["scald"].get("grounds", 4.0))
				r["zone"] = {"kind": "steam", "element": "fire", "dps": float(T["scald"]["steamDps"]) + 0.004 * a, "slow": float(T["scald"]["slow"]), "dur": float(T["scald"]["dur"]), "with": under}
				said = "fire meets ice and leaves steam that hurts and slows by %s, and hides you while you stand inside." % _pct(float(T["scald"]["slow"]) * 100.0)
			"wildfire":
				# (its Shocked Ground beside the burning one)
				if GROUND_STATES and SHOCK and r["zone"] != null and str(r["zone"]["kind"]) == "burn":
					var g := _part_ground("lightning", rk.call(behind, "lightning"), grows_by.call(behind, "lightning"))
					g["dur"] = float(T["wildfire"].get("shockedSecs", 4.0))
					r["zone"]["with"] = [g]
				said = "the burning ground throws sparks at enemies within %sm." % _num(T["wildfire"]["reach"])
			"fumes":
				said = "the poison cloud explodes when a burning enemy steps in."
			"hailstorm":
				# (a storm of ice: the storm, slowing, in place of the ice)
				drop.call("of Frost:")
				var a: float = grows_by.call(behind, "lightning")
				r["zone"] = {"kind": "storm", "element": "lightning", "dps": (30.0 + 0.6 * a) / 100.0, "slow": float(T["hailstorm"]["slow"]), "dur": 4.0,
					"with": [_part_ground("frost", rk.call(behind, "frost"), grows_by.call(behind, "frost"))] if GROUND_STATES else []}
				said = "a storm of ice that strikes and slows by %s." % _pct(float(T["hailstorm"]["slow"]) * 100.0)
			"frostbite":
				said = "the ice on the ground poisons enemies on touch."
			"contagion":
				said = "the poison cloud shocks every enemy inside."
			# (VOLATILE'S MELDS: what Volatile behind leaves, its rune, does more)
			"demolition":
				said = "one huge rune, %s harder and %s wider, slow to go off." % [_pct((float(T["demolition"]["runeHard"]) - 1.0) * 100.0), _pct((float(T["demolition"]["runeWide"]) - 1.0) * 100.0)]
				# (DEMOLITION_RUNES: the Story chat's line, with the design's number)
				if DEMOLITION_RUNES:
					said = "Volatile Rune has %s increased AOE and damage." % _pct((float(TEN_TUNE["demolitionHard"]) - 1.0) * 100.0)
			"powderkeg":
				said = "the rune leaves burning ground on going off."
			"shatter":
				said = "the rune freezes nearby enemies, then bursts."
			"chainreaction":
				said = "your runes are linked: a rune going off sets off the rest."
			"rupture":
				said = "the rune bursts into a poison cloud."
			# (THE EIGHT ACROSS THE GROUPS, behind: the same twist, `behind` as strong)
			"siphon":
				said = "your poison heals you %s of the poison's damage." % _pct(float(E["siphon"]["heal"]) * B * 100.0)
			"cauterize":
				said = "killing a burning enemy heals you %s of your life." % _pct(float(E["cauterize"]["heal"]) * B * 100.0)
			"forking":
				said = "every hit arcs to another enemy nearby for %s of the hit." % _pct(float(E["forking"]["share"]) * B * 100.0)
			"shiver":
				said = "a critical hit freezes the target for %s s." % _num(float(E["shiver"]["secs"]) * B)
			"sunder":
				said = "a stunned enemy takes %s more damage." % _pct(float(E["sunder"]["more"]) * B * 100.0)
			"fervor":
				said = "each kill burns %s hotter for a few seconds." % _pct(float(E["fervor"]["burn"]) * B * 100.0)
			"rimeward":
				said = "blocking a hit chills the attacker by %s." % _pct(float(E["rimeward"]["slow"]) * B * 100.0)
			"implode":
				said = "drags nearby enemies together, then bursts among the enemies for %s of the hit." % _pct(float(E["implode"]["share"]) * B * 100.0)
		if said != "":
			lines.append("%s: %s" % [word(meld_b)["behind"], said])

	# (THE 52 DESIGNED MELDS AND THE 11 LEVEL 2 RUNES: what each makes of the move's numbers, melds52.gd)
	# (ATTACK_SPEED: only with the switch on is it there, so that with it off every move is as it was to the byte)
	if ATTACK_SPEED:
		r["act_k"] = act
	var loc52 := {"dmg_mult": dmg_mult, "size": size, "cooldown": cooldown, "rate": rate, "waits": waits, "mana": mana, "by_mana": by_mana, "action_speed": ACTION_SPEED}
	Melds52.resolve(r, loc52, front, behind, lines)
	# (THE CLASS MELDS, class_melds.gd: each one's own line, its twist at work in the fight: class_melds_rules.gd)
	preload("res://scripts/class_melds.gd").resolve(r, lines)
	# (THE MELDS OF THE SIX WORDS AND FINISHER: hero_melds.gd)
	load("res://scripts/hero_melds.gd").resolve(r, lines)
	# (HEAVY_STAGGER: Bedrock's and Daze's share of the Stagger carried as its stretch, not in the stun asked: monster.gd rare_stagger;
	# Daze's the wait before another half as long too)
	# (TWO MELDS ON ONE SIDE: Bedrock and Daze both in front, each one's share carried, one after the other)
	for mm in ["bedrock", "daze"]:
		if not HEAVY_STAGGER or not melds_f.has(mm):
			continue
		var kk: float = float(Melds52.T()["tune"][mm]["stun"])
		r["stun"] = float(r["stun"]) / kk
		r["stagger_k"] = float(r.get("stagger_k", 1.0)) * kk
		if mm == "daze":
			r["stagger_short"] = true
	mana = loc52["mana"]
	dmg_mult = loc52["dmg_mult"]
	size = loc52["size"]
	cooldown = loc52["cooldown"]
	rate = loc52["rate"]
	# (LASTING and FLEETING on what it leaves and the boosts it gives: its ground longer or shorter, Fleeting's as much in all; the
	# boosts Fleeting's stronger)
	if r["zone"] != null:
		var z: Dictionary = r["zone"]
		r["zone"] = {"kind": z["kind"], "element": z["element"], "dps": float(z["dps"]) * r["pace"], "slow": z["slow"], "dur": float(z["dur"]) * r["last"]}
		# (a meld of two elements: the other grounds it leaves with it)
		if not (z.get("with", []) as Array).is_empty():
			r["zone"]["with"] = z["with"].map(func(g): return {"kind": g["kind"], "element": g["element"], "dps": float(g["dps"]) * r["pace"], "slow": g["slow"], "dur": float(g["dur"]) * r["last"]})
		# (GROUND_STATES: what the ground did a second before, with it)
		if z.has("was"):
			r["zone"]["was"] = float(z["was"]) * r["pace"]
	r["might"] *= r["boost"]
	r["haste"] *= r["boost"]
	r["shield"] *= r["boost"]

	if phys_only:
		# (POWER_PHYS: the words in front as two sums. `front_more` is the sum for a blow that is not physical: the best of the
		# other damage words' bonuses, Heavy, Precise, Thunder's bolt, Power left out. A physical blow's has the better of Power's and
		# that best in its place, so that a physical blow is exactly as it was. The move's share is its own kind's; `power_k`, the
		# one over the other, is for the blows beside it that are not of its kind: hero.gd hit_monster, avg_hit)
		var more_phys: float = front_more + maxf(0.0, power_hit - word_hit)
		r["power_k"] = (1.0 + more_phys / 100.0) / (1.0 + front_more / 100.0)
		dmg_mult *= 1.0 + (more_phys if element == "phys" else front_more) / 100.0
		if r.has("rage"):
			r["rage_over"] = 1.0 + (more_phys if element == "phys" else front_more) / 100.0
		r["front_k"] = 1.0 + (more_phys if element == "phys" else front_more) / 100.0
	else:
		r["front_k"] = 1.0 + front_more / 100.0
		dmg_mult *= 1.0 + front_more / 100.0
		# (FRENZY_ON_HIT: Frenzied in front's bonus is “increased” damage, one more of the words' bonuses in front, so it is added to
		# their sum: at the hit, 1 + rage x hurt over this; hero.gd rage_k)
		if r.has("rage"):
			r["rage_over"] = 1.0 + front_more / 100.0 if WORDS_ADD else 1.0
	r["dmg_mult"] = dmg_mult
	# (WHAT ITS WORDS MAKE OF ITS HITS, over the move with none in it: what else it sets off grows with them too, hero.gd side)
	r["word_k"] = dmg_mult / dmg_bare if dmg_bare > 0.0 else 1.0
	r["size"] = size
	r["rate"] = rate
	r["cooldown"] = cooldown
	r["mana"] = floori(mana + 0.5)
	# (its mana before it is made a whole number: check_action_speed.gd holds its share by it; nothing in the fight reads it)
	r["mana_exact"] = mana
	r["proj_speed"] = proj_speed
	return r
