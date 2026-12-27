## THE MAGE, FIRST AMONG ALL: what her new pictures leave to the game (first.gd takes this script for her). SEEN ONLY: her Wave is the rules' as it was (heroes/mage.gd): it goes from half a
## tile before her, a tile to either side, nine tiles a second, six tiles far, through everybody; here is what one sees of it.
##   A COMET bursts off her staff's crystal; the BOW WAVE under it goes where the rules have the Wave, as wide as it strikes, and by the third tile the two are one (first/mage_comet.gdshader).
##   Three of them, as she has three casts: the crack's snakes like a whip, the whirl's is bent like its swing, the lunge's is the greatest.
##   WHERE IT GOES THROUGH SOMEBODY it breaks open round him (first/mage_burst.gdshader); what he is made of flies, he is shoved or thrown: first/answers.gd.
##   IT LEAVES A CRACK in the floor all its way, white, then violet, then a dark slit that closes (first/mage_scar.gdshader); at its end it bursts over the floor and stone flies.
## Its colours are her words' (art/spells.ts SPELL_TONES, as heroes/mage_look.gd has them); a Wave made wholly of a word's own stuff (attack_kit.gd) stays that word's.
extends "res://scripts/first/first.gd"

const COMET := preload("res://scripts/first/mage_comet.gdshader")
const BURST := preload("res://scripts/first/mage_burst.gdshader")
const SCAR := preload("res://scripts/first/mage_scar.gdshader")
const Looks := preload("res://scripts/fx_looks.gd")
## Her own: deep violet, violet, blue, cyan, white.
const OWN: Array[Color] = [Color("#3a1f9a"), Color("#6a3ae8"), Color("#28b8ee"), Color("#8cf6f8"), Color("#ffffff")]
const TILE_SEEN := 45.25
const ROOM := Vector2(460, 340)
const FOOT := Vector2(230, 212)

var flight: Flight = null


## Whether her Wave is shown so: heroes/mage_look.gd and fx_wild_mage.gd ask, and leave the old one out.
static func flies(hero) -> bool:
	return hero != null and is_instance_valid(hero) and str(hero.cls) == "mage" and hero.get("first") != null


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	if h.fx != null and is_instance_valid(h.fx) and (flight == null or not is_instance_valid(flight) or flight.get_parent() != h.fx):
		flight = Flight.new()
		flight.name = "Comets"
		flight.me = self
		flight.h = h
		h.fx.add_child(flight)


func gone() -> void:
	super()
	if flight != null and is_instance_valid(flight):
		flight.queue_free()
	flight = null


## (answers.gd) What the world answers whoever her Wave has struck, long after her hand let it go: the way the comet flew and as hard as the cast it came from; {} it was none of hers.
const HARD := [{"hold": 2, "shove": 1.0, "chips": 1.0, "throw": 1.8, "high": 30.0}, {"hold": 2, "shove": 1.1, "chips": 1.0, "throw": 2.0, "high": 30.0},
	{"hold": 2, "shove": 1.4, "chips": 1.4, "throw": 2.6, "high": 38.0, "kick": 3.0}]


func answer(m, i: int) -> Dictionary:
	if i != 0 or flight == null or not is_instance_valid(flight):
		return {}
	for c in flight.comets.values():
		if (c["p"]["hit"] as Array).has(m):
			var how: Dictionary = (HARD[c["kind"]] as Dictionary).duplicate()
			how["way"] = c["way"]
			return how
	return {}


## The five tones of a Wave.
func tones(p: Dictionary) -> PackedColorArray:
	var P: Dictionary = Looks.P
	if (p["words"] as Array).has("leech"):
		return PackedColorArray([(P["bl2"] as Color).darkened(0.3), P["bl2"], P["bl4"], P["bl5"], Color.WHITE])
	var el := str(p["element"])
	var look = h.kit_look if h.get("kit_look") != null else null
	var t: Array = _spells().get(el, []) if el != "phys" else []
	if t.size() == 4:
		return PackedColorArray([(t[0] as Color).darkened(0.35), t[0], t[1], t[2], t[3]])
	if int(p.get("n", 0)) > 0:
		return PackedColorArray([Color("#123a72"), Color("#1a6ea8"), Color("#2fc4c0"), Color("#9cf4e4"), Color.WHITE])
	return PackedColorArray(OWN)


static var _sp := {}


static func _spells() -> Dictionary:
	if _sp.is_empty():
		var d: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/spells.json"))
		for k in d["tones"]:
			var t: Array = []
			for c in d["tones"][k]:
				t.append(Color(c))
			_sp[k] = t
	return _sp


## All that is in the air and in the floor of hers: a child of the place's fx.gd (on the floor, under who stands); the comets and bursts themselves stand among the figures.
class Flight extends Node2D:
	var me
	var h
	var comets := {}
	var scars: Array = []
	var bursts: Array = []
	var _n := 0
	var _lit := {}

	func _exit_tree() -> void:
		for c in comets.values():
			_drop(c["node"])
			_drop(c["pool"])
		for b in bursts:
			_drop(b["node"])
		comets.clear()
		bursts.clear()

	static func _drop(n) -> void:
		if n != null and is_instance_valid(n):
			n.queue_free()

	func _lift(at: Vector2) -> float:
		return h.map.lift_at(at.x, at.y) if h.map != null and not h.map.height.is_empty() else 0.0

	func _seen(at: Vector2) -> Vector2:
		return Iso.to_screen(at.x, at.y) - Vector2(0.0, _lift(at))

	## A picture drawn from numbers, `size` large, its floor point at `foot` of it.
	func _quad(shader: Shader, size: Vector2, foot: Vector2, tones: PackedColorArray, among: bool) -> Node2D:
		var n := Node2D.new()
		var r := ColorRect.new()
		r.size = size
		r.position = -foot
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var m := ShaderMaterial.new()
		m.shader = shader
		m.set_shader_parameter(&"size", size)
		m.set_shader_parameter(&"foot", foot)
		m.set_shader_parameter(&"tones", tones)
		m.set_shader_parameter(&"seed", randf() * 9.0)
		r.material = m
		n.add_child(r)
		n.set_meta(&"m", m)
		(h.get_parent() if among else self).add_child(n)
		return n

	static func _tell(n: Node2D, what: Dictionary) -> void:
		var m: ShaderMaterial = n.get_meta(&"m")
		for k in what:
			m.set_shader_parameter(k, what[k])

	## Her power breaks open at `at` (on the floor), `high` dots over it.
	func burst(at: Vector2, high: float, way: Vector2, kind: int, reach: float, tones: PackedColorArray, dur := 0.26) -> void:
		var size := Vector2(reach * 3.6, reach * 2.6 + high + 16.0).ceil()
		var foot := Vector2(size.x * 0.5, reach * 1.35 + high).floor()
		var n := _quad(BURST, size, foot, tones, true)
		n.position = _seen(at) + Vector2(0, 0.3)
		_tell(n, {&"way": way, &"kind": kind, &"reach": reach, &"high": high, &"k": 0.12})
		bursts.append({"node": n, "t": 0.0, "dur": dur})

	func _launch(p: Dictionary) -> void:
		_n += 1
		p["comet"] = _n
		var way := Vector2(p["vx"], p["vy"]).normalized()
		var said: String = me.now.get("name", "")
		var kind := {"tap1": 0, "tap2": 1, "tap3": 2}.get(said, 0) as int
		var t: PackedColorArray = me.tones(p)
		var lead := 0.0
		var high := 30.0
		var tip = me.room("tip")
		var at := Vector2(p["x"], p["y"])
		var own: bool = not p.get("home", false)
		if own and said.begins_with("tap") and tip != null:
			lead = clampf((h.world + me.on_floor(tip, int(me.now["side"])) - at).dot(way), 0.0, 2.4)
			high = tip.z
		var n := _quad(COMET, ROOM, FOOT, t, true)
		var pool := _quad(COMET, Vector2(260, 160), Vector2(130, 80), t, false)
		_tell(pool, {&"part": 1})
		comets[_n] = {"p": p, "node": n, "pool": pool, "way": way, "kind": kind, "lead": lead, "high": high, "at": at, "from": at, "seen": (p["hit"] as Array).size(), "tones": t}
		_place(comets[_n])
		# (the crack in the floor begins where the comet does)
		var s := {"from": at + way * 0.25, "way": way, "t": 0.0, "gone": 0.0, "pace": maxf(1.0, Vector2(p["vx"], p["vy"]).length()), "of": _n, "node": null, "tones": t, "big": 1.0 if kind == 2 else 0.6}
		_scar_made(s, float(p["dist"]))
		scars.append(s)
		if own and int(p["n"]) == 0:
			burst(at + way * lead, high, way, 2, 78.0 if kind == 2 else 58.0, t, 0.22)
			h.fx.glow(at.x + way.x * lead, at.y + way.y * lead, 120.0 if kind == 2 else 90.0, 0.2, 40)

	func _scar_made(s: Dictionary, far: float) -> void:
		var end := Iso.to_screen(s["way"].x, s["way"].y) * far
		var pad := Vector2(30, 22)
		var a := Vector2(minf(0.0, end.x), minf(0.0, end.y)) - pad
		var b := Vector2(maxf(0.0, end.x), maxf(0.0, end.y)) + pad
		var n := _quad(SCAR, (b - a).ceil(), (-a).round(), s["tones"], false)
		n.position = _seen(s["from"]).round()
		_tell(n, {&"way": s["way"], &"pace": s["pace"], &"big": s["big"], &"gone": 0.0})
		s["node"] = n

	func _place(c: Dictionary) -> void:
		var p: Dictionary = c["p"]
		var at := Vector2(p["x"], p["y"])
		var flown := float(p["flown"])
		var k := clampf(1.0 - flown / 3.0, 0.0, 1.0)
		var lead: float = c["lead"] * k
		var base := [27.0, 24.0, 30.0][c["kind"]] as float
		var high := lerpf(base, c["high"], k * k)
		var whole := [2.3, 2.3, 3.2][c["kind"]] as float
		c["at"] = at
		c["node"].position = _seen(at).round() + Vector2(0, 0.25)
		c["pool"].position = _seen(at).round()
		for n in [c["node"], c["pool"]]:
			_tell(n, {&"way": c["way"], &"kind": c["kind"], &"t": float(p["age"]) + 0.3, &"wide": float(p["r"]), &"born": clampf(0.15 + float(p["age"]) / 0.13, 0.0, 1.0),
				&"left": clampf(float(p["dist"]) / 0.9, 0.0, 1.0), &"lead": lead, &"high": high, &"tail": minf(whole, 0.55 + flown + lead - float(c["lead"]))})

	func _process(dt: float) -> void:
		if h == null or not is_instance_valid(h):
			return
		var kit = h.kit
		var there := {}
		if kit != null and h.cls == "mage":
			for p in kit.shots:
				if p.get("look", "") != "wave" or p.get("blade", false) or (h.fx != null and h.fx.kit.of_shot(p) != ""):
					continue
				if not p.has("comet") or not comets.has(p["comet"]):
					_launch(p)
				there[p["comet"]] = true
		for id in comets.keys():
			var c: Dictionary = comets[id]
			var p: Dictionary = c["p"]
			_place(c)
			h.fx.glow(c["at"].x, c["at"].y, 62.0 if c["kind"] == 2 else 48.0, 0.06, 40)
			var hit: Array = p["hit"]
			while int(c["seen"]) < hit.size():
				var m = hit[c["seen"]]
				c["seen"] = int(c["seen"]) + 1
				if is_instance_valid(m) and not _lit.has(m.get_instance_id()):
					_lit[m.get_instance_id()] = 0.12
					var size := ["small", "medium", "large"].find(str(m.def.get("size", "small")))
					burst(m.world, clampf(m._head() * 0.9, 16.0, 60.0), c["way"], 0, 40.0 + 9.0 * maxi(0, size) + (10.0 if c["kind"] == 2 else 0.0), c["tones"])
			if not there.has(id):
				# (its way is over: it breaks over the floor, and the floor with it)
				burst(c["at"], 9.0, c["way"], 1, 62.0 if c["kind"] == 2 else 48.0, c["tones"], 0.3)
				var a = me.Answers.of(h)
				if a != null:
					a.chips(c["at"], 5.0, c["way"], "stone", [Color("#cfc9d2"), Color("#8e8898"), Color("#4a4458")], 5 if c["kind"] == 2 else 3, 0.7)
				_drop(c["node"])
				_drop(c["pool"])
				comets.erase(id)
		for k in _lit.keys():
			_lit[k] = float(_lit[k]) - dt
			if float(_lit[k]) <= 0.0:
				_lit.erase(k)
		for b in bursts:
			b["t"] = float(b["t"]) + dt
			_tell(b["node"], {&"k": clampf(0.12 + 0.88 * float(b["t"]) / float(b["dur"]), 0.0, 1.0)})
			if float(b["t"]) >= float(b["dur"]):
				_drop(b["node"])
		bursts = bursts.filter(func(b): return float(b["t"]) < float(b["dur"]))
		for s in scars:
			s["t"] = float(s["t"]) + dt
			if comets.has(s["of"]):
				s["gone"] = maxf(float(s["gone"]), (comets[s["of"]]["at"] - s["from"]).dot(s["way"]))
			_tell(s["node"], {&"t": s["t"], &"gone": s["gone"]})
			if float(s["t"]) > float(s["gone"]) / float(s["pace"]) + 1.6:
				_drop(s["node"])
				s["node"] = null
		scars = scars.filter(func(s): return s["node"] != null)
