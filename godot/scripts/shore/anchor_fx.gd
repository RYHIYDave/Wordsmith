## WHAT IS SEEN OF THE FIGHT WITH THE ANCHOR BUT HIMSELF (anchor_fight.gd, which says where it is; the sand, the fires and the prints are shore_fight.gd's): the anchor in the air and stuck in the sand,
## the one chain from his fists to its ring, what it throws up where it strikes and nowhere else, and his end where he stands. While he holds it, it is in his own pictures.
extends "res://scripts/shore/shore_fight.gd"

const Its := preload("res://scripts/shore/anchor_marks.gd")
const RUNS := 0.36
static var _air: Texture2D
static var _air_ink: ShaderMaterial
## Where it is this frame (anchor_fight.gd iron), and his two fists' middle.
var now := {}
var hands := Vector3.ZERO
## (where it was when he fell)
var last := {}
var _trail: Array = []


func begin(who, brain) -> void:
	if _air == null:
		_air = load("res://assets/monsters/anchor_air.png")
		_air_ink = Anew.ink(Anew.ink_of(brain.FIGURE))
	super(who, brain)
	# (after everybody has moved and has his picture of this frame: else the chain and the anchor trail a picture behind his fists)
	process_priority = 90000


func kind_of(i: int) -> int:
	return [3, 2][i % 2]


## (its pictures by themselves: which one shows its shank that way)
static func _view(u: Vector3, bites := false, flat := false) -> Array:
	var az := atan2(u.y, u.x)
	var el := rad_to_deg(atan2(u.z, Vector2(u.x, u.y).length()))
	var n := 0
	var of: Array = Its.AIR
	if bites or flat:
		for q in Its.AIR:
			n += int(q[1])
		of = Its.FLAT
	if bites:
		for q in Its.FLAT:
			n += int(q[1])
		var w: int = Its.BITES["ways"]
		return Its.PICS[n + posmod(roundi(az / TAU * w), w)]
	var best := 0
	for i in of.size():
		if absf(float(of[i][0]) - el) < absf(float(of[best][0]) - el):
			best = i
	for i in best:
		n += int(of[i][1])
	var ways: int = of[best][1]
	return Its.PICS[n + posmod(roundi(az / TAU * ways), ways)]


func _iron(key: String, q: Dictionary, a := 1.0, deeper := 0.0) -> void:
	var p := _view(q["u"], q["how"] == "bites", q.get("flat", false))
	var s = _spr.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.texture = _air
		s.material = _air_ink
		perils.stands.add_child(s)
		_spr[key] = s
	_used[key] = true
	var at: Vector2 = q["at"]
	var o := Iso.to_screen(at.x, at.y)
	var y := (at.x + at.y + deeper) * 16.0
	s.visible = true
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.position = Vector2(roundf(o.x), roundf(y))
	s.offset = Vector2(float(p[4]), float(p[5]) + roundf(o.y - float(q["z"])) - roundf(y))
	var lit: Color = m._sprite.self_modulate * m.modulate if m._sprite != null and is_instance_valid(m._sprite) else Color.WHITE
	s.self_modulate = Color(lit.r, lit.g, lit.b, a)
	if q.get("sunk", false):
		# (what of it is still in the sand is not seen: it ends in the heap that is thrown up round it)
		var under := maxf(0.0, float(p[3]) + float(p[5]) - float(q["z"]) - 9.0)
		s.region_rect.size.y = maxf(1.0, float(p[3]) - under)


func _anchor(dt: float) -> void:
	if _hidden():
		now = {}
		return
	if _dying < 0.0:
		now = h.iron(m)
		var R: Vector3 = h.fist(m, 0)
		var L: Vector3 = h.fist(m, 1)
		hands = (R + L) * 0.5
	if now.is_empty() or now["how"] == "held":
		_trail.clear()
		return
	if now["how"] == "stands" or now.get("sunk", false):
		_tears(now)
		if now["how"] == "stands":
			return
	elif h.act != null and h.act["id"] == "tear":
		_pours(now, 1.0 - smoothstep(2.2, 2.8, float(h.act["t"])))
	# (what it leaves in the AIR behind it, where it goes fast: itself, thinner)
	var quick := false
	if not _trail.is_empty():
		var w: Dictionary = _trail[-1]
		quick = now["how"] == "air" and ((now["at"] as Vector2).distance_to(w["at"]) + absf(float(now["z"]) - float(w["z"])) / 39.2) / maxf(dt, 0.001) > 9.0
	if quick:
		for k in mini(2, _trail.size()):
			_iron("gho%d" % k, _trail[-1 - k], [0.34, 0.16][k], -0.05)
	_trail.append(now)
	while _trail.size() > 3:
		_trail.pop_front()
	_iron("iron", now)


## IT IS TORN OUT: at each heave it comes over to him and half of it back, and wet sand goes up round its foot; then the sand rises with it, breaks, and runs off it.
var _heaved := -1
## (which way its shank points as it stands in the sand, leaning so far that way)
func stood(lean: float, way: Vector2) -> Vector3:
	var n := clampi(roundi(lean / LEAN), 0, int(_T["leans"]))
	var r: Array = _T["rings"][0 if n == 0 else 1 + (n - 1) * 8 + posmod(roundi(way.angle() / TAU * 8.0), 8)]
	return Vector3(float(r[0]), float(r[1]), float(r[2])).normalized()


func _tears(q: Dictionary) -> void:
	var t: float = h.act["t"] if h.act != null else 0.0
	var foot: Vector2 = h.out_at
	if q["how"] == "stands":
		var l: Vector2 = (q["way"] as Vector2) * float(q["lean"])
		var n := clampi(roundi(l.length() / LEAN), 0, int(_T["leans"]))
		var film := "anchor" if n == 0 else "leans"
		var i := 0 if n == 0 else (n - 1) * 8 + posmod(roundi(l.angle() / TAU * 8.0), 8)
		_put("post", film, i, foot)
		_shade("post", film, i, foot)
		var r: Array = _T["rings"][0 if n == 0 else 1 + i]
		q["ring"] = Vector3(foot.x + float(r[0]), foot.y + float(r[1]), float(r[2]) * UP)
	else:
		_pours(q, 1.0)
	for k in (h.TEARS["heaves"] as Array).size():
		if t > float(h.TEARS["heaves"][k]) + 0.12 and _heaved < k and t < float(h.TEARS["up"]):
			_heaved = k
			_throws(foot, 9 + 4 * k, 0.8)
	if t >= float(h.TEARS["up"]) and _heaved < 9:
		_heaved = 9
		_out_since = _t
		_throws(foot, 26, 1.25)
	if t >= float(h.TEARS["up"]) and int(_t * 30.0) % 3 == 0:
		_throws(foot, 3, 0.7)


func _throws(at: Vector2, n: int, hard: float) -> void:
	for i in n:
		var a := CoFx._hash(i, int(_t * 60.0) % 83) * TAU
		_bits.append({"at": at + Vector2.from_angle(a) * 0.75, "v": Vector2.from_angle(a) * (0.7 + 1.7 * CoFx._hash(i, 2)) * hard, "z": 4.0, "u": (90.0 + 130.0 * CoFx._hash(i, 3)) * hard, "k": i, "t": 0.0})


## Water runs off it in strings, clods let go of it.
func _pours(q: Dictionary, k: float) -> void:
	if k <= 0.02:
		return
	var u: Vector3 = q["u"]
	var w := Vector2(-u.y, u.x).normalized() if Vector2(u.x, u.y).length() > 0.05 else Vector2(0.7, -0.7)
	for i in roundi(46 * k):
		var a := -1.7 + 3.6 * CoFx._hash(i, 51)
		var b := (CoFx._hash(i, 52) - 0.5) * (2.9 if a < -0.4 else 0.4)
		var at := Vector2(q["at"].x + u.x * a + w.x * b, q["at"].y + u.y * a + w.y * b)
		var z: float = float(q["z"]) + u.z * a * 39.2 - 8.0
		var fall := fmod(_t * (1.3 + CoFx._hash(i, 53)) + CoFx._hash(i, 54), 1.0)
		z -= 210.0 * fall * fall + 30.0 * fall
		if z > 0.0:
			_drops.append([at, z, 3.0 + 13.0 * fall])
	if int(_t * 30.0) % 2 == 0 and k > 0.4:
		var i := int(_t * 60.0) % 97
		_bits.append({"at": Vector2(q["at"].x - u.x * 1.5 + w.x * 2.6 * (CoFx._hash(i, 55) - 0.5), q["at"].y - u.y * 1.5 + w.y * 2.6 * (CoFx._hash(i, 55) - 0.5)), "v": Vector2.ZERO, "z": maxf(3.0, float(q["z"]) - u.z * 60.0), "u": -20.0, "k": i, "t": 0.0})


func _ring_at(q: Dictionary) -> Vector3:
	if q.has("ring"):
		return q["ring"]
	var u: Vector3 = q["u"]
	return Vector3(q["at"].x + u.x * 2.4, q["at"].y + u.y * 2.4, float(q["z"]) + u.z * 2.4 * 39.2)


## THE ONE CHAIN: from his fists to its ring. It touches the ground nowhere.
func _chain(_dt: float) -> void:
	if now.is_empty() or now["how"] == "held" or _dying >= 0.0:
		return
	var to := _ring_at(now)
	var act = h.act
	var slack := 0.05
	if act != null and act["id"] == "home" and float(act["t"]) > 0.14:
		slack = 0.5
	elif act != null and act.has("fell"):
		slack = 0.42 + 0.1 * sin(_t * 5.0)
	_run_(hands, to, slack)


func _run_(a: Vector3, b: Vector3, slack: float) -> void:
	var pts: Array = []
	for i in 13:
		var u := i / 12.0
		var p := a.lerp(b, u)
		pts.append([Vector2(p.x, p.y), maxf(9.0, p.z - slack * 39.2 * 4.0 * u * (1.0 - u))])
	_links("g", pts, true, 0, 0.03)
	# (from his fists an end to each of his wrists is in his pictures)


func _loose() -> void:
	pass


func _wants_up() -> bool:
	return h.act != null and str(h.act["id"]) in ["whirl", "smash"]


## Where it strikes, and nowhere else, sand goes up: in a crown, and most of it on, the way it came.
func crater(at: Vector2, great: bool) -> void:
	super(at, great)
	var way: Vector2 = (at - m.world).normalized()
	for i in (26 if great else 13):
		var a := i / (26.0 if great else 13.0) * TAU + 0.3 * CoFx._hash(i, 5)
		var on := maxf(0.0, Vector2.from_angle(a).dot(way))
		_bits.append({"at": at + Vector2.from_angle(a) * 0.7, "v": Vector2.from_angle(a) * (1.0 + 2.2 * CoFx._hash(i, 6)) + way * 1.6 * on, "z": 3.0, "u": (120.0 + 190.0 * CoFx._hash(i, 7)) * (1.0 if great else 0.75), "k": i, "t": 0.0})


## THE CAMERA goes up as far as the anchor's way over his head needs it.
const REACHES := 185.0
func _look(dt: float) -> void:
	_moon()
	var hero = m.mgr.hero
	if hero == null or hero._cam == null or _hidden() or not lean_:
		return
	if Cine._on != null and is_instance_valid(Cine._on):
		_up = 0.0
		return
	var act = h.act
	var his: bool = act != null and not m.dead and hero.alive and (str(act["id"]) == "whirl" and float(act["t"]) < 2.2 or str(act["id"]) == "smash" and float(act["t"]) < 0.8)
	var was := _up
	_up = move_toward(_up, 1.0 if his else 0.0, dt / (0.4 if his else 0.6))
	if _up <= 0.0:
		if was > 0.0:
			hero.lean = Vector2.ZERO
		return
	if his:
		var half: float = m.get_viewport().get_visible_rect().size.y / 2.0
		_need = clampf(m.position.y - 372.0 - (hero.position.y - 24.0) + half, -REACHES, 0.0)
	hero.lean = Vector2(0.0, _need * _up * _up * (3.0 - 2.0 * _up))


# --- HIS END, where he is killed ---

const FALLS := {"slips": 0.6, "down": 0.95, "opens": 1.45, "breath": 1.6, "lies": 3.0, "long": 3.6}
var _u0 := {}
func _end(dt: float) -> void:
	var t0 := _dying
	_dying += dt
	var t := _dying
	if _u0.is_empty():
		if h.signs != null and is_instance_valid(h.signs):
			h.signs.queue_free()
		h.signs = null
		_u0 = last if not last.is_empty() else {"how": "held"}
		var talk = m.mgr.main._speech if m.mgr.main != null else null
		if talk != null and "_end_t" in talk and talk._end_t > 0.0:
			talk._end_t = maxf(talk._end_t, 4.4)
		if m.mgr.loot != null:
			for i in m.mgr.loot._drops.size():
				var d: Dictionary = m.mgr.loot._drops[i]
				if str(d["kind"]) != "stone" and float(d["age"]) < 0.5:
					d["held"] = true
					d["age"] = -3.9
					if is_instance_valid(d["node"]):
						d["node"].visible = false
	m.face = Vector2.from_angle(_from.angle() + wrapf(PI * 0.25 - _from.angle(), -PI, PI) * smoothstep(0.25, 1.0, t))
	for q in [m.face, Vector2(1, 1)]:
		m.art.want("fall", m.art.side_of(q.x, q.y)[0])
	m._set_list("fall")
	m._anim_t = minf(t, float(FALLS["long"]) - 0.01)
	_falling(t0, t)


## The anchor falls out of the air beside him; the chain runs out of his hands and lies.
func _falling(t0: float, t: float) -> void:
	var f := Vector2(0.7071, 0.7071)
	var side := Vector2(f.y, -f.x)
	var hit := func(at: float) -> bool: return t0 < at and t >= at
	var lies: Vector2 = m.world + side * 3.0 + f * 0.1
	# (out of the air at once if it was flying as he was killed; else out of his hands as the blow fails)
	if not _u0.has("q") and (_u0["how"] != "held" or t >= float(FALLS["slips"])):
		var q: Dictionary = _u0 if _u0["how"] != "held" else h._shoulder(m)
		_u0 = {"how": "falls", "q": {"at": q["at"], "z": q["z"], "u": q["u"], "how": "air"}, "from": t}
		if (q["at"] as Vector2).distance_to(m.world) > 2.2:
			_u0["to"] = q["at"]
	if hit.call(float(FALLS["opens"])):
		h._sound(m, "an_opens")
	if hit.call(float(FALLS["breath"])):
		h._sound(m, "an_breath")
	if hit.call(float(FALLS["lies"]) - 0.05):
		h._sound(m, "an_falls")
		m.mgr.hero.kick(3.0)
		for i in 10:
			var a := i * 0.63
			_bits.append({"at": m.world - side * 1.6 + Vector2.from_angle(a) * 0.5, "v": Vector2.from_angle(a) * 0.9, "z": 3.0, "u": 50.0 + 60.0 * CoFx._hash(i, 3), "k": i, "t": 0.0})
	if not _u0.has("q"):
		now = {}
		return
	var to: Vector2 = _u0.get("to", lies)
	var u := clampf((t - float(_u0["from"])) / 0.34, 0.0, 1.0)
	var q: Dictionary = _u0["q"]
	if u < 1.0:
		var w := Vector3(q["u"].x, q["u"].y, 0.0)
		now = {"at": (q["at"] as Vector2).lerp(to, u), "z": lerpf(q["z"], 13.0, u * u), "u": (q["u"] as Vector3).lerp(w.normalized() if w.length() > 0.1 else Vector3(f.x, f.y, 0.0), u).normalized(), "how": "air"}
	else:
		if not _u0.has("lay"):
			_u0["lay"] = t
			crater(to, true)
			m.mgr.hero.kick(5.0)
			h._sound(m, "an_slips")
			h._sound(m, "an_runs")
		var az := posmod(roundi(atan2(float(q["u"].y), float(q["u"].x)) / TAU * 16.0), 16)
		now = {}
		_put("stone", "lies3", az, to)
		_shade("stone", "lies3", az, to)


func _end_chain(_dt: float) -> void:
	pass


func _bubble() -> void:
	pass
