## THE CARDS TELL THE TRUTH: a move's card and a talent's card say the numbers the game gives, as they were measured in the running
## game (check_cards_true.gd, `--only=cardstrue`). Only the words change, never what a move does. MOVES and TALENTS hold the texts
## that change, by id; a card not in them was right and is as it was. Read where a card is written: words.gd resolve (a move's
## first line), talents_page.gd (a talent's).
##   "X% damage" is a share of a hit of his weapon, his attribute's bonus and his gear's on it: what words.gd EVEN makes of a move's
##   share is IN the number (Strike, 100% x 1.5: 150%). "X% of attack damage" is a share of the attack that did it. "X% of weapon
##   damage" is a share of a hit of his weapon with no attribute on it (hero.gd talent_hit).
## BEHIND ITS SWITCH, OFF till the owner has seen the table: `--cardstrue=1` for a run.
extends RefCounted

const Aimed := preload("res://scripts/aimed.gd")
const BigTalents := preload("res://scripts/big_talents.gd")

## (THE TALENTS DO WHAT THEIR CARDS SAY, its switch off: where the game is mended the first card is the true one again)
const TT := preload("res://scripts/talents_true.gd")

static var CARDS_TRUE := false

const MOVES := {
	"strike": "Hit one enemy in front of you for 150% damage.",
	"whirl": "Spin once, hitting every enemy within 2m for 210% damage.",
	"whirlwind": "HOLD to spin for 2.4 seconds, hitting every enemy within 2m every 0.3 seconds for 83% damage. You pass through enemies.",
	"leap": "Dive at a spot up to 6m away. You cannot be hurt while diving. The landing hits enemies within 1.6m of a spot 1m ahead of you for 50% damage.",
	"cleave": "Hit every enemy in a wide arc in front of you for 135% damage.",
	"axethrow": "Throw your axe up to 6m for 120% damage. The axe pierces enemies, then returns to you and hits the enemies again for 120% damage.",
	"chop": "Leap at a spot up to 6m away. You cannot be hurt while leaping. The landing hits enemies within 1.6m of a spot 1.5m ahead of you for 135% damage.",
	"smash": "Bring the maul down in front of you for 188% damage. Applies Stagger. A second Smash soon after stuns.",
	"quake": "Spin, then bring the maul down 1.4m ahead of you: enemies within 2m of the maul take 130% damage and are stunned for 0.6 seconds.",
	"charge": "Charge at a spot up to 6m away, hitting every enemy in your way for 60% damage. Where you stop, enemies right in front of you are hit again for 60% damage. You cannot be hurt while charging.",
	"shot": "Shoot an arrow at one enemy for 130% damage.",
	"volley": "24 arrows rain within 2.2m of where you aim for 2.4 seconds. Each arrow hits enemies within 0.8m for 70% damage.",
	"snipe": "HOLD to draw for up to 1.5 seconds, then release: an arrow that pierces all enemies and knocks enemies back. Deals 72% to 312% damage. A longer draw makes the arrow hit harder, fly faster and strike a wider path.",
	"wave": "Swing the staff: a wave of force that pierces every enemy on the way for 140% damage.",
	"orb": "An Orb appears where you aim and sends out a wave of force every 1 second for 5 seconds, hitting enemies within 2.2m for 81% damage. Up to 2 Orbs at once.",
	"hellbolt": "Hurl a bolt of hellfire at one enemy for 131% damage. The enemy also takes 50% of the bolt's damage per second for 4 seconds.",
	"curse": "Throw chains of smoke up to 9m. Every enemy within 3.5m of the chains takes 30% damage and is Cursed. Curse: Take 40% of attack damage per second for 6 seconds. When a Cursed enemy dies, the enemy's burns spread to nearby enemies.",
	"rake": "Sweep both claws through every enemy in a wide arc up to 2.6m in front of you for 204% damage. Enemies hit are Cursed and take 50% of the rake's damage per second for 4 seconds.",
	"damning": "Every enemy within 6m takes 80% damage, is knocked back 2.4m and Staggered. Every burn on a Cursed or Burning enemy deals 150% of the burn's remaining damage at once. Within 4m you deal 20% more damage.",
	"demonstep": "Tear along the ground as smoke up to 6m. Enemies you pass through take 120% damage and are Cursed. Where you stop, burst within 2.4m for 120% damage, stun enemies for 0.5 seconds and leave Burning Ground for 3 seconds.",
	"vialtoss": "Throw a bomb up to 6.5m. The bomb explodes on landing, hitting enemies within 1.1m for 129% damage.",
	"golem": "Whistle your Golem out: the Golem follows you and shoots a cannon at enemies for 144% damage. Whistle again and HOLD to charge the Golem's big shot, up to 384% damage after 1 second; release to fire.",
	"contraption": "Set down a mortar up to 6m away that throws bombs at nearby enemies for 55% damage, or Energy Bolts for 66% damage. Up to 3 at once.",
	"vpunch": "TAP: punches in a combo of 3 hits. 1st: Jab, 120% damage. 2nd: Cross, 200% damage. 3rd: Hook, 220% damage. Right after a kick: Spinning Elbow, 240% damage.",
	"vkick": "HOLD: kicks in a combo of 3 hits. 1st: Round Kick, 200% damage. 2nd: Push Kick, 160% damage. 3rd: Spinning Kick, 300% damage.",
	"vjump": "SWIPE: a dodging jump. You cannot be hurt in the air. The jump lands for 100% damage within 1.6m. After a punch, SWIPE is a flying blow: Flying Hammerfist, 320% damage. After a kick: Flying Knee, 440% damage.",
}
const TALENTS := {
	"warrior": {
		"greatsword": "Weapon. Every weapon you find is a Greatsword. TAP: Strike. HOLD: Whirl, one spin for 210% damage. SWIPE: Lunge.",
		"gswhirlwind": "Whirl becomes Whirlwind: spin for 2.4 seconds, hitting all enemies within 2m every 0.3 seconds for 83% damage.",
		"twinaxes": "Axe Throw becomes Twin Axes: throws 2 axes, 1 axe to each side of your aim, for 78% damage each.",
		"tremors": "Earthquake becomes Tremors: the ground shakes 3 times, 0.35 seconds apart, each 0.6m wider, for 130%, 78% and 46% damage.",
	},
	"ranger": {
		"snipe": "Volley becomes Snipe: HOLD to draw, up to 1.5 seconds. Snipe pierces all enemies and knocks enemies back. Deals 72% to 312% damage, the longer you draw. Fully drawn: 230% wider, 70% faster, knocks back 1.4m.",
		"splitshot": "An arrow that kills splits into 3 arrows that fly on 6m for 100% of attack damage.",
	},
	"mage": {
		"kindling": "Fire hits leave Burning Ground for 2 seconds. Burning Ground: Enemies within Burning Ground take 30% of your weapon's damage as fire damage per second, until 3 seconds after leaving.",
		"flamewarp": "Warp leaves Burning Ground along the path for 3 seconds. Burning Ground: Enemies within Burning Ground take 40% of your weapon's damage as fire damage per second, until 3 seconds after leaving.",
		"charged": "Moving builds a charge, full after 6m. When full, your next hit releases a bolt for 120% of your weapon's damage as lightning damage that arcs between up to 5 enemies within 3.5m, and applies Shock.",
		"stormwarp": "After a Warp, lightning strikes up to 4 enemies within 3.5m for 100% of your weapon's damage as lightning damage, and applies Shock.",
		"overload": "On death, Shocked enemies pass Shock to the 3 nearest enemies within 4m, and deal 50% of your weapon's damage as lightning damage to all 3.",
		"stormcaller": "Every 2 seconds, lightning strikes the nearest enemy within 5m for 80% of your weapon's damage as lightning damage, and applies Shock.",
		"aura": "TAP yourself: an Aura within 3.2m for 6 seconds. 10 second cooldown. Pick an element. Fire: enemies take 30% of your weapon's damage as fire damage per second. Lightning: every 0.8 seconds, a bolt hits each enemy for 45% of your weapon's damage. Frost: gain a Barrier of 25% of your maximum life; enemies are slowed by 50%.",
	},
	"warlock": {
		"hellwave": "Every 2nd Claw Rake sends a wave of hellfire 5m ahead, through all enemies, for 120% of Claw Rake's damage.",
		"damnedsouls": "In Demon Form, each kill raises a burning soul that flies at the nearest enemy within 6m, and applies Curse and Burn 25% harder than Claw Rake.",
		"hexchain": "A Hellfire Bolt that hits a Cursed enemy leaps to the next Cursed enemy within 4m, up to 3 times, for 100% of attack damage each, and Burns each.",
		"pyre": "On death, Cursed enemies explode within 1.6m for 30% damage, or 96% damage in Demon Form.",
		"blazingarm": "While your Pact is full and you are not in Demon Form, Hellfire Bolt explodes within 1.6m for 25% of attack damage, and Curses and Burns the enemies hit.",
	},
	"tinkerer": {
		"bombsaway": "Landing from Blast Jump sets off a second bomb where you land, for 80% damage.",
		"clustervials": "Bombs burst into 3 small bombs that bounce up to 1.5m and burst for 35% of attack damage each.",
		"contraptions": "TAP becomes Contraption: set down a mortar that attacks nearby enemies. Up to 3 at once. Pick Bombs for 55% damage (grow with Dexterity) or Energy Bolts for 66% damage (grow with Intelligence). Contraption or Coin Toss, not both.",
		"thebigone": "Every 5th bomb, at most every 3 seconds, is 200% wider, knocks enemies back 0.8m and stuns for 1.2 seconds. 50% reduced duration on Elites. Does not affect Bosses.",
		"gunarm": "The Golem's cannon becomes a Tesla Coil that zaps the nearest enemy for 56% damage. HOLD to charge a beam for up to 288% damage.",
		"shrapnel": "The Golem's shots explode within 1.4m for 60% of attack damage.",
		"teslafence": "Every 0.5 seconds, a current strikes enemies on the line between 2 Contraptions up to 7m apart, for 33% damage.",
		"cointoss": "TAP throws 5 gold coins in a fan instead of a bomb, for 58% damage each. Each coin costs 1 gold. Coins deal 100% more damage for every 1,000 gold you carry, up to 200% more. Contraption or Coin Toss, not both.",
	},
	"brawler": {
		"vquickhands": "Your punches have a 25% shorter wind-up. (Quick Hands or Heavy Hands, not both.)",
		"vflurry": "Your third punch is three very fast blows, for 72%, 120% and 132% damage. (Uppercut or Flurry, not both.)",
		"vuppercut": "Your third punch is the Jumping Uppercut, 360% damage: the punch throws the enemy into the air. (Uppercut or Flurry, not both.)",
		"vjumpknee": "Your third kick is the Jumping Knee, 480% damage, the heaviest kick you have. (Leaping Kick or Jumping Knee, not both.)",
		"vcannonkick": "Your push kick (the second kick of a combo) sends the enemy flying like a cannonball: every enemy on the way takes 60% of attack damage and is knocked aside.",
		"vlightningstance": "Every kick that lands arcs lightning to the 2 nearest enemies for 50% of attack damage. (Fire, Lightning or Poison Stance: pick a single stance.)",
		"vthunderknee": "Flying Knee arcs lightning to the 3 nearest enemies within 3.5m of each enemy hit, for 50% of attack damage and Stagger. With Lightning Stance, an enemy your lightning kills arcs the lightning on to the next enemy, up to 4 times.",
	},
}


static func _static_init() -> void:
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--cardstrue="):
			CARDS_TRUE = a == "--cardstrue=1"


## THE TINKERER WITH TURRETS (heroes/tinkerer_turrets.gd, its switch on): her cards are her own, not those above, which are of the bombs
## and the walking Golem. But they were measured by another rule: their 100% is what Strike's card calls 100% and does half as hard
## again (words.gd WARRIOR_MORE). Beside cards that say what a hit gives (Strike: 150%) the same turret is 27%, not 18%: so with both on,
## each "X% damage" of hers is said in this file's rule. A share of a bomb, a shot or a bonus is a share still.
const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")
const TURRET_RULE := 1.5
const Six := preload("res://scripts/heroes/six.gd")
const B6 := preload("res://scripts/heroes/brawler6.gd")
static var _rx: RegEx = null


static func _turret_card(was: String) -> String:
	if _rx == null:
		_rx = RegEx.create_from_string("(\\d+)% damage")
	var out := was
	var found := _rx.search_all(was)
	found.reverse()
	for m in found:
		out = out.substr(0, m.get_start(1)) + str(roundi(float(m.get_string(1)) * TURRET_RULE)) + out.substr(m.get_end(1))
	return out


## Move `id`'s first line: its true one with the switch on, else `was`.
static func move(id: String, was: String) -> String:
	# (THE HEROES FIRST: a move of theirs that is another now: first/texts.gd)
	if load("res://scripts/first/texts.gd").move(id) != "":
		return load("res://scripts/first/texts.gd").move(id)
	# (MUAY THAI: the Brawler's with his new figure)
	if B6.MOVES.has(id) and B6.on():
		return str(B6.MOVES[id])
	# (SWIPE AND HOLD FOR EVERY HERO: a big move's card is its own, true as it stands: aimed.gd install)
	if Aimed.installed.has(id):
		return was
	if not CARDS_TRUE:
		return was
	if TK.TINK_TURRETS and TK.SKILL.has(id):
		return _turret_card(was)
	# (THE SIX NEW HEROES: heroes/six.gd true_card)
	if Six.on() and Six.whose(id) != "":
		return Six.true_card(Six.whose(id), was)
	if TT.TALENTS_TRUE and TT.MOVES.has(id):
		return str(TT.MOVES[id])
	return str(MOVES[id]) if MOVES.has(id) else was


## Talent `id` of `cls`'s card.
static func talent(cls: String, id: String, was: String) -> String:
	if load("res://scripts/first/texts.gd").talent(cls, id) != "":
		return load("res://scripts/first/texts.gd").talent(cls, id)
	if cls == "brawler" and B6.TEXT.has(id) and B6.on():
		return str(B6.TEXT[id])
	# (THE ROLL IS FREE: its cards are his words: free_roll_words.gd)
	if preload("res://scripts/free_roll_words.gd").text(cls, id) != "":
		return preload("res://scripts/free_roll_words.gd").text(cls, id)
	if BigTalents.text(cls, id) != "":
		return BigTalents.text(cls, id)
	# (the one number the mends themselves change: said with CARDS_TRUE off too)
	if TT.TALENTS_TRUE and cls == "mage" and id == "overload":
		return str(TT.TALENTS[cls][id])
	if not CARDS_TRUE:
		return was
	if Six.is_six(cls):
		return Six.true_card(cls, was)
	if cls == "tinkerer" and TK.TINK_TURRETS and TK.TEXT.has(id):
		return _turret_card(was)
	if TT.TALENTS_TRUE and TT.TALENTS.get(cls, {}).has(id):
		return str(TT.TALENTS[cls][id])
	return str(TALENTS[cls][id]) if TALENTS.has(cls) and TALENTS[cls].has(id) else was


## THE GEAR SCREEN'S HIT (hero.gd hit_span): where a move strikes with a share of its own hit, the least and the most of those shares,
## so that a hit of it falls inside what is shown. [1, 1] for every other move, and with the switch off.
static func span(h, i: int) -> Array:
	if not CARDS_TRUE or h == null or h.loadout == null:
		return [1.0, 1.0]
	# (THE TINKERER WITH TURRETS: a turret's landing and its bombs, to the blast as it goes; the Golem's landing, or the Gun Arm's zap, to
	# its big shot, or its beam)
	if TK.TINK_TURRETS and h.cls == "tinkerer":
		match str(h.loadout.id(i)):
			"contraption":
				# (its Flames bite less than its landing; its Energy Bolt's leap is half the bolt)
				var own := str(h.picks.get("contraptions", ""))
				return [float(TK.FLAME["share"]) if own == "flames" else (float(TK.BOLT) * 1.2 * float(TK.LEAP["share"]) if own == "energy" else float(TK.LAND["share"])), float(TK.BLOW["share"])]
			"golem":
				return [float(TK.GOLEM) * 0.36, float(TK.GOLEM) * 1.8] if h.has("gunarm") else [float(TK.GOLEM) * float(TK.PLANT["slam"]), float(TK.GOLEM) * 2.4]
	if Six.SPAN_NEW.get(h.cls, {}).has(h.loadout.id(i)) and load("res://scripts/first/first.gd").on(h.cls):
		return Six.SPAN_NEW[h.cls][h.loadout.id(i)]
	if Six.SPAN.has(h.loadout.id(i)):
		return Six.SPAN[h.loadout.id(i)]
	match str(h.loadout.id(i)):
		"vpunch":
			# (the jab the least; the hook, or the elbow after a kick, or his tree's uppercut the most; a Flurry's first blow a jab's 60%)
			return [0.36 if h.has("vflurry") else 0.6, 1.8 if h.has("vuppercut") else 1.2]
		"vkick":
			return [0.8, 2.4 if h.has("vjumpknee") else 1.5]
		"golem":
			# (its big shot let go at once; charged whole. The Gun Arm: its zap; its beam charged whole)
			return [0.35, 1.8] if h.has("gunarm") else [0.72, 2.4]
		"snipe":
			return [0.6, 2.6]
		"axethrow":
			return [0.65, 0.65] if h.has("twinaxes") else [1.0, 1.0]
		"quake":
			return [0.35, 1.0] if h.has("tremors") else [1.0, 1.0]
		"contraption":
			return [1.2, 1.2] if str(h.picks.get("contraptions", "")) == "energy" else [1.0, 1.0]
		"vialtoss":
			if h.has("cointoss") and h.kit != null and h.kit.has_method("coin_k"):
				var k: float = 0.45 * float(h.kit.coin_k())
				return [k, k]
		"rake", "demonstep":
			return [1.2, 1.2]
		"damning":
			return [1.0, 1.2]
	return [1.0, 1.0]
