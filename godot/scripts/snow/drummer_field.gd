## WHAT THE DRUMMER DOES TO THE FIELD, and to his own army (drummer.gd calls `beat_of` as each picture of a move comes): the ring that runs
## out through the snow and the men it wakes, the furrow of the sweep, the ice broken where he strikes or treads, the slabs, the snow thrown
## up, his ranks flying, the tower and the drum in pieces, his breath, and the noise of it all.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/drummer/"
const PX := 2.05
## (how fast the ring runs over the picture, and how far; a man it reaches strides for STRIDE seconds)
const RUNS := 620.0
const FAR := 900.0
const STRIDE := 0.5
## (all his noises are so much under what is written at each: together they stay under the top)
const LOUD := -8.0

var snow = null
## (his fight, when he fights: drummer_fight.gd; null while he only shows his moves)
var mind = null
var main = null
var hero = null
var monsters = null
var men: Array = []
var _tex: Texture2D
var _cut := {}
var _rings: Array = []
var _bits: Array = []
var _shown: Array = []
var _awake: Array = []
var _flying: Array = []
var _furrow = null
var _held = null
var _front: Node2D
var _t := 0.0
var _far := PackedVector2Array()
var _clear := Color.BLACK
var _above = null

const SNOWS := """
const vec3 SNOW[11] = vec3[11](vec3(0.149, 0.157, 0.345), vec3(0.212, 0.235, 0.502), vec3(0.29, 0.322, 0.62), vec3(0.384, 0.416, 0.706), vec3(0.518, 0.502, 0.753), vec3(0.682, 0.549, 0.737), vec3(0.812, 0.624, 0.714), vec3(0.902, 0.702, 0.698), vec3(0.957, 0.784, 0.722), vec3(0.992, 0.863, 0.784), vec3(1.0, 0.949, 0.886));
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y); }
"""
## THE RING: heaped snow running outward, a trough behind it. For each dot it looks down the picture for snow that stands high enough to
## cover it, so the crest has a face and a torn top.
const RING := """
shader_type canvas_item;
uniform float r = 100.0;
uniform float high = 26.0;
varying vec2 at;
""" + SNOWS + """
void vertex() { at = VERTEX; }
float heap(vec2 p) {
	float q = length(vec2(p.x, p.y * 2.0)) + (vn(p / vec2(34.0, 17.0) + 7.0) - 0.5) * 24.0 + (vn(p / vec2(9.0, 4.5)) - 0.5) * 14.0;
	float d = (q - r) / 20.0;
	return d > 0.0 ? max(0.0, 1.0 - d) : max(0.0, 1.0 + d / 1.5);
}
void fragment() {
	vec2 p = floor(at);
	float q = length(vec2(p.x, p.y * 2.0));
	if (abs(q - r) > 110.0) discard;
	vec4 c = vec4(0.0);
	// (the trough behind it: blue, broken, closing the further it has gone)
	float back = (r - q - 14.0) / 58.0 + (vn(p / vec2(12.0, 6.0)) - 0.5) * 0.5;
	if (back > 0.0 && back < 1.0) { float n = vn(p / vec2(7.0, 3.5) + 3.0); if (n > back * 0.95) c = vec4(SNOW[n > 0.62 ? 3 : (n > 0.4 ? 2 : 1)], 1.0); }
	for (int k = 9; k >= 0; k--) {
		float up = float(k) * 3.4;
		vec2 g = p + vec2(0.0, up);
		float tooth = 0.45 + 0.85 * vn(vec2(atan(g.y * 2.0, g.x) * r / 11.0, 3.0)) + 0.35 * vn(g / 5.0);
		float h = heap(g) * high * tooth;
		if (h > up && h > 1.5) {
			float n = vn(p / vec2(4.5, 3.0));
			float e = up / max(h, 1.0) + (n - 0.5) * 0.8 - g.x / max(r, 1.0) * 0.16;
			c = vec4(SNOW[e > 0.66 ? 10 : (e > 0.4 ? 9 : (e > 0.2 ? 7 : (e > 0.02 ? 4 : 3)))], 1.0);
			break;
		}
	}
	if (c.a < 0.5) discard;
	COLOR = c;
}
"""
## THE FURROW a thing leaves that is dragged through the snow: UV.x along it, UV.y across.
const FURROW := """
shader_type canvas_item;
uniform float old = 0.0;
varying vec2 at;
""" + SNOWS + """
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at);
	float n = vn(p / vec2(8.0, 4.0)) * 0.6 + vn(p / vec2(3.0, 1.8)) * 0.4;
	float d = abs(UV.y * 2.0 - 1.0) + (n - 0.5) * 0.3;
	float thin = min(1.0, UV.x * 5.0 + 0.15);
	if (d > thin || n < old * 1.1 - 0.1) discard;
	d /= thin;
	COLOR = vec4(d < 0.56 ? SNOW[n > 0.66 ? 4 : (n > 0.42 ? 2 : 1)] : SNOW[UV.y < 0.5 ? (n > 0.5 ? 10 : 8) : (n > 0.55 ? 9 : (n > 0.35 ? 4 : 3))], 1.0);
}
"""
## A crack opens from its middle out; and the snow closes over it again.
const OPENS := """
shader_type canvas_item;
varying vec2 at;
varying flat vec4 k;
""" + SNOWS + """
void vertex() { at = VERTEX; k = COLOR; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float q = length(vec2(at.x, at.y * 2.0));
	float n = vn(floor(at) / 7.0);
	if (c.a < 0.5 || q > k.r * 520.0 || n < k.g * 1.2 - 0.1) discard;
	COLOR = c;
}
"""


func set_up(s, ms: Array) -> void:
	snow = s
	main = s.main
	hero = s.hero
	monsters = s.monsters
	men = ms
	_tex = load(DIR + "field.png")
	_cut = JSON.parse_string(FileAccess.get_file_as_string(DIR + "field.json"))
	_front = Node2D.new()
	_front.z_index = 1
	_front.draw.connect(_draw_front)
	add_child(_front)
	# (the camera stands further back than the evening is high: over its top the evening's own last colour)
	_clear = RenderingServer.get_default_clear_color()
	RenderingServer.set_default_clear_color(Color8(44, 17, 48))
	var up := Sprite2D.new()
	up.texture = load(DIR + "sky_up.png")
	up.centered = false
	up.position = Vector2(0, -170)
	snow._sky.add_child(up)
	_above = up
	for i in 10:
		_far.append(Vector2(-1e6, -1e6))


## The field as it was: nothing lying, nothing flying.
func clear() -> void:
	for q in _shown:
		q["s"].queue_free()
	for q in _rings + _flying:
		q["n"].queue_free()
	if _held != null:
		_held["n"].queue_free()
	_shown.clear()
	_rings.clear()
	_flying.clear()
	_bits.clear()
	_awake.clear()
	_held = null
	_furrow = null


func _exit_tree() -> void:
	RenderingServer.set_default_clear_color(_clear)
	if is_instance_valid(_above):
		_above.queue_free()


static func _mat(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	return m


## (on his field nothing thaws: battle.gd's own round stands still, and what it does for the picture is done here)
func _process(dt: float) -> void:
	_t += dt
	if snow == null:
		return
	snow._t += dt
	snow._grain_mat.set_shader_parameter("now", snow._t)
	snow._mat_g.set_shader_parameter("been", _far)
	snow._stream()
	snow._place_back()
	snow._casts.queue_redraw()
	_run_rings(dt)
	_men_go(dt)
	_fly(dt)
	_age(dt)
	_front.queue_redraw()


func say(n: String, db := 0.0, pitch := 1.0) -> void:
	main.sfx.play(n, db + LOUD)
	if main.sfx.last_player != null and pitch != 1.0:
		main.sfx.last_player.pitch_scale = pitch


# --- what lies on the snow, what is thrown up ---

func _put(cut: String, p: Vector2, life: float, on_floor := true, big := 1.0) -> Sprite2D:
	var c: Array = _cut[cut]
	var s := Sprite2D.new()
	s.texture = _tex
	s.centered = false
	s.region_enabled = true
	s.region_rect = Rect2(c[0], c[1], c[2], c[3])
	s.offset = Vector2(-c[4], -c[5])
	s.scale = Vector2.ONE * 1.25 * big
	s.position = p.round()
	(snow.flats if on_floor else snow.stands).add_child(s)
	_shown.append({"s": s, "t": 0.0, "life": life, "cut": cut, "film": 0, "fps": 0.0, "is": "lies"})
	return s


## (what is broken closes over in seconds: no carpet of cracks and slabs for the hero to be lost in)
func crack(p: Vector2, which: int, life := 14.0) -> void:
	life *= 0.4
	var s := _put("crack%d" % which, p, life)
	s.material = _mat(OPENS)
	_shown.back()["is"] = "opens"
	s.self_modulate = Color(0, 0, 0)
	s.modulate = Color(0.05, 0, 0)


func slabs(p: Vector2, which: int, life := 12.0) -> void:
	life *= 0.2
	_put("slabs%d" % which, p, life, true)


func burst(p: Vector2, big := 1.0, low := false) -> void:
	_put("burst0", p, 8.0 / 17.0, low, big)
	_shown.back().merge({"film": 8, "fps": 17.0, "is": "film"}, true)
	snow.grains(p, int(26 * big), 150.0 * big, 20.0)


func breath(p: Vector2, way := Vector2(-10, -16)) -> void:
	_put("breath0", p, 0.95, false, 0.8)
	_shown.back().merge({"film": 6, "fps": 6.4, "is": "film", "v": way}, true)
	_shown.back()["s"].z_index = 1


func _age(dt: float) -> void:
	for q in _shown:
		q["t"] += dt
		var s = q["s"]
		match q["is"]:
			"film":
				var c: Array = _cut["%s%d" % [q["cut"].substr(0, q["cut"].length() - 1), mini(int(q["t"] * q["fps"]), int(q["film"]) - 1)]]
				s.region_rect = Rect2(c[0], c[1], c[2], c[3])
				s.offset = Vector2(-c[4], -c[5])
				if q.has("v"):
					s.position += q["v"] * dt
			"opens":
				s.modulate = Color(minf(1.0, 0.1 + q["t"] * 5.0), clampf(q["t"] - q["life"] + 1.5, 0.0, 1.5) / 1.5, 0)
				s.self_modulate = Color.WHITE
			"lies":
				s.modulate.a = clampf((q["life"] - q["t"]) * 2.0, 0.0, 1.0)
		if q["t"] >= q["life"]:
			s.queue_free()
	_shown = _shown.filter(func(q): return q["t"] < q["life"])
	for b in _bits:
		b["t"] += dt
		b["v"].y += 700.0 * dt
		b["p"] += b["v"] * dt
		b["a"] += b["w"] * dt
		if b["p"].y > b["floor"] and b["v"].y > 0.0:
			b["p"].y = b["floor"]
			b["v"] = Vector2(b["v"].x * 0.35, -b["v"].y * 0.22)
			b["w"] *= 0.3
	_bits = _bits.filter(func(b): return b["t"] < b["life"])


## Pieces thrown from a place: of wood, of ice, of the drum's skin.
## (`lasts`: seconds till they are under the snow; those that do not say lie a while, with an edge of ink)
func pieces(p: Vector2, foot: float, n: int, of: String, force: float, long := 1.0, lasts := 0.0) -> void:
	var C: Array = {"wood": [Color("#42302e"), Color("#664c3e"), Color("#957258"), Color("#66402e")], "ice": [Color("#a49cdc"), Color("#dacdf2"), Color("#6e68b6"), Color("#fff2ea")], "skin": [Color("#f8dcb0"), Color("#dcae88"), Color("#fff6de")]}[of]
	for i in n:
		var a := randf() * TAU
		var size := Vector2(randf_range(14, 46) * long, randf_range(4, 9)) if of == "wood" else (Vector2(randf_range(5, 17), randf_range(5, 13)) * long if of == "ice" else Vector2(randf_range(10, 26), randf_range(7, 15)) * long)
		_bits.append({"p": p + Vector2(randf_range(-40, 40), randf_range(-26, 26)) * long, "v": Vector2(cos(a) * force * randf_range(0.4, 1.1), -randf_range(0.3, 1.0) * force), "a": randf() * TAU, "w": randf_range(-13, 13), "t": 0.0, "bare": lasts > 0.0, "life": randf_range(1.6, 3.0) if lasts <= 0.0 else lasts * randf_range(0.8, 1.15), "size": size, "c": C[randi() % C.size()], "floor": foot + randf_range(-34, 40), "cut": randf_range(0.2, 0.8)})


## (all of them in one go: a piece at a time is a draw call at a time)
func _draw_front() -> void:
	var P := PackedVector2Array()
	var C := PackedColorArray()
	var I := PackedInt32Array()
	var put := func(q: Array, c: Color) -> void:
		var o := P.size()
		for v in q:
			P.append(v)
			C.append(c)
		for i in range(1, q.size() - 1):
			I.append_array([o, o + i, o + i + 1])
	for b in _bits:
		var s: Vector2 = b["size"]
		var a: float = b["a"]
		var X := Vector2(cos(a), sin(a) * 0.8) * s.x / 2.0
		var Y := Vector2(-sin(a), cos(a) * 0.8) * s.y / 2.0
		var p: Vector2 = (b["p"] as Vector2).round()
		var k := clampf((b["life"] - b["t"]) * 4.0, 0.0, 1.0)
		var c: Color = b["c"]
		# (broken at both ends: no brick)
		var Q := [p - X - Y, p + X * b["cut"] - Y * 1.1, p + X * 1.15 + Y * 0.2, p + X * 0.8 + Y, p - X * b["cut"] + Y * 1.1, p - X * 1.12 + Y * 0.3]
		if not b["bare"]:
			put.call(Q.map(func(v): return v + (v - p).normalized() * 1.6), Color(0.055, 0.047, 0.141, k))
		put.call(Q, Color(c, k))
		if b["bare"]:
			# (a slab: its broken side under it, in shade)
			put.call([p - X * 0.4 + Y * 0.55, p + X * 1.15 + Y * 0.2, p + X * 0.8 + Y, p - X * b["cut"] + Y * 1.1, p - X * 1.12 + Y * 0.3], Color(c.darkened(0.3), k))
		else:
			put.call([p - X * 0.8 - Y * 0.55, p + X * 0.7 - Y * 0.55, p + X * 0.7 - Y * 0.3, p - X * 0.8 - Y * 0.3], Color(c.lightened(0.35), k))
	if not I.is_empty():
		RenderingServer.canvas_item_add_triangle_array(_front.get_canvas_item(), I, P, C)


# --- THE RING ---

func ring(p: Vector2, high := 30.0) -> void:
	var n := Polygon2D.new()
	n.material = _mat(RING)
	n.position = p.round()
	snow.flats.add_child(n)
	_rings.append({"n": n, "r": 20.0, "p": p, "high": high, "met": {}})


func _run_rings(dt: float) -> void:
	for q in _rings:
		q["r"] += RUNS * dt
		var r: float = q["r"]
		var fade := clampf((FAR - r) / 380.0, 0.0, 1.0)
		var n: Polygon2D = q["n"]
		# (it runs as far as the ridge and no further: over that is the evening)
		var line := PackedVector2Array()
		for k in 25:
			var x := lerpf(-r - 80.0, r + 80.0, k / 24.0)
			line.append(Vector2(x, clampf(snow.ridge(n.position.x + x) - n.position.y + 5.0, -r / 2 - 90.0, r / 2 + 60.0)))
		line.append_array([Vector2(r + 80, r / 2 + 70), Vector2(-r - 80, r / 2 + 70)])
		n.polygon = line
		n.material.set_shader_parameter("r", r)
		n.material.set_shader_parameter("high", q["high"] * (0.35 + 0.65 * fade))
		for i in int(7 * fade) + 1:
			var a := randf() * TAU
			snow.grains(q["p"] + Vector2(cos(a) * r, sin(a) * r * 0.5), 2, 90.0, 18.0)
		for m in men:
			if not is_instance_valid(m) or m.dead or q["met"].has(m) or not m.visible:
				continue
			var d := Iso.to_screen(m.world.x, m.world.y) - (q["p"] as Vector2)
			if Vector2(d.x, d.y * 2.0).length() < r:
				q["met"][m] = true
				if mind != null:
					mind.wake(m)
				else:
					wake(m)
		if r > FAR:
			n.queue_free()
	_rings = _rings.filter(func(q): return q["r"] <= FAR)


## ONE GREAT STRIDE AND ONE BLOW at the hero, and he stands again.
func wake(m, forever := false) -> void:
	if _awake.any(func(q): return q["m"] == m):
		return
	m.h2.thaw(m, true)
	m.h2.shiver = 0.01
	m.h2.ice = 0.3
	snow.grains(Iso.to_screen(m.world.x, m.world.y), 7, 105.0, 52.0)
	var d: Vector2 = hero.world - m.world
	m.face = d.normalized()
	# (as far as his spear's length before the hero, no nearer)
	var far := maxf(0.05, minf(STRIDE, (d.length() - 2.1) / 7.0))
	# (they run through each other, in the one stride, without a blow: `struck` holds them all)
	var spared := {0: true}
	for o in men:
		if is_instance_valid(o):
			spared[o.get_instance_id()] = true
	m.h2.charge = {"way": d.normalized(), "t": 0.0, "struck": spared, "long": far}
	_awake.append({"m": m, "t": 0.0, "near": d.length() < 5.8, "on": forever, "again": false})


func _men_go(dt: float) -> void:
	for q in _awake:
		q["t"] += dt
		var m = q["m"]
		if not is_instance_valid(m) or m.dead:
			q["t"] = 1e9
			continue
		m.h2.calm = 0.0
		if q["on"]:
			continue
		if q["t"] > (1.55 if q["near"] else STRIDE + 0.12):
			m.h2.freeze(m)
			q["t"] = 1e9
	_awake = _awake.filter(func(q): return q["t"] < 1e8)


func all_stop() -> void:
	_awake.clear()
	for m in men:
		if is_instance_valid(m) and not m.dead and not m.h2.frozen:
			m.h2.freeze(m, 1e9)


## (what it is to be frozen on his field: they twitch as he keeps time)
func twitch() -> void:
	for m in men:
		if is_instance_valid(m) and not m.dead and m.h2.frozen and m.visible and randf() < 0.4:
			snow.grains(Iso.to_screen(m.world.x, m.world.y), 1, 40.0, 50.0)
			m.h2.ice = maxf(0.6, m.h2.ice - 0.25)


# --- MEN FLYING ---

func _picture_of(m) -> Dictionary:
	var n := Node2D.new()
	var s := Sprite2D.new()
	s.texture = m._sprite.texture
	s.material = m._sprite.material
	s.centered = false
	s.region_enabled = m._sprite.region_enabled
	s.region_rect = m._sprite.region_rect
	s.offset = m._sprite.offset + Vector2(0, 30)
	n.add_child(s)
	snow.stands.add_child(n)
	return {"n": n, "s": s}


## (he himself is off the field while his picture flies: far away, frozen)
func _take(m) -> void:
	m.visible = false
	m.h2.charge = {}
	if not m.h2.frozen:
		m.h2.freeze(m)
	_awake = _awake.filter(func(a): return a["m"] != m)
	m.world = Vector2(20, 260)
	m.position = Iso.to_screen(20, 260)


## Off his feet: `v` over the picture, `up` how hard upward.
func throw_man(m, v: Vector2, up: float, from_h := 0.0, at = null, pic := {}) -> void:
	if pic.is_empty() and (not is_instance_valid(m) or not m.visible or m._sprite == null or m._sprite.texture == null):
		return
	var q: Dictionary = pic if not pic.is_empty() else _picture_of(m)
	q.merge({"p": Iso.to_screen(m.world.x, m.world.y) if at == null else at, "h": from_h, "v": v, "up": up, "a": 0.0, "w": randf_range(5.0, 11.0) * (1.0 if v.x > 0 else -1.0), "t": 0.0, "down": false, "m": m})
	_take(m)
	_flying.append(q)
	pieces(q["p"] - Vector2(0, 40 + from_h), q["p"].y, 7, "ice", 210.0, 0.8)


func _fly(dt: float) -> void:
	for q in _flying:
		q["t"] += dt
		if not q["down"]:
			q["up"] -= 780.0 * dt
			q["h"] += q["up"] * dt
			q["p"] += q["v"] * dt
			q["a"] += q["w"] * dt
			# (he comes down on the snow, not in the evening behind it)
			q["p"].y = maxf(q["p"].y, snow.ridge(q["p"].x) + 26.0)
			if q["h"] <= 0.0 and q["up"] < 0.0:
				q["h"] = 0.0
				q["down"] = true
				q["t"] = 0.0
				q["a"] = PI / 2.0 * (1.0 if fposmod(q["a"], TAU) < PI else -1.0)
				snow.grains(q["p"], 12, 120.0, 6.0)
				say("atkBones", -9.0)
				if mind != null and q.get("at_him", false):
					mind.man_lands(q["p"])
		elif q["t"] < 0.35:
			q["p"] += q["v"] * dt * (0.35 - q["t"])
		q["n"].position = q["p"]
		q["s"].position = Vector2(0, -q["h"] - (9.0 if q["down"] else 30.0))
		q["s"].rotation = snappedf(q["a"], 0.26)
		if q["down"] and q["t"] > 2.4:
			q["n"].modulate.a = clampf(3.2 - q["t"], 0.0, 1.0)
			if q["t"] > 3.2:
				q["n"].queue_free()
	_flying = _flying.filter(func(q): return not (q["down"] and q["t"] > 3.2))
	if _held != null:
		var D = _held["d"]
		var g: Array = D.part("hold")
		_held["n"].position = D.under(g) + Vector2(0, -3)
		_held["s"].position = Vector2(0, -float(g[2]) * PX + 3.0)
		_held["s"].rotation = snappedf(sin(_t * 23.0) * 0.35 + 0.5, 0.2)


func flies(m) -> bool:
	return _flying.any(func(q): return is_same(q["m"], m)) or (_held != null and is_same(_held["m"], m))


## Whoever stands within `rad` picture pixels of a place (across; half that down).
func near(p: Vector2, rad: float) -> Array:
	return men.filter(func(m): return is_instance_valid(m) and not m.dead and m.visible and Vector2(Iso.to_screen(m.world.x, m.world.y).x - p.x, (Iso.to_screen(m.world.x, m.world.y).y - p.y) * 2.0).length() < rad)


# --- THE FURROW ---

func _furrow_on(D) -> void:
	var c: Array = D.part("club")
	var p: Vector2 = D.under(c)
	# (over the ridge there is no snow to cut)
	if p.y < snow.ridge(p.x) + 30.0:
		return
	if _furrow == null:
		var n := Polygon2D.new()
		n.material = _mat(FURROW)
		n.texture = _tex
		snow.flats.add_child(n)
		_furrow = {"n": n, "pts": [], "t": 0.0}
		_shown.append({"s": n, "t": 0.0, "life": 9.0, "cut": "", "film": 0, "fps": 0.0, "is": "furrow"})
	var P: Array = _furrow["pts"]
	if P.is_empty() or p.distance_to(P.back()) > 6.0:
		P.append(p)
	if P.size() < 2:
		return
	var a := PackedVector2Array()
	var b := PackedVector2Array()
	var ua := PackedVector2Array()
	var ub := PackedVector2Array()
	for i in P.size():
		var d: Vector2 = P[mini(i + 1, P.size() - 1)] - P[maxi(i - 1, 0)]
		var s := Vector2(-d.y * 2.0, d.x / 2.0).normalized() * 34.0
		var u := float(i) / (P.size() - 1)
		a.append(P[i] + s)
		b.append(P[i] - s)
		ua.append(Vector2(u, 0) * 1024.0)
		ub.append(Vector2(u, 1) * 1024.0)
	b.reverse()
	ub.reverse()
	a.append_array(b)
	ua.append_array(ub)
	_furrow["n"].polygon = a
	# (the way along and across it, in the texture's own measure)
	var size := Vector2(_tex.get_size())
	var uv := PackedVector2Array()
	for q in ua:
		uv.append(q / 1024.0 * size)
	_furrow["n"].uv = uv


# --- WHAT EACH MOVE DOES, picture by picture ---

func beat_of(D, m: String, f: int) -> void:
	var skin: Vector2 = D.on(D.part("drum"))
	var foot: Vector2 = Iso.to_screen(D.world.x, D.world.y)
	match m:
		"idle":
			if f == 41:
				say("step_earth", -8.0, 0.7)
				twitch()
			elif f == 8 or f == 32:
				say("chain_snap", -22.0, 0.7)
			if f == 14:
				breath(D.on(D.part("root")) + Vector2(D.way(10, 0).x, 12))
		"walk":
			if f % 12 == 5:
				say("slam", -15.0, 0.6)
				hero.kick(0.8)
				snow.grains(foot + Vector2(randf_range(-60, 60), randf_range(-14, 14)), 8, 70.0)
		"wake":
			if f == 34:
				say("chained_roar", -10.0, 0.5)
			if f == 44:
				say("f3_chains", -6.0, 0.7)
			if f == 58:
				say("boss_roar", -6.0, 0.55)
				breath(D.on(D.part("root")), Vector2(-26, -10))
			if f == 69:
				say("swing", 1.0, 0.5)
			if f == 71:
				_boom(D, skin, false)
				crack(D.under(D.part("drum")) + Vector2(-20, 34), 1, 20.0)
		"beat", "smash":
			if f == 6:
				say("chained_roar", -13.0, 0.6)
			if f == 14:
				say("f3_chains", -9.0, 0.8)
			if f == (26 if m == "beat" else 20):
				say("boss_roar", -3.0 if m == "smash" else -8.0, 0.62)
				breath(D.on(D.part("root")), Vector2(-26, -10))
			if f == 24:
				_dust_off(D)
			if f == (35 if m == "beat" else 36):
				say("swing", 0.0, 0.55)
			if f == (37 if m == "beat" else 38):
				_boom(D, skin, m == "smash")
			if m == "smash" and f == 39:
				pieces(skin, foot.y + 40.0, 26, "wood", 420.0)
				pieces(skin, foot.y + 40.0, 14, "skin", 330.0, 1.3)
				_put("wreck_drum", D.under(D.part("drum")) + Vector2(-46, 44), 40.0, false)
				say("break_wood", 2.0, 0.6)
				say("shatter", -2.0, 0.6)
			if m == "smash" and f == 56:
				say("boss_roar", 0.0, 0.55)
				breath(D.on(D.part("root")), Vector2(-30, -20))
		"sweep":
			if f == 5:
				say("chained_roar", -14.0, 0.55)
			if f == 29:
				_furrow = null
				say("swing", 1.0, 0.5)
				say("gust", 0.0, 0.7)
			if f >= 29 and f <= 44:
				_furrow_on(D)
				var c: Vector2 = D.under(D.part("club"))
				# (low behind it: nothing before the club, nothing high before the hero)
				snow.grains(c + Vector2(0, -4), 26, 230.0, 10.0)
				if f in [30, 33, 37]:
					burst(c + Vector2(randf_range(-14, 14), 0), randf_range(0.6, 0.85), true)
				for q in near(c, 74.0):
					var v: Vector2 = (c - (_furrow["pts"][maxi(0, _furrow["pts"].size() - 3)] as Vector2)).normalized()
					throw_man(q, v * randf_range(240, 380) + Vector2(0, randf_range(-20, 40)), randf_range(300, 430))
					say("atkClub", -3.0, 0.8)
			if f == 32:
				hero.kick(5.0)
				say("shock_ground", -3.0, 0.8)
		"slam":
			if f == 24:
				say("boss_roar", -9.0, 0.62)
				_dust_off(D)
			if f == 32:
				say("swing", 1.0, 0.5)
			if f == 34:
				var c: Vector2 = D.under(D.part("club"))
				crack(c, 0)
				slabs(c + Vector2(0, 2), 0)
				burst(c, 1.45, true)
				pieces(c, c.y, 22, "ice", 380.0, 1.2)
				hero.kick(6.0)
				D.hold(0.11, 0.35)
				say("slam", 4.0, 0.55)
				say("break_glass", -2.0, 0.6)
				say("slab_quake", -2.0, 0.8)
			if f in [46, 53, 59]:
				say("chain_snap", -8.0, 0.6)
				say("step_gravel", -4.0, 0.5)
				snow.grains(D.under(D.part("club")), 12, 90.0)
			if f == 63:
				var c: Vector2 = D.under(D.part("club"))
				burst(c, 0.6)
				pieces(c, c.y, 9, "ice", 230.0)
				say("mirror_crack", -5.0, 0.7)
		"lift":
			var c: Vector2 = D.under(D.part("club"))
			if f == 9:
				say("swing", -4.0, 0.6)
			# (the club rammed into the snow and let go; and taken up again)
			if f == 11:
				burst(c, 0.7, true)
				crack(c, 2, 9.0)
				hero.kick(2.4)
				say("slam", -3.0, 0.7)
			if f == 82:
				burst(c, 0.45)
				say("step_gravel", -5.0, 0.6)
			if f == 29 and _held == null and (mind == null or not mind._took):
				var g: Vector2 = D.under(D.part("hold"))
				var by: Array = near(g, 90.0)
				if not by.is_empty():
					by.sort_custom(func(a, b): return Iso.to_screen(a.world.x, a.world.y).distance_to(g) < Iso.to_screen(b.world.x, b.world.y).distance_to(g))
					_held = _picture_of(by[0])
					_held["d"] = D
					_held["m"] = by[0]
					_take(by[0])
					say("watch_hurt", 0.0)
					pieces(g - Vector2(0, 40), g.y, 8, "ice", 170.0, 0.8)
			if f == 34:
				say("chained_roar", -8.0, 0.6)
			if f == 50:
				say("swing", 1.0, 0.55)
			if f == 52 and _held != null:
				var g: Array = D.part("hold")
				var o: Vector2 = D.under(g)
				var v := Iso.to_screen(D.way(1, 0).x, D.way(1, 0).y).normalized() * 620.0
				# (in his fight he throws the man at the hero, if he is anywhere before him)
				if mind != null:
					var h0 := float(g[2]) * PX
					var long := (190.0 + sqrt(190.0 * 190.0 + 2.0 * 780.0 * h0)) / 780.0
					var to: Vector2 = hero.position - o
					if to.normalized().dot(v.normalized()) > 0.3:
						v = to / long
				var pic := {"n": _held["n"], "s": _held["s"], "at_him": mind != null}
				var who = _held["m"]
				_held = null
				if is_instance_valid(who):
					who.visible = true
					throw_man(who, v, 190.0, float(g[2]) * PX, o, pic)
				hero.kick(3.0)
				say("watch_death", 0.0)
		"gather":
			if f == 4:
				say("chained_roar", -7.0, 0.55)
			if f in [19, 28]:
				var p: Vector2 = foot + Iso.to_screen(D.way(24, 19).x, D.way(24, 19).y)
				snow.grains(p, 22, 130.0)
				say("rake", -5.0, 0.7)
				_put("crack2", p, 8.0)
			if f == 24:
				breath(D.on(D.part("root")), Vector2(-30, 6))
			if f == 32:
				say("boss_roar", -2.0, 0.66)
		"charge":
			if f % 4 == 1:
				# (each foot as it comes down breaks the ice under it)
				var L: Array = [[-34, -18], [26, -19], [28, 19], [-30, 18]][int(f / 4.0) % 4]
				var o: Vector2 = D.way(L[0], L[1])
				var p: Vector2 = foot + Iso.to_screen(o.x, o.y)
				crack(p, 2, 9.0)
				slabs(p, 1, 9.0)
				burst(p, 0.62)
				hero.kick(2.6)
				say("slam", -3.0, 0.62 + randf() * 0.1)
				if f % 8 == 1:
					say("crystal", -7.0, 0.6)
			_through_them(D)
		"slide":
			_through_them(D)
			if f < 26:
				for l in [23, -24]:
					var o: Vector2 = D.way(58, l)
					var p: Vector2 = foot + Iso.to_screen(o.x, o.y)
					snow.grains(p, 7, 170.0, 8.0)
					if f % 5 == 0:
						burst(p, 0.5)
			if f == 1:
				say("rake", 2.0, 0.45)
				say("ledge_crumble", -2.0, 0.8)
		"stamp":
			if f == 5:
				say("chained_roar", -10.0, 0.5)
			if f == 24:
				say("boss_roar", -6.0, 0.6)
			if f == 34:
				_both_feet(D, 0, 1.35)
		"pound":
			if f == 22:
				say("boss_roar", 0.0, 0.58)
				breath(D.on(D.part("root")), Vector2(-26, -10))
			if f == 37:
				say("gust", 0.0, 0.6)
			if f == 40:
				_both_feet(D, 0, 1.5)
				var c: Vector2 = D.under(D.part("club"))
				crack(c, 1, 30.0)
				slabs(c, 0, 30.0)
				burst(c, 1.3, true)
				ring((c + foot) / 2.0, 24.0)
				# (each blow on the ground cracks the field a little further)
				if mind != null:
					var n := int(mind.told.get("cracks", 0)) + 1
					mind.told["cracks"] = n
					for k in mini(3, n):
						var a := n * 2.4 + k * 2.1
						var o: Vector2 = foot + Vector2(cos(a) * 2.0, sin(a)) * (90.0 + minf(260.0, 24.0 * n))
						if o.y > snow.ridge(o.x) + 90.0:
							crack(o, k % 2, 60.0)
					mind.fill()
				say("thunder", -3.0, 0.7)
		"shake":
			if f in [12, 20, 28, 36]:
				say("f3_chains", -7.0, 0.7 + randf() * 0.3)
				say("gust", -8.0, 1.2)
			if f >= 12 and f < 46 and f % 3 == 0:
				var b := foot - Vector2(randf_range(-90, 90), 170)
				snow.grains(b, 14, 190.0, 40.0)
			if f == 16 or f == 22:
				pieces(foot - Vector2(0, 175), foot.y + 10.0, 12, "ice", 330.0, 1.5)
				say("crystal", -3.0, 0.7)
			if f == 26:
				pieces(foot - Vector2(-20, 235), foot.y + 20.0, 30, "wood", 380.0, 1.25)
				pieces(foot - Vector2(0, 180), foot.y + 10.0, 18, "ice", 360.0, 1.7)
				_put("wreck_tower", foot + Vector2(170, 52), 60.0, false)
				burst(foot + Vector2(170, 52), 0.9)
				say("break_wood", 3.0, 0.55)
				say("shatter", 0.0, 0.7)
				hero.kick(4.0)
			if f == 40:
				say("boss_roar", -2.0, 0.6)
		"fall":
			if f == 2:
				say("chained_death", 0.0, 0.6)
			if f == 47:
				var o: Vector2 = D.way(-62, 0)
				burst(foot + Iso.to_screen(o.x, o.y), 1.25, true)
				crack(foot + Iso.to_screen(o.x, o.y), 1, 40.0)
				hero.kick(4.0)
				say("slam", 1.0, 0.5)
			if f == 71:
				var o: Vector2 = D.way(20, 0)
				burst(foot + Iso.to_screen(o.x, o.y), 1.2, true)
				hero.kick(4.5)
				say("slab_quake", 0.0, 0.7)
				say("slam", 1.0, 0.45)
			if f == 92:
				say("chained_roar", -14.0, 0.45)


func _dust_off(D) -> void:
	for i in 8:
		snow.grains(D.on(D.part("club")) + Vector2(randf_range(-26, 26), randf_range(-10, 30)), 5, 26.0)


## THE DRUM STRUCK by the hero: it rings, and the frost jumps on its skin; `fresh`: it can still spoil a beat.
func rings(D, fresh: bool) -> void:
	var skin: Vector2 = D.on(D.part("drum"))
	for i in 9:
		var a := TAU * i / 9.0
		var o: Vector2 = D.way(cos(a) * 22.0, sin(a) * 26.0)
		snow.grains(skin + Iso.to_screen(o.x, o.y), 2, 70.0 if fresh else 40.0, 6.0)
	say("shock_beat", -9.0 if fresh else -14.0, 1.3)


## THE BLOW ON THE DRUM: frost leaps off its skin on every side, the ring leaves it.
func _boom(D, skin: Vector2, breaks: bool) -> void:
	# (its skin was struck: it only thuds, and no ring leaves it)
	if mind != null and mind.beat_is_dead():
		snow.grains(skin, 26, 110.0, 6.0)
		pieces(skin, D.under(D.part("drum")).y, 7, "skin", 150.0, 0.5)
		hero.kick(1.5)
		D.hold(0.05)
		say("bell_muffled", -8.0, 0.4)
		say("slam", -9.0, 0.8)
		say("break_wood", -9.0, 0.7)
		return
	for i in 22:
		var a := TAU * i / 22.0
		var o: Vector2 = D.way(cos(a) * 26.0, sin(a) * 30.0)
		snow.grains(skin + Iso.to_screen(o.x, o.y) + Vector2(0, 6), 7, 190.0, 10.0)
	var under: Vector2 = D.under(D.part("drum"))
	pieces(skin, under.y, 14, "ice", 300.0, 0.8)
	ring(under, 34.0)
	hero.kick(6.0 if not breaks else 7.0)
	D.hold(0.1, 0.3)
	say("cannon", 1.0, 0.5)
	say("slam", 4.0, 0.5)
	say("shock_beat", 0.0, 0.7)
	say("bell_muffled", -2.0, 0.5)


func _both_feet(D, which: int, big: float) -> void:
	var o: Vector2 = D.way(48, 0)
	var p: Vector2 = Iso.to_screen(D.world.x + o.x, D.world.y + o.y)
	crack(p, which, 30.0)
	slabs(p, 2, 16.0)
	burst(p, big, true)
	pieces(p, p.y, 24, "ice", 390.0, 1.3)
	hero.kick(7.0)
	D.hold(0.11, 0.3)
	say("slam", 5.0, 0.48)
	say("slab_quake", 1.0, 0.7)
	say("break_glass", -1.0, 0.55)
	for q in near(p, 150.0):
		throw_man(q, (Iso.to_screen(q.world.x, q.world.y) - p).normalized() * 230.0, 330.0)


## HIS OWN RANKS, like skittles.
func _through_them(D) -> void:
	var o: Vector2 = D.way(74, 0)
	var p: Vector2 = Iso.to_screen(D.world.x + o.x, D.world.y + o.y)
	var go := Iso.to_screen(D.way(1, 0).x, D.way(1, 0).y).normalized()
	for q in near(p, 118.0):
		var away := (Iso.to_screen(q.world.x, q.world.y) - p)
		throw_man(q, go * randf_range(330, 560) + Vector2(away.x * 1.2, away.y * 5.0), randf_range(330, 560))
		hero.kick(2.0)
		say(["atkClub", "atkShield", "watch_hurt", "hit"][randi() % 4], -3.0, randf_range(0.7, 1.0))
