## THE KIT THE ATTACKS ANEW ARE MADE OF (docs/audit/2026-12-23/attacks/KIT.md): which material a blow is of, and a pile of parts for each that is seen. Off till the owner's yes;
## `--fireanew=1` turns it on for a run (main.gd), with the swipe's own switch (swipe_true.gd). PICTURES ONLY: what a word does stays its rules'.
##   attack_materials.gd   the table: one row to a material, all that is its own      attack_pile.gd   the parts and the ways to lay them, the same for all
extends RefCounted

const Materials := preload("res://scripts/attack_materials.gd")
const Pile := preload("res://scripts/attack_pile.gd")
const Words := preload("res://scripts/attack_words.gd")
const Acts := preload("res://scripts/attack_acts.gd")
## (THE LIGHT OF THE PAGES: a plain blow of theirs with their moves painted anew, painted_moves.gd ON: drawn as their pages show it, page_light.gd)
const Page := preload("res://scripts/page_light.gd")
const PAGES := {"mage": "page_mage", "ranger": "page_ranger", "brawler": "page_brawler"}

static var ON := false

var fx
var clock := 0.0
var piles := {}
var acts := Acts.new(self)
## (what the last blow asked after does with what it is made of: MATERIALS.md)
var ways: Array = []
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
	elif ON and Materials.OF.has(el):
		# (what burns, freezes, shocks or poisons for one of his melds alone is of the meld's own stuff, not of the word's beside it)
		_look_up()
		if not name in _made:
			for m in _made:
				if (Materials.MEETS.has(m) or Materials.PAIRS.has(m)) and name in (m as String).split("+"):
					name = m
					break
	if not piles.has(name):
		piles[name] = Page.new(name, fx) if name.begins_with("page_") else Pile.new(name, fx)
	return piles[name]


## Whether his blows are the kit's now: then what else shows a blow (a white burst, squares of its colour, rings) is left out.
func his() -> bool:
	return ON and not of_his().is_empty()


## (asked many times a picture: looked up once)
var _seen := -1
var _made := ["", "", ""]


func _look_up() -> void:
	var now := Engine.get_process_frames()
	if _seen == now:
		return
	_seen = now
	var h = fx.hero()
	var there: bool = h != null and is_instance_valid(h) and h.get("loadout") != null
	for i in 3:
		_made[i] = made_of(h, i) if there else ""
		# (THE HEROES FIRST: without a word the Mage's moves are her own light, and that is first/mage.gd's)
		if _made[i] in [Words.OWN, "page_mage"] and load("res://scripts/first/mage.gd").flies(h):
			_made[i] = ""


## The pile of what the move is made of that carries this word (its meld's, if it has one); his blade's own light where it brings nothing.
func pile_of(word: String) -> Pile:
	var h = fx.hero()
	if h != null and is_instance_valid(h) and h.get("loadout") != null:
		_look_up()
		for i in 3:
			if _made[i] != "" and (h.loadout.wfronts(i).has(word) or h.loadout.wbehinds(i).has(word)):
				return pile(_made[i])
	return pile(Words.OWN)


## What the first of his moves that the kit draws is made of; "" none.
func of_his() -> String:
	if not ON:
		return ""
	_look_up()
	for el in _made:
		if el != "":
			return el
	return ""


## WHAT STANDS ON THE FLOOR OF THE WORDS BEHIND (wakes.gd, last_words.gd: told each frame): of which stuff; a word: its own pile's (pile_of). True: nothing else draws it.
const ZONES := {"rune": "=volatile", "vortex": "=pulling", "hex": "shadow", "bubble": "glass", "snare": "steel", "ward": "light", "thorns": "blood", "reaper": "shadow"}


func zone(z: Dictionary) -> bool:
	var kind := str(z.get("look", z.get("kind", "")))
	if not ZONES.has(kind):
		kind = str(z.get("kind", ""))
	if not ZONES.has(kind) or not his():
		return false
	var of: String = ZONES[kind]
	var P := pile_of(of.substr(1)) if of.begins_with("=") else pile(of)
	var at := Vector2(z["x"], z["y"])
	var id := floori(at.x * 7.0 + at.y * 13.0)
	P.ground(at, float(z["r"]), float(z["t"]), float(z["dur"]), id)
	# (a rune: what closes in on its middle says how long it still waits)
	if kind == "rune":
		var k := clampf(float(z["t"]) / maxf(0.01, float(z["dur"])), 0.0, 1.0)
		P.ground(at, float(z["r"]) * (1.0 - 0.75 * k), float(z["t"]), float(z["dur"]), id + 1)
	return true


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


## Whether the new paint is on, the attack kit with it: then the game's old hit (squares of what he is made of, white bars, a white star) is drawn for nobody (fx.gd _hit, fx_wild.gd).
func clean() -> bool:
	if not ON:
		return false
	var h = fx.hero()
	return h != null and is_instance_valid(h) and h.Painted.ON


## The page's own light of this hero; "" none.
static func page_of(h) -> String:
	return PAGES.get(str(h.cls), "") if ON and h != null and is_instance_valid(h) and h.Painted.ON else ""


## What move `i` of this hero is made of: its words' and its meld's (attack_words.gd); "" nothing, the plain blow.
static func made_of(h, i: int) -> String:
	if not ON:
		return ""
	var r: Dictionary = h.loadout.r(i)
	var of: Array = Words.of(h.loadout.wfronts(i), r.get("meld"))
	var m := Materials.made(of[0])
	# (a word behind, a thing worn: the blow is of a kind of damage no word in front of it says)
	if m == "" and Materials.has(str(r.get("element", ""))):
		m = Materials.OF[str(r["element"])]
	if m == "" and not (of[1] as Array).is_empty():
		m = Words.OWN
	if m == "" or m == Words.OWN:
		var page := page_of(h)
		if page != "":
			return page
	return "hell" if m == "fire" and _damned(h) else m


## And what it does with it (MATERIALS.md: the twelve ways).
static func ways_of(h, i: int) -> Array:
	return Words.of(h.loadout.wfronts(i), h.loadout.r(i).get("meld"))[1] if ON else []


## What his move `i` is made of; "" the blade's, the string's, the wand's own.
func of_slot(i: int) -> String:
	if not ON:
		return ""
	_look_up()
	return _made[i] if i >= 0 and i < 3 else ""


## What one of his shots is made of (heroes/kit.gd shots): its own kind of damage, or the move's where two meet; "" its own picture is drawn.
func of_shot(p: Dictionary) -> String:
	if not ON:
		return ""
	var el := str(p.get("element", "phys"))
	var w = p.get("words")
	if el == "phys" and w is Array and (w as Array).has("poison"):
		el = "poison"
	if el == "phys" and w is Array and not (w as Array).is_empty():
		return of_slot(int(p.get("skill", 0)))
	if not Materials.has(el):
		var page := page_of(fx.hero())
		# (what her page has no picture of, her Ball and her Spear, is drawn as it was: told to the page they were not seen at all)
		if page == "page_mage" and str(p.get("look", "")) != "wave":
			return ""
		return page if page in ["page_mage", "page_ranger"] and not load("res://scripts/first/mage.gd").flies(fx.hero()) else ""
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
		# (THE HEROES FIRST: his plain arrow painted new: first/ranger.gd)
		if made == "" or fx.WildRanger.newly(h, p):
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
		if P is Page:
			P.flies(p, at, u, up, not _flying.any(func(q): return is_same(q["p"], p)))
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
	ways = []
	if not ON:
		return ""
	var w: Array = e["words"] if e.get("words") is Array else []
	if not Materials.has(el) and w.is_empty():
		return page_of(fx.hero())
	var h = fx.hero()
	if h != null and is_instance_valid(h) and h.get("loadout") != null:
		for i in 3:
			var r: Dictionary = h.loadout.r(i)
			var same: bool = Materials.has(el) and (str(r["element"]) == el or str(r.get("element2", "")) == el)
			# (a plain blow is told apart by its words)
			var front: Array = h.loadout.fronts(i)
			if same or (not w.is_empty() and w.all(func(q): return front.has(q) or h.loadout.wfronts(i).has(q))):
				ways = ways_of(h, i)
				return made_of(h, i)
	if not Materials.has(el):
		return ""
	return "hell" if el == "fire" and _damned(h) else Materials.OF[el]


## A blow of his of this stuff has landed: what its words do with it (`m` whom it struck; null an area).
func act(made: String, x: float, y: float, r: float, m) -> void:
	if not ways.is_empty():
		acts.act(pile(made), ways, x, y, r, m)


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
	acts.tick(dt)
	for p in piles.values():
		p.tick(dt)
		laid += p.laid
	spent = Time.get_ticks_usec() - t0


## What his moves are made of is taken in before the first blow of it, not in it.
func _warm_up() -> void:
	var h = fx.hero()
	if h == null or not is_instance_valid(h) or h.get("loadout") == null:
		return
	_put_away(h)
	# (THE LIGHT OF THE PAGES: what their great moves lay besides, the floor's own stone, and her rockets' fire)
	if h.Painted.ON and str(h.cls) in ["ranger", "brawler", "tinkerer"]:
		for el in ["stone", "page_tinkerer"] if str(h.cls) == "tinkerer" else ["stone"]:
			if not piles.has(el):
				pile(el)._ready_up()
			(piles[el] as Pile).idle = 0.0
	if clean():
		if not piles.has("page_own"):
			pile("page_own")._ready_up()
		(piles["page_own"] as Pile).idle = 0.0
	for i in 3:
		var r: Dictionary = h.loadout.r(i)
		# (of a meld's two each by itself as well, where the meld has no thing of its own for whoever it holds: he may be in one of the two alone)
		var whole := made_of(h, i)
		for el in ([whole] if Materials.MEETS.has(whole) or Materials.PAIRS.has(whole) else [whole, Materials.OF.get(str(r.get("element")), ""), Materials.OF.get(str(r.get("element2")), "")]):
			if el == "fire" and _damned(h):
				el = "hell"
			if el != "" and not piles.has(el):
				pile(el)._ready_up()


## What nothing of his has laid for half a minute, and no move of his is made of, is put away again: its pictures are not kept for a word he took out.
func _put_away(h) -> void:
	_look_up()
	for name in piles.keys():
		var P: Pile = piles[name]
		P.idle = 0.0 if P.laid > 0 or name in _made else P.idle + 0.5
		if P.idle < 30.0:
			continue
		P.clear()
		for n in P._nodes + [P._copy, P._warm, P._dim]:
			if n != null and is_instance_valid(n):
				n.queue_free()
		piles.erase(name)
		if h.get("swipe") != null:
			h.swipe.forget(name)
		Materials.forget(name)


func clear() -> void:
	acts.clear()
	_flying = []
	_went = []
	_bare = -1
	for p in piles.values():
		p.clear()
