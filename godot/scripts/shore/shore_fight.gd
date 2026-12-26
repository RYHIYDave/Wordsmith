## WHAT IS SEEN OF THE CHAINED ONE'S FIGHT ON HIS SHORE BUT HIMSELF (ship_shore.gd SHORE; chained_fight.gd's rules, times and places, not one of them changed, read as
## chained_fight_fx.gd reads them, whose chains these are too). What was the prison's is the shore's:
##   THE POST is a ship's great ANCHOR as an anchor lies on a beach: heeled over, one arm dug in, the other free in the air, his chain in the ring at its head: each time it
##     gives it slides half a tile, ploughs a trench and tips further. Torn out it is his flail, broadside to the eye, wet clods and weed on it; what each mast and rib knocks off it: the sand, a fluke, the arms, till he has the ring.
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
func kind_of(i: int) -> int:
	return KIND[i % 4]


## (src/art/shore_things.ts ANCHOR: from its middle to the bow of its ring, tiles; how deep its foot stands)
const TO_RING := 2.3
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
	_shine_of()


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


# --- pictures among the figures, and what each throws ---

func _put(key: String, film: String, i: int, at: Vector2, high := 0.0, deeper := 0.0, a := 1.0, old := false) -> void:
	if not _thrown(key):
		return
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


## (`thrown`: along the chain that goes round only its outer end throws sand)
const THROWN := {"sq": 6, "sp": 2, "du": 2, "ts": 5, "td": 4}
func _thrown(key: String) -> bool:
	return not THROWN.has(key.left(2)) or not key.substr(2).is_valid_int() or int(key.substr(2)) >= int(THROWN[key.left(2)])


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
	_moon()


## THE FIRES OUT, he and the hero stay as they were lit (ship_shore.gd in_light): the ground alone goes dark. And the sky's cold light runs along his upper left edge: his own picture once more behind him, two
## dots that way, all of one pale blue.
const MOON := "shader_type canvas_item; render_mode unshaded; uniform sampler2D ink : filter_nearest; uniform float a = 0.0; void fragment() { vec4 t = texture(TEXTURE, UV); COLOR = vec4(0.74, 0.84, 1.0, a * t.a * step(0.5, texelFetch(ink, ivec2(int(t.r * 255.0 + 0.5), 0), 0).a)); }"
## (put right after everybody has moved and has his picture of this frame, or it trails behind him as he leaps)
class Edge extends Sprite2D:
	var lit := 0.0
	func _init() -> void:
		process_priority = 90000
		show_behind_parent = true
		# (the shader whole before it is worn: one written after stays unseen, and the bare places of his list show)
		var sh := Shader.new()
		sh.code = MOON
		var M := ShaderMaterial.new()
		M.shader = sh
		material = M
	func _process(_dt: float) -> void:
		var s: Sprite2D = get_parent()
		visible = lit > 0.02 and s.material is ShaderMaterial and s.material.get_shader_parameter("ink") != null
		if not visible:
			return
		texture = s.texture
		centered = s.centered
		offset = s.offset
		flip_h = s.flip_h
		region_enabled = s.region_enabled
		region_rect = s.region_rect
		position = Vector2(-2.0, -2.0) / Vector2(maxf(0.01, absf(s.scale.x)), maxf(0.01, absf(s.scale.y)))
		material.set_shader_parameter("ink", s.material.get_shader_parameter("ink"))
		material.set_shader_parameter("a", 0.95 * lit)
var _edge: Edge = null
func _moon() -> void:
	var on: bool = _dim > 0.02 and not _hidden() and m._sprite != null and is_instance_valid(m._sprite) and m._sprite.visible
	if _edge == null or not is_instance_valid(_edge):
		if not on:
			return
		_edge = Edge.new()
		m._sprite.add_child(_edge)
	_edge.lit = _dim if on else 0.0



# --- what stands ---

func _stands(dt: float) -> void:
	_waters(dt)
	for i in h.columns.size():
		var c: Dictionary = h.columns[i]
		var since: float = h._clock - float(c["since"])
		var shake := 1.6 * sin(_t * 70.0) * exp(-since * 9.0) if since < 0.6 else 0.0
		var at: Vector2 = c["at"] + Vector2(shake, -shake) * 0.02
		_put("col%d" % i, "stake%d" % kind_of(i), 2 - int(c["hp"]), at)
		_shade("col%d" % i, "stake%d" % kind_of(i), 2 - int(c["hp"]), at)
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
	var q: Array = _T["rings"][0 if n == 0 else 1 + (n - 1) * 8 + k]
	return Vector3(h.post.x + float(q[0]), h.post.y + float(q[1]), float(q[2]) * UP)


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
	var way: Array = []
	for q in _furrow:
		var d: Vector2 = (q["b"] - q["a"]).normalized()
		var old: float = now - float(q["t"])
		way.append([_bent(q["b"], d, int(q["k"])), d, 0 if old < FRESH * 0.55 else 1 if old < FRESH * 0.8 else 2, int(q["k"])])
	_trench(way)
	if h.fell >= 0.0 and h.post != Vector2.INF:
		if _out_since < 0.0:
			_out_since = _t
		# (water runs into it)
		_pic(_marks, "hole", clampi(int((_t - _out_since - 0.5) * 1.6), 0, int(_T["films"]["hole"][1]) - 1), h.post)
	_splats = _splats.filter(func(q): return _t - float(q[1]) < 5.0)
	for q in _splats:
		_pic(_marks, "splat", int(q[2]) % 4, q[0], clampf((5.0 - (_t - float(q[1]))) / 1.5, 0.0, 1.0))
	_draw_claws()
	_craters = _craters.filter(func(q): return now - float(q["t"]) < FRESH)
	for q in _craters:
		_pic(_marks, "crater" if int(q["k"]) == 0 else "scar", int(q["n"]) % 3, q["at"], clampf((FRESH - (now - float(q["t"]))) / 2.0, 0.0, 1.0))
	_prints()


## (clods that have fallen: where, when, which)
var _splats: Array = []
var _out_since := -1.0


## A trench ploughed through wet sand along `way` ([where, which way, how far it has silted up (0 to 2), its number]): sand heaped on both its sides, more here, less there; the wall
## that faces the light, the one that does not, its bed, and water that stands in lengths of it. Each kind of dab goes over the whole way before the next, so it shows no seams.
func _trench(way: Array) -> void:
	for q in way:
		var k: int = q[3]
		if k % 2 == 0 and int(q[2]) < 2:
			var side := 1.0 if (k / 2) % 2 else -1.0
			var r := CoFx._hash(k, 11)
			_pic(_marks, "mound", (0 if r > 0.72 else 1 if r > 0.35 else 2) * 5 + k % 5, (q[0] as Vector2) + (q[1] as Vector2).orthogonal() * side * (0.36 + 0.16 * CoFx._hash(k, 12)))
	for film: String in ["lit", "dark", "bed"]:
		var off := Vector2(3, 2) if film == "lit" else Vector2(-3, -2) if film == "dark" else Vector2.ZERO
		for q in way:
			_dab(film, int(q[2]) * 3 + int(q[3]) % 3, q[0], off)
	for q in way:
		if CoFx._hash(int(q[3]) / 6, 13) > 0.45 and int(q[2]) < 2:
			_dab("pool", int(q[2]) * 3 + int(q[3]) % 3, q[0], Vector2.ZERO)


func _dab(film: String, i: int, at: Vector2, off: Vector2) -> void:
	var q: Array = _T["pics"][int(_T["films"][film][0]) + i]
	_marks.draw_texture_rect_region(_tex, Rect2(Iso.to_screen(at.x, at.y).round() + off + Vector2(q[4], q[5]), Vector2(q[2], q[3])), Rect2(q[0], q[1], q[2], q[3]))


## (nothing that heavy goes straight)
func _bent(at: Vector2, d: Vector2, k: int) -> Vector2:
	return at + d.orthogonal() * (0.13 * sin(k * 0.43) + 0.07 * sin(k * 1.1 + 2.0))


func _plough(a: Vector2, b: Vector2, _alpha: float) -> void:
	var d := (b - a).normalized()
	var n := maxi(2, ceili(a.distance_to(b) / 0.17))
	var way: Array = []
	for i in n + 1:
		way.append([_bent(a.lerp(b, float(i) / n), d, i + int(a.x * 7.0)), d, 0, i + int(a.x * 7.0)])
	_trench(way)


func crater(at: Vector2, great: bool) -> void:
	# (on the water it leaves no hole: it goes up, and rings go out)
	if great and at.x < _shore_at(at.y) + 0.9:
		_goes_in(0, Vector2(minf(at.x, _shore_at(at.y) - 0.35), at.y), 0.0)
		if at.x < _shore_at(at.y) + 0.1:
			return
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
	_bubble()
	for q in _drops:
		var o := Iso.to_screen(q[0].x, q[0].y).round() - Vector2(0, roundf(q[1]))
		_glow.draw_rect(Rect2(o, Vector2(2, q[2] if q.size() > 2 else 2.0)), Color(0.86, 0.9, 0.84))
	_drops.clear()
	_glints = _glints.filter(func(q): return _t - float(q[1]) < 0.22)
	for b in h.baskets:
		if b["lit"]:
			var o := Iso.to_screen(b["at"].x, b["at"].y) - Vector2(0, 74)
			var f := 0.94 + 0.06 * sin(_t * 9.0 + o.x)
			_glow.draw_texture_rect(Glow.tex(), Rect2(o - Vector2(46, 46) * f, Vector2(92, 92) * f), false, Color(1.0, 0.5, 0.18, 0.16 + 0.16 * _dim))
	if _dim > 0.0:
		for q in _steps:
			# (the water that stands in them holds the last of the light: the newest bright, the older ones silting up from the rim inward, and out)
			var old: float = (h._clock - float(q["t"])) / CLEAR
			if old >= 1.0:
				continue
			var o := Iso.to_screen(q["at"].x, q["at"].y).round()
			var i := (0 if int(q["f"]) > 0 else 16) + posmod(roundi(float(q["a"]) / TAU * 16.0), 16)
			var fill := 0 if old < 0.45 else 1 if old < 0.75 else 2
			_glow.draw_texture_rect(Glow.tex(), Rect2(o - Vector2(17, 10), Vector2(34, 20)), false, Color(0.16, 0.5, 0.6, 0.36 * (1.0 - old) * _dim))
			_glow.draw_texture_rect_region(_shine, Rect2(o + _shine_at[i], _shine_size), Rect2(Vector2(i, fill) * _shine_size, _shine_size), Color(0.62, 1.0, 1.0).lerp(Color(0.24, 0.6, 0.7), old) * Color(1, 1, 1, clampf(1.08 - 0.85 * old, 0.0, 1.0) * _dim))


## The water in a boot's print by itself, white, in three states as it silts up: one sheet of 32 by 3, taken from the prints' own pictures.
var _shine: ImageTexture
var _shine_at: Array = []
var _shine_size := Vector2(30, 22)
func _shine_of() -> void:
	var from := _tex.get_image()
	var to := Image.create(32 * int(_shine_size.x), 3 * int(_shine_size.y), false, Image.FORMAT_RGBA8)
	_shine_at.clear()
	for i in 32:
		var q: Array = _T["pics"][int(_T["films"]["bootL" if i < 16 else "bootR"][0]) + i % 16]
		_shine_at.append(Vector2(q[4], q[5]))
		var wet := func(x: int, y: int) -> bool:
			if x < 0 or y < 0 or x >= int(q[2]) or y >= int(q[3]):
				return false
			var n := roundi(from.get_pixel(int(q[0]) + x, int(q[1]) + y).r * 255.0)
			return n > 27 and n < 55
		for y in mini(int(q[3]), int(_shine_size.y)):
			for x in mini(int(q[2]), int(_shine_size.x)):
				if not wet.call(x, y):
					continue
				var o := Vector2i(i * int(_shine_size.x) + x, y)
				to.set_pixelv(o, Color.WHITE)
				if wet.call(x - 1, y) and wet.call(x + 1, y):
					to.set_pixelv(o + Vector2i(0, int(_shine_size.y)), Color.WHITE)
					if wet.call(x, y - 1) and wet.call(x, y + 1):
						to.set_pixelv(o + Vector2i(0, 2 * int(_shine_size.y)), Color.WHITE)
	_shine = ImageTexture.create_from_image(to)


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
	# (round and round its shank, from under the stock down toward the crown)
	for i in n + 1:
		var u := float(i) / n
		var on := Vector3(p.x, p.y, 14.0).lerp(_ring, lerpf(0.62, 0.22, u))
		pts.append([Vector2(on.x, on.y) + Vector2.from_angle(from - s * u * turns * TAU) * 0.36, on.z])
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
	if id == "slam" and float(act["t"]) > 0.84:
		# (it comes down crown outward, its ring to him, just as its shade said: chained_signs.gd _falls; his fists may lie farther out than its middle)
		var back_ := (me - (act["at"] as Vector2)).normalized()
		to_him = Vector3(back_.x, back_.y, to_him.normalized().z * clampf((0.98 - float(act["t"])) / 0.14, 0.0, 1.0))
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
		for i in 15:
			var a := i / 15.0 * TAU + 0.3 * CoFx._hash(i, 5)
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
		var y: float = 50.2
		_way_out = [Vector2(_shore_at(y) + 2.0, y), Vector2(_shore_at(y + 0.3) - 2.5, y + 0.3)]
		# (nor does he strike any more: no sign of a blow)
		if h.signs != null and is_instance_valid(h.signs):
			h.signs.queue_free()
		h.signs = null
		# (what is said and what he leaves wait till the water is still)
		var long: float = 11.6 + (_way_out[0] as Vector2).distance_to(m.world) / GOES
		var talk = m.mgr.main._speech if m.mgr.main != null else null
		if talk != null and "_end_t" in talk and talk._end_t > 0.0:
			talk._end_t = maxf(talk._end_t, long)
		if m.mgr.loot != null:
			for i in m.mgr.loot._drops.size():
				var d: Dictionary = m.mgr.loot._drops[i]
				if str(d["kind"]) != "stone" and float(d["age"]) < 0.5:
					d["held"] = true
					d["age"] = -long
					if is_instance_valid(d["node"]):
						d["node"].visible = false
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
				m.mgr.sfx.play("moor_deep", 0.0)
			if t > 1.95:
				m.mgr.sfx.play("moor_chain_out", 0.0)
				_next("looks")
		"looks":
			# (first at the chain; then round, up, at whoever is there)
			var round_ := clampf((_since - 0.75) / 0.35, 0.0, 1.0)
			m.face = Vector2.from_angle(to_sea.angle() + PI * 0.93 * round_)
			m._set_list("idle")
			if _run >= 1.0:
				_next("taken")
		"taken":
			# (down on his hands, his face to the land, and by jerks away: he claws at the sand; the last of them takes him)
			m.face = -to_sea
			m._set_list("slam")
			var jerk := fmod(_since, 0.52)
			if _since < DRAGS:
				_pull = 0.0 if _since < 0.3 else 3.6 * exp(-jerk * 5.0) if jerk < 0.3 else 0.25
				if jerk < dt and _since > 0.3:
					_jerk = _t
					if _since < 0.9:
						m.mgr.sfx.play("moor_takes", 0.0)
					m.mgr.hero.kick(3.5)
					place.rings[0] = Vector4(_way_out[1].x, _way_out[1].y, 0.12, 0.8)
			else:
				_pull = minf(13.0, _pull + 26.0 * dt)
			m.world += to_sea * _pull * dt
			# (between two jerks he reaches again, further up the sand)
			m._anim_t = lerpf(1.42, 1.04, smoothstep(0.1, 0.36, jerk)) if _since < DRAGS else 1.04
			_claw(_since > 0.28)
			var out: float = _shore_at(m.world.y) - m.world.x
			if out > 0.1 and _sunk == null:
				_sunk = Sprite2D.new()
				perils.stands.add_child(_sunk)
			if out > 0.6 and _surge < 0.0:
				_surge = 0.0
				m.mgr.sfx.play("moor_under", 0.0)
				_goes_in(1, m.world + to_sea * 1.1, 5.0)
			if out > 4.8:
				_next("gone")
		"gone":
			m.modulate.a = 0.0
			if _since > 1.5 and _since - dt <= 1.5:
				place.rings[1] = Vector4(_last().x, _last().y, 0.0, 0.6)
				m.mgr.sfx.play("moor_bubble", 0.0)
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


## A WAVE closes over the place where he went in: it runs further up the sand than any, and back (ship_shore.gd `surge`).
var _surge := -1.0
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


func _under(dt: float) -> void:
	if _surge >= 0.0:
		_surge += dt
		var up := smoothstep(0.0, 0.45, _surge) * (1.0 - smoothstep(0.9, 3.4, _surge))
		place.surge = Vector3(m.world.y, 2.1 * up, 3.4)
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
		_sunk.visible = _act_of != "gone" and out < 2.0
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
	if _act_of == "gone":
		return
	if _act_of == "taken":
		_taut(a, into)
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


## IT TAKES HIM: from his collar, his wrists and his ankles the chains run together behind him into the great one, and that is tight as a bowstring, down into the water in the middle of
## the rings. Drops fly off it at each jerk.
const DRAGS := 1.85
func _taut(neck: Vector3, into: Vector2) -> void:
	var sea: Vector2 = (into - (m.world as Vector2)).normalized()
	var me: Vector2 = m.world
	var far := me.distance_to(into)
	if far < 1.5 or _shore_at(me.y) - me.x > 0.8:
		return
	var j2 := me + sea * minf(1.9, far * 0.6)
	var k := clampf(1.9 / maxf(far, 1.9), 0.0, 1.0)
	var join := Vector3(j2.x, j2.y, lerpf(40.0, 0.0, k * 0.8))
	var on := func(q: Vector3) -> Array: return [Vector2(q.x, q.y), q.z]
	var hum := 1.2 * sin(_t * 70.0) * exp(-(_t - _jerk) * 7.0)
	_links("g", [on.call(join + Vector3(0, 0, hum)), [into, -8.0]], true, 0, 0.0)
	_links("n", [on.call(neck), on.call(join)], true, 0, 0.0, true)
	var across := sea.orthogonal()
	var cuff: Array = h.held_at(m, 1)
	var fists: Array = h.held_at(m, 2)
	var from: Array = [Vector3(cuff[0].x, cuff[0].y, maxf(5.0, float(cuff[1]) * 2.0)), Vector3(fists[0].x, fists[0].y, maxf(5.0, float(fists[1]) * 2.0)),
			Vector3(me.x + sea.x * 0.55 + across.x * 0.42, me.y + sea.y * 0.55 + across.y * 0.42, 8.0), Vector3(me.x + sea.x * 0.75 - across.x * 0.36, me.y + sea.y * 0.75 - across.y * 0.36, 8.0)]
	for i in (4 if _shore_at(me.y) - me.x < 0.3 else 0):
		_links("t%d" % i, [on.call(from[i]), on.call(join)], false, 0, 0.03 if i < 2 else 0.0)
	# (drops off it)
	for i in 9:
		var t := fmod(_t * 1.7 + CoFx._hash(i, 21), 1.0)
		var w := Vector2(join.x, join.y).lerp(into, CoFx._hash(i, 22) * 0.9)
		var z := lerpf(join.z, 0.0, w.distance_to(j2) / maxf(0.1, j2.distance_to(into)))
		var up := 60.0 + 60.0 * CoFx._hash(i, 23)
		var high := z + up * t - 220.0 * t * t
		if high > 0.0 and _t - _jerk < 0.7:
			_drops.append([w + across * (CoFx._hash(i, 24) - 0.5) * 0.9 * t, high])


## (drops in the air this frame, drawn by _draw_glow)
var _drops: Array = []
## TEN FURROWS: where each of his fingers has gone through the sand: they stay.
var _nails: Array = []
func _claw(digs: bool) -> void:
	if not digs:
		return
	var f: Vector2 = h.snap(m.face)
	var a := f.orthogonal()
	var me: Vector2 = m.world
	for k in 2:
		# (each hand's own reach: one is further up than the other; the fingers a little apart, none straight)
		for i in 5:
			var on := me + f * (2.8 - 0.4 * k - 0.07 * absf(i - 1.6)) + a * ((-0.62 if k == 0 else 0.62) + (i - 2) * 0.17)
			if on.x < _shore_at(on.y) + 0.1:
				continue
			on += a * 0.05 * sin(me.x * 4.0 + i * 1.3 + k * 2.0)
			var n := k * 5 + i
			while _nails.size() <= n:
				_nails.append([])
			var line: Array = _nails[n]
			if line.is_empty() or on.distance_to(line[-1]) > 0.06:
				if not line.is_empty() and on.distance_to(line[-1]) < 1.2:
					var from: Vector2 = line[-1]
					var many := ceili(on.distance_to(from) / 0.08)
					for q in range(1, many):
						line.append(from.lerp(on, float(q) / many))
				line.append(on)


func _draw_claws() -> void:
	for film: String in ["lit", "dark"]:
		for line in _nails:
			for i in (line as Array).size():
				_dab(film, 9 + i % 3, line[i], Vector2(1, 1) if film == "lit" else Vector2.ZERO)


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
