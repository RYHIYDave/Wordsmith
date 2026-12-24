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


## What the first of his moves that the kit draws is made of; "" none.
func of_his() -> String:
	var h = fx.hero()
	if not ON or h == null or not is_instance_valid(h) or str(h.cls) != "warrior":
		return ""
	for i in 3:
		var el := Materials.of_move(h.loadout.r(i))
		if el != "":
			return el
	return ""


## What a told blow of his (fx.gd: `el`, `words`) is made of: of his own moves the one that is of this kind of damage, for a meld's two together; "" what the kit does not draw.
func of_blow(e: Dictionary) -> String:
	var el := str(e.get("el", ""))
	# (poison is told as a plain blow: words.gd look_el; its word says it)
	if el == "phys" and e.get("words") is Array and (e["words"] as Array).has("poison"):
		el = "poison"
	if not ON or not Materials.has(el):
		return ""
	var h = fx.hero()
	if h != null and is_instance_valid(h) and h.get("loadout") != null:
		for i in 3:
			var r: Dictionary = h.loadout.r(i)
			if str(r["element"]) == el or str(r.get("element2", "")) == el:
				return Materials.of_move(r)
	return Materials.OF[el]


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
		var r: Dictionary = h.loadout.r(i)
		# (of a meld's two each by itself as well: whoever it holds may be in one of the two alone)
		for el in [Materials.of_move(r), Materials.OF.get(str(r.get("element")), ""), Materials.OF.get(str(r.get("element2")), "")]:
			if el != "" and not piles.has(el):
				pile(el)._ready_up()


func clear() -> void:
	for p in piles.values():
		p.clear()
