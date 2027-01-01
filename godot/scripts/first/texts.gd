## WHAT THE CARDS SAY WHILE THE HEROES DRAWN NEW ARE ON (first.gd ON), where a move of theirs is another than it was, or reaches as far as their weapon is drawn now: by the id of the move, the talent, the
## unique. Everything not here says what it said. Asked by cards_true.gd (moves, talents), free_roll_words.gd and unique_texts.gd (uniques). The numbers stand in first/thrower.gd, first/axe_cyclone.gd and
## tools/first/warrior_lists.ts (reach).
extends RefCounted

const First := preload("res://scripts/first/first.gd")
const MOVES := {
	"whirl": "Spin once, hitting every enemy within 2m for 210% damage.",
	"whirlwind": "HOLD to spin for 2.4 seconds, hitting every enemy within 2m every 0.3 seconds for 83% damage. You pass through enemies.",
	"cleave": "TAP: 2 chops, then a throw. Each chop hits every enemy in a wide arc in front of you for 135% damage. The throw sends your axe 3m out and back to your hand, hitting every enemy in the axe's way once for 135% damage.",
	"axethrow": "Throw your axe at a spot up to 6m away for 120% damage. The axe spins at the spot for 1.2 seconds, hitting every enemy within 1.5m for 30% damage every 0.3 seconds. Then the axe returns to you and hits enemies in the axe's way again for 120% damage.",
	"smash": "Swing the maul at the nearest enemy up to 2.2m in front of you for 188% damage. Applies Stagger. A second Smash soon after stuns.",
	"quake": "Spin, then bring the maul down 1.7m ahead of you: enemies within 2m of the maul take 130% damage and are stunned for 0.6 seconds.",
}
const TALENTS := {
	"warrior": {
		"battleaxe": "Weapon. Every weapon you find is a Battle Axe. TAP: Cleave, 2 chops and a throw. HOLD: Axe Throw; the axe spins at the spot, then returns to you. SWIPE AND HOLD: Axe Cyclone.",
		"gswhirlwind": "Whirl becomes Whirlwind: spin for 2.4 seconds, hitting all enemies within 2m every 0.3 seconds for 83% damage.",
		"twinaxes": "Axe Throw becomes Twin Axes: 2 axes fly to the spot and circle each other, hitting every enemy within 2.4m. Each axe deals 78% damage in flight, and 20% damage every 0.3 seconds while spinning.",
		"bigskewer": "Your Lunge carries the first enemy hit on your sword to where you stop, then pulls free: the carried enemy takes 150% more damage, and enemies within 1.5m take 150% damage. Does not carry Bosses.",
		"headlong": "Each kill reduces Axe Cyclone's cooldown by 1 second.",
	},
}
const UNIQUES := {
	"gyre": ["Axe Throw's axe spins at the spot for {gyre.secs|s} seconds, then returns to you.", "Up to {gyre.most|n} axes spin at once; a new throw calls the oldest axe back."],
	"widowfall": ["As you catch the axes of Axe Cyclone, you Cleave all around you, and every enemy hit Bleeds.", "With Headlong, each kill brings your next Axe Cyclone 1 second closer."],
}


static func move(id: String) -> String:
	return str(MOVES.get(id, "")) if First.ON else ""


static func talent(cls: String, id: String) -> String:
	return str(TALENTS.get(cls, {}).get(id, "")) if First.ON else ""


static func unique(id: String) -> Array:
	return UNIQUES.get(id, []) if First.ON else []
