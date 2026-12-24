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
## (where something of the kit's went off a moment ago: what else would draw the same leaves it: {at, t})
var _went: Array = []
## (his shots as they were last seen: {p, at, u, made})
var _flying: Array = []
## (how high each kind of shot flies, the screen's dots, and how large it is; those that are fronts have none)
const HIGH := {"arrow": -1.0, "hellbolt": 28.0, "ball": 26.0, "mspear": 24.0, "coin": 24.0, "axe": 24.0}
const LARGE := {"arrow": 1.0, "hellbolt": 1.15, "ball": 1.6, "mspear": 1.5, "coin": 0.7, "axe": 1.3}


## Whether what is of this kind of damage is drawn by the kit.
static func draws(el) -> bool:
	return ON and Materials.has(el)


## The pile of a kind of damage (or of a material by its own name), made when it is first wanted.
func pile(el: String) -> Pile:
	var name: String = Materials.OF.get(el, el)
	if el == "fire" and _damned(fx.hero()):
		name = "hell"
	if not piles.has(name):
		piles[name] = Pile.new(name, fx)
	return piles[name]


## Whether his blows are the kit's now: then what else shows a blow (a white burst, squares of its colour, rings) is left out.
func his() -> bool:
	return not of_his().is_empty()


## What the first of his moves that the kit draws is made of; "" none.
func of_his() -> String:
	var h = fx.hero()
	if not ON or h == null or not is_instance_valid(h) or h.get("loadout") == null:
		return ""
	for i in 3:
		var el := made_of(h, h.loadout.r(i))
		if el != "":
			return el
	return ""


## Floors without paving: what runs has no joints to run in.
const BARE := ["floor5", "floor7", "floor8", "floor9", "floor10", "floor13", "floor14", "floor15", "floor16", "floor17", "town", "camp"]
var _bare := -1


func bare() -> bool:
	if _bare < 0:
		var up = fx.monsters
		while up != null and is_instance_valid(up) and not ("place" in up and up.get("place") is String):
			up = up.get_parent()
		_bare = 1 if up != null and str(up.place) in BARE else 0
	return _bare == 1


## Whose fire is cyan.
static func _damned(h) -> bool:
	return h != null and is_instance_valid(h) and str(h.cls) in ["warlock", "demon"]


## What a move of this hero is made of (`r`: loadout.gd r).
static func made_of(h, r: Dictionary) -> String:
	if not ON:
		return ""
	var m := Materials.of_move(r)
	return "hell" if m == "fire" and _damned(h) else m


## What his move `i` is made of; "" the blade's, the string's, the wand's own.
func of_slot(i: int) -> String:
	var h = fx.hero()
	return made_of(h, h.loadout.r(i)) if ON and h != null and is_instance_valid(h) and h.get("loadout") != null else ""


## What one of his shots is made of (heroes/kit.gd shots): its own kind of damage, or the move's where two meet; "" its own picture is drawn.
func of_shot(p: Dictionary) -> String:
	if not ON:
		return ""
	var el := str(p.get("element", "phys"))
	var w = p.get("words")
	if el == "phys" and w is Array and (w as Array).has("poison"):
		el = "poison"
	if not Materials.has(el):
		return ""
	# (their own fire is their own picture; the word makes it more)
	if el == "fire" and _damned(fx.hero()) and not (w is Array and (w as Array).has("fire")):
		return ""
	var m := of_slot(int(p.get("skill", 0)))
	return m if m != "" else ("hell" if el == "fire" and _damned(fx.hero()) else Materials.OF[el])


## Something of the kit's went off at (x, y); and whether it did there a moment ago.
func went(x: float, y: float) -> void:
	_went.append({"at": Vector2(x, y), "t": clock})


func went_off(x: float, y: float) -> bool:
	for q in _went:
		if (q["at"] as Vector2).distance_to(Vector2(x, y)) < 0.8:
			return true
	return false


## His shots, waves, orbs and traps, each frame, out of his own kit's lists: whoever draws them asks of_shot or of_slot first and leaves them out.
func _his_shots() -> void:
	var h = fx.hero()
	var K = h.get("kit") if h != null and is_instance_valid(h) else null
	if K == null or K.get("shots") == null:
		_flying = []
		return
	var now := []
	for p in K.shots:
		var made := of_shot(p)
		if made == "":
			continue
		var P := pile(made)
		var look := str(p.get("look", ""))
		var v := Vector2(p["vx"], p["vy"])
		if look == "wave":
			P.wave(Vector2(p["x"], p["y"]), v.normalized(), float(p["r"]) * 1.1, minf(1.0, float(p["age"]) / 0.09), clampf(float(p["dist"]) / 1.8, 0.0, 1.0))
			now.append({"p": p, "at": Vector2.ZERO, "u": Vector2.ZERO, "made": ""})
			continue
		var up: float = HIGH.get(look, 24.0)
		var from := 0.0
		if up < 0.0:
			up = float(K.T["rangerArrow"]["height"]) * 2.0
			from = float(K.T["rangerArrow"]["from"])
		if 0.4 + float(p["age"]) * v.length() < from:
			continue
		var at := Vector2(fx.gx(p["x"], p["y"]), fx.gy(p["x"], p["y"])) * 2.0 - Vector2(0.0, up)
		var u := Vector2((v.x - v.y) * 16.0, (v.x + v.y) * 8.0).normalized()
		var big: float = LARGE.get(look, 1.0) * (1.25 if p.get("words") is Array and (p["words"] as Array).has("power") else 1.0)
		P.shot(at, u, big, 0.4 + float(p["age"]) * v.length(), up, posmod(hash(p.get("n", 0)) + int(p.get("skill", 0)) * 31, 97))
		now.append({"p": p, "at": at, "u": u, "made": made, "up": up})
	# (one that is there no more went into something)
	for q in _flying:
		if q["made"] != "" and not K.shots.any(func(p): return is_same(p, q["p"])):
			pile(q["made"]).into(q["at"], q["u"], q["up"])
	_flying = now
	if K.get("orbs") != null:
		for o in K.orbs:
			var made := of_slot(int(o["skill"]))
			if made != "":
				pile(made).orb(Vector2(o["x"], o["y"]), minf(1.0, float(o["t"]) / 0.12) * clampf((float(o["life"]) - float(o["t"])) / 0.4, 0.0, 1.0), int(o["id"]))
	if K.get("traps") != null:
		for tr in K.traps:
			var made := of_slot(int(tr["skill"]))
			if made != "" and float(tr["arm"]) <= 0.0:
				pile(made).lies(Vector2(tr["x"], tr["y"]), int(absf(float(tr["x"]) * 17.0 + float(tr["y"]) * 31.0)))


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
				return made_of(h, r)
	return "hell" if el == "fire" and _damned(h) else Materials.OF[el]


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
	_went = _went.filter(func(q): return clock - float(q["t"]) < 0.7)
	_his_shots()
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
		for el in [made_of(h, r), Materials.OF.get(str(r.get("element")), ""), Materials.OF.get(str(r.get("element2")), "")]:
			if el == "fire" and _damned(h):
				el = "hell"
			if el != "" and not piles.has(el):
				pile(el)._ready_up()


func clear() -> void:
	_flying = []
	_went = []
	_bare = -1
	for p in piles.values():
		p.clear()
