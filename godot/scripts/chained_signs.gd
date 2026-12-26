## THE CHAINED ONE'S SIGNS (boss_signs.gd; his fight: chained_fight.gd, whose clock and numbers they go by; the irons on the floor are laid by chained_fight_fx.gd's own hand).
##   THE SLAM   the stone's shade, square and rough, grows where it will come down, and his own shade with his arms and the chain runs out to it; the paving under it sags
##   THE TOW    the chain he lets out runs over the floor to the hero, scraping, and on the way the stone will swing; the stone it passes is scored, sparks in the scores
##   THE SWEEP  the end of the chain is dragged once round the way it will fly, as far as the walls; behind it the paving is scored, and burns
extends "res://scripts/boss_signs.gd"

const CO := preload("res://scripts/chained.gd")

var _sag: Works
var _scour: Works
var _anchor: Works
var _dust: Array = []
var _since := 0.0
var _gone := {}


func _ready() -> void:
	_sag = Works.new("res://scripts/signs_sag.gdshader")
	add_child(_sag)
	_scour = Works.new("res://scripts/signs_scour.gdshader")
	add_child(_scour)
	_anchor = Works.new("res://scripts/signs_anchor.gdshader")
	add_child(_anchor)


func _id() -> String:
	return str(brain.act["id"]) if brain.act != null else ""


func goes(dt: float) -> void:
	_since += dt
	_dust = _dust.filter(func(q): return clock - float(q["t"]) < float(q["long"]))
	if laying_of(m.mgr.map, m.mgr.main) == 3:
		_falls(dt)
	else:
		_slam()
	_round()


# --- THE SLAM ---

func _slam() -> void:
	if _id() != "slam" or float(brain.act["t"]) >= float(brain.SLAM["hit"]):
		_sag.gone()
		return
	var t: float = brain.act["t"]
	var hit: float = brain.SLAM["hit"]
	var k := clampf((t - 0.08) / (hit - 0.08), 0.0, 1.0)
	# (seen at once, slow to come, and all there a little before the blow)
	k = clampf(0.30 + 0.80 * k, 0.0, 1.0) * eased(0.0, 0.12, k)
	var o: Vector2 = m.world
	var c: Vector2 = brain.act["at"]
	if t < 0.04:
		return
	var f := (c - o).normalized()
	var n := Vector2(-f.y, f.x)
	var long := o.distance_to(c)
	var out := lerpf(0.45, 1.0, k)
	var P := func(a: float, b: float) -> Vector2: return o + f * a * out + n * b
	var caps: Array = [[P.call(0.0, -0.5), P.call(1.1, -0.36), 0.28, 0.34], [P.call(0.0, 0.5), P.call(1.1, 0.36), 0.28, 0.34], [P.call(1.0, 0.0), P.call(1.8, 0.0), 0.44, 0.62], [P.call(1.85, -0.8), P.call(1.85, 0.8), 0.3, 0.3],
		[P.call(2.3, 0.0), P.call(2.42, 0.0), 0.24, 0.2], [P.call(1.85, -0.92), P.call(3.7, -0.62), 0.27, 0.27], [P.call(1.85, 0.92), P.call(3.7, 0.62), 0.27, 0.27]]
	var links := 7
	for i in links:
		var a := lerpf(2.7, maxf(3.3, long - 0.6), float(i) / links)
		var b := lerpf(2.7, maxf(3.3, long - 0.6), (i + 0.8) / links)
		caps.append([P.call(a, 0.0), P.call(b, 0.0), 0.33 if i % 2 == 0 else 0.17, 0.33 if i % 2 == 0 else 0.17])
	var cap := PackedVector4Array()
	var thick := PackedVector2Array()
	for q in caps:
		cap.append(Vector4(q[0].x, q[0].y, q[1].x, q[1].y))
		thick.append(Vector2(q[2], q[3]))
	var box := round_box(c, 3.4).merge(round_box(o, 1.4))
	_sag.show_on(box, {"boxy": true, "still": {1: 0.4, 3: 0.80}.get(laying_of(m.mgr.map, m.mgr.main), 0.0), "c": c, "k": k, "side": 2.2, "turn": 0.35 + 0.5 * (1.0 - k), "clock": clock, "caps": cap.size(), "cap": cap, "thick": thick})
	# (grit hops out of the joints)
	if k > 0.35 and _since > 0.03:
		_since = 0.0
		for i in 2:
			_grit(c + Vector2.from_angle(randf() * TAU) * 2.3 * sqrt(randf()), Vector2.ZERO, 0.45)


## ON HIS SHORE IT IS THE ANCHOR THAT FALLS (signs_anchor.gdshader): its shade grows as it comes down, faster and faster, where it will lie; the wet sand under it goes down in one pool, whole when six
## tenths of the warning are over, and back to him, who comes down with it. After the blow the pool draws in, and is gone.
const DRAWS_IN := 0.3
var _pool := {}
func _falls(dt: float) -> void:
	var hit: float = brain.SLAM["hit"]
	if _id() == "slam" and float(brain.act["t"]) < hit:
		var t: float = brain.act["t"]
		var c: Vector2 = brain.act["at"] if brain.act.has("at") else m.world
		if t < 0.03 or c.distance_to(m.world) < 0.1:
			return
		var u := t / hit
		_pool = {"c": c, "f": (c - m.world).normalized(), "long_": c.distance_to(m.world), "u": u, "fill": eased(0.0, 0.6, u), "big": lerpf(0.38, 1.0, pow(u, 1.7)), "light": eased(0.25, 0.85, u), "o": m.world}
		if u > 0.35 and _since > 0.03:
			_since = 0.0
			for i in 2:
				_grit(c + Vector2.from_angle(randf() * TAU) * 2.3 * sqrt(randf()), Vector2.ZERO, 0.45)
	elif not _pool.is_empty():
		_pool["big"] = 0.0
		_pool["light"] = 0.0
		_pool["fill"] = float(_pool["fill"]) - dt / DRAWS_IN
		if float(_pool["fill"]) <= 0.0:
			_pool = {}
	if _pool.is_empty():
		_anchor.gone()
		return
	var with := _pool.duplicate()
	with.erase("o")
	with.merge({"clock": clock, "r_": brain.SLAM["r"], "before": brain.SLAM["least"], "under": brain.SLAM["under"], "dusk": float(m.mgr.main.prison_anew.dusk) if "dusk" in m.mgr.main.prison_anew else 0.0})
	_anchor.show_on(round_box(_pool["c"], 3.0).merge(round_box(_pool["o"], 1.5)), with)


func _grit(p: Vector2, v: Vector2, long: float) -> void:
	if _dust.size() < 60 and m.mgr.map.open_at(floori(p.x), floori(p.y)):
		_dust.append({"at": p, "v": v, "up": randf_range(70.0, 170.0), "t": clock, "long": long, "big": 2.0 if randf() < 0.6 else 4.0, "c": randi() % 3})


const GRIT := [Color("#cba480"), Color("#986a4d"), Color("#ead2b0")]
## (on the shore it is wet sand and drops of water)
const SPRAY := [Color("#7b7186"), Color("#4b4166"), Color("#a9b4cc")]
func _draw() -> void:
	if mute:
		return
	for q in _dust:
		var u: float = clock - float(q["t"])
		var z: float = maxf(0.0, float(q["up"]) * u - 420.0 * u * u)
		var p := (at((q["at"] as Vector2) + (q["v"] as Vector2) * u) - Vector2(0, z)).snapped(Vector2(2, 2))
		draw_rect(Rect2(p, Vector2(q["big"], 2.0)), (SPRAY if laying_of(m.mgr.map, m.mgr.main) == 3 else GRIT)[q["c"]])


# --- THE CHAIN DRAGGED ROUND ---

## How far round it has gone, radians from where it sets out: [where from, how far, which way, how near and how far out it scrapes, how hot, how much of it is gone again].
func _way() -> Dictionary:
	var id := _id()
	var hero = m.mgr.hero
	if hero == null or not id in ["towed", "sweep"] or brain.act.has("drag"):
		return {}
	var t: float = brain.act["t"]
	var s: float = brain.act["s"]
	var to: Vector2 = hero.world - m.world
	if id == "towed":
		var hv: float = brain.TOWED["heave"]
		var a0: float = float(brain.act["a"]) if t < hv else float(_gone.get("a0", brain.act["a"]))
		_gone["a0"] = a0
		var r := clampf(to.length(), float(brain.TOWED["r"]), float(brain.TOWED["out"])) + float(brain.TOWED["band"])
		if t >= hv:
			r = float(_gone.get("far", r))
		_gone["far"] = r
		# (all round when six tenths of the warning are over)
		return {"a0": a0, "went": TAU * 1.02 * eased(0.0, 1.0, (t - 0.02) / (hv * 0.6 - 0.02)), "s": s, "near": 1.25, "far": r, "k": clampf(t / hv, 0.0, 1.0), "gone": eased(hv + 0.5, hv + 1.4, t), "o": m.world, "spd": TAU / (hv * 0.6), "rest": maxf(0.0, t - hv * 0.6)}
	var w: float = brain.SWEEP["wind"]
	var a1: float = to.angle() - s * TAU * float(brain.SWEEP["lead"]) if t < w else float(brain.act["a"])
	if t < w:
		_gone["o"] = m.world
	elif laying_of(m.mgr.map, m.mgr.main) == 3:
		# (on the sand: the furrow goes with the chain itself, as it comes round)
		var u: float = (t - w) / float(brain.SWEEP["round"])
		return {"a0": a1, "went": TAU * clampf(u, 0.0, 1.0), "s": s, "near": 0.7, "far": 15.0, "k": 1.0, "gone": 0.0, "o": m.world, "spd": TAU / float(brain.SWEEP["round"]), "rest": maxf(0.0, u - 1.0) * float(brain.SWEEP["round"]), "lag": Vector2(0.0, 0.34 / pow(_ends_at(a1 + s * TAU * clampf(u, 0.0, 1.0)), 2.0))}
	return {"a0": a1, "went": TAU * 1.02 * clampf((t - 0.06) / 0.76, 0.0, 1.0), "s": s, "near": 0.7, "far": 15.0, "k": clampf(t / (w + 0.5), 0.0, 1.0), "gone": eased(w + 1.2, w + 1.9, t), "o": _gone.get("o", m.world), "spd": TAU / 0.76, "rest": maxf(0.0, t - 0.82)}


## (how long the swung chain is that way: to the wall, chained_fight_fx.gd wall_from)
func _ends_at(a: float) -> float:
	var way := Vector2.from_angle(a)
	var r := 1.0
	while r < 15.0 and m.mgr.map.tile(floori(m.world.x + way.x * r), floori(m.world.y + way.y * r)) == 1:
		r += 0.4
	return maxf(1.2, r)


func _round() -> void:
	var q := _way()
	if q.is_empty() or float(q["went"]) < 0.02:
		_scour.gone()
		return
	# (no larger than the picture)
	var view: Transform2D = get_viewport_transform().affine_inverse()
	var seen := (view * Rect2(Vector2.ZERO, get_viewport_rect().size)).grow(8.0)
	var box := round_box(q["o"], float(q["far"]) + 0.5).intersection(seen)
	# (on the sand no longer than the chain itself is that way)
	if _id() == "sweep" and laying_of(m.mgr.map, m.mgr.main) == 3:
		q["far"] = minf(13.0, _ends_at(float(q["a0"]) + float(q["s"]) * float(q["went"]))) + 0.3
	_scour.show_on(box, {"c": q["o"], "a0": q["a0"], "s": q["s"], "went": q["went"], "near": q["near"], "far": q["far"], "k": q["k"], "clock": clock, "gone": q["gone"], "spd": q["spd"], "rest": q["rest"], "lag": q.get("lag", Vector2(0.05, 0.0)), "to": (m.mgr.hero.world - (q["o"] as Vector2)).angle(), "hits": 0.0 if brain.act.get("hit", false) else 1.0, "pool_mid": brain.mid if brain.fell < 0.0 or laying_of(m.mgr.map, m.mgr.main) == 3 else Vector2(-99, -99)})


## THE CHAIN ITSELF, on the stones (chained_fight_fx.gd asks, as it lays his others): from his hand out to where it scrapes, bent back as a thing is that is dragged.
func irons(fx) -> void:
	if mute:
		return
	var q := _way()
	if q.is_empty() or float(q["gone"]) > 0.0:
		return
	var t: float = brain.act["t"]
	var till: float = float(brain.TOWED["heave"]) + 0.05 if _id() == "towed" else float(brain.SWEEP["wind"]) + 0.04
	if t < 0.08 or t > till:
		return
	var s: float = q["s"]
	var o: Vector2 = q["o"]
	var lead: float = float(q["a0"]) + s * float(q["went"])
	var far: float = q["far"]
	var way := Vector2.from_angle(lead)
	if _id() == "sweep":
		far = minf(fx.wall_from(o, way), 13.0)
	# (let out link by link)
	var long := far * eased(0.0, 1.0, (t - 0.04) / 0.34)
	var n := clampi(roundi(long * 2.6), 4, 34)
	var pts: Array = []
	for i in n + 1:
		var r := 0.7 + (long - 0.7) * float(i) / n
		var bend := 0.05 * r + 0.045 * sin(r * 2.3 - clock * 9.0) * minf(1.0, r / 2.0)
		pts.append([o + Vector2.from_angle(lead - s * bend) * r, 4.0])
	fx._links("t", pts, _id() == "towed", 0, 0.0, false, _id() == "sweep")
	# (sparks where it scrapes, dust behind it)
	for i in 8:
		var u := 0.25 + 0.75 * i / 7.0
		var p: Array = pts[clampi(roundi(u * n), 0, n)]
		fx._put("ts%d" % i, "sparks%d" % (i % 2), int(clock * 25.0 + i * 3) % 7, p[0], 0.0, 0.12, 1.0, true)
		if i % 2 == 0:
			fx._put("td%d" % i, "dust%d" % (i / 2 % 2), 2 + int(clock * 18.0 + i * 2) % 5, (p[0] as Vector2) - Vector2.from_angle(lead + s * PI / 2.0) * 0.45, 0.0, -0.1, 0.45, true)


# --- for the check ---

func strikes(_id_: String, _p: Vector2) -> bool:
	return false
