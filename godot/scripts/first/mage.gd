## THE MAGE, FIRST AMONG ALL: what her new pictures leave to the game (first.gd takes this script for her): which of her lists is which move, and WHAT COMES OUT OF HER STAFF, drawn from numbers in her own
## light, cyan, or in the colours of the words laid on it (art/spells.ts SPELL_TONES, as heroes/mage_look.gd has them); a move made wholly of a word's own stuff (attack_kit.gd) stays that word's.
##   HER WAVE: a wall of light peels off the crystal and runs over the floor as wide as it strikes, leaning the way the staff went; the third, out of her full turn, is the widest and highest (mage_comet.gdshader)
##   BALL and SPEAR, what two talents put in its place: a comet; a lance (the same file)
##   HER NOVA: out of the floor where the butt of the staff struck it, a round wall to the edge of its reach, two lower ones pulsing after it, the crack glowing (mage_nova.gdshader)
##   HER ORB: what she held between her fingers, hanging where she set it; its waves are small ones of the Nova's (mage_orb.gdshader)
##   HER BEAM: from the crystal to where it is stopped (mage_beam.gdshader)
##   WHERE ANY OF IT GOES THROUGH SOMEBODY it breaks open round him (mage_burst.gdshader); what he is made of flies. NOBODY IS MOVED BY A HIT (the owner, 30 December 2026: "HITS DO NOT MOVE ENEMIES").
extends "res://scripts/first/first.gd"

const COMET := preload("res://scripts/first/mage_comet.gdshader")
const NOVA := preload("res://scripts/first/mage_nova.gdshader")
const BEAM := preload("res://scripts/first/mage_beam.gdshader")
const ORB := preload("res://scripts/first/mage_orb.gdshader")
const BURST := preload("res://scripts/first/mage_burst.gdshader")
const Looks := preload("res://scripts/fx_looks.gd")
## Her own: deep blue, blue, cyan, pale cyan, white.
const OWN: Array[Color] = [Color("#0f4f94"), Color("#1c94cc"), Color("#48dcee"), Color("#b4fbfa"), Color("#ffffff")]
const ROOM := Vector2(460, 340)
const FOOT := Vector2(230, 212)

var flight: Flight = null


## Whether what she sends is shown so: heroes/mage_look.gd and fx_wild_mage.gd ask, and leave the old one out.
static func flies(hero) -> bool:
	return hero != null and is_instance_valid(hero) and str(hero.cls) == "mage" and hero.get("first") != null


# --- which of her lists is which move ---

## Her moves to learn in today's file (heroes/kit.gd picture), and her casts as she goes there.
const MORE := {131: "ball", 132: "spear", 15: "tap1_walk0", 16: "tap1_walk1", 17: "tap1_walk2", 18: "tap1_walk3", 35: "hold_walk0", 36: "hold_walk1", 37: "hold_walk2", 38: "hold_walk3"}
## (where she was a moment ago; which way she goes as her Beam pours: 0 ahead or back, 1 to her left, 3 to her right)
var _stood := Vector2.INF
var _aside := 0
var _gone_by := Vector2.ZERO
## (she wants to walk with her Beam and cannot; how long)
var _pinned := false
var _pin_t := 0.0
## (which way her legs go as she casts on the run, and for how many pictures another has been asked)
var _way := -1
var _asked := 0
## (this cast follows hard on another: 2 her left hand is on the staff already, 1 on its way, 0 it carries the light)
var _on := 0
## (what she cast last)
var _last := ""
## (THE RULE OF HER LEFT HAND, 1 January 2027: on the staff all through her casts) since she last cast, seconds
var _since := 99.0
## (how far she has let go of the staff as she runs on)
var _off := 0


func name_of(a, list: int) -> String:
	var n: String = MORE[list] if MORE.has(list) and not a.has_method("name_of") and a.get("_names") != null and not list in a._names.values() else super(a, list)
	var tail := n.substr(n.find("_walk")) if n.contains("_walk") and not n.begins_with("big") else ""
	if h.kit != null and not h.kit.attack.is_empty() and (n.begins_with("tap") or n.begins_with("hold") or n in ["ball", "spear"]):
		# (she goes as she casts: today's file has no such picture of hers and never says so: her feet slid)
		if tail == "" and h.kit._way_of() >= 0:
			tail = "_walk%d" % h.kit._way_of()
		# (and the way her legs go is kept till another has been asked for four pictures running)
		if tail != "":
			var asked := int(tail.right(1))
			_asked = 0 if asked == _way or not str(now.get("name", "")).contains("_walk") else _asked + 1
			if _way < 0 or _asked > 4 or not str(now.get("name", "")).contains("_walk"):
				_way = asked
				_asked = 0
			tail = "_walk%d" % _way
		# (what is in the place of the move, whichever place that is; which sweep of the Wave it is the rules count, heroes/mage.gd)
		var id: String = h.loadout.id(int(h.kit.attack["skill"]))
		n = ("tap%d" % (int(h.kit.sweep) + 1) if id == "wave" else "hold" if id == "orb" else id) + tail
		_last = n
	elif n.begins_with("tap") or n.begins_with("hold") or n in ["ball", "spear"]:
		# (her way home out of it)
		n = _last if _last != "" else n
	elif n == "big_walk" and _aside != 0:
		n += str(_aside)
	elif n == "run" and lists.has("run_hold"):
		# (between two casts she makes as she goes both hands stay on it; then, as the next step begins, her left lets go and brings the light before her: one turn of the run, `run_off`, in step with both)
		var was := str(now.get("name", ""))
		if was in ["run_hold", "run_off"] or _both(was, int(now.get("i", 0))):
			var k := int(now.get("i", 0))
			n = "run_hold"
			if was == "run_hold" and _since >= 0.7 and k <= 2 or was == "run_off" and not (k >= 14 or k < _off):
				n = "run_off"
			elif was == "run_off":
				n = "run"
			_off = k if n == "run_off" and was == n else 0
			if was.begins_with("run") and was != n:
				now["name"] = n
	return n


## Whether both her hands are on the staff in picture `i` of `n` (tools/first/mage_hand.ts says so of each).
static func _both(n: String, i: int) -> bool:
	if n.ends_with("_home"):
		return i <= 6
	if n.begins_with("hold"):
		return i >= 11 and i <= 20
	if n.begins_with("big"):
		return (n != "big_in" or i >= 5) and (n != "big_end" or i <= 12)
	if n.begins_with("tap") or n.begins_with("ball") or n.begins_with("spear"):
		return i >= 4 or n.contains("_next") or n.begins_with("tap2") or n.begins_with("tap3")
	return n == "run_hold"


## Whether she carries no light in picture `i` of `n`: her hand is on the staff, or on its way.
static func _dark(n: String, i: int) -> bool:
	if n.ends_with("_home"):
		return i <= 12
	if n.begins_with("hold"):
		return i >= 9 and i <= 26
	if n.begins_with("big"):
		return (n != "big_in" or i >= 3) and (n != "big_end" or i <= 19)
	if n == "run_off":
		return i <= 9
	if n.begins_with("struck") or n == "roll":
		return i >= 1 and i <= (9 if n != "roll" else 11)
	return n.begins_with("nova") and i >= 2 and i <= 13 or _both(n, i)


func nearest(what: String) -> String:
	if not lists.has(what) and what.contains("_walk") and lists.has(what.get_slice("_walk", 0) + "_walk0"):
		what = what.get_slice("_walk", 0) + "_walk0"
	var near: String = super(what)
	# (never the Mage of before: after a roll today's file has her set her hat right, and there she stood in her old pictures for twenty of them)
	return near if near != "" else "stand"


func pic(a, side: int, list: int, i: int) -> Dictionary:
	# (the way she has gone in the last quarter of a second: pushed about in a crowd it is another at every picture, and her legs with it)
	if _stood != Vector2.INF:
		_gone_by = _gone_by.lerp(h.world - _stood if h.world.distance_to(_stood) < 0.6 else Vector2.ZERO, 0.14)
	if _gone_by.length() > 0.035:
		var left: float = _gone_by.normalized().dot(Vector2(h.face.y, -h.face.x))
		if absf(left) < (0.72 if _aside == 0 else 0.6):
			_aside = 0
		elif absf(left) > 0.78 or _aside != 0:
			_aside = 1 if left > 0.0 else 3
	_stood = h.world
	return super(a, side, list, i)


func _shown(what: String, j: int, side: int) -> Dictionary:
	var was := str(now.get("name", "")).replace("_next", "")
	# (one cast hard on another, whichever: her hand is on the staff already, so the picture or two in which it lets the light go and comes to it are left out; where it is not there yet, only the first)
	var base := what.get_slice("_", 0)
	if EARLY.has(base) and not what.ends_with("_home") or what == "big_in":
		if was != what or j < int(now["i"]) - 4:
			var k := int(now.get("i", 0))
			_on = 0 if was == "" or not _dark(was, k) else (2 if _both(was, k) else 1)
		if _on > 0:
			j = maxi(j, 2 if base == "big" else int(EARLY[base]))
			# (and with both hands on it from the start: tools/first/mage_lists.ts `_next`)
			var next := "big_in_next" if base == "big" else base + "_next" + what.trim_prefix(base)
			if _on == 2 and lists.has(next) and maxi(j, 2) < int(lists[next]["n"]):
				_since = 0.0
				return super(next, maxi(j, 2), side)
	var dt: float = h.get_process_delta_time()
	# (her Beam on and the way shut: she stands braced, and it shakes her; her feet do not hang in the middle of a step)
	if what.begins_with("big_walk"):
		_pinned = _gone_by.length() < (0.045 if _pinned else 0.02)
		_pin_t = _pin_t + dt if _pinned else 0.0
		if _pinned:
			_since = 0.0
			return super("big_on", 30 + int(_pin_t * 15.0) % 15, side)
	_since = 0.0 if MOVES.any(func(m: String) -> bool: return what.begins_with(m)) else _since + dt
	# (her way home: out of a sweep, standing or as she went; out of the Orb, and out of a run with both hands on the staff, the Orb's own end)
	if what == "stand" and was != "stand" and not was.ends_with("_home"):
		var home := was.get_slice("_", 0) + "_home"
		var from := 0
		if was.begins_with("hold_walk") or was == "run_hold":
			home = "hold"
			from = 20 if was != "run_hold" else 22
		if lists.has(home):
			# (first.gd plays it on from there)
			_t = (from + 1) / 30.0
			return super(home, from + 1, side)
	return super(what, j, side)


## (from which picture a cast begins then)
const EARLY := {"tap1": 2, "ball": 2, "spear": 2, "nova": 2, "hold": 1}
const MOVES := ["tap", "hold", "ball", "spear", "nova", "big"]


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	# (light is not lit: the sweep keeps its own colours under a warm lamp)
	if _stroke != null and _stroke.visible:
		_stroke.modulate = Color(1.0, 1.0, 1.0, _stroke.modulate.a)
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


## (who stopped as she struck him, and when: never twice within four tenths of a second)
var _stopped := {}


## (answers.gd) What the world answers whoever something of hers has struck: nobody is moved (see the head); what he is made of flies the way it went, and the picture holds for a great one.
func how_met(m, i: int, quiet: bool) -> Dictionary:
	var out: Vector2 = m.world - h.world
	var how := {"way": out.normalized() if out.length() > 0.05 else h.face, "hold": 0, "shove": 0.0, "throw": 0.0, "high": 0.0, "cut": false, "chips": 0.5, "quiet": quiet}
	var said := str(now.get("name", ""))
	if said.begins_with("big"):
		# (the Beam bites eight times a second)
		how["chips"] = 0.25
		how["quiet"] = true
	elif i == 1 and said.begins_with("nova"):
		how["hold"] = 0 if quiet else 3
		how["chips"] = 1.0
		if not quiet:
			how["kick"] = 3.6
	elif flight != null and is_instance_valid(flight):
		for c in flight.comets.values():
			if (c["p"]["hit"] as Array).has(m):
				how["way"] = c["way"]
				# (no hold: one at every wave made her casts two pictures later each, and her times stay as they were: check_first 05)
				how["chips"] = 1.3 if c["kind"] == 2 else 1.0
				if c["kind"] == 2 and not quiet:
					how["kick"] = 3.0
				# (her own times go on; whoever is struck stops for two pictures, white: monster.gd cut_still; not a boss, whose fight goes by its own clock)
				if not quiet and not m.dead and not m.boss and Engine.get_process_frames() - int(_stopped.get(m.get_instance_id(), -99)) > 12:
					if _stopped.size() > 200:
						_stopped.clear()
					_stopped[m.get_instance_id()] = Engine.get_process_frames()
					m.cut_still = maxf(m.cut_still, 2.0 / 30.0)
					if m.has_method("_show"):
						m._show()
					elif m.get("_sprite") != null:
						m._sprite.self_modulate = Color(2.4, 2.4, 2.4)
				break
	return how


## The five tones of what she sends, `p` {words, element}.
func tones(p: Dictionary) -> PackedColorArray:
	var P: Dictionary = Looks.P
	if (p["words"] as Array).has("leech"):
		return PackedColorArray([(P["bl2"] as Color).darkened(0.3), P["bl2"], P["bl4"], P["bl5"], Color.WHITE])
	var el := str(p["element"])
	var look = h.kit_look if h.get("kit_look") != null else null
	var t: Array = _spells().get(el, []) if el != "phys" else []
	if t.size() == 4:
		return PackedColorArray([(t[0] as Color).darkened(0.35), t[0], t[1], t[2], t[3]])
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
	var bursts: Array = []
	var novas: Array = []
	var beams := {}
	var orbs := {}
	var _n := 0
	var _lit := {}

	func _exit_tree() -> void:
		for c in comets.values():
			_drop(c["node"])
			_drop(c["pool"])
		for b in bursts:
			_drop(b["node"])
		for q in novas:
			_drop(q["node"])
		for q in beams.values():
			_drop(q["node"])
		for q in orbs.values():
			_drop(q["node"])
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
		var look := str(p["look"])
		var kind: int = 3 if look == "ball" else 4 if look == "mspear" else clampi(int(p.get("sweep", 0)), 0, 2)
		var t: PackedColorArray = me.tones(p)
		var lead := 0.0
		var high := 30.0
		var tip = me.room("tip")
		var at := Vector2(p["x"], p["y"])
		var own: bool = not p.get("home", false)
		if own and tip != null and (said.begins_with("tap") or said.begins_with("ball") or said.begins_with("spear")):
			lead = clampf((h.world + me.on_floor(tip, int(me.now["side"])) - at).dot(way), 0.0, 2.4)
			high = tip.z
		var n := _quad(COMET, ROOM, FOOT, t, true)
		var pool := _quad(COMET, Vector2(260, 160), Vector2(130, 80), t, false)
		_tell(pool, {&"part": 1})
		comets[_n] = {"p": p, "node": n, "pool": pool, "way": way, "kind": kind, "lead": lead, "high": high, "at": at, "from": at, "seen": (p["hit"] as Array).size(), "tones": t}
		_place(comets[_n])
		if own and int(p["n"]) == 0:
			burst(at + way * lead, high, way, 2, 74.0 if kind == 2 else 54.0, t, 0.2)
			h.fx.glow(at.x + way.x * lead, at.y + way.y * lead, 120.0 if kind == 2 else 90.0, 0.2, 40)

	## HER NOVA (heroes/mage_look.gd hands it on): `at` where the rules have its middle, `r` its reach, tiles; `n` the second of a Twin pair.
	func nova(e: Dictionary, small := false) -> void:
		var at := Vector2(e["x"], e["y"])
		var r := float(e["r"])
		var second: bool = bool(e.get("echo", false)) or int(e.get("n", 0)) > 0
		var t: PackedColorArray = me.tones({"words": e.get("words", []), "element": e["el"], "n": 0})
		var size := Vector2(r * 96.0 + 120.0, r * 52.0 + 190.0).ceil()
		var foot := Vector2(size.x * 0.5, r * 26.0 + 150.0).floor()
		for part in 3:
			var n := _quad(NOVA, size, foot, t, part != 1)
			n.position = _seen(at) + Vector2(0, -0.25 if part == 2 else 0.25)
			if part == 2:
				# (well behind her: where she stands is not to the dot where the rules have its middle, and then it stood before her face)
				n.position.y -= 4.0
				n.get_child(0).position.y += 4.0
			_tell(n, {&"part": part, &"reach": r, &"over": 0.6 if second else 1.0, &"t": 0.02, &"small": 1 if small else 0})
			novas.append({"node": n, "t": 0.02, "dur": 1.15 if part == 1 else 0.72})
		h.fx.glow(at.x, at.y, 70.0 + 40.0 * r, 0.3, 40)
		if not second and not small:
			h.sfx.play("slam", -5.0)
			var a = me.Answers.of(h)
			var butt = me.room("butt")
			if a != null:
				var on: Vector2 = h.world + me.on_floor(Vector3(butt.x, butt.y, 0.0), int(me.now["side"])) if butt != null and str(me.now.get("name", "")).begins_with("nova") else at
				for w in 3:
					a.chips(on, 4.0, Vector2.RIGHT.rotated(TAU * w / 3.0 + randf()), "stone", [Color("#cfc9d2"), Color("#8e8898"), Color("#4a4458")], 3, 0.8)

	## HER ORB, whipped off her hand (heroes/mage_look.gd hands it on as it is set).
	func orb(e: Dictionary) -> void:
		if str(me.now.get("name", "")).begins_with("hold"):
			burst(h.world + me.on_floor(Vector3(62, -2, 0), int(me.now["side"])), 46.0, h.face, 2, 60.0, me.tones({"words": e.get("words", []), "element": e["el"], "n": 0}), 0.2)

	## Her orbs as they hang (heroes/mage.gd orbs).
	func _hang(dt: float) -> void:
		var seen := {}
		for o in h.kit.orbs:
			if h.fx.kit.of_slot(int(o["skill"])) != "":
				continue
			var id: int = o["id"]
			seen[id] = true
			if not orbs.has(id):
				orbs[id] = {"node": _quad(ORB, Vector2(90, 90), Vector2(45, 45), me.tones({"words": h.loadout.wfronts(int(o["skill"])), "element": o["element"], "n": 0}), true), "t": 0.0}
			var q: Dictionary = orbs[id]
			q["t"] = float(q["t"]) + dt
			var at := Vector2(o["x"], o["y"])
			var left := float(o["life"]) - float(o["t"])
			var near := 1.0 - clampf(float(o["next"]) / float(h.kit.T["tune"]["orbEvery"]), 0.0, 1.0)
			q["node"].position = _seen(at) + Vector2(0, 0.3)
			q["node"].get_child(0).position = (Vector2(-45, -45) - Vector2(0, 30.0 + 3.0 * sin(float(q["t"]) * 2.6 + id))).round()
			_tell(q["node"], {&"t": q["t"], &"gather": near, &"R": 17.0 * (0.4 + 0.6 * clampf(float(o["t"]) / 0.1, 0.0, 1.0)) * clampf(left / 0.3, 0.1, 1.0)})
		for id in orbs.keys():
			if not seen.has(id):
				_drop(orbs[id]["node"])
				orbs.erase(id)

	## HER BEAM this frame (heroes/mage_look.gd `held`, in tiles): `k` which of them (Twin's two, Prism's four).
	func beam(q: Dictionary, k: int) -> void:
		var a := Vector2(q["x0"], q["y0"])
		var b := Vector2(q["x1"], q["y1"])
		var tip = me.room("tip")
		var first_: bool = k == 0 or a.distance_to(h.world) < 0.7
		var s0 := _seen(a) - Vector2(0.0, 44.0)
		if first_ and tip != null:
			s0 = h.position - Vector2(0.0, h._lift) + me.on_screen(tip, int(me.now["side"]))
		var s1 := _seen(b) - Vector2(0.0, 24.0)
		var lo := Vector2(minf(s0.x, s1.x), minf(s0.y, s1.y)) - Vector2(70, 70)
		var size := (Vector2(maxf(s0.x, s1.x), maxf(s0.y, s1.y)) + Vector2(70, 70) - lo).ceil()
		if not beams.has(k):
			var n := _quad(BEAM, size, Vector2.ZERO, me.tones({"words": h.loadout.wfronts(2), "element": h.big.el if h.big != null and h.big.get("el") != null else "phys", "n": 0}), true)
			beams[k] = {"node": n, "t": 0.0, "on": 0.0, "fresh": true}
		var B: Dictionary = beams[k]
		B["fresh"] = true
		lo = lo.floor()
		var node: Node2D = B["node"]
		# (away from her up the screen it starts behind her)
		var deep := maxf(h.position.y + (-1.0 if s1.y < s0.y - 8.0 else 1.0), _seen(b).y)
		node.position = Vector2(0.0, deep if s1.y >= s0.y - 8.0 else h.position.y - 1.0)
		var rect: ColorRect = node.get_child(0)
		rect.position = lo - node.position
		rect.size = size
		_tell(node, {&"size": size, &"from": s0 - lo, &"to": s1 - lo, &"half_": 10.5 if q.get("heavy", true) else 8.0, &"jag": 1 if q.get("jag", false) else 0})
		for d in 4:
			var g := a.lerp(b, (d + 0.5) / 4.0)
			h.fx.glow(g.x, g.y, 46.0, 0.05, 40)

	func _place(c: Dictionary) -> void:
		var p: Dictionary = c["p"]
		var at := Vector2(p["x"], p["y"])
		var flown := float(p["flown"])
		var k := clampf(1.0 - flown / 3.0, 0.0, 1.0)
		var lead: float = c["lead"] * k
		var high := lerpf(26.0, c["high"], k * k)
		var whole: float = [2.3, 2.3, 2.6, 2.2, 3.4][c["kind"]]
		c["at"] = at
		# (it peels off the crystal, and is where the rules have it three tiles on)
		var off: Vector2 = c["way"] * lead * 0.75 if c["kind"] < 3 else Vector2.ZERO
		c["node"].position = _seen(at + off).round() + Vector2(0, 0.25)
		c["pool"].position = _seen(at + off).round()
		for n in [c["node"], c["pool"]]:
			_tell(n, {&"way": c["way"], &"kind": c["kind"], &"t": float(p["age"]) + 0.3, &"wide": float(p["r"]), &"born": clampf(0.25 + float(p["age"]) / 0.12, 0.0, 1.0),
				&"left": clampf(float(p["dist"]) / 0.9, 0.0, 1.0), &"lead": lead, &"high": high, &"tail": minf(whole, 0.55 + flown + lead - float(c["lead"]))})

	func _process(dt: float) -> void:
		if h == null or not is_instance_valid(h):
			return
		var kit = h.kit
		var there := {}
		if kit != null and h.cls == "mage" and kit.look != null and is_instance_valid(kit.look) and "held" in kit.look:
			var k0 := 0
			for q in kit.look.held:
				if float(q["t"]) < 0.45 and str(q.get("made", "")) == "":
					beam(q, k0)
				k0 += 1
		if kit != null and h.cls == "mage":
			_hang(dt)
			for p in kit.shots:
				if not str(p.get("look", "")) in ["wave", "ball", "mspear"] or p.get("blade", false) or (h.fx != null and h.fx.kit.of_shot(p) != ""):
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
				if c["kind"] >= 3:
					burst(c["at"], 24.0, c["way"], 0, 66.0 if c["kind"] == 3 else 44.0, c["tones"], 0.3)
				else:
					burst(c["at"], 9.0, c["way"], 1, 62.0 if c["kind"] == 2 else 46.0, c["tones"], 0.3)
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
		for q in novas:
			q["t"] = float(q["t"]) + dt
			_tell(q["node"], {&"t": q["t"]})
			if float(q["t"]) >= float(q["dur"]):
				_drop(q["node"])
		novas = novas.filter(func(q): return float(q["t"]) < float(q["dur"]))
		for k in beams.keys():
			var q: Dictionary = beams[k]
			q["t"] = float(q["t"]) + dt
			q["on"] = move_toward(float(q["on"]), 1.0 if q["fresh"] else 0.0, dt / (0.08 if q["fresh"] else 0.14))
			q["fresh"] = false
			_tell(q["node"], {&"t": q["t"], &"on": q["on"]})
			if float(q["on"]) <= 0.0:
				_drop(q["node"])
				beams.erase(k)
