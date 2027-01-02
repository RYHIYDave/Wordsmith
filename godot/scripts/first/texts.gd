## WHAT THE CARDS SAY WHILE THE HEROES DRAWN NEW ARE ON (first.gd `on`, each hero by his name), where a move of theirs is another than it was, or reaches as far as their weapon is drawn now: by the id of the move, the talent, the
## unique. Everything not here says what it said. Asked by cards_true.gd (moves, talents), free_roll_words.gd and unique_texts.gd (uniques). The numbers stand in first/thrower.gd, first/axe_cyclone.gd and
## tools/first/warrior_lists.ts (reach).
extends RefCounted

const First := preload("res://scripts/first/first.gd")
const MOVES := {
	"ranger": {
		"trap": "Swipe and hold: draw your bow and aim. Let go: one heavy arrow, 12m far. The arrow hits 1 enemy for 200% of your TAP's damage, 3 enemies for 300%, or, fully drawn, every enemy on the way for 500%, and knocks enemies back. You stand still while you draw.",
	},
	"warrior": {
		"whirl": "Spin once, hitting every enemy within 2m for 210% damage.",
		"whirlwind": "HOLD to spin for 2.4 seconds, hitting every enemy within 2m every 0.3 seconds for 83% damage. You pass through enemies.",
		"cleave": "TAP: 2 chops, then a throw. Each chop hits every enemy in a wide arc in front of you for 135% damage. The throw sends your axe 3m out and back to your hand, hitting every enemy in the axe's way once for 135% damage.",
		"axethrow": "Throw your axe at a spot up to 6m away for 120% damage. The axe spins at the spot for 1.2 seconds, hitting every enemy within 1.5m for 30% damage every 0.3 seconds. Then the axe returns to you and hits enemies in the axe's way again for 120% damage.",
		"smash": "Swing the maul at the nearest enemy up to 2.2m in front of you for 188% damage. Applies Stagger. A second Smash soon after stuns.",
		"quake": "Spin, then bring the maul down 1.7m ahead of you: enemies within 2m of the maul take 130% damage and are stunned for 0.6 seconds.",
	},
	"tinkerer": {
		"blastjump": "Swipe and hold: you walk and sweep a laser. The laser locks onto each enemy on touch, up to 8 locks: 1 on a small enemy, up to 3 on a big enemy, all 8 on a boss. Let go: a clockwork dragon flies at each lock and blows up within 1.2m for 36% of your TAP's damage. The first dragon to bite an enemy deals 150% instead. Each dragon pushes you back 0.2m. Your Golem sends a small dragon at each lock too, for 50% of the blast. No locks: 1 dragon straight ahead.",
	},
}
const TALENTS := {
	"warrior": {
		"battleaxe": "Weapon. Every weapon you find is a Battle Axe. TAP: Cleave, 2 chops and a throw. HOLD: Axe Throw; the axe spins at the spot, then returns to you. SWIPE AND HOLD: Axe Cyclone.",
		"gswhirlwind": "Whirl becomes Whirlwind: spin for 2.4 seconds, hitting all enemies within 2m every 0.3 seconds for 83% damage.",
		"twinaxes": "Axe Throw becomes Twin Axes: 2 axes fly to the spot and circle each other, hitting every enemy within 2.4m. Each axe deals 78% damage in flight, and 20% damage every 0.3 seconds while spinning.",
		"bigskewer": "Your Lunge carries the first enemy hit on your sword to where you stop, then pulls free: the carried enemy takes 150% more damage, and enemies within 1.5m take 150% damage. Does not carry Bosses.",
		"headlong": "Each kill reduces Axe Cyclone's cooldown by 1 second.",
	},
	"spellslinger": {
		"sssixth": "Your last shot before you reload deals 300% damage instead of 200%.",
	},
}
const UNIQUES := {
	"warrior": {
		"gyre": ["Axe Throw's axe spins at the spot for {gyre.secs|s} seconds, then returns to you.", "Up to {gyre.most|n} axes spin at once; a new throw calls the oldest axe back."],
		"widowfall": ["As you catch the axes of Axe Cyclone, you Cleave all around you, and every enemy hit Bleeds.", "With Headlong, each kill brings your next Axe Cyclone 1 second closer."],
	},
}
## What a move of one of the six (heroes/six.gd OF) is now: what is another in its line of that table.
const SKILLS := {
	"cleric": {
		"clswing": {"desc": "Three blows in turn: the flail in a wide arc up to 2.6m for 110% damage, your shield up to 1.6m ahead for 90% damage, slowing enemies by 30%, then the flail once all the way around you, hitting every enemy within 2.7m for 170% damage. Each blow takes you a step forward. Nothing can push you out of a blow."},
	},
	"spellslinger": {
		"ssshot": {"desc": "Shoot one enemy for 80% damage. Your 6th shot fires both wands for 200% damage. Then you reload for 1.5 seconds, and a ring bursts within 2.5m for 90% damage."},
		"ssdance": {"dmg": 0.36, "desc": "Hold up to 3 seconds: you dance where your thumb leads and fire 10 shots a second at enemies within 6m, for 36% damage each. Nothing can grab or push you. You end reloaded."},
	},
}


static func move(id: String) -> String:
	for c in MOVES:
		if MOVES[c].has(id) and First.on(c):
			return MOVES[c][id]
	return ""


static func talent(cls: String, id: String) -> String:
	return str(TALENTS.get(cls, {}).get(id, "")) if First.on(cls) else ""


static func unique(id: String) -> Array:
	for c in UNIQUES:
		if UNIQUES[c].has(id) and First.on(c):
			return UNIQUES[c][id]
	return []


static func skill(cls: String, id: String) -> Dictionary:
	return SKILLS.get(cls, {}).get(id, {}) if First.on(cls) else {}
