## THE SIGNS OF THE ANCHOR (boss_signs.gd; the fight: anchor_fight.gd, whose clock and numbers they go by). While it is in the air its shade runs on the sand straight under it, a good way below:
## small and soft while it is high, dark and sharp as it comes down. Nothing else is on the ground while it flies: no furrow, no sand.
##   ROUND HIS HEAD, THE SMASH, THE CHOP  the wet sand goes down in one dark pool where it will strike (signs_anchor.gdshader); its water runs to the rim and stands there, a lip of foam; shells and
##              drops hop along it, faster as the blow comes; at the last it flares gold
##   THE SPIN   the same in one broad band all round him (signs_ring.gdshader), each time before it comes round; in at his legs, and beyond its reach, nothing
extends "res://scripts/boss_signs.gd"

const F := preload("res://scripts/shore/anchor_fight.gd")
var _live: Works
var _down: Works
var _ring: Works
var _under: Works
var _surge: Works
var _surged := {}
var _pool := {}
var _was_ring := {}
const DRAWS_IN := 0.3


func _ready() -> void:
	process_priority = 90001
	_under = Works.new("res://scripts/signs_under.gdshader")
	add_child(_under)
	_ring = Works.new("res://scripts/signs_ring.gdshader")
	add_child(_ring)
	_down = Works.new("res://scripts/signs_anchor.gdshader")
	add_child(_down)
	_surge = Works.new("res://scripts/signs_surge.gdshader")
	add_child(_surge)
	_live = Works.new("res://scripts/signs_iron.gdshader")
	add_child(_live)


func irons(_fx) -> void:
	pass


func strikes(_id: String, _p: Vector2) -> bool:
	return false


func _dusk() -> float:
	return float(m.mgr.main.prison_anew.dusk) if "dusk" in m.mgr.main.prison_anew else 0.0


func goes(dt: float) -> void:
	_shade()
	_surges()
	if m.dead:
		# (nothing will strike any more; what lies keeps its shade)
		_down.gone()
		_ring.gone()
		_hops.clear()
		_lies()
		return
	_pools(dt)
	_rings(dt)
	_hops = _hops.filter(func(q): return clock - float(q["t"]) < 0.5)


## WHAT HOPS ALONG THE RIM: bits of shell and drops, `u` how near the blow is.
var _hops: Array = []
var _due := 0.0
func _hop(dt: float, u: float, along: Callable) -> void:
	_due += dt * lerpf(10.0, 75.0, u * u)
	while _due > 1.0:
		_due -= 1.0
		var p: Vector2 = along.call(randf())
		if _hops.size() < 70 and m.mgr.map.open_at(floori(p.x), floori(p.y)):
			_hops.append({"at": p, "up": randf_range(34.0, 70.0) * (0.8 + 0.9 * u), "way": Vector2.from_angle(randf() * TAU) * 0.35, "t": clock, "c": randi() % HOPS.size(), "big": 2.0 if randf() < 0.55 else 4.0})


const HOPS := [Color("#e9e0d6"), Color("#b7a7b0"), Color("#a9bccb"), Color("#dfe9ec")]
func _draw() -> void:
	if mute:
		return
	for q in _hops:
		var u: float = clock - float(q["t"])
		var z: float = maxf(0.0, float(q["up"]) * u - 190.0 * u * u)
		var p := (at((q["at"] as Vector2) + (q["way"] as Vector2) * u) - Vector2(0, z)).snapped(Vector2(2, 2))
		draw_rect(Rect2(p, Vector2(q["big"], 2.0)), HOPS[q["c"]])


## THE LOW WAVE that runs out from where it was buried, over all that is struck: wet sand and foam (signs_surge.gdshader).
const RUNS_OUT := 0.62
func surge(at: Vector2) -> void:
	_surged = {"c": at, "t": clock}


func _surges() -> void:
	var u := (clock - float(_surged.get("t", -9.0))) / RUNS_OUT
	if u >= 1.0:
		_surge.gone()
		return
	_surge.show_on(round_box(_surged["c"], float(F.WHIRL["hit"]) + 1.0), {"c": _surged["c"], "u": u, "far_": float(F.WHIRL["hit"]) + 0.25, "clock": clock, "dusk": _dusk()})


## ITS SHADE, straight under it.
func _shade() -> void:
	var q: Dictionary = brain.fx.now if brain.fx != null and is_instance_valid(brain.fx) and brain.fx.now != null else {}
	if q.is_empty() or q["how"] in ["held", "stands"]:
		_live.gone()
		return
	var u: Vector3 = q["u"]
	var flat := Vector2(u.x, u.y)
	var lies := clampf(flat.length(), 0.3, 1.0)
	var f := -flat.normalized() if flat.length() > 0.02 else Vector2(1, 0)
	var high := clampf((float(q["z"]) - 14.0) / 175.0, 0.0, 1.0)
	var o: Vector3 = brain.fx.hands if not m.dead else Vector3(q["at"].x, q["at"].y, 0.0)
	_live.show_on(round_box(q["at"], 3.4).merge(round_box(Vector2(o.x, o.y), 0.5)), {"c": q["at"], "f": f, "lies": lies, "size": lerpf(1.0, 0.7, high), "soft": lerpf(0.035, 0.32, high), "dark": lerpf(0.88, 0.6, high), "fists": Vector2(o.x, o.y)})


## HIS OWN SHADE at his end: round under him while he stands and kneels; as he goes over it runs out under the whole length of him, and where he has struck the wet sand is pressed down.
const LENGTH := [[0.2, -1.3], [0.35, 0.0], [0.05, 1.3], [0.1, 2.3], [0.45, 3.25], [1.75, 2.85], [1.7, 1.5], [0.0, 4.2], [1.25, 3.9]]
func _lies() -> void:
	var fx = brain.fx
	if fx == null or not is_instance_valid(fx) or fx._u0.is_empty():
		_under.gone()
		return
	var t: float = fx._dying
	var k := eased(float(fx.FALLS["lies"]) - 0.42, float(fx.FALLS["lies"]), t)
	var f: Vector2 = fx._turns
	var on: Vector2 = fx.lies_along([fx._turns, fx._sinks])
	var o: Vector2 = m.world
	var with := {"thick": lerpf(0.7, 1.0, k), "print_": eased(0.0, 0.16, t - float(fx.FALLS["lies"]))}
	for i in LENGTH.size():
		with["p%d" % i] = o + (f * float(LENGTH[i][0]) + on * float(LENGTH[i][1])) * lerpf(0.16, 1.0, k)
	_under.show_on(round_box(o + on * 1.5, 4.2), with)


func _pools(dt: float) -> void:
	var act = brain.act
	var id := str(act["id"]) if act != null else ""
	var o: Vector2 = m.world
	var next := {}
	if id in ["whirl", "smash", "chop"] and act.has("at"):
		var t: float = act["t"]
		var hit: float = {"whirl": F.let_go() + float(F.WHIRL["flies"]), "smash": F.SMASH["hit"], "chop": F.CHOP["hit"]}[id]
		var from: float = {"whirl": hit - 1.0, "smash": 0.04, "chop": 0.06}[id]
		var c: Vector2 = act["at"]
		if t > from and t < hit and c.distance_to(o) > 0.2:
			var u := (t - from) / (hit - from)
			next = {"c": c, "f": (c - o).normalized(), "long_": c.distance_to(o), "u": u, "fill": eased(0.0, 0.6, u), "light": eased(0.2, 0.8, u), "o": o,
				"r_": {"whirl": F.WHIRL["hit"], "smash": F.SMASH["r"], "chop": F.CHOP["r"]}[id], "before": {"whirl": 0.1, "smash": maxf(0.2, c.distance_to(o) - 1.0), "chop": F.CHOP["ahead"]}[id], "under": {"whirl": -1.0, "smash": F.SMASH["under"], "chop": F.CHOP["half"]}[id]}
		# (stuck, and about to be jerked home: the lane it will come down)
		var stays: float = {"whirl": hit + float(F.WHIRL["stuck"]), "smash": hit + float(F.SMASH["stuck"]), "chop": 0.0}[id]
		if stays > 0.0 and t > stays - 0.5:
			next = _lane(c, clampf((t - stays + 0.5) / 0.5, 0.0, 1.0))
	elif id == "spin" and act.has("fell") and float(act["t"]) > F.spins_till() + float(F.SPIN["dizzy"]) - 0.5:
		next = _lane(act["at"], clampf((float(act["t"]) - F.spins_till() - float(F.SPIN["dizzy"]) + 0.5) / 0.5, 0.0, 1.0))
	elif id == "home" and brain.out_at != Vector2.INF and float(act["t"]) < 0.4:
		next = _lane(brain.out_at, 1.0)
	if not next.is_empty():
		_pool = next
		if float(next["fill"]) > 0.5:
			_hop(dt, float(next["u"]), func(k: float) -> Vector2: return (next["c"] as Vector2) + Vector2.from_angle(k * TAU) * (float(next["r_"]) + 0.08))
	elif not _pool.is_empty():
		_pool["light"] = 0.0
		_pool["fill"] = float(_pool["fill"]) - dt / DRAWS_IN
		if float(_pool["fill"]) <= 0.0:
			_pool = {}
	if _pool.is_empty():
		_down.gone()
		return
	var with := _pool.duplicate()
	with.erase("o")
	with.merge({"clock": clock, "dusk": _dusk()})
	_down.show_on(round_box(_pool["c"], 3.0).merge(round_box(_pool["o"], 1.5)), with)


## (how near the anchor is to coming round to the hero again: 0 a whole second and more, 1 now)
func _nears(t: float) -> float:
	var hero = m.mgr.hero
	if hero == null:
		return 0.0
	var on: float = float(brain.act["a0"]) + F.turned(t)
	var gap := wrapf((hero.world - (m.world as Vector2)).angle() - on, 0.0, TAU)
	return clampf(1.0 - (gap / maxf(4.0, float(F.SPIN["fast"]) * clampf(t, 0.4, 1.0)) - 0.05) / 0.75, 0.0, 1.0)


func _lane(c: Vector2, u: float) -> Dictionary:
	var o: Vector2 = m.world
	var far := c.distance_to(o)
	if far < 2.4:
		return {}
	return {"c": c, "f": (c - o).normalized(), "long_": far, "u": u, "fill": eased(0.0, 1.0, u), "light": 0.75 * eased(0.2, 0.9, u), "o": o, "r_": 0.6, "before": maxf(0.2, far - 0.6), "under": float(F.HOME["half"]) - 0.15}


func _rings(dt: float) -> void:
	var act = brain.act
	if act != null and str(act["id"]) == "spin" and act.has("a0") and not act.has("fell"):
		var t: float = act["t"]
		var till := F.spins_till()
		_was_ring = {"c": m.world, "near_": float(F.SPIN["near"]), "far_": float(F.SPIN["r"]) + float(F.SPIN["out"]), "a0": act["a0"], "went": TAU * 1.05 * eased(0.0, 1.0, (t - 0.02) / 0.5), "light": 1.0 - eased(till - 0.4, till, t), "u": _nears(t), "gone": 0.0}
		if t > 0.35 and t < till - 0.3:
			var c: Vector2 = m.world
			_hop(dt, float(_was_ring["u"]), func(k: float) -> Vector2: return c + Vector2.from_angle(fmod(k * 7.0, 1.0) * TAU) * (float(_was_ring["near_"]) if k < 0.3 else float(_was_ring["far_"])))
	elif not _was_ring.is_empty():
		_was_ring["light"] = 0.0
		_was_ring["gone"] = float(_was_ring["gone"]) + dt / 0.35
		if float(_was_ring["gone"]) >= 1.0:
			_was_ring = {}
	if _was_ring.is_empty() or float(_was_ring["went"]) <= 0.0:
		_ring.gone()
		return
	var view: Transform2D = get_viewport_transform().affine_inverse()
	var seen := (view * Rect2(Vector2.ZERO, get_viewport_rect().size)).grow(8.0)
	_ring.show_on(round_box(_was_ring["c"], float(_was_ring["far_"]) + 0.5).intersection(seen), _was_ring.merged({"clock": clock, "dusk": _dusk()}))
