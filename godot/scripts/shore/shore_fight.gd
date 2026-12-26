## WHAT IS SEEN OF THE CHAINED ONE'S FIGHT ON HIS SHORE BUT HIMSELF (ship_shore.gd SHORE; anchor_fight.gd says where the anchor is; its own film pictures are src/art/shore_things.ts, in the place's own
## numbers): the two ribs of a hull, the fires, what is thrown up and lies, the prints; the anchor in the air and stuck in the sand, the one chain from his fists to its ring; how it is torn out; and his
## end where he stands. While he holds the anchor it is in his own pictures. While it flies nothing of it is on the ground but its shade (anchor_signs.gd).
extends "res://scripts/chained_fight_fx.gd"

const Shore := preload("res://scripts/shore/ship_shore.gd")


const LEAN := 0.13
## (which rib of a hull stands at each of his two places)
const KIND := [3, 2]


var place


var _T := {}


var _tex: Texture2D


var _cast: Node2D


var _shades := {}


var _shaded := {}


func begin(who, brain) -> void:
	place = who.mgr.main.prison_anew
	_T = place.things()
	_tex = place.things_sheet()
	_cast = place._cast
	if _air == null:
		_air = load("res://assets/monsters/anchor_air.png")
		_air_ink = Anew.ink(Anew.ink_of(brain.FIGURE))
	super(who, brain)
	# (after everybody has moved and has his picture of this frame: else the chain and the anchor trail a picture behind his fists)
	process_priority = 90000
	_marks.material = place.marks_mat()


## (his entrance has him still, but out of it already: his iron is his own again)
var early := false


func _hidden() -> bool:
	return not early and super()


func _clear() -> void:
	super()
	for s in _shades.values():
		if is_instance_valid(s):
			s.queue_free()
	_shades.clear()


func _put(key: String, film: String, i: int, at: Vector2, high := 0.0, deeper := 0.0, a := 1.0, old := false) -> void:
	if old or not _T["films"].has(film):
		super(key, film, i, at, high, deeper, a, old)
		return
	var f: Array = _T["films"][film]
	if i < 0 or i >= int(f[1]) or a <= 0.01 or perils.stands == null:
		return
	var s = _spr.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		perils.stands.add_child(s)
		_spr[key] = s
	_used[key] = true
	var q: Array = _T["pics"][int(f[0]) + i]
	var scr := Iso.to_screen(at.x, at.y).round()
	var y := (at.x + at.y + deeper) * 16.0
	s.visible = true
	s.material = place.things_mat()
	s.texture = _tex
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.position = Vector2(scr.x, y)
	s.offset = Vector2(float(q[4]), float(q[5]) + scr.y - y - roundf(high))
	s.self_modulate = Color(1, 1, 1, a)


## The shade of a picture on the sand, and itself in the wet of it.
func _shade(key: String, film: String, i: int, at: Vector2, high := 0.0) -> void:
	var f: Array = _T["films"][film]
	var q: Array = _T["pics"][int(f[0]) + i]
	var foot := Iso.to_screen(at.x, at.y).round()
	for w in 2:
		var k := key + ("w" if w else "")
		var s = _shades.get(k)
		if s == null or not is_instance_valid(s):
			s = Sprite2D.new()
			s.centered = false
			s.region_enabled = true
			_cast.add_child(s)
			_shades[k] = s
		_shaded[k] = true
		s.visible = true
		s.texture = _tex
		s.region_rect = Rect2(q[0], q[1], q[2], q[3])
		s.offset = Vector2(float(q[4]), float(q[5]) - high)
		s.material = place.thing_cast(w == 1)
		s.self_modulate = Color(0.5, 1, 1)
		s.transform = place._laid(foot, w == 1, at)


func _process(dt: float) -> void:
	_shaded.clear()
	super(dt)
	if not is_instance_valid(place):
		return
	for k in _shades:
		if not _shaded.has(k) and is_instance_valid(_shades[k]):
			_shades[k].visible = false
	place.dusk = 0.0
	for i in 4:
		var on: bool = i < h.baskets.size()
		var at: Vector2 = h.baskets[i]["at"] if on else Vector2(-99, -99)
		var f := 0.0
		if on and h.baskets[i]["lit"]:
			f = 1.0
		place.fires[i] = Vector4(at.x, at.y, f, 4.4 + 0.25 * sin(_t * 7.0 + i * 2.0) + 0.15 * sin(_t * 17.0 + i))


func _stands(dt: float) -> void:
	_waters(dt)
	for i in h.columns.size():
		var c: Dictionary = h.columns[i]
		var since: float = h._clock - float(c["since"])
		var shake := 1.6 * sin(_t * 70.0) * exp(-since * 9.0) if since < 0.6 else 0.0
		var at: Vector2 = c["at"] + Vector2(shake, -shake) * 0.02
		_put("col%d" % i, "stake%d" % KIND[i % 2], 2 - int(c["hp"]), at, _jumps(at))
		_shade("col%d" % i, "stake%d" % KIND[i % 2], 2 - int(c["hp"]), at)
		if int(c["hp"]) < int(c.get("was", 2)):
			_splinter(c["at"], int(c["hp"]) == 0)
		c["was"] = c["hp"]
	for i in h.baskets.size():
		var b: Dictionary = h.baskets[i]
		var at: Vector2 = b["at"]
		var tip: Vector2 = at + (Vector2(0.05, -0.05) if i % 2 else Vector2(-0.06, 0.04)) * 1.62
		var jump := _jumps(at)
		_put("bas%d" % i, "basket", i % 2, at, jump)
		_shade("bas%d" % i, "basket", i % 2, at)
		var r := _t - _roar
		if r >= 0.0 and r < 0.45:
			var side := Iso.to_screen(at.x, at.y).x - Iso.to_screen(m.world.x, m.world.y).x
			_put("fla%d" % i, "flameR" if side > 0.0 else "flameL", int(_t * 18.0 + i) % 3, tip, 66.0 + jump, at.x + at.y - tip.x - tip.y + 0.05)
		elif b["lit"]:
			_put("fla%d" % i, "flame", int(_t * 13.0 + i * 3) % 10, tip, 62.0 + jump, at.x + at.y - tip.x - tip.y + 0.05)
	_anchor(dt)
	_torn_up(dt)
	for b in _bits:
		b["t"] = float(b["t"]) + dt
		b["at"] = (b["at"] as Vector2) + (b["v"] as Vector2) * dt * (1.0 if float(b["z"]) > 0.0 else 0.0)
		b["u"] = float(b["u"]) - 520.0 * dt
		b["z"] = maxf(0.0, float(b["z"]) + float(b["u"]) * dt)
		if not b.has("w") and float(b["z"]) <= 0.0 and float(b["t"]) > 0.06:
			# (wet sand stays where it falls, and is sand again)
			if place.bare_at(b["at"]):
				_splats.append([b["at"], _t, int(b["k"])])
			b["t"] = 99.0
	while _splats.size() > 60:
		_splats.pop_front()
	_bits = _bits.filter(func(b): return float(b["t"]) < 90.0)
	for i in _bits.size():
		var b: Dictionary = _bits[i]
		# (what the chains and the anchor throw is sand; what a mast throws is wood, told by `w`, its size)
		# (it falls apart as it flies: a clod, three, crumbs and drops)
		var film := "bit%d" % (int(b["w"]) if b.has("w") else mini(6, 4 + int(b["k"]) % 2 + int(float(b["t"]) / 0.2)))
		_put("bit%d" % i, film, posmod(int(minf(float(b["t"]), 0.7) * 16.0) + i, 8), b["at"], maxf(2.0, b["z"]))
	# (sand is sand again in a second and a half; wood lies a little longer)
	_bits = _bits.filter(func(b): return float(b["t"]) < (3.2 if b.has("w") else 1.7))


## Pieces of a mast, of four sizes, thrown the way the blow went.
func _splinter(at: Vector2, great: bool) -> void:
	var way: Vector2 = (at - m.world).normalized() if at.distance_to(m.world) > 0.1 else Vector2(1, 0)
	for i in (18 if great else 7):
		var r := CoFx._hash(i, int(_t * 60.0) % 97)
		var a := way.angle() + (r - 0.5) * 2.4
		_bits.append({"at": at + Vector2.from_angle(a) * 0.3, "v": Vector2.from_angle(a) * (1.2 + 3.6 * CoFx._hash(i, 4)), "z": 20.0 + 70.0 * CoFx._hash(i, 5), "u": 90.0 + 130.0 * CoFx._hash(i, 6), "k": i, "w": [3, 2, 3, 1, 2, 3, 0, 2, 1][i % 9] if great else 2 + i % 2, "t": 0.0})


func _furnish() -> void:
	pass


func _draw_ground() -> void:
	pass


## (what lies in the sand: old furrows, fresh ones, the hole, where the anchor came down, his prints and the hero's)
func _draw_marks() -> void:
	var now := _t - maxf(0.0, _dying)
	if h.fell >= 0.0 and h.post != Vector2.INF:
		if _out_since < 0.0:
			_out_since = _t
		# (water runs into it)
		_pic(_marks, "hole", clampi(int((_t - _out_since - 0.5) * 1.6), 0, int(_T["films"]["hole"][1]) - 1), h.post)
	_splats = _splats.filter(func(q): return _t - float(q[1]) < 5.0)
	for q in _splats:
		_pic(_marks, "splat", int(q[2]) % 4, q[0], clampf((5.0 - (_t - float(q[1]))) / 1.5, 0.0, 1.0))
	for q in _pits:
		_pic(_marks, "pit", q["n"], q["at"])
	_craters = _craters.filter(func(q): return now - float(q["t"]) < FRESH)
	for q in _craters:
		_pic(_marks, "crater" if int(q["k"]) == 0 else "scar", int(q["n"]) % 3, q["at"], clampf((FRESH - (now - float(q["t"]))) / 2.0, 0.0, 1.0))
	_prints()


## (clods that have fallen: where, when, which)
var _splats: Array = []


var _out_since := -1.0


## Where it strikes, and nowhere else, sand goes up: in a crown, and most of it on, the way it came; and a hole stays for a while.
func crater(at: Vector2, great: bool) -> void:
	# (on the water it leaves no hole: it goes up, and rings go out)
	if great and at.x < _shore_at(at.y) + 0.9:
		_goes_in(0, Vector2(minf(at.x, _shore_at(at.y) - 0.35), at.y), 0.0)
		if at.x < _shore_at(at.y) + 0.1:
			return
	_craters.append({"at": at, "t": _t, "k": 0 if great else 1, "n": _craters.size() + int(at.x * 3.0)})
	if _craters.size() > 5:
		_craters.pop_front()
	var way: Vector2 = (at - m.world).normalized()
	for i in (26 if great else 13):
		var a := i / (26.0 if great else 13.0) * TAU + 0.3 * CoFx._hash(i, 5)
		var on := maxf(0.0, Vector2.from_angle(a).dot(way))
		_bits.append({"at": at + Vector2.from_angle(a) * 0.7, "v": Vector2.from_angle(a) * (1.0 + 2.2 * CoFx._hash(i, 6)) + way * 1.6 * on, "z": 3.0, "u": (120.0 + 190.0 * CoFx._hash(i, 7)) * (1.0 if great else 0.75), "k": i, "t": 0.0})


## THE HEAVIEST BLOW: buried to the crown at `at`, come down the way `way`. A deep pit with a rim of plates and long cracks, which stays; plates of wet sand thrown high, that come down again and break; the
## crown the ground gives up, of water in the pool and of wet sand beyond it, in a few great sheets; a low wave that runs out over all that is struck (anchor_signs.gd surge); and what stands about jumps.
var _pits: Array = []
var _slabs: Array = []
var _crowns: Array = []
var _slammed := -9.0
var _slam_at := Vector2.ZERO
## (where the ring's own water stands, its middle and how far: src/art/ship_shore.ts POOLS)
const POOL := 4.6


func slams(at: Vector2, way: Vector2) -> void:
	_slammed = _t
	_slam_at = at
	if at.x < _shore_at(at.y) + 0.9:
		_goes_in(0, Vector2(minf(at.x, _shore_at(at.y) - 0.35), at.y), 0.0)
	else:
		_pits.append({"at": at, "n": (_pits.size() * 3 + int(absf(way.angle()) * 5.0)) % 4})
		if _pits.size() > 9:
			_pits.pop_front()
	_crowns.append({"at": at, "t": _t, "wet": at.distance_to(h.mid) < POOL})
	var seed_ := int(at.x * 13.0 + at.y * 29.0) + _pits.size() * 7
	for i in 11:
		var a := i / 11.0 * TAU + 0.5 * CoFx._hash(i, seed_)
		var on := Vector2.from_angle(a)
		var far := 0.8 + 1.5 * CoFx._hash(i, seed_ + 1)
		_slabs.append({"at": at + on * 0.75, "v": on * far + way * 0.7, "z": 6.0, "u": 250.0 + 170.0 * CoFx._hash(i, seed_ + 2), "k": [0, 1, 0, 2, 1, 0, 2, 1, 0, 1, 2][i], "i": int(CoFx._hash(i, seed_ + 3) * 8.0), "spin": (9.0 + 9.0 * CoFx._hash(i, seed_ + 4)) * (1.0 if i % 2 else -1.0), "t": 0.0})
	for i in 44:
		var a := i / 44.0 * TAU + 0.4 * CoFx._hash(i, seed_ + 5)
		_bits.append({"at": at + Vector2.from_angle(a) * (0.5 + 0.6 * CoFx._hash(i, seed_ + 6)), "v": Vector2.from_angle(a) * (1.2 + 3.4 * CoFx._hash(i, seed_ + 7)) + way * 0.8, "z": 4.0, "u": 150.0 + 260.0 * CoFx._hash(i, seed_ + 8), "k": i, "t": 0.0})
	if h.signs != null and is_instance_valid(h.signs):
		h.signs.surge(at)


## (how high what stands there is thrown by it just now: the nearer the sooner and the higher)
func _jumps(at: Vector2) -> float:
	var far := at.distance_to(_slam_at)
	var u := (_t - _slammed - far * 0.022) / 0.26
	return 13.0 * exp(-far * 0.1) * 4.0 * u * (1.0 - u) if u > 0.0 and u < 1.0 else 0.0


func _torn_up(dt: float) -> void:
	for i in _crowns.size():
		var c: Dictionary = _crowns[i]
		var n := int((_t - float(c["t"])) / 0.045)
		if n < 0 or n >= 16:
			continue
		var name := "wave" if c["wet"] else "clay"
		_put("crB%d" % i, name + "B", n, c["at"], 0.0, -1.0)
		_put("crF%d" % i, name + "F", n, c["at"], 0.0, 1.3)
	_crowns = _crowns.filter(func(c): return _t - float(c["t"]) < 0.8)
	for q in _slabs:
		q["t"] = float(q["t"]) + dt
		q["u"] = float(q["u"]) - 760.0 * dt
		q["z"] = float(q["z"]) + float(q["u"]) * dt
		q["at"] = (q["at"] as Vector2) + (q["v"] as Vector2) * dt
		if float(q["z"]) <= 0.0:
			# (it breaks where it falls)
			_splats.append([q["at"], _t, int(q["i"])])
			for i in 5:
				var a := i * 1.26 + float(q["i"])
				_bits.append({"at": q["at"] + Vector2.from_angle(a) * 0.15, "v": Vector2.from_angle(a) * 1.3, "z": 3.0, "u": 70.0 + 50.0 * CoFx._hash(i, int(q["i"])), "k": i + int(q["i"]), "t": 0.0})
	_slabs = _slabs.filter(func(q): return float(q["z"]) > 0.0)
	for i in _slabs.size():
		var q: Dictionary = _slabs[i]
		_put("slab%d" % i, "slab%d" % int(q["k"]), posmod(int(q["i"]) + int(float(q["t"]) * float(q["spin"])), 8), q["at"], q["z"])


## (what flies off its flukes as it is hauled down: torn strands along the way they came; drawn by _draw_glow)
var _strands: Array = []


func _streaks() -> void:
	if now.is_empty() or not now.get("falls", false) or now["how"] != "air" or h.act == null:
		return
	var go: float = h.let_go()
	var t: float = h.act["t"]
	for k in 15:
		# (from one fluke's tip over the crown to the other's)
		var th := (k / 14.0 - 0.5) * 2.5
		var long := 0.045 + 0.075 * CoFx._hash(k, int(t * 40.0) % 31) * (1.0 - 0.35 * absf(th))
		var pts := PackedVector2Array()
		for j in 7:
			var s := t - go - long * j / 6.0
			if s < float(h.BURIES["hauls"]) - 0.03:
				break
			var q: Dictionary = h._slams(m, s)
			var u: Vector3 = q["u"]
			var w := u.cross(Vector3(1.225, 1.225, 1.0).normalized()).normalized()
			var p := u * (1.85 - 1.85 * cos(th) - 1.75) + w * 1.85 * sin(th)
			pts.append((Iso.to_screen(q["at"].x + p.x, q["at"].y + p.y) - Vector2(0, float(q["z"]) + p.z * UP)))
		if pts.size() > 1:
			_strands.append([pts, k])


func _pic(on: Node2D, film: String, i: int, at: Vector2, a := 1.0) -> void:
	var q: Array = _T["pics"][int(_T["films"][film][0]) + i]
	var o := Iso.to_screen(at.x, at.y).round()
	on.draw_texture_rect_region(_tex, Rect2(o + Vector2(q[4], q[5]), Vector2(q[2], q[3])), Rect2(q[0], q[1], q[2], q[3]), Color(1, 1, 1, a))


## PRINTS. The hero's: one to each step he walks, left and right of his way, none where he swiped; what he smells is six seconds old at most (chained_fight.gd), and so long
## they stand clear; then the wet sand closes over them. His own: longer, bare, clawed.
const CLEAR := 6.0


const CLOSES := 2.5


var _steps: Array = []


var _his: Array = []


var _hero_at := Vector2.INF


var _he_at := Vector2.INF


var _foot := 1


var _his_foot := 1


func _prints() -> void:
	var hero = m.mgr.hero
	if hero != null and hero.alive:
		var at: Vector2 = hero.world
		var swift: bool = _hero_at == Vector2.INF or at.distance_to(_hero_at) > 1.4 or hero._act == "lunge" or h._swiped > 0.0
		if swift:
			_hero_at = at
		elif at.distance_to(_hero_at) > 0.56:
			var d := (at - _hero_at).normalized()
			_foot = -_foot
			_steps.append({"at": at - d * 0.1 + d.orthogonal() * 0.19 * _foot, "a": d.angle(), "f": _foot, "t": h._clock})
			_hero_at = at
	if not _hidden() and _dying < 0.0:
		var at: Vector2 = m.world
		if _he_at == Vector2.INF or at.distance_to(_he_at) > 3.0:
			_he_at = at
		elif at.distance_to(_he_at) > 0.95:
			var d := (at - _he_at).normalized()
			_his_foot = -_his_foot
			_his.append({"at": at - d * 0.3 + d.orthogonal() * 0.2 * _his_foot, "a": d.angle(), "f": _his_foot, "t": h._clock})
			_he_at = at
	_steps = _steps.filter(func(q): return h._clock - float(q["t"]) < CLEAR + CLOSES)
	_his = _his.filter(func(q): return h._clock - float(q["t"]) < 9.0)
	for q in _his:
		_pic(_marks, "clawL" if int(q["f"]) > 0 else "clawR", posmod(roundi(float(q["a"]) / TAU * 16.0), 16), q["at"], clampf((9.0 - (h._clock - float(q["t"]))) / 3.0, 0.0, 1.0))
	for q in _steps:
		_pic(_marks, "bootL" if int(q["f"]) > 0 else "bootR", posmod(roundi(float(q["a"]) / TAU * 16.0), 16), q["at"], clampf((CLEAR + CLOSES - (h._clock - float(q["t"]))) / CLOSES, 0.0, 1.0))


func _draw_floor() -> void:
	pass


func _draw_night() -> void:
	pass


## What gives light: the sparks of the sweep, the torn link on his wrist; the sky in the hero's prints, once it is dusk.
func _draw_glow() -> void:
	for q in _drops:
		var o := Iso.to_screen(q[0].x, q[0].y).round() - Vector2(0, roundf(q[1]))
		_glow.draw_rect(Rect2(o, Vector2(2, q[2] if q.size() > 2 else 2.0)), Color(0.86, 0.9, 0.84))
	_drops.clear()
	for q in _strands:
		var pts: PackedVector2Array = q[0]
		for j in pts.size() - 1:
			# (in dots of two, as everything here; bright at its head, breaking off behind)
			var a: Vector2 = pts[j]
			var b: Vector2 = pts[j + 1]
			var n := maxi(1, int(maxf(absf(b.x - a.x), absf(b.y - a.y)) / 2.0))
			for i in n:
				if CoFx._hash(int(q[1]) * 7 + i / 5, j) < 0.13 * j:
					continue
				var o := (a.lerp(b, float(i) / n) / 2.0).floor() * 2.0
				_glow.draw_rect(Rect2(o, Vector2(2, 4 if j < 2 and int(q[1]) % 3 == 0 else 2)), [Color(0.90, 0.93, 0.95), Color(0.72, 0.78, 0.86), Color(0.55, 0.60, 0.74)][mini(2, j / 2)])
	_strands.clear()
	_glints = _glints.filter(func(q): return _t - float(q[1]) < 0.22)
	for b in h.baskets:
		if b["lit"]:
			var o := Iso.to_screen(b["at"].x, b["at"].y) - Vector2(0, 74)
			var f := 0.94 + 0.06 * sin(_t * 9.0 + o.x)
			_glow.draw_texture_rect(Glow.tex(), Rect2(o - Vector2(46, 46) * f, Vector2(92, 92) * f), false, Color(1.0, 0.5, 0.18, 0.16))


func _dust() -> void:
	for q in _puffs:
		if q.get("told", false):
			continue
		q["told"] = true
		for i in 1:
			var a := CoFx._hash(i, int(float(q["t"]) * 60.0) % 89) * TAU
			_bits.append({"at": q["at"], "v": Vector2.from_angle(a) * (0.5 + 1.1 * CoFx._hash(i, 3)), "z": 3.0, "u": 55.0 + 70.0 * CoFx._hash(i, 4), "k": 1, "t": 1.0})
	_puffs = _puffs.filter(func(q): return _t - float(q["t"]) < 0.4)
	while _bits.size() > 90:
		_bits.pop_front()


func _shore_at(y: float) -> float:
	var line: Array = place.head["more"]["edge"]
	return float(line[clampi(roundi(y * 8.0), 0, line.size() - 1)])


## Something heavy goes under there: the crown of water, the rings.
var _splashes: Array = []


func _goes_in(i: int, at: Vector2, kick: float) -> void:
	_splashes.append([at, _t])
	place.rings[i] = Vector4(at.x, at.y, 0.0, 1.0)
	m.mgr.hero.kick(kick)


## The rings that go out where something fell into the water, and what it threw up.
func _waters(dt: float) -> void:
	for i in 2:
		if place.rings[i].w > 0.0:
			place.rings[i].z += dt
			place.rings[i].w = maxf(0.0, place.rings[i].w - dt * 0.28)
	for q in _splashes:
		var i := int((_t - float(q[1])) * 17.0)
		if i < 12:
			_put("splash%d" % _splashes.find(q), "splash", i, q[0], 0.0, 0.6)


## (drops in the air this frame, drawn by _draw_glow)
var _drops: Array = []


# --- the anchor ---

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


## (its pictures by themselves: which one shows its shank that way)
static func _view(u: Vector3, bites := false, flat := false, deep := false) -> Array:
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
		if deep:
			n += w
			w = Its.BURIED["ways"]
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
	var p := _view(q["u"], q["how"] == "bites", q.get("flat", false), q.get("deep", false))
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
	if q.get("deep", false):
		# (its shaft shudders after the blow)
		var since := _t - _slammed
		o.x += roundf(3.4 * sin(since * 74.0) * exp(-since * 5.0)) if since < 0.9 else 0.0
		deeper += 0.25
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
	_streaks()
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
	if _dying >= 0.0:
		_end_chain(_dt)
		return
	if now.is_empty() or now["how"] == "held":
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


## (a check that has the camera itself says no)
var lean_ := true
## THE CAMERA goes up as far as the anchor's way over his head needs it.
const REACHES := 250.0
var _jolted := false
func _look(dt: float) -> void:
	var hero = m.mgr.hero
	if hero == null or hero._cam == null or _hidden() or not lean_:
		return
	if Cine._on != null and is_instance_valid(Cine._on):
		_up = 0.0
		return
	var act = h.act
	var his: bool = act != null and not m.dead and hero.alive and (str(act["id"]) == "whirl" and float(act["t"]) < h.let_go() + float(h.WHIRL["flies"]) - 0.04 or str(act["id"]) == "smash" and float(act["t"]) < 0.8 or str(act["id"]) == "chop" and float(act["t"]) < 0.62)
	var was := _up
	_up = move_toward(_up, 1.0 if his else 0.0, dt / (0.4 if his else 0.6))
	# (the heaviest blow: the whole picture drops with it, and comes up again)
	var since := _t - _slammed
	var jolt := -20.0 * exp(-since * 9.0) * cos(since * 27.0) if since >= 0.0 and since < 0.5 else 0.0
	if _up <= 0.0 and jolt == 0.0:
		if was > 0.0 or _jolted:
			hero.lean = Vector2.ZERO
		_jolted = false
		return
	_jolted = jolt != 0.0
	if his:
		var half: float = m.get_viewport().get_visible_rect().size.y / 2.0
		_need = clampf(m.position.y - (440.0 if str(act["id"]) == "whirl" else 372.0) - (hero.position.y - 24.0) + half, -REACHES, 0.0)
	hero.lean = Vector2(0.0, _need * _up * _up * (3.0 - 2.0 * _up) + roundf(jolt))


# --- HIS END, where he is killed ---

const FALLS := {"slips": 0.6, "joins": 0.86, "knee": 1.1, "opens": 1.45, "breath": 1.6, "lies": 2.78, "long": 3.6}
var _u0 := {}
## (struck while it was out of his hands: his own pictures of that, till they join the others)
var _bare := false
func _end(dt: float) -> void:
	var t0 := _dying
	_dying += dt
	var t := _dying
	if _u0.is_empty():
		_u0 = last if not last.is_empty() else {"how": "held"}
		_bare = _u0["how"] != "held"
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
	if not _u0.has("ends"):
		_lays()
	# (struck, he staggers back, away from it)
	var k := smoothstep(0.0, 0.55, t) if _bare else smoothstep(float(FALLS["slips"]) - 0.1, 1.05, t)
	m.world = _stood + _back * k
	m._place()
	m.face = Vector2.from_angle(_from.angle() + wrapf(_turns.angle() - _from.angle(), -PI, PI) * smoothstep(0.25, 1.0, t))
	var l := _sinks if t >= float(FALLS["joins"]) else "bare" if _bare else "slip"
	for q in [m.face, _turns]:
		m.art.want(_sinks, m.art.side_of(q.x, q.y)[0])
		m.art.want(l, m.art.side_of(q.x, q.y)[0])
	m._set_list(l)
	m._anim_t = minf(t, float(FALLS["long"]) - 0.01) - (float(FALLS["joins"]) if l == _sinks else 0.0)
	_falling(t0, t)


## HOW THE TWO OF THEM LIE: he comes to lie on the side away from it, flat along the floor, his breast to us, and sand is to be seen between the two all along. He can go over four ways: turned to the
## one or the other of the floor's two ways toward us, on his right side or on his left. What is stuck stays where it is, and he staggers back from it as far as he must; what is in the air or in his
## hands comes down where it was going, but clear of him.
const WAYS_DOWN := [[Vector2(1, 0), "sinkR"], [Vector2(0, 1), "sinkL"], [Vector2(0, 1), "sinkR"], [Vector2(1, 0), "sinkL"]]
## (a hand's breadth on the picture, dots)
const APART := 24.0
var _turns := Vector2(1, 0)
var _sinks := "sinkR"
var _stood := Vector2.ZERO
var _back := Vector2.ZERO


func _lays() -> void:
	_stood = m.world
	var q: Dictionary = _u0 if _bare else h._shoulder(m).merged({"how": "held"})
	var d: Vector2 = q["at"] - m.world
	var ways: Array = [q]
	if q["how"] != "bites":
		ways = []
		var a := d.angle() if _bare and d.length() > 0.8 else -PI / 4.0
		for r: float in [maxf(3.4, d.length()), 4.4, 5.4]:
			for off: float in [0.0, 0.4, -0.4, 0.8, -0.8]:
				var at: Vector2 = m.world + Vector2.from_angle(a + off) * r
				if place.bare_at(at) and m.mgr.clear(at.x, at.y, 0.3) or ways.is_empty() and r > 5.0:
					ways.append(_rests(at, q["u"]))
	var least := 1e9
	for i in ways.size():
		var its := _spots(ways[i])
		var there: Vector2 = ((ways[i]["at"] as Vector2) - _stood).normalized()
		for k in WAYS_DOWN.size():
			var on := lies_along(WAYS_DOWN[k])
			var f: Vector2 = WAYS_DOWN[k][0]
			for n in 8:
				# (a step or two aside as well, clear of what stands there)
				for aside: float in [0.0, 0.7, -0.7, 1.4, -1.4]:
					var by := on * 0.3 * n + f * aside
					# (away from it, whoever else has room)
					var cost := k * 0.5 + i * 0.3 + n * 0.45 + absf(aside) * 1.2 + 5.0 * maxf(0.0, on.dot(there))
					if cost >= least:
						continue
					for p: Array in lying(_stood + by, WAYS_DOWN[k]):
						var on_screen := Iso.to_screen(p[0].x, p[0].y) - Vector2(0, p[1])
						for o: Vector2 in its:
							var gap: float = on_screen.distance_to(o) - p[2] - 8.0
							if gap < APART:
								cost += 0.6 + (APART - gap) * 0.06
						if not m.mgr.clear(p[0].x, p[0].y, 0.15) or not place.bare_at(p[0]):
							cost += 6.0
						# (the stump of a rib, and what lies broken round it; a fire)
						for c in h.columns + h.baskets:
							var off: Vector2 = c["at"] - p[0]
							if off.length() < 1.05 or absf(off.x - off.y) < 0.9 and off.x + off.y > 0.0 and off.x + off.y < (4.0 if c.has("lit") else 2.4):
								cost += 5.0
						if cost >= least:
							break
					if cost < least:
						least = cost
						_u0["ends"] = ways[i]
						_turns = f
						_sinks = WAYS_DOWN[k][1]
						_back = by


## (the way his head lies)
static func lies_along(way: Array) -> Vector2:
	var f: Vector2 = way[0]
	return Vector2(-f.y, f.x) if way[1] == "sinkR" else Vector2(f.y, -f.x)


## Him as he lies there (src/art/anchor_moves.ts LIES): [where on the floor, dots over it, how thick, dots], from his feet to his hand.
const HIM := [[0.2, -1.3, 4, 9], [0.2, -0.7, 8, 9], [0.65, 0.3, 8, 9], [0.3, 0.8, 12, 11], [0.0, 1.3, 16, 12], [0.05, 1.8, 20, 14], [0.1, 2.3, 24, 15], [0.6, 2.6, 40, 10], [0.45, 3.2, 18, 13], [0.0, 3.8, 8, 9], [0.2, 4.2, 6, 9], [1.2, 3.9, 5, 10],
	[1.7, 2.85, 18, 9], [1.7, 2.2, 10, 9], [1.7, 1.5, 6, 11], [1.65, 0.25, 9, 13]]
static func lying(at: Vector2, way: Array) -> Array:
	var f: Vector2 = way[0]
	var on := lies_along(way)
	return HIM.map(func(p: Array) -> Array: return [at + f * float(p[0]) + on * float(p[1]), float(p[2]), float(p[3])])


## The anchor as it lies there, on the picture: places all along what of it is over the sand (src/art/shore_things.ts `anchor`).
static func _spots(q: Dictionary) -> Array:
	var u: Vector3 = q["u"]
	var eye := Vector3(1.225, 1.225, 1.0).normalized()
	var w := u.cross(eye).normalized()
	if w.x - w.y < 0.0:
		w = -w
	w = (w * cos(0.42) + u.cross(w) * sin(0.42)).normalized()
	if q.get("deep", false):
		w = u.cross(eye).normalized()
		w = -w if w.z < 0.0 else w
		var level := Vector2(u.x, u.y).length()
		w = (w + 1.2 * Vector3(-u.x / level * u.z, -u.y / level * u.z, level)).normalized()
	var n := u.cross(w)
	var all: Array = []
	for i in 10:
		all.append(u * (i * 0.48 - 1.75))
	for i in 9:
		var g := (i - 4) * 0.36
		all.append(u * (1.85 - 1.85 * cos(g) - 1.75) + w * 1.85 * sin(g))
		if absf(g) > 1.0:
			all.append(u * (2.1 - 1.85 * cos(g) - 1.75) + w * 1.5 * sin(g))
	for i in 5:
		all.append(u * 1.41 + n * (i - 2) * 0.6)
	var out: Array = []
	for p: Vector3 in all:
		var z: float = float(q["z"]) + p.z * 39.2
		if z > -4.0:
			out.append(Iso.to_screen(q["at"].x + p.x, q["at"].y + p.y) - Vector2(0, z))
	return out


## (the ways its ring may point as it comes down so that it is seen for what it is: away from us, never end on; sixteenths of a turn)
const SHOWS := [6, 7, 8, 9, 11, 12, 13, 14]


## Where it comes to rest: as it stuck in the sand after a throw, its ring that way of `SHOWS` nearest to the way it points now.
func _rests(at: Vector2, u: Vector3) -> Dictionary:
	var a := atan2(u.y, u.x) / TAU * 16.0
	var best: int = SHOWS[0]
	for k in SHOWS:
		if absf(wrapf(k - a, -8.0, 8.0)) < absf(wrapf(best - a, -8.0, 8.0)):
			best = k
	return h._stuck(at, at + Vector2.from_angle(best / 16.0 * TAU))


## The anchor: stuck in the sand, it stays as it stuck; in the air, it comes down where it was; in his hands, it slips out of them as the blow fails, and comes down beside him.
func _falling(t0: float, t: float) -> void:
	var hit := func(at: float) -> bool: return t0 < at and t >= at
	if not _u0.has("from") and (_bare or t >= float(FALLS["slips"])):
		var q: Dictionary = _u0 if _bare else h._shoulder(m).merged({"how": "held"})
		_u0 = {"q": q, "from": t, "ends": _u0["ends"], "rests": q if q["how"] == "bites" else _u0["ends"], "lay": t if q["how"] == "bites" else -1.0}
	if hit.call(float(FALLS["opens"])):
		h._sound(m, "an_opens")
	if hit.call(float(FALLS["breath"])):
		h._sound(m, "an_breath")
	if hit.call(float(FALLS["knee"])):
		_throws(m.world, 7, 0.6)
		h._sound(m, "an_falls", -9.0)
	if hit.call(float(FALLS["lies"])):
		h._sound(m, "an_falls")
		m.mgr.hero.kick(4.0)
		# (wet sand goes up along the whole of him, most of it at his shoulder)
		var on := lies_along([_turns, _sinks])
		for i in 22:
			var a := CoFx._hash(i, 7) * TAU
			_bits.append({"at": m.world + on * (0.4 + 3.0 * sqrt(CoFx._hash(i, 9))) + Vector2.from_angle(a) * 0.45, "v": Vector2.from_angle(a) * 1.1, "z": 3.0, "u": 60.0 + 90.0 * CoFx._hash(i, 3), "k": i, "t": 0.0})
	if not _u0.has("from"):
		now = {}
		return
	if hit.call(float(_u0["from"]) + 0.1):
		h._sound(m, "an_runs")
	var q: Dictionary = _u0["q"]
	var e: Dictionary = _u0["rests"]
	var u := clampf((t - float(_u0["from"])) / 0.34, 0.0, 1.0)
	if float(_u0["lay"]) < 0.0 and u < 1.0:
		now = {"at": (q["at"] as Vector2).lerp(e["at"], u), "z": lerpf(q["z"], e["z"], u * u), "u": (q["u"] as Vector3).lerp(e["u"], u).normalized(), "how": "air"}
		return
	if float(_u0["lay"]) < 0.0:
		_u0["lay"] = t
		crater(e["at"], true)
		m.mgr.hero.kick(5.0)
		h._sound(m, "an_slips")
	now = e


## The one chain: it falls out of his hands, and lies from its ring to where he let it go, with the slack it had.
func _end_chain(_dt: float) -> void:
	if not _u0.has("from") or now.is_empty():
		return
	var ring := _ring_at(now)
	var from := Vector2(ring.x, ring.y)
	var k := clampf((_dying - float(_u0["from"])) / 0.42, 0.0, 1.0)
	# (where he let go of it, short of where he lies)
	var to := Vector2(hands.x, hands.y).lerp(_stood + (from - _stood).limit_length(0.5), k)
	var way := (from - to)
	var out := way.orthogonal().normalized()
	var pts: Array = []
	for i in 15:
		var u := i / 14.0
		# (it comes down from his end on; what is left over lies in bends)
		var fell := clampf(k * k * 1.5 - 0.5 * u, 0.0, 1.0)
		var bend := (0.3 * sin(u * 9.4) + 0.12 * sin(u * 21.0 + 1.0)) * minf(1.0, way.length() / 3.0) * sin(u * PI)
		var high := lerpf(hands.z, ring.z, u) * (1.0 - fell) + 2.0 * fell
		if u > 0.8:
			high = maxf(high, ring.z * smoothstep(0.8, 1.0, u))
		pts.append([to.lerp(from, u) + out * bend * fell, maxf(2.0, high)])
	_links("g", pts, true, 0, 0.0)
