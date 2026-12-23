## THE KIT THE ATTACKS ANEW ARE MADE OF (docs/audit/2026-12-23/attacks/KIT.md): which material a blow is of, and a pile of parts for each that is seen. Off till the owner's yes;
## `--fireanew=1` turns it on for a run (main.gd), with the swipe's own switch (swipe_true.gd). PICTURES ONLY: what a word does stays its rules'.
##   attack_materials.gd   the table: one row to a material, all that is its own      attack_pile.gd   the parts and the ways to lay them, the same for all
extends RefCounted

const Materials := preload("res://scripts/attack_materials.gd")
const Pile := preload("res://scripts/attack_pile.gd")

static var ON := false

var fx
var clock := 0.0
var piles := {}
## (for the check: script time a frame, and what it laid)
var spent := 0
var laid := 0
var _look := 0.0


## Whether what is of this kind of damage is drawn by the kit.
static func draws(el) -> bool:
	return ON and Materials.has(el)


## The pile of a kind of damage (or of a material by its own name), made when it is first wanted.
func pile(el: String) -> Pile:
	var name: String = Materials.OF.get(el, el)
	if not piles.has(name):
		piles[name] = Pile.new(name, fx)
	return piles[name]


## Whether his blows are the kit's now: then what else shows a blow (a white burst, squares of its colour, rings) is left out.
func his() -> bool:
	return not of_his().is_empty()


## The first kind of damage of his moves that the kit draws; "" none.
func of_his() -> String:
	var h = fx.hero()
	if not ON or h == null or not is_instance_valid(h) or str(h.cls) != "warrior":
		return ""
	for i in 3:
		var el := str(h.loadout.r(i)["element"])
		if Materials.has(el):
			return el
	return ""


func tick(dt: float) -> void:
	if not ON:
		return
	var t0 := Time.get_ticks_usec()
	clock += dt
	laid = 0
	_look -= dt
	if _look <= 0.0:
		_look = 0.5
		_warm_up()
	for p in piles.values():
		p.tick(dt)
		laid += p.laid
	spent = Time.get_ticks_usec() - t0


## What his moves are made of is taken in before the first blow of it, not in it.
func _warm_up() -> void:
	var h = fx.hero()
	if h == null or not is_instance_valid(h) or h.get("loadout") == null:
		return
	for i in 3:
		var el := str(h.loadout.r(i)["element"])
		if Materials.has(el) and not piles.has(Materials.OF[el]):
			pile(el)._ready_up()


func clear() -> void:
	for p in piles.values():
		p.clear()
