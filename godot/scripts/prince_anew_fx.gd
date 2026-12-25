## WHAT THE PRINCE PAINTED ANEW SENDS OUT, SHOWN (act3/marks17.gd hands them on while PRINCE_ANEW is on): his warnings, his masks turning over in the air
## and going to pieces, the ring of partners, and Midnight's rings. A WARNING LIES STILL AND GROWS; A RING RUNS. What strikes, where and when is marks17.gd's,
## untouched.
extends RefCounted

const PA := preload("res://scripts/prince_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const PC := preload("res://scripts/act3/prince.gd")
const GW := preload("res://scripts/act3/garden_warn.gd")


static func mine(name: String) -> bool:
	return PA.PRINCE_ANEW and (name == "prince:mask" or name == "prince:dance" or name == "prince:chime" or name == "prince:warn")


static func _put(P, p: Dictionary, what: String, i: int, at: Vector2, depth: float, high := 0.0) -> void:
	if P.stands == null:
		return
	var s = p.get("fx_stand")
	if s == null or not is_instance_valid(s):
		s = P._film_sprite()
		s.material = PA.ink("prince_anew_fx")
		p["fx_stand"] = s
	var f := PA.fx_pic(what, i)
	var scr := Iso.to_screen(at.x, at.y)
	s.visible = true
	s.texture = f["tex"]
	s.region_rect = f["r"]
	s.position = Vector2(scr.x, depth * 16.0)
	s.offset = f["o"] + Vector2(0, scr.y - depth * 16.0 - 2.0 * high)


static func _hide(p: Dictionary) -> void:
	var s = p.get("fx_stand")
	if s != null and is_instance_valid(s):
		s.visible = false


static func stands(M17, P, p: Dictionary) -> void:
	var t: float = p["t"]
	match str(p["a1"]):
		"prince:mask":
			var fl := float(PC.MASKS["flight"])
			if t < fl:
				var m: Array = M17.mask_where(P, p, t)
				var w: Vector2 = m[0]
				_put(P, p, "mask", posmod(floori(fposmod(float(m[2]) / TAU, 1.0) * PA.fx_n("mask")), PA.fx_n("mask")), w, w.x + w.y, float(m[1]))
				return
			var k := floori((t - fl) / float(PC.MASKS["burst"]) * PA.fx_n("burst"))
			if k >= PA.fx_n("burst"):
				_hide(p)
				return
			var e: Array = M17.mask_where(P, p, fl)
			var at: Vector2 = e[0]
			_put(P, p, "burst", k, at, at.x + at.y, float(e[1]))
		"prince:dance":
			var k := floori(t * 15.0)
			if k >= PA.fx_n("ring"):
				_hide(p)
				return
			var at := Vector2(p["x"], p["y"])
			_put(P, p, "ring", k, at, at.x + at.y)
		"prince:chime":
			_ring(P, p)


static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	match str(p["a1"]):
		"prince:warn":
			_warn(P, p)
		"prince:dance":
			var k := GW.warn_k(t, PC.DANCE["close"], PC.DANCE["snap"]) if t < float(PC.DANCE["snap"]) else -1.0
			dress(glass(P, p, 0), Vector2(p["x"], p["y"]), k, float(p.get("dc", PC.DANCE["caught"])))


## (how far out a chime's ring is; under 0: not begun, or past its reach)
static func _front(p: Dictionary) -> float:
	var u := float(p["t"]) - float(p["d"])
	if u < 0.0:
		return -1.0
	var r := float(PC.CHIME["speed"][int(p["b"])]) * u
	return r if r <= float(PC.CHIME["reach"]) else -1.0


# --- MIDNIGHT'S RINGS: the windows' light torn off the boards, running outward: broken lozenges, whole and bright at its front, thinning to splinters behind

const TRAIL := 3.0
static var _ring_shader: Shader = null
static var _ring_mesh: ArrayMesh = null


## (a ring of 128 pieces made once for all of them; the card puts it where it is: `r`)
static func _ring_node(P) -> MeshInstance2D:
	if _ring_mesh == null:
		var v := PackedVector2Array()
		for i in 129:
			v.append(Vector2(i * TAU / 128.0, 0.0))
			v.append(Vector2(i * TAU / 128.0, 1.0))
		var a := []
		a.resize(Mesh.ARRAY_MAX)
		a[Mesh.ARRAY_VERTEX] = v
		_ring_mesh = ArrayMesh.new()
		_ring_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, a)
		# (the card puts it where it is, so it says itself how far it can be, or it is never drawn)
		_ring_mesh.custom_aabb = AABB(Vector3(-20000, -20000, -1), Vector3(40000, 40000, 2))
		_ring_shader = Shader.new()
		_ring_shader.code = """
shader_type canvas_item;
uniform vec2 o;
uniform float front;
uniform float trail = 2.6;
uniform vec2 gap;
uniform vec4 room;
uniform float dim = 1.0;
uniform float seed = 0.0;
varying vec2 world;
void vertex() {
	float d = mix(max(0.0, front - trail), front * 1.002 + 0.03, VERTEX.y);
	vec2 p = o + vec2(cos(VERTEX.x), sin(VERTEX.x)) * d;
	VERTEX = vec2((p.x - p.y) * 32.0, (p.x + p.y) * 16.0);
	world = VERTEX;
}
float rnd(vec2 p) {
	return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}
void fragment() {
	vec2 w = floor(world) + 0.5;
	vec2 at = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	vec2 p = at - o;
	float d = length(p), back = front - d, ang = atan(p.y, p.x);
	float off = abs(mod(ang - gap.x + PI, TAU) - PI);
	if (back < 0.0 || back > trail || off < gap.y || at.x < room.x || at.y < room.y || at.x > room.z || at.y > room.w) {
		discard;
	}
	// (lozenges about a tile across, twice as many as the ring doubles)
	float n = 8.0 * exp2(floor(log2(max(front, 1.0))));
	float row = floor(back / 0.62), h = fract(back / 0.62) - 0.5;
	float col = ang / TAU * n + 0.5 * mod(row, 2.0);
	vec2 id = vec2(mod(floor(col), n), row);
	float x = fract(col) - 0.5, luck = rnd(id);
	float far = back / trail;
	// (behind the front each is smaller, turned, and more of them are gone)
	float lean = (luck - 0.5) * 2.4 * far;
	float shape = abs(x + lean * h) * mix(1.0, 1.9, far) + abs(h - lean * x) * mix(1.0, 1.5, far);
	float size = mix(0.60, 0.22, far) * (0.8 + 0.4 * rnd(id + 7.0));
	vec3 c;
	float al;
	if (back < 0.11) {
		c = vec3(1.0, 0.86, 0.56);
		al = 1.0;
	} else if (back < 0.24) {
		c = vec3(1.0, 0.46, 0.20);
		al = 1.0;
	} else if (shape < size && luck > far * 0.85) {
		float tone = 4.1 - 3.6 * far + 1.2 * (rnd(id + 3.0) - 0.4) + (x + h < 0.0 ? 0.5 : -0.3);
		c = tone < 1.0 ? vec3(0.42, 0.08, 0.07) : tone < 1.9 ? vec3(0.60, 0.13, 0.09) : tone < 2.8 ? vec3(0.80, 0.22, 0.12) : tone < 3.6 ? vec3(0.95, 0.38, 0.18) : vec3(1.0, 0.62, 0.32);
		al = 0.95 - 0.35 * far;
	} else {
		// (the dark it was torn out of)
		c = vec3(0.03, 0.01, 0.02);
		al = 0.45 * (1.0 - far);
	}
	COLOR = vec4(c, al * dim);
}
"""
	var g := MeshInstance2D.new()
	g.mesh = _ring_mesh
	var m := ShaderMaterial.new()
	m.shader = _ring_shader
	g.material = m
	P.add_child(g)
	return g


static func _ring(P, p: Dictionary) -> void:
	var r := _front(p)
	var pool: Array = p.get("fx_pool", [])
	p["fx_pool"] = pool
	if r < 0.0:
		for g in pool:
			g.visible = false
		return
	if pool.is_empty():
		pool.append(_ring_node(P))
	if not p.has("shook"):
		# (each stroke is felt through the floor)
		p["shook"] = true
		P.hero.kick(5.0 if int(p["a"]) == 0 else 2.0)
	var g: MeshInstance2D = pool[0]
	var m: ShaderMaterial = g.material
	g.visible = true
	m.set_shader_parameter("o", Vector2(p["x"], p["y"]))
	m.set_shader_parameter("front", r + float(PC.CHIME["band"]) / 2.0)
	m.set_shader_parameter("trail", TRAIL)
	m.set_shader_parameter("gap", Vector2(float(p["c"]), float(p.get("gp", PC.CHIME["gap"])) / 2.0 / r if r >= 0.5 else -1.0))
	m.set_shader_parameter("room", Vector4(114, 24, 135, 42) if PA.hall_on else Vector4(-1e4, -1e4, 1e4, 1e4))
	m.set_shader_parameter("seed", float(p["a"]))
	m.set_shader_parameter("dim", clampf((float(PC.CHIME["reach"]) - r) / 3.0, 0.0, 1.0) * (0.55 if int(p["done"]) == 1 else 1.0))


# --- HIS WARNINGS: the red window's light with its lead lozenges (his entrance's), fallen on the boards where he will strike -------------------------------

const A1 := preload("res://scripts/act1/act1.gd")
static var _glass_shader: Shader = null


## A pane of that light on the floor: a polygon whose dots know where they lie. Its edges are exactly where today's dashes run.
static func pane(parent: Node) -> Polygon2D:
	if _glass_shader == null:
		_glass_shader = Shader.new()
		_glass_shader.code = """
shader_type canvas_item;
uniform vec2 o;
uniform vec2 f = vec2(1.0, 0.0);
uniform vec2 l = vec2(0.0, 1.0);
uniform vec4 box;
uniform float r = 0.0;
uniform vec2 cell = vec2(0.8, 0.5);
uniform float k = 0.0;
uniform float shown = 1.0;
uniform float beat = 0.0;
varying vec2 world;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}
float rnd(vec2 p) {
	return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
void fragment() {
	vec2 w = floor(world) + 0.5;
	vec2 p = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5 - o;
	float u = dot(p, f), v = dot(p, l), e, most;
	if (r > 0.0) {
		e = r - length(p);
		most = min(r, 1.7);
	} else {
		e = min(min(u - box.x, box.y - u), min(v - box.z, box.w - v));
		most = (box.w - box.z) * 0.5;
		v -= (box.z + box.w) * 0.5;
	}
	float a = u / cell.x + v / cell.y, b = u / cell.x - v / cell.y;
	float lead = min(abs(a - floor(a + 0.5)), abs(b - floor(b + 0.5)));
	vec2 id = vec2(floor(a), floor(b));
	// (each pane its own red, uneven, as old glass; the light burns from the edge inward as the blow comes)
	float burn = clamp((k * 1.25 * most - max(e, 0.0)) / (0.35 * most) + 0.35, 0.0, 1.0) * step(0.04, k);
	float tone = 0.7 + 1.5 * rnd(id) + 0.45 * rnd(floor(w / 2.0)) + 2.0 * burn * (0.45 + 0.55 * k) + 0.5 * k * sin(beat * 9.0 + 6.0 * rnd(id + 3.0));
	vec3 c = tone < 1.5 ? vec3(0.36, 0.07, 0.06) : tone < 2.4 ? vec3(0.54, 0.11, 0.08) : tone < 3.3 ? vec3(0.72, 0.19, 0.11) : tone < 4.3 ? vec3(0.87, 0.33, 0.15) : vec3(0.97, 0.60, 0.29);
	float al = (0.36 + 0.3 * burn) * shown;
	// (a great ring: panes along its edge, the middle left to the boards till the end)
	if (r > 0.0) {
		al *= clamp(1.0 - (e - most * (0.55 + 0.45 * k)) / (0.4 * most), 0.0, 1.0);
	}
	if (lead < 0.055) {
		c = vec3(0.07, 0.02, 0.03);
		al *= 0.85;
	}
	if (e < 0.075) {
		c = k > 0.72 ? vec3(1.0, 0.70, 0.36) : k > 0.0 ? vec3(0.90, 0.30, 0.15) : vec3(0.62, 0.15, 0.10);
		al = shown * (0.72 + 0.28 * k);
	}
	COLOR = vec4(c, al);
}
"""
	var g := Polygon2D.new()
	var m := ShaderMaterial.new()
	m.shader = _glass_shader
	g.material = m
	parent.add_child(g)
	return g


## The mark `p`'s own pane number `i` (gone with it: perils.gd _film_free).
static func glass(P, p: Dictionary, i: int) -> Polygon2D:
	var pool: Array = p.get("fx_pool", [])
	p["fx_pool"] = pool
	while pool.size() <= i:
		pool.append(pane(P))
	return pool[i]


static func _lit(g: Polygon2D, k: float) -> ShaderMaterial:
	g.visible = k >= 0.0 and k <= 1.0
	var m: ShaderMaterial = g.material
	if g.visible:
		m.set_shader_parameter("k", k)
		m.set_shader_parameter("shown", GW._sm(k / 0.25))
		m.set_shader_parameter("beat", Time.get_ticks_msec() / 1000.0)
	return m


## A round one, `r` tiles, at `at`.
static func dress(g: Polygon2D, at: Vector2, k: float, r: float, calm := false) -> void:
	var m := _lit(g, k)
	if calm:
		# (his own circle: the glass unlit)
		m.set_shader_parameter("shown", 0.75)
	if not g.visible:
		return
	m.set_shader_parameter("o", at)
	m.set_shader_parameter("r", r)
	m.set_shader_parameter("cell", Vector2(1.15, 0.8) if r > 2.0 else Vector2(0.8, 0.56))
	var pts := PackedVector2Array()
	for i in 64:
		pts.append(Iso.to_screen(at.x + cos(i * TAU / 64.0) * r * 1.0013, at.y + sin(i * TAU / 64.0) * r * 1.0013))
	g.polygon = pts


static func _strip(g: Polygon2D, at: Vector2, f: Vector2, hand: int, s: Array, k: float) -> void:
	var m := _lit(g, k)
	if not g.visible:
		return
	m.set_shader_parameter("o", at)
	m.set_shader_parameter("r", 0.0)
	m.set_shader_parameter("f", f)
	m.set_shader_parameter("l", A1.beside(at, f, hand, 0.0, 1.0) - at)
	m.set_shader_parameter("box", Vector4(s[0], s[1], s[2], s[3]))
	var wide: float = float(s[3]) - float(s[2])
	m.set_shader_parameter("cell", Vector2(0.92, 0.62) if wide > 1.0 else Vector2(1.0, wide * 0.72))
	var pts := PackedVector2Array()
	for c in [[s[0], s[2]], [s[1], s[2]], [s[1], s[3]], [s[0], s[3]]]:
		var q: Vector2 = A1.beside(at, f, hand, c[0], c[1])
		pts.append(Iso.to_screen(q.x, q.y))
	g.polygon = pts


## (what act3/marks16.gd draws for every other, at the same places and times)
static func _warn(P, p: Dictionary) -> void:
	var src = p.get("src")
	var k := -1.0
	if src != null and is_instance_valid(src) and not src.dead and src.h2 != null and src.h2.act != null and is_same(src.h2.act, p["act"]):
		k = GW.warn_k(src.h2.act["t"], float(p["w0"]), float(p["hit"]))
	var n := 0
	for s in p["strips"]:
		var g := glass(P, p, n)
		n += 1
		if k < 0.0:
			g.visible = false
			continue
		var f0: Vector2 = src.face
		var f: Vector2 = Vector2(f0.x * float(s[4]) + f0.y * float(s[5]), f0.y * float(s[4]) - f0.x * float(s[5])) if s.size() >= 6 else f0
		_strip(g, src.world, f, src.h2.act["hand"], s, k)
	for fa in p["fans"]:
		var at: Vector2 = P.hero.world if p.get("on_hero", false) else (src.world if k >= 0.0 else Vector2.ZERO)
		dress(glass(P, p, n), at, k * float(p.get("kmul", 1.0)) if k >= 0.0 else -1.0, float(fa[2]))
		n += 1
