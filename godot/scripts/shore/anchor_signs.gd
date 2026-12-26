## THE SIGNS OF THE ANCHOR (boss_signs.gd; the fight: anchor_fight.gd, whose clock and numbers they go by). While it is in the air its shade runs on the sand straight under it, a good way below:
## small and soft while it is high, dark and sharp as it comes down. Nothing else is on the ground while it flies: no furrow, no sand.
##   ROUND HIS HEAD, THE SMASH, THE CHOP  the wet sand goes down in one dark pool where it will strike (signs_anchor.gdshader), the enemy's light broken along its rim
##   THE SPIN   a broad ring round him goes dark (signs_ring.gdshader); in at his legs, and beyond its reach, nothing
extends "res://scripts/boss_signs.gd"

const F := preload("res://scripts/shore/anchor_fight.gd")
var _live: Works
var _down: Works
var _ring: Works
var _pool := {}
var _was_ring := {}
const DRAWS_IN := 0.3


func _ready() -> void:
	process_priority = 90001
	_ring = Works.new("res://scripts/signs_ring.gdshader")
	add_child(_ring)
	_down = Works.new("res://scripts/signs_anchor.gdshader")
	add_child(_down)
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
	_pools(dt)
	_rings(dt)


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
	var o: Vector3 = brain.fx.hands
	_live.show_on(round_box(q["at"], 3.4).merge(round_box(Vector2(o.x, o.y), 0.5)), {"c": q["at"], "f": f, "lies": lies, "size": lerpf(1.0, 0.7, high), "soft": lerpf(0.035, 0.32, high), "dark": lerpf(0.88, 0.6, high), "fists": Vector2(o.x, o.y)})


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
	with.merge({"big": 0.0, "clock": clock, "dusk": _dusk()})
	_down.show_on(round_box(_pool["c"], 3.0).merge(round_box(_pool["o"], 1.5)), with)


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
		_was_ring = {"c": m.world, "near_": float(F.SPIN["near"]), "far_": float(F.SPIN["r"]) + float(F.SPIN["out"]), "a0": act["a0"], "went": TAU * 1.05 * eased(0.0, 0.62, (t - 0.02) / 0.8), "light": 1.0 - eased(till - 0.5, till, t), "u": clampf(t / 0.95, 0.0, 1.0), "gone": 0.0}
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
