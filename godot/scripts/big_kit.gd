## WHAT A BIG MOVE THROWS, BURNS AND LEAVES ON THE FLOOR (aimed_move.gd), out of the attack kit (docs/audit/2026-12-23/attacks/KIT.md; attack_pile.gd, attack_materials.gd): one of
## its piles for each material that is seen, on the place's own fx node. Where the kit itself is on (fx.gd `kit`, attack_kit.gd ON), its piles are used and it draws them; till it is
## in the game and on, these are kept and drawn here, each frame that something of theirs is seen.
extends RefCounted

const Materials := preload("res://scripts/attack_materials.gd")
const Pile := preload("res://scripts/attack_pile.gd")

var fx = null
var piles := {}
## (seconds since each was last asked for: drawn on for a while, then left alone)
var _idle := {}


## The pile of a material ("fire", "ice", "lightning", "venom", "hell") or a kind of damage; "" or "phys": none of either, a friend's own cyan ("hell").
func pile(on, what: String) -> Pile:
	var name: String = Materials.OF.get(what, what if Materials.TABLE.has(what) else "hell")
	var own = on.get("kit")
	if own != null and own.ON:
		# (its fire that is not his words' stays what was asked for; the words' own stuff: attack_kit.gd of_slot, asked by aimed_move.gd pile)
		return own.pile(what if Materials.TABLE.has(what) else name)
	if fx != on:
		fx = on
		piles = {}
	if not piles.has(name):
		piles[name] = Pile.new(name, on)
	_idle[name] = 0.0
	return piles[name]


func tick(dt: float) -> void:
	if fx == null or not is_instance_valid(fx):
		piles = {}
		fx = null
		return
	for name in piles:
		if float(_idle[name]) < 3.5:
			_idle[name] = float(_idle[name]) + dt
			piles[name].tick(dt)


func clear() -> void:
	if fx != null and is_instance_valid(fx):
		for name in piles:
			piles[name].clear()
	else:
		piles = {}
