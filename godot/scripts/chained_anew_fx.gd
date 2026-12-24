## WHAT THE CHAINED ONE PAINTED ANEW SENDS OUT, LAID (src/art/chained_anew_fx.ts, baked by tools/chained_anew_fx_bake.ts): his chain run out link by link, his
## hook, his ball; the slabs his blows heave up, dust, sparks, links torn loose; the floor broken by them. perils.gd hands each of his marks here while
## chained_anew.gd CHAINED_ANEW is on; where each thing is and what it strikes stays his rules' (chained.gd), and is read from them.
##   What stands is a picture among the figures at its own depth (`_spr`, gone with its mark: perils.gd _film_free). What lies on the floor is painted from
##   straight above and laid down in the game's slant (`_flat`), on a layer under the figures.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/chained_anew.gd")
const Marks := preload("res://scripts/chained_anew_marks.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/fx/"
const KINDS := ["co_crack", "co_ring", "co_left", "co_reach", "co_flung", "co_snap", "co_puff", "co_furrow"]
## (dots a tile, lying; links' own length along a chain, tiles; how much of a height is seen: all of it, art/skeleton.ts project)
const FLAT := 32.0
const PITCH := 0.168
const SEEN := 1.0

static var _d := {}
static var _sheets: Array = []
static var _ink: ShaderMaterial = null

var perils
var floor_node: Node2D
var light_node: Node2D


static func data() -> Dictionary:
	if _d.is_empty():
		_d = JSON.parse_string(FileAccess.get_file_as_string(DIR + "chainedanew.json"))
		for s in _d["sheets"]:
			_sheets.append(load(DIR + str(s)))
		_ink = Anew.ink(DIR + "chainedanew_ink.png")
	return _d


static func drop() -> void:
	_d = {}
	_sheets.clear()
	_ink = null


func _init(p) -> void:
	perils = p
	data()
	floor_node = Node2D.new()
	floor_node.material = _ink
	floor_node.draw.connect(_draw_floor)
	perils.add_child(floor_node)
	light_node = Node2D.new()
	light_node.material = Glow.added()
	light_node.draw.connect(_draw_light)
	perils.add_child(light_node)


static func mine(p: Dictionary) -> bool:
	return Anew.CHAINED_ANEW and p["kind"] in KINDS


static func _hash(a: int, b: int) -> float:
	return fposmod(sin(float(a) * 12.9898 + float(b) * 78.233) * 43758.5453, 1.0)


static func smooth(u: float) -> float:
	var k := clampf(u, 0.0, 1.0)
	return k * k * (3.0 - 2.0 * k)


# --- pictures among the figures ---------------------------------------------------------------------------------------------------------------------

func _spr(p: Dictionary, key) -> Sprite2D:
	var all: Dictionary = p.get("fa", {})
	p["fa"] = all
	var s = all.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.material = _ink
		perils.stands.add_child(s)
		all[key] = s
		var pool: Array = p.get("fx_pool", [])
		pool.append(s)
		p["fx_pool"] = pool
	return s


## Picture `i` of a film at `at` on the floor, `high` dots over it, at that depth; gone where the film is over.
func _put(p: Dictionary, key, film: String, i: int, at: Vector2, high := 0.0, deeper := 0.0, a := 1.0) -> void:
	var f: Array = _d["films"][film]
	if i < 0 or i >= int(f[1]) or a <= 0.01:
		var had = p.get("fa", {}).get(key)
		if had != null and is_instance_valid(had):
			had.visible = false
		return
	var s := _spr(p, key)
	s.visible = true
	var q: Array = _d["pics"][int(f[0]) + i]
	var scr := Iso.to_screen(at.x, at.y)
	var y := (at.x + at.y + deeper) * 16.0
	s.texture = _sheets[int(q[0])]
	s.region_rect = Rect2(q[1], q[2], q[3], q[4])
	s.position = Vector2(scr.x, y)
	s.offset = Vector2(float(q[5]), float(q[6]) + scr.y - y - high)
	s.self_modulate = Color(1, 1, 1, a)


## A chain along points of the hall (each [where on the floor, dots up]): its links one after another, each a quarter turned from the last; `hot`: how
## many of its first links still glow. The links it had more of the last time are put away.
func _links(p: Dictionary, key: String, pts: Array, hot := 0) -> void:
	var cum := [0.0]
	for i in range(1, pts.size()):
		var d: Vector2 = pts[i][0] - pts[i - 1][0]
		cum.append(cum[-1] + sqrt(d.length_squared() + pow((float(pts[i][1]) - float(pts[i - 1][1])) / 39.19, 2.0)))
	var n := maxi(0, roundi(cum[-1] / PITCH))
	var at := func(s: float) -> Array:
		var i := 1
		while i < pts.size() - 1 and cum[i] < s:
			i += 1
		var k := clampf((s - cum[i - 1]) / maxf(1e-6, cum[i] - cum[i - 1]), 0.0, 1.0)
		return [(pts[i - 1][0] as Vector2).lerp(pts[i][0], k), lerpf(pts[i - 1][1], pts[i][1], k)]
	for i in n:
		var a: Array = at.call((i + 0.1) / n * cum[-1])
		var b: Array = at.call((i + 0.9) / n * cum[-1])
		var on := Iso.to_screen(b[0].x, b[0].y) - Iso.to_screen(a[0].x, a[0].y) + Vector2(0, -(float(b[1]) - float(a[1])) * SEEN)
		var w := posmod(roundi(on.angle() / PI * 24.0), 24)
		var film := ("hot" if i < hot else "link") + ("a" if i % 2 == 0 else "b")
		_put(p, "%s%d" % [key, i], film, w, (a[0] as Vector2).lerp(b[0], 0.5), (float(a[1]) + float(b[1])) * 0.5 * SEEN, 0.02)
	var was: int = p.get("n_" + key, 0)
	for i in range(n, was):
		_put(p, "%s%d" % [key, i], "linka", -1, Vector2.ZERO)
	p["n_" + key] = n


# --- each step, for each of his marks (perils.gd) ---------------------------------------------------------------------------------------------------------

func step(p: Dictionary) -> void:
	if perils.stands == null:
		return
	var t: float = p["t"]
	var at := Vector2(p.get("x", 0.0), p.get("y", 0.0))
	match p["kind"]:
		"co_crack":
			_rails(p, t, at)
		"co_ring" when not preload("res://scripts/chained_anew.gd").CHAINED_FIGHT:
			_ring(p, t, at)
		"co_left":
			_left(p, t, at)
		"co_flung":
			_flung(p, t)
		"co_snap":
			_snap(p, t, at)
		"co_puff":
			_put(p, "d", "dust%d" % (int(p["k"]) % 2), floori(t * 20.0), at, 0.0, float(p.get("deeper", -0.2)), 0.8)


## A slab heaved up at `at` as `since` begins; at the last it goes with its mark.
func _slab(p: Dictionary, key, kind: int, since: float, at: Vector2, left: float) -> void:
	_put(p, key, "slab%d" % kind, clampi(floori(since * 20.0), -1, 11) if since >= 0.0 else -1, at, 0.0, 0.0, left)


func _rails(p: Dictionary, t: float, o: Vector2) -> void:
	if t < 0.0:
		return
	var C = perils.Chained
	var way: Vector2 = p["way"]
	var side := Vector2(-way.y, way.x)
	var left := 1.0 - smooth((t - float(C.CRACK["long"]) + 0.4) / 0.4)
	var one := _one(p)
	var i := 0
	for j in 9:
		for sg in ([0.0] if one else [-1.0, 1.0]):
			i += 1
			var d := 2.3 + j * 0.5 + 0.22 * _hash(i, 3)
			# (as the crack comes by)
			var u := clampf((d - 2.4) / 4.0, 0.0, 1.0)
			var since: float = t - float(C.CRACK["run"]) * (1.0 - sqrt(1.0 - u))
			var out: float = sg * (0.5 + 0.12 * _hash(i, 5)) if not one else (0.3 if i % 2 == 0 else -0.3)
			_slab(p, "s%d" % i, (i * 3 + j) % 4 if j < 7 else 2 + i % 2, since, o + way * d + side * out, left)
			if j % 2 == 0:
				_put(p, "d%d" % i, "dust%d" % (i % 2), floori(since * 17.0) if since >= 0.0 else -1, o + way * d + side * out * 1.3, 0.0, -0.15, 0.75)
			if j % 3 == 0:
				_put(p, "f%d" % i, "sparks%d" % (i % 2), floori(since * 20.0) if since >= 0.0 else -1, o + way * d + side * sg * 0.38, 0.0, 0.1)


## (whether it was one chain that came down: he has torn the other off)
func _one(p: Dictionary) -> bool:
	if not p.has("one"):
		var s = p.get("src")
		p["one"] = s != null and is_instance_valid(s) and s.h2 != null and int(s.h2.form) >= 1
	return p["one"]


func _ring(p: Dictionary, t: float, o: Vector2) -> void:
	var R = perils.Chained.RING
	var r: float = p["r"]
	var left := 1.0 - smooth((t - float(R["long"]) + 0.4) / 0.4)
	if r > 3.0:
		# THE WHEEL OF CHAIN COME DOWN ROUND HIM: eight ways, a slab torn up at each end and half way
		for i in 8:
			var a := i / 8.0 * TAU + 0.2
			var d := Vector2(cos(a), sin(a))
			for j in 2:
				var far := 0.62 + 0.36 * j
				var since := t - float(R["wave"]) * (1.0 - pow(1.0 - far * 0.98, 1.0 / 3.0))
				_slab(p, "s%d%d" % [i, j], (i + j * 2) % 4, since, o + d.rotated(0.09 * (1 if i % 2 else -1)) * r * far, left)
				_put(p, "f%d%d" % [i, j], "sparks%d" % (i % 2), floori(since * 20.0) if since >= 0.0 else -1, o + d * r * far, 0.0, 0.1)
			_put(p, "d%d" % i, "dust%d" % (i % 2), floori((t - 0.06) * 17.0) if t >= 0.06 else -1, o + d * r * 0.7, 0.0, -0.2, 0.75)
		return
	var ball := r > 2.0
	var n := 11 if ball else 7
	for i in n:
		var a := (i + 0.6 * _hash(i, 1)) / n * TAU
		var d := Vector2(cos(a), sin(a))
		var far := (0.78 + 0.18 * _hash(i, 2)) if ball else (0.62 + 0.25 * _hash(i, 2))
		_slab(p, "s%d" % i, i % 3 if ball else 1 + i % 3, t - 0.02 * _hash(i, 4), o + d * r * far, left)
		if i % 2 == 0:
			_put(p, "d%d" % i, "dust%d" % ((i / 2) % 2), floori(t * 16.0), o + d * r * 0.62, 0.0, -0.2 if d.x + d.y < 0.3 else 0.1, 0.8 if d.x + d.y < 0.3 else 0.55)
	_put(p, "f0", "sparks0", floori(t * 20.0), o, 4.0, 0.2)
	_put(p, "f1", "sparks1", floori((t - 0.04) * 20.0) if t > 0.04 else -1, o, 0.0, 0.2)


## WHAT A BROKEN CHAIN LEAVES, where his last picture has it: from the moment his own pictures are done with it.
func _left(p: Dictionary, t: float, o: Vector2) -> void:
	if p.get("laid", false) or t < 2.3 - 0.8 - 0.02:
		return
	p["laid"] = true
	var ball := int(p["which"]) == 1
	var from: Array = Marks.LEFT_BALL if ball else Marks.LEFT_L
	var pts: Array = []
	for i in range(0, from.size(), 3):
		pts.append([_from(p, o, from[i], from[i + 1]), float(from[i + 2]) * 2.0])
	_links(p, "c", pts)
	if ball:
		_put(p, "ball", "ball", 0, _from(p, o, -34.0 * 1.2 / 39.19, 18.0 * 1.2 / 39.19), 13.2 * SEEN)


func _from(p: Dictionary, o: Vector2, fwd: float, left: float) -> Vector2:
	var f: Vector2 = p["way"]
	return Vector2(o.x + f.x * fwd + f.y * left, o.y + f.y * fwd - f.x * left)


## HIS HOOK OR HIS BALL OUT ACROSS THE HALL. The chain runs out after it in a wave that dies as it snaps taut; hauled home, a furrow behind it, sparks at each jerk.
func _flung(p: Dictionary, t: float) -> void:
	var at: Vector2 = p["at"]
	var hand: Vector2 = p["hand"]
	var far: Vector2 = p["far"]
	var ball: bool = p["what"] == "ball"
	var flying: bool = p["flying"]
	var high := 2.0 * float(p["high"])
	var hh := 2.0 * float(p["hand_high"])
	var way := (far - hand).normalized()
	var w := posmod(roundi(way.angle() / TAU * 32.0), 32)
	var side := Vector2(-way.y, way.x)
	if not flying and not p.has("bit"):
		p["bit"] = t
	var since: float = t - float(p.get("bit", t))
	var gone := at.distance_to(far)
	if ball:
		# (hauled home it bounds: each jerk has it off the floor)
		var hop := 0.0 if flying else 9.0 * absf(sin(gone * 2.6)) * minf(1.0, gone * 2.0)
		_put(p, "it", "ball", posmod(floori(t * 22.0), 12) if flying else posmod(floori(gone * 3.4), 12) if gone > 0.05 else 4, at, (high + hop) * SEEN if flying else 13.0 * SEEN + hop, 0.05)
		if flying:
			var k: float = p["k"]
			p["shade"] = [far, k]
	else:
		_put(p, "it", "hook" if flying else "hooklie", w, at, high * SEEN if flying else 0.0, 0.05)
	var pts: Array = []
	var end := at - way * (0.3 if ball else 0.42)
	var endh := high if flying else (15.0 if ball else 3.0)
	var L := hand.distance_to(end)
	var wave := (0.16 if flying else 0.13 * exp(-since * 14.0) * cos(since * 60.0)) * minf(1.0, L)
	var sag := (0.0 if flying else minf(hh, 26.0) * smooth(since / 0.2) * 0.25) + (20.0 if ball and flying else 0.0)
	for i in 13:
		var k := i / 12.0
		var bell := 4.0 * k * (1.0 - k)
		pts.append([hand.lerp(end, k) + side * sin(k * 15.0 - t * 40.0) * wave * bell, maxf(1.5, lerpf(hh, endh, k) + (12.0 * sin(k * 12.0 - t * 50.0) * bell if flying else 0.0) - sag * bell)])
	_links(p, "c", pts)
	if not flying:
		_put(p, "bite", "sparks0", floori(since * 20.0), far, 0.0, 0.15)
		if not ball:
			_put(p, "biteS", "slab2", mini(11, floori(since * 20.0)), far + side * 0.25, 0.0, -0.05)
		if gone > 0.1:
			if not p.has("fur"):
				var q := {"kind": "co_furrow", "a": far, "b": at, "t": 0.0, "ball": ball}
				p["fur"] = q
				_add.call_deferred(q)
			p["fur"]["b"] = at
			p["fur"]["t"] = 0.0
			var beat := fposmod(gone * 1.4, 1.0)
			_put(p, "drag", "sparks1", floori(beat * 9.0), at + way * 0.2, 0.0, 0.12)
			_put(p, "dust", "dust1", floori(fposmod(gone * 1.1, 1.0) * 13.0), at + way * (0.35 + 0.9 * fposmod(gone * 1.1, 1.0)), 0.0, -0.1, 0.6)


func _add(q: Dictionary) -> void:
	if is_instance_valid(perils):
		perils.list.append(q)


## IT GOES: links thrown wide, turning over; sparks; the floor under him cracked.
func _snap(p: Dictionary, t: float, o: Vector2) -> void:
	# (in his new fight they are of its own iron: chained_fight_fx.gd _dust)
	for i in (0 if preload("res://scripts/chained_anew.gd").CHAINED_FIGHT else 13):
		var a := (i + 0.7 * _hash(i, 1)) / 13.0 * TAU
		var v := 2.2 + 3.2 * _hash(i, 2)
		var up := 150.0 + 190.0 * _hash(i, 3)
		var fall := 2.0 * up / 700.0 + 0.12
		var q := minf(t, fall)
		var z := maxf(1.5, 58.0 + up * q - 350.0 * q * q)
		var gone := 1.0 - smooth((t - 1.2) / 0.4)
		_put(p, "l%d" % i, ("hot" if t < 0.35 + 0.2 * _hash(i, 4) else "link") + ("a" if i % 2 else "b"), posmod(floori(q * (20.0 + 30.0 * _hash(i, 5))) + i * 5, 24), o + Vector2(cos(a), sin(a)) * v * q, z * SEEN, 0.0, gone)
	for i in 5:
		var d := Vector2.from_angle(i / 5.0 * TAU)
		_put(p, "f%d" % i, "sparks%d" % (i % 2), floori((t - 0.02 * i) * 20.0) if t >= 0.02 * i else -1, o + d * 0.3, 34.0 if i < 2 else 0.0, 0.3)
		_put(p, "d%d" % i, "dust%d" % (i % 2), floori(t * 16.0), o + d * 1.0, 0.0, -0.2 if d.x + d.y < 0.3 else 0.1, 0.7)
	for i in 5:
		var a := (i + 0.5) / 5.0 * TAU
		_slab(p, "s%d" % i, 1 + i % 3, t, o + Vector2(cos(a), sin(a)) * 0.95, 1.0 - smooth((t - 1.2) / 0.4))


# --- on the floor ---------------------------------------------------------------------------------------------------------------------------------------------

## A picture painted from above laid on the floor at `at`, turned `a`; only its first `k` run out yet.
func _flat(film: String, at: Vector2, a: float, col: Color, k := 1.0, long := 1.0, wide := 1.0) -> void:
	var q: Array = _d["pics"][int(_d["films"][film][0])]
	var o := Iso.to_screen(at.x, at.y)
	var e := (Iso.to_screen(cos(a), sin(a)) - Iso.to_screen(0, 0)) / FLAT
	var s := (Iso.to_screen(-sin(a), cos(a)) - Iso.to_screen(0, 0)) / FLAT * wide
	floor_node.draw_set_transform_matrix(Transform2D(e, s, o))
	var w := float(q[3]) * clampf(k, 0.0, 1.0)
	if w >= 1.0:
		floor_node.draw_texture_rect_region(_sheets[int(q[0])], Rect2(q[5], q[6], w * long, q[4]), Rect2(q[1], q[2], w, q[4]), col)
	floor_node.draw_set_transform_matrix(Transform2D.IDENTITY)


func _draw_floor() -> void:
	for p in perils.list:
		if not mine(p):
			continue
		var t: float = p["t"]
		var at := Vector2(p.get("x", 0.0), p.get("y", 0.0))
		match p["kind"]:
			"co_crack":
				if t < 0.0:
					continue
				var long: float = perils.Chained.CRACK["long"]
				var left := 1.0 - smooth((t - long + 0.45) / 0.45)
				var way: Vector2 = p["way"]
				var film := "rail" if _one(p) else "rails"
				var k := clampf((perils.Chained.crack_reach(t) - 0.9) / 5.5, 0.0, 1.0)
				_flat(film + "d", at, way.angle(), Color(1, 1, 1, left), k)
				_flat(film + "g", at, way.angle(), Color(1.2, 1.15, 1.1, 1.0 - smooth((t - 0.15) / 0.75)), k)
			"co_ring" when not preload("res://scripts/chained_anew.gd").CHAINED_FIGHT:
				var long: float = perils.Chained.RING["long"]
				var left := 1.0 - smooth((t - long + 0.45) / 0.45)
				var r: float = p["r"]
				var film := "star" if r > 3.0 else "pit" if r > 2.0 else "brow"
				_flat(film + "d", at, 0.0, Color(1, 1, 1, left * minf(1.0, 0.4 + t * 14.0)))
				_flat(film + "g", at, 0.0, Color(1.2, 1.15, 1.1, 1.0 - smooth((t - 0.1) / 0.7)))
			"co_snap":
				_flat("snapd", at, 0.7, Color(1, 1, 1, 1.0 - smooth((t - 1.15) / 0.45)))
				_flat("snapg", at, 0.7, Color(1.2, 1.15, 1.1, 1.0 - smooth(t / 0.6)))
			"co_reach":
				var k := clampf(t / maxf(0.01, float(p["dur"]) - 0.05), 0.0, 1.0)
				_flat("reachd", at, t * 0.0, Color(1, 1, 1, 0.8 * minf(1.0, t * 8.0)))
				_flat("reachg", at, 0.0, Color(1.0, 0.75, 1.0, (0.35 + 0.65 * k) * minf(1.0, t * 8.0) * (0.85 + 0.15 * sin(t * (18.0 + 20.0 * k)))))
			"co_furrow":
				var a: Vector2 = p["a"]
				var b: Vector2 = p["b"]
				var film := "furrowd" if p["ball"] else "scratchd"
				# (the ball's as wide as the ball lies in the floor, and the floor seen through it: whole and black, run straight up the screen, it was a slab)
				_flat(film, a, (b - a).angle(), Color(1, 1, 1, (0.5 if p["ball"] else 0.75) * (1.0 - smooth((t - 1.6) / 0.8))), a.distance_to(b) / 7.0, 1.0, 0.5 if p["ball"] else 1.0)
			"co_flung":
				if p.has("shade") and p["flying"]:
					# (the ball's shadow where it will come down, darker and wider as it nears)
					var k: float = p["shade"][1]
					floor_node.draw_set_transform_matrix(Transform2D.IDENTITY)
			"co_left":
				pass


func _draw_light() -> void:
	for p in perils.list:
		if not mine(p):
			continue
		var t: float = p["t"]
		var o := Iso.to_screen(float(p.get("x", 0.0)), float(p.get("y", 0.0)))
		match p["kind"]:
			"co_crack":
				if t >= 0.0 and t < 0.8:
					var way: Vector2 = p["way"]
					for d in [2.2, 4.0]:
						_pool(Iso.to_screen(p["x"] + way.x * d, p["y"] + way.y * d), 92.0, 0.3 * (1.0 - smooth(t / 0.8)))
			"co_ring" when not preload("res://scripts/chained_anew.gd").CHAINED_FIGHT:
				if t < 0.7:
					_pool(o, 40.0 + 34.0 * float(p["r"]), 0.32 * (1.0 - smooth(t / 0.7)))
			"co_snap":
				if t < 0.6:
					_pool(o + Vector2(0, -20), 130.0, 0.5 * (1.0 - smooth(t / 0.6)))


func _pool(at: Vector2, r: float, a: float) -> void:
	light_node.draw_texture_rect(Glow.tex(), Rect2(at - Vector2(r, r * 0.55), Vector2(r, r * 0.55) * 2.0), false, Color(1.0, 0.45, 0.32, a))
