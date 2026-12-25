## WHAT IS SEEN OF THE CHAINED ONE'S FIGHT ON HIS SHORE BUT HIMSELF (ship_shore.gd SHORE; chained_fight.gd's rules, times and places, not one of them changed, read as
## chained_fight_fx.gd reads them, whose chains these are too). What was the prison's is the shore's:
##   THE POST is a ship's great ANCHOR, its crown in the sand, his chain in the ring at its head: each time it gives it slides half a tile, ploughs a furrow and leans further.
##     Torn out it is his flail: crown and two flukes full of wet sand and weed; what each mast and rib knocks off it: the sand, a fluke, the arms, till he has the ring.
##   THE COLUMNS are two stumps of masts and two frames of a hull: whole, sprung, broken off, and pieces of four sizes fly.
##   THE FIRES are driftwood in iron baskets on poles. As his roar puts them out the clouds close: dusk, not night (ship_shore.gd `dusk`).
##   HIS NOSE: THE HERO'S OWN PRINTS stand in the wet sand, left and right, and he goes along them (chained_fight.gd `trail`: what is seen is what he smells). They shine in the
##     dusk. A swipe leaves none. His own are long, bare and clawed, and hold no light.
##   HIS END: the sand's edge. The anchor goes over it, and his chain after it.
## Its pictures: src/art/shore_things.ts, in the place's own numbers.
extends "res://scripts/chained_fight_fx.gd"

const Shore := preload("res://scripts/shore/ship_shore.gd")
const LEAN := 0.13
## (which stump or frame stands at each of his four places: the lowest nearest to us, that it hides nothing)
const KIND := [0, 3, 1, 2]
## (src/art/shore_things.ts ANCHOR: from its middle to the bow of its ring, tiles; how deep its foot stands)
const TO_RING := 2.3
const RING_UP := 3.62
var place
var _T := {}
var _tex: Texture2D
var _cast: Node2D
var _shades := {}
var _shaded := {}
## (which way it leans, and how far: each give adds to it)
var _lean := Vector2.ZERO
var _gave := 0
var _post_was := Vector2.INF
var _furrows_old: Array = []


func begin(who, brain) -> void:
	place = who.mgr.main.prison_anew
	_T = place.things()
	_tex = place.things_sheet()
	_cast = place._cast
	super(who, brain)
	_marks.material = place.marks_mat()


func _clear() -> void:
	super()
	for s in _shades.values():
		if is_instance_valid(s):
			s.queue_free()
	_shades.clear()


# --- pictures among the figures, and what each throws ---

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
	place.dusk = _dim
	for i in 4:
		var on: bool = i < h.baskets.size()
		var at: Vector2 = h.baskets[i]["at"] if on else Vector2(-99, -99)
		var f := 0.0
		if on and h.baskets[i]["lit"]:
			f = 1.0
		place.fires[i] = Vector4(at.x, at.y, f, 4.4 + 0.25 * sin(_t * 7.0 + i * 2.0) + 0.15 * sin(_t * 17.0 + i))


## (his arm up with an anchor on it is higher than with a stone)
func _look(dt: float) -> void:
	super(dt)


# --- what stands ---

func _stands(dt: float) -> void:
	for i in h.columns.size():
		var c: Dictionary = h.columns[i]
		var since: float = h._clock - float(c["since"])
		var shake := 1.6 * sin(_t * 70.0) * exp(-since * 9.0) if since < 0.6 else 0.0
		var at: Vector2 = c["at"] + Vector2(shake, -shake) * 0.02
		_put("col%d" % i, "stake%d" % KIND[i % 4], 2 - int(c["hp"]), at)
		_shade("col%d" % i, "stake%d" % KIND[i % 4], 2 - int(c["hp"]), at)
		if int(c["hp"]) < int(c.get("was", 2)):
			_splinter(c["at"], int(c["hp"]) == 0)
		c["was"] = c["hp"]
	for i in h.baskets.size():
		var b: Dictionary = h.baskets[i]
		var at: Vector2 = b["at"]
		var tip: Vector2 = at + (Vector2(0.05, -0.05) if i % 2 else Vector2(-0.06, 0.04)) * 1.62
		_put("bas%d" % i, "basket", i % 2, at)
		_shade("bas%d" % i, "basket", i % 2, at)
		var r := _t - _roar
		if r >= 0.0 and r < 0.45 and _dim < 0.9:
			var side := Iso.to_screen(at.x, at.y).x - Iso.to_screen(m.world.x, m.world.y).x
			_put("fla%d" % i, "flameR" if side > 0.0 else "flameL", int(_t * 18.0 + i) % 3, tip, 66.0, at.x + at.y - tip.x - tip.y + 0.05)
		elif b["lit"]:
			_put("fla%d" % i, "flame", int(_t * 13.0 + i * 3) % 10, tip, 62.0, at.x + at.y - tip.x - tip.y + 0.05)
	_anchor(dt)
	for b in _bits:
		b["t"] = float(b["t"]) + dt
		b["at"] = (b["at"] as Vector2) + (b["v"] as Vector2) * dt * (1.0 if float(b["z"]) > 0.0 else 0.0)
		b["u"] = float(b["u"]) - 520.0 * dt
		b["z"] = maxf(0.0, float(b["z"]) + float(b["u"]) * dt)
	for i in _bits.size():
		var b: Dictionary = _bits[i]
		# (what the chains and the anchor throw is sand; what a mast throws is wood, told by `w`, its size)
		var film := "bit%d" % (int(b["w"]) if b.has("w") else 4 + int(b["k"]) % 2)
		if not b.has("w") and float(b["t"]) > 1.3:
			film = "bit5"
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


## THE ANCHOR while it stands.
func _anchor(_dt: float) -> void:
	if h.fell >= 0.0 or h.post == Vector2.INF:
		return
	if _post_was == Vector2.INF:
		_post_was = h.post
	if h.given > _gave:
		_gave = h.given
		_lean += h.given_way.normalized() * LEAN
		if h.post.distance_to(_post_was) > 0.05:
			# (the half tile it has slid: a furrow in the sand, for good)
			_furrows_old.append([_post_was, h.post])
		_post_was = h.post
		for i in 9:
			var a: float = h.given_way.angle() + (CoFx._hash(i, _gave) - 0.5) * 2.0
			_bits.append({"at": h.post + Vector2.from_angle(a) * 0.5, "v": Vector2.from_angle(a) * (0.8 + 1.8 * CoFx._hash(i, 2)), "z": 4.0, "u": 80.0 + 110.0 * CoFx._hash(i, 3), "k": i, "t": 0.0})
	var l := _lean
	var j := exp(-(_t - _jerk) * 6.0) if _t > _jerk else 0.0
	l += h.given_way * 0.24 * j * cos((_t - _jerk) * 26.0)
	if h.act != null and str(h.act["id"]) == "tear":
		# (three jerks: at each it comes over toward him, and half of it back)
		var t: float = h.act["t"]
		var way: Vector2 = (m.world - h.post).normalized() if m.world.distance_to(h.post) > 0.1 else m.face
		for q: float in [0.5, 0.9, 1.4]:
			if t > q:
				l += way * (0.06 + 0.12 * exp(-(t - q) * 8.0))
			if t > q and t - q < 0.05 and _jerk < _t - 0.2:
				_jerk = _t
				m.mgr.hero.kick(3.0)
				for i: int in 8:
					var a := i * 0.8 + q
					_bits.append({"at": h.post + Vector2.from_angle(a) * 0.7, "v": Vector2.from_angle(a) * 1.5, "z": 4.0, "u": 90.0 + 25.0 * i, "k": i, "t": 0.0})
	var n := clampi(roundi(l.length() / LEAN), 0, int(_T["leans"]))
	var film := "anchor"
	var i := 0
	if n > 0:
		film = "leans"
		i = (n - 1) * 8 + posmod(roundi(l.angle() / TAU * 8.0), 8)
	_put("post", film, i, h.post)
	_shade("post", film, i, h.post)
	_ring = _ring_of(n, posmod(roundi(l.angle() / TAU * 8.0), 8))


## Where its ring is as it stands, leaning `n` steps the way `k` of eight: [tiles, tiles, dots up].
var _ring := Vector3.ZERO
func _ring_of(n: int, k: int) -> Vector3:
	var a := n * LEAN
	var w := Vector2.from_angle(k * TAU / 8.0)
	var u := Vector3(sin(a) * w.x + 0.0495, sin(a) * w.y - 0.0495, cos(a)).normalized()
	var up := RING_UP + 0.35 * a
	return Vector3(h.post.x + u.x * up, h.post.y + u.y * up, u.z * up * UP)


# --- the sand ---

func _furnish() -> void:
	pass


func _draw_ground() -> void:
	pass


## (what lies in the sand: old furrows, fresh ones, the hole, where the anchor came down, his prints and the hero's)
func _draw_marks() -> void:
	var now := _t - maxf(0.0, _dying)
	for q in _furrows_old:
		_plough(q[0], q[1], 1.0)
	_furrow = _furrow.filter(func(q): return now - float(q["t"]) < FRESH)
	for q in _furrow:
		var d := Iso.to_screen(q["b"].x, q["b"].y) - Iso.to_screen(q["a"].x, q["a"].y)
		_pic(_marks, "furrow%d" % (int(q["k"]) % 3), posmod(roundi(d.angle() / PI * 16.0), 16), q["b"], clampf((FRESH - (now - float(q["t"]))) / 3.0, 0.0, 1.0))
	if h.fell >= 0.0 and h.post != Vector2.INF:
		_pic(_marks, "hole", 0, h.post)
	_craters = _craters.filter(func(q): return now - float(q["t"]) < FRESH)
	for q in _craters:
		_pic(_marks, "crater" if int(q["k"]) == 0 else "scar", int(q["n"]) % 3, q["at"], clampf((FRESH - (now - float(q["t"]))) / 2.0, 0.0, 1.0))
	_prints()


func _plough(a: Vector2, b: Vector2, alpha: float) -> void:
	var d := Iso.to_screen(b.x, b.y) - Iso.to_screen(a.x, a.y)
	var w := posmod(roundi(d.angle() / PI * 16.0), 16)
	var n := maxi(1, ceili(a.distance_to(b) / 0.2))
	for i in n:
		_pic(_marks, "furrow%d" % (i % 3), w, a.lerp(b, (i + 0.5) / n), alpha)


func crater(at: Vector2, great: bool) -> void:
	_craters.append({"at": at, "t": _t, "k": 0 if great else 1, "n": _craters.size() + int(at.x * 3.0)})
	if _craters.size() > 5:
		_craters.pop_front()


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
		elif at.distance_to(_hero_at) > 0.42:
			var d := (at - _hero_at).normalized()
			_foot = -_foot
			_steps.append({"at": at - d * 0.1 + d.orthogonal() * 0.115 * _foot, "a": d.angle(), "f": _foot, "t": h._clock})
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
	_bubble()
	_glints = _glints.filter(func(q): return _t - float(q[1]) < 0.22)
	for b in h.baskets:
		if b["lit"]:
			var o := Iso.to_screen(b["at"].x, b["at"].y) - Vector2(0, 74)
			var f := 0.94 + 0.06 * sin(_t * 9.0 + o.x)
			_glow.draw_texture_rect(Glow.tex(), Rect2(o - Vector2(46, 46) * f, Vector2(92, 92) * f), false, Color(1.0, 0.5, 0.18, 0.16 + 0.16 * _dim))
	if _dim > 0.0:
		for q in _steps:
			var a := clampf(1.0 - (h._clock - float(q["t"])) / CLEAR, 0.0, 1.0) * _dim
			var o := Iso.to_screen(q["at"].x, q["at"].y).round()
			var d := Iso.to_screen(cos(float(q["a"])), sin(float(q["a"]))).normalized()
			for k in 3:
				_glow.draw_rect(Rect2((o + d * (k - 1) * 3.0).round() - Vector2(2, 1), Vector2(4, 2)), Color(0.42, 0.74, 0.8, 0.85 * a))
			_glow.draw_texture_rect(Glow.tex(), Rect2(o - Vector2(15, 8), Vector2(30, 16)), false, Color(0.2, 0.5, 0.6, 0.45 * a))


# --- what flies off the sand: wet, heavy, in lumps; no dust ---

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
	for p in perils.list:
		if p["kind"] != "co_snap":
			continue
		var t: float = p["t"]
		for i in 9:
			var a := (i + 0.7 * CoFx._hash(i, 1)) / 9.0 * TAU
			var up := 150.0 + 190.0 * CoFx._hash(i, 3)
			var q := minf(t, 2.0 * up / 700.0 + 0.12)
			_put("sn%d" % i, "loose" + ("a" if i % 2 else "b"), posmod(floori(q * (20.0 + 30.0 * CoFx._hash(i, 5))) + i * 5, 24) + 24 * (i % 5), Vector2(p["x"], p["y"]) + Vector2.from_angle(a) * (2.2 + 3.2 * CoFx._hash(i, 2)) * q, maxf(1.5, 58.0 + up * q - 350.0 * q * q) * 0.8, 0.0, clampf((1.5 - t) / 0.35, 0.0, 1.0))


# --- the chains ---

## THE GREAT CHAIN: from his collar to the ring at the anchor's head; what of it is over hangs down the shank and lies in coils.
func _chain(dt: float) -> void:
	if _dying > 0.5:
		_end_chain(dt)
		return
	var neck: Array = h.held_at(m, 0)
	var a := Vector3(neck[0].x, neck[0].y, float(neck[1]) * 2.0)
	if h.fell >= 0.0:
		_laden(a, dt)
		return
	var p: Vector2 = h.post
	var hot := clampi(roundi(5.0 * (1.0 - (_t - _jerk) / 0.7)), 0, 4)
	if absf(h.wound) > PI * 0.7:
		_wound(a, p, hot)
		return
	if _ring == Vector3.ZERO:
		_ring = _ring_of(0, 0)
	var long: float = float(h.CHAIN[mini(h.form, 1)]) + 1.6
	var away := Vector2(a.x - _ring.x, a.y - _ring.y).length()
	_hang(a, _ring, maxf(long, sqrt(away * away + pow((a.z - _ring.z) / UP, 2.0)) + 0.04), dt)
	if _jerk > _tight + 0.3 and not _p.is_empty():
		_tight = _jerk
	_links("g", _pts(), true, hot, 0.0, true)


func _wound(a: Vector3, p: Vector2, hot: int) -> void:
	var s := signf(h.wound)
	var turns := (absf(h.wound) - PI * 0.4) / TAU
	var from := (Vector2(a.x, a.y) - p).angle() - s * 0.9
	var pts: Array = [[Vector2(a.x, a.y), a.z]]
	var n := maxi(3, roundi(turns * 12.0))
	for i in n + 1:
		var u := float(i) / n
		pts.append([p + Vector2.from_angle(from - s * u * turns * TAU) * 0.34, lerpf(96.0, 34.0, u)])
	_links("g", pts, true, hot, 0.0)
	_p.resize(0)


## THE ANCHOR HE HAS. It lies in the sand and nowhere else, but while he has it in the air with all he is; its ring always to whoever pulls.
const TRAILS := 4.5
const HEEL := 2.95
var _state := ""
func _laden(neck: Vector3, dt: float) -> void:
	var fists: Array = h.held_at(m, 2)
	var back: Array = h.held_at(m, 3)
	var f: Vector2 = h.snap(m.face)
	var fist := Vector3(fists[0].x, fists[0].y, float(fists[1]) * 2.0)
	var on := 0.25 if f.x + f.y < 0.3 else -0.1
	var over := Vector3(back[0].x + f.x * on + f.y * 0.28, back[0].y + f.y * on - f.x * 0.28, float(back[1]) * 2.0 + (16.0 if f.x + f.y < 0.3 else -8.0))
	var act = h.act
	var id := str(act["id"]) if act != null else ""
	var me := m.world as Vector2
	if _stone == Vector3.ZERO:
		_stone = Vector3(h.post.x, h.post.y, 48.0)
		_stone_u = Vector3(f.x * 0.3, f.y * 0.3, 1.0)
	var was := _stone
	var lies := Vector2(_stone.x, _stone.y)
	var tight := 0.0
	var by := over
	if id == "tear":
		var t: float = act["t"]
		# (it comes: over toward him, out in one lurch, its crown last, streaming; and lies)
		var k := clampf((t - 1.5) / 0.45, 0.0, 1.0)
		var way: Vector2 = (me - h.post).normalized() if me.distance_to(h.post) > 0.1 else f
		var to: Vector2 = h.post + way * 0.9
		lies = h.post.lerp(to, 1.0 - (1.0 - k) * (1.0 - k))
		_stone = Vector3(lies.x, lies.y, lerpf(48.0, REST, k * k) + 74.0 * k * (1.0 - k) * 1.6)
		tight = 1.0 if t > 0.3 and t < 1.8 else 0.0
	elif id == "slam":
		var t: float = act["t"]
		var to: Vector2 = act["at"]
		by = fist
		if not act.has("lay"):
			act["lay"] = lies
		if t < 0.56:
			# (tight at 0.2; then it grates up to his heels)
			tight = clampf((t - 0.1) / 0.1, 0.0, 1.0)
			lies = (act["lay"] as Vector2).lerp(me - f * HEEL, smoothstep(0.22, 0.56, t))
			_stone = Vector3(lies.x, lies.y, REST)
		elif t < 0.98:
			# (off the sand, slowly, he coming up under it; over his head; and down, all of it at once)
			tight = 1.0
			var up := clampf((t - 0.56) / 0.28, 0.0, 1.0)
			var g := lerpf(PI, 1.85, up * up * (3.0 - 2.0 * up))
			var r := HEEL
			if t > 0.84:
				var k := (t - 0.84) / 0.14
				g = lerpf(1.85, 0.0, k * k)
				r = lerpf(HEEL, me.distance_to(to), k * k)
			var from := lerpf(REST, 96.0, clampf(up * 1.6, 0.0, 1.0)) if t < 0.84 else lerpf(96.0, REST, pow((t - 0.84) / 0.14, 3.0))
			_stone = Vector3(me.x + f.x * r * cos(g), me.y + f.y * r * cos(g), maxf(REST, from + 2.3 * UP * sin(g)))
		else:
			_stone = Vector3(to.x, to.y, REST)
			tight = 1.0 if t < 1.7 else 0.0
	elif id == "towed":
		by = fist
		tight = 1.0 if float(act["t"]) > 0.16 else 0.0
		var way := Vector2.from_angle(float(act["a"]))
		if act["clip"] == "towed":
			var out: float = float(act.get("r", 4.0))
			var done: float = float(act.get("done", 0.0))
			var up := smoothstep(PI * 0.5, PI * 1.6, done)
			_stone = Vector3(me.x + way.x * out, me.y + way.y * out, REST + 34.0 * up + 9.0 * up * sin(done * 2.0))
		else:
			if not act.has("lay"):
				act["lay"] = lies
			lies = (act["lay"] as Vector2).lerp(me + way * 4.0, smoothstep(0.3, 0.8, float(act["t"])))
			_stone = Vector3(lies.x, lies.y, REST)
	else:
		# (it lies; and comes after him when the chain is out, a jerk to each step)
		var off := me - lies
		if off.length() > TRAILS and _dying < 0.0:
			tight = 1.0
			_step += dt
			var pull := clampf((off.length() - TRAILS) * 5.0, 0.0, 5.5) * (1.7 if fmod(_step, 0.42) < 0.2 else 0.25)
			lies += off.normalized() * pull * dt
		elif off.length() > TRAILS - 0.35:
			tight = 0.8
		_stone = Vector3(lies.x, lies.y, maxf(REST, _stone.z - 420.0 * dt))
	var low := _stone.z < REST + 3.0
	var went := Vector2(_stone.x - was.x, _stone.y - was.y)
	var to_him := Vector3(by.x - _stone.x, by.y - _stone.y, (by.z - _stone.z) / UP)
	if tight > 0.5 or not low:
		var u := to_him.normalized()
		if low:
			u = Vector3(u.x, u.y, 0.0).normalized()
		_stone_u = u if _stone_u.length() < 0.1 else _stone_u.lerp(u, 1.0 - exp(-30.0 * dt)).normalized()
	elif low:
		_stone_u = Vector3(_stone_u.x, _stone_u.y, 0.0).normalized() if Vector2(_stone_u.x, _stone_u.y).length() > 0.05 else Vector3(f.x, f.y, 0)
	var flat := Vector2(_stone_u.x, _stone_u.y)
	# (its crown, which ploughs)
	var crown := Vector2(_stone.x, _stone.y) - flat * 1.75
	if low and went.length() > 0.004:
		var c0: Vector2 = _crown if _crown != Vector2.INF else crown
		_scrape(c0, crown)
	_crown = crown
	if low and not _was_low:
		crater(crown, true)
		_since_mark = Vector2.INF
		for i in 22:
			var a := i / 22.0 * TAU + 0.3 * CoFx._hash(i, 5)
			_bits.append({"at": crown + Vector2.from_angle(a) * 0.8, "v": Vector2.from_angle(a) * (1.0 + 2.4 * CoFx._hash(i, 6)), "z": 3.0, "u": 110.0 + 150.0 * CoFx._hash(i, 7), "k": i, "t": 0.0})
	_was_low = low
	var az := posmod(roundi(flat.angle() / TAU * 16.0), 16)
	var film := "flail0"
	var i := az
	var z := _stone.z
	if h.stone > 0:
		if low:
			film = "lies%d" % h.stone
			z = 0.0
		else:
			var el := rad_to_deg(atan2(_stone_u.z, flat.length()))
			film = "flail%d" % h.stone
			i += 16 * (0 if el < -21.0 else 1 if el < 24.0 else 2 if el < 60.0 else 3)
	var jolt := 1.0 if low and went.length() > 0.004 and int(_t * 30.0) % 2 else 0.0
	_lay = [film, i, z]
	_put("stone", film, i, Vector2(_stone.x, _stone.y), z + jolt * 2.0, -0.6 if id == "slam" and not low and float(act["t"]) < 0.9 and f.x + f.y > -0.4 else 0.0)
	_shade("stone", film, i, Vector2(_stone.x, _stone.y), z)
	var ring := _stone + Vector3(_stone_u.x, _stone_u.y, _stone_u.z * UP) * (TO_RING if h.stone > 0 else 0.3)
	ring.z = maxf(ring.z, 8.0)
	var gap := Vector2(ring.x - by.x, ring.y - by.y).length()
	var long := sqrt(gap * gap + pow((ring.z - by.z) / UP, 2.0))
	if tight > 0.5:
		_p.resize(0)
		_links("g", [[Vector2(ring.x, ring.y), ring.z], [Vector2(by.x, by.y), by.z]], true, 0, 0.05, by == over)
		_slack = false
	else:
		_hang(by, ring, maxf(long + 0.25, 3.1), dt)
		_links("g", _pts(), true, 0, 0.02, true)
		_slack = true
	if by == fist:
		var mid := fist.lerp(neck, 0.5) - Vector3(0, 0, 26.0)
		_links("n", [[Vector2(fist.x, fist.y), fist.z], [Vector2(mid.x, mid.y), maxf(6.0, mid.z)], [Vector2(neck.x, neck.y), neck.z]], true, 0, 0.05, true)


var _crown := Vector2.INF


# --- HIS END --------------------------------------------------------------------------------------------------------------------------------------------------

## He does not look at the hero any more. He goes to where the sand ends, and with his everyday swing he throws the thing that held him into the deep. The chain runs out after
## it, link by link, faster and faster. He looks at it. He turns round, and reaches; and it takes him. Rings; one last bubble. (`_way_out`: where he stands, where it goes in.)
const GOES := 4.6
var _act_of := "turn"
var _since := 0.0
var _way_out: Array = []
var _sunk: Sprite2D
var _run := 0.0
var _pull := 0.0
var _anchor_z := 0.0
var _gt := 0.0
## (the camera leans to him while it lasts; a check that has the camera itself says no)
var lean_ := true


func _next(what: String) -> void:
	_act_of = what
	_since = 0.0


func _shore_at(y: float) -> float:
	var line: Array = place.head["more"]["edge"]
	return float(line[clampi(roundi(y * 8.0), 0, line.size() - 1)])


func _end(dt: float) -> void:
	_dying += dt
	_since += dt
	if _way_out.is_empty():
		# (between the rocks and the fire, where the water is widest)
		var y: float = 47.0
		_way_out = [Vector2(_shore_at(y) + 1.15, y), Vector2(_shore_at(y + 0.3) - 2.5, y + 0.3)]
	var to_sea: Vector2 = (_way_out[1] - _way_out[0]).normalized()
	match _act_of:
		"turn":
			var a0 := _from.angle()
			m.face = Vector2.from_angle(a0 + wrapf((_way_out[0] - m.world).angle() - a0, -PI, PI) * clampf((_since - 0.15) / 0.4, 0.0, 1.0))
			if _since > 0.6:
				_next("goes")
		"goes":
			var d: Vector2 = _way_out[0] - m.world
			var go := minf(d.length(), GOES * dt)
			m.world += d.normalized() * go
			m.face = d.normalized() if d.length() > 0.2 else to_sea
			_gt += dt * GOES / 1.32
			m._set_list("walk")
			m._anim_t = fmod(_gt, 2.0)
			if d.length() < 0.06 or _since > 6.0:
				m.face = to_sea
				_next("heave")
		"heave":
			var t := 0.12 + _since
			m.face = to_sea
			m._set_list("slam")
			m._anim_t = minf(t, 2.39)
			if h.act == null and t < 0.98:
				h.act = {"id": "slam", "t": t, "at": _way_out[1], "clip": "slam", "i": h.index("slam"), "a": 0.0, "s": 1.0}
			if h.act != null:
				h.act["t"] = t
			if t >= 0.98 and _anchor_z == 0.0:
				_anchor_z = 40.0
				h.act = null
				_goes_in(0, _way_out[1], 7.0)
			if t > 1.95:
				_next("looks")
		"looks":
			# (first at the chain; then round, up, at whoever is there)
			var round_ := clampf((_since - 0.75) / 0.35, 0.0, 1.0)
			m.face = Vector2.from_angle(to_sea.angle() + PI * 0.93 * round_)
			m._set_list("idle")
			if _run >= 1.0:
				_next("taken")
		"taken":
			# (his own pictures: the arm out, every chain at his back; and away with him)
			var t := 2.75 + _since
			m.face = -to_sea
			m._set_list("die")
			m._anim_t = t
			if _since > 0.5:
				_pull = minf(15.0, _pull + 30.0 * dt)
				m.world += to_sea * _pull * dt
			m._anim_t = minf(t, 3.72)
			var out: float = _shore_at(m.world.y) - m.world.x
			if out > 0.1 and _sunk == null:
				_goes_in(1, m.world + to_sea * 1.1, 5.0)
				_sunk = Sprite2D.new()
				perils.stands.add_child(_sunk)
			if out > 5.2:
				_next("gone")
		"gone":
			m.modulate.a = 0.0
			if _since > 1.5 and _since - dt <= 1.5:
				place.rings[1] = Vector4(_last().x, _last().y, 0.0, 0.6)
	if _act_of != "gone":
		m._place()
	_under(dt)
	# (the eye goes with him, as far as the hero stays in the picture)
	var hero = m.mgr.hero
	if hero != null and hero._cam != null and lean_:
		var on: Vector2 = Iso.to_screen(_way_out[0].x, _way_out[0].y) - Vector2(0, 70) if _act_of != "turn" else hero.position
		var want: Vector2 = (on - hero.position).clamp(Vector2(-430, -170), Vector2(430, 170)) if _act_of != "gone" or _since < 2.6 else Vector2.ZERO
		hero.lean = hero.lean.move_toward(want, 420.0 * dt)


## Something heavy goes under there: the crown of water, the rings.
var _splashes: Array = []
func _goes_in(i: int, at: Vector2, kick: float) -> void:
	_splashes.append([at, _t])
	place.rings[i] = Vector4(at.x, at.y, 0.0, 1.0)
	m.mgr.hero.kick(kick)


func _last() -> Vector2:
	return _way_out[1] + (_way_out[1] - _way_out[0]).normalized() * 0.6


## What is under water is not seen: his own material, but nothing of him below the water's line (`under_`, a line of the picture).
var _wet_mat: ShaderMaterial
static func _cut_at_water(from: ShaderMaterial) -> ShaderMaterial:
	var q: ShaderMaterial = from.duplicate()
	var code: String = from.shader.code
	var put := "\n	uw_ = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;\n"
	if code.contains("void vertex() {"):
		code = code.replace("void vertex() {", "uniform float under_ = 1000000.0;\nvarying vec2 uw_;\nvoid vertex() {" + put)
	else:
		code = code.replace("void fragment() {", "uniform float under_ = 1000000.0;\nvarying vec2 uw_;\nvoid vertex() {" + put + "}\nvoid fragment() {")
	code = code.replace("void fragment() {", "void fragment() {\n	if (uw_.y > under_ + 1.5 * sin(floor(uw_.x) * 0.35)) discard;\n")
	q.shader = Shader.new()
	q.shader.code = code
	return q


func _under(dt: float) -> void:
	for i in 2:
		if place.rings[i].w > 0.0:
			place.rings[i].z += dt
			place.rings[i].w = maxf(0.0, place.rings[i].w - dt * 0.28)
	for q in _splashes:
		var i := int((_t - float(q[1])) * 19.0)
		if i < 11:
			_put("splash%d" % _splashes.find(q), "splash", i, q[0], 0.0, 0.6)
	if _anchor_z != 0.0 and _anchor_z > -260.0:
		_anchor_z -= 260.0 * dt
	if _sunk != null:
		var s: Sprite2D = m._sprite
		var out: float = _shore_at(m.world.y) - m.world.x
		var deep := 34.0 * maxf(0.0, out - 0.1)
		_sunk.texture = s.texture
		if _wet_mat == null and s.material is ShaderMaterial:
			_wet_mat = _cut_at_water(s.material)
		_sunk.material = _wet_mat if _wet_mat != null else s.material
		_sunk.centered = s.centered
		_sunk.region_enabled = s.region_enabled
		_sunk.region_rect = s.region_rect
		_sunk.offset = s.offset
		_sunk.scale = s.global_transform.get_scale() if s.global_transform.get_scale().x > 0.0 else Vector2.ONE
		_sunk.modulate = s.modulate
		_sunk.position = m.position + s.position + Vector2(0, roundf(deep))
		_sunk.visible = _act_of != "gone"
		m.modulate.a = 0.0
		if _wet_mat != null:
			_wet_mat.set_shader_parameter("under_", m.position.y + 1.0)


func _exit_tree() -> void:
	for q in [_sunk]:
		if q != null and is_instance_valid(q):
			q.queue_free()


## His chain at the last: behind him while he goes; out over the sand's edge while it runs; at his back in his pictures as it takes him.
func _end_chain(dt: float) -> void:
	var neck: Array = h.held_at(m, 0)
	var a := Vector3(neck[0].x, neck[0].y, float(neck[1]) * 2.0)
	if _act_of in ["turn", "goes"] or (_act_of == "heave" and _anchor_z == 0.0):
		_laden(a, dt)
		return
	var into: Vector2 = _way_out[1]
	if _anchor_z > -255.0 and _anchor_z != 0.0:
		var az := posmod(roundi((_way_out[0] - into).angle() / TAU * 16.0), 16)
		_put("stone", "flail%d" % maxi(1, h.stone) if h.stone > 0 else "flail0", az + (48 if h.stone > 0 else 0), into, _anchor_z)
		_spr["stone"].self_modulate.g = 0.0
	if _act_of in ["taken", "gone"]:
		return
	# (it runs: slowly at first, then all of it at once; what lies in coils beside him goes round by round)
	_run = minf(1.0, _run + dt * (0.09 + 1.15 * _run))
	_slid += dt * (1.2 + 16.0 * _run)
	var side: Vector2 = (into - _way_out[0]).normalized().orthogonal()
	var heap: Vector2 = (_way_out[0] as Vector2) + side * 1.15 + Vector2(0.35, 0.0)
	var left := 1.0 - _run
	var rim := Vector2(_shore_at(heap.y) + 0.1, heap.y).lerp(into, 0.12)
	var pts: Array = [[Vector2(a.x, a.y), a.z]]
	if left > 0.12:
		pts.append([(Vector2(a.x, a.y)).lerp(heap, 0.62), a.z * 0.24])
		var turns := 2.6 * left
		var n := maxi(4, roundi(turns * 13.0))
		for i in n + 1:
			var u := float(i) / n
			var g := u * turns * TAU + 1.0
			pts.append([heap + Vector2.from_angle(g) * lerpf(0.72, 0.4, u) * (0.6 + 0.4 * left), 4.0 + 4.0 * u])
	else:
		pts.append([(Vector2(a.x, a.y)).lerp(rim, 0.6), lerpf(a.z * 0.55, 10.0, left / 0.12)])
	pts.append([rim, 5.0])
	pts.append([into.lerp(rim, 0.25), -6.0])
	_running(pts)


## A chain that runs along its way: its links go by.
var _slid := 0.0
func _running(pts: Array) -> void:
	var cum := [0.0]
	for i in range(1, pts.size()):
		var d: Vector2 = pts[i][0] - pts[i - 1][0]
		cum.append(cum[-1] + sqrt(d.length_squared() + pow((float(pts[i][1]) - float(pts[i - 1][1])) / UP, 2.0)))
	var off := fposmod(_slid, GREAT * 2.0)
	var k := 0
	var s := off - GREAT * 2.0
	while s < cum[-1] and k < 90:
		var e: Array = []
		for q: float in [s + GREAT * 0.08, s + GREAT * 0.92]:
			var c := clampf(q, 0.0, cum[-1])
			var j := 1
			while j < pts.size() - 1 and cum[j] < c:
				j += 1
			var u := clampf((c - cum[j - 1]) / maxf(1e-6, cum[j] - cum[j - 1]), 0.0, 1.0)
			e.append([(pts[j - 1][0] as Vector2).lerp(pts[j][0], u), lerpf(pts[j - 1][1], pts[j][1], u)])
		if s > -GREAT * 0.5:
			var on := Iso.to_screen(e[1][0].x, e[1][0].y) - Iso.to_screen(e[0][0].x, e[0][0].y) + Vector2(0, -(float(e[1][1]) - float(e[0][1])))
			var w := posmod(roundi(on.angle() / PI * 24.0), 24) + 24 * ((k * 7 + k / 3) % 5)
			_put("g%d" % k, "great" + ("a" if k % 2 == 0 else "b"), w, (e[0][0] as Vector2).lerp(e[1][0], 0.5), (float(e[0][1]) + float(e[1][1])) * 0.5, 0.02)
		s += GREAT
		k += 1


## The last of him: one bubble, large, that comes up, stands and breaks.
func _bubble() -> void:
	if _act_of != "gone" or _since < 1.0 or _since > 2.35:
		return
	var o := Iso.to_screen(_last().x, _last().y).round()
	var u := clampf((_since - 1.0) / 0.35, 0.0, 1.0)
	if _since < 2.05:
		var r := roundf(8.0 * u)
		for x in range(-int(r), int(r) + 1):
			var y := roundf(sqrt(maxf(0.0, r * r - x * x)))
			_glow.draw_rect(Rect2(o + Vector2(x, -y), Vector2(1, maxf(1.0, y))), Color(0.16, 0.24, 0.24))
			_glow.draw_rect(Rect2(o + Vector2(x, -y - 1.0), Vector2(1, 2)), Color(0.55, 0.62, 0.55))
		if u >= 1.0:
			_glow.draw_rect(Rect2(o + Vector2(-5, -6), Vector2(3, 2)), Color(0.9, 0.9, 0.75))
	else:
		var k := (_since - 2.05) / 0.3
		for i in 6:
			var a := -PI * (0.12 + 0.76 * i / 5.0)
			_glow.draw_rect(Rect2((o + Vector2(cos(a) * (8.0 + 12.0 * k), sin(a) * (8.0 + 12.0 * k) + 16.0 * k * k)).round(), Vector2(2, 2)), Color(0.8, 0.82, 0.7, 1.0 - k))
