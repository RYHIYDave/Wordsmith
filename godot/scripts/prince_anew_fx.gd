## WHAT THE PRINCE PAINTED ANEW SENDS OUT, SHOWN (act3/marks17.gd hands them on while PRINCE_ANEW is on): his masks turning over in the air and going to
## pieces, the ring of partners, and Midnight's rings: no hoop: torn dust thrown up along each, low, its gap bare floor. What strikes, where and when is
## marks17.gd's, untouched.
extends RefCounted

const PA := preload("res://scripts/prince_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const PC := preload("res://scripts/act3/prince.gd")
const GW := preload("res://scripts/act3/garden_warn.gd")
const RED := Color("#7c1a24")
const EMBER := Color("#e08a3c")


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
			_dust(P, p)


static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	match str(p["a1"]):
		"prince:warn":
			_warn(P, p)
		"prince:dance":
			var k := GW.warn_k(t, PC.DANCE["close"], PC.DANCE["snap"]) if t < float(PC.DANCE["snap"]) else -1.0
			dress(glass(P, p, 0), Vector2(p["x"], p["y"]), k, float(p.get("dc", PC.DANCE["caught"])))
		"prince:chime":
			_band(P, p)


## (how far out a chime's ring is; under 0: not begun, or past its reach)
static func _front(p: Dictionary) -> float:
	var u := float(p["t"]) - float(p["d"])
	if u < 0.0:
		return -1.0
	var r := float(PC.CHIME["speed"][int(p["b"])]) * u
	return r if r <= float(PC.CHIME["reach"]) else -1.0


## Where it strikes, on the floor under the dust: the floor's red light shaken up, broken into flags of it, none before the next is dark.
static func _band(c: CanvasItem, p: Dictionary) -> void:
	var r := _front(p)
	if r < 0.0:
		return
	var o := Vector2(p["x"], p["y"])
	var band: float = PC.CHIME["band"]
	var thin := clampf((float(PC.CHIME["reach"]) - r) / 3.0, 0.0, 1.0) * (0.6 if int(p["done"]) == 1 else 1.0)
	var n := maxi(24, ceili(r * TAU / 0.34))
	var beat := floori(float(p["t"]) * 15.0) / 2
	# (one torn sheet of it, its two edges in rags, brighter and thinner under its front)
	for layer in 2:
		var out: Array = []
		var back: Array = []
		for i in n + 1:
			var a := float(i % n) / n * TAU
			var h := hash(Vector3i(i % n, int(p["a"]) * 2 + layer, beat)) % 100 / 100.0
			var gap: bool = PC.chime_gap(p, o + Vector2(cos(a), sin(a)) * r, r)
			if not gap:
				var r1 := r + band * (0.5 - 0.22 * h)
				var r0 := maxf(0.0, r - band * (0.5 + 0.3 * h) if layer == 0 else r + band * (0.12 - 0.3 * h))
				out.append(Iso.to_screen(o.x + cos(a) * r1, o.y + sin(a) * r1))
				back.append(Iso.to_screen(o.x + cos(a) * r0, o.y + sin(a) * r0))
			if (gap or i == n) and out.size() > 1:
				back.reverse()
				c.draw_colored_polygon(PackedVector2Array(out + back), Color(RED, 0.36 * thin) if layer == 0 else Color(EMBER, 0.26 * thin))
			if gap:
				out = []
				back = []
	# (what lay on the floor, thrown outward before it)
	n = maxi(12, ceili(r * TAU / 0.9))
	for i in range(0, n, 2):
		var h := hash(Vector2i(i, int(p["a"]))) % 1000 / 1000.0
		var a := (i + h) / n * TAU
		var q := fposmod(float(p["t"]) * 2.2 + h * 7.0, 1.0)
		var s := o + Vector2(cos(a), sin(a)) * (r + band * (0.3 + 1.3 * q))
		if PC.chime_gap(p, s, r):
			continue
		var w := Iso.to_screen(s.x, s.y) - Vector2(0, 16.0 * q * (1.0 - q) * 4.0 * (0.4 + h))
		c.draw_rect(Rect2(w.round(), Vector2(4, 2) if h > 0.6 else Vector2(2, 2)), Color(EMBER if h > 0.5 else RED, thin * (1.0 - q)))


## The dust itself, standing among the figures: one node a ring, low, behind and before by where it is.
static func _dust(P, p: Dictionary) -> void:
	var r := _front(p)
	if r < 0.0 or P.stands == null:
		if p.has("fx_pool"):
			for s in p["fx_pool"]:
				if is_instance_valid(s):
					s.visible = false
		return
	var pool: Array = p.get("fx_pool", [])
	p["fx_pool"] = pool
	if not p.has("shook"):
		# (each stroke is felt through the floor)
		p["shook"] = true
		P.hero.kick(5.0 if int(p["a"]) == 0 else 2.0)
	var o := Vector2(p["x"], p["y"])
	var V: Rect2 = P.get_viewport().get_canvas_transform().affine_inverse() * P.get_viewport().get_visible_rect()
	V = V.grow(40.0)
	var n := maxi(10, ceili(r * TAU / 1.05))
	var used := 0
	var kinds := PA.fx_n("dust") / 5
	var fade := clampf((float(PC.CHIME["reach"]) - r) / 3.0, 0.0, 1.0)
	for i in n:
		var a := (i + 0.5) / n * TAU
		var at := o + Vector2(cos(a), sin(a)) * r
		if PC.chime_gap(p, at, r) or PC.chime_gap(p, o + Vector2(cos(a - 0.4 / r), sin(a - 0.4 / r)) * r, r) or PC.chime_gap(p, o + Vector2(cos(a + 0.4 / r), sin(a + 0.4 / r)) * r, r):
			continue
		var scr := Iso.to_screen(at.x, at.y)
		if not V.has_point(scr) or (P.hero.map != null and not P.hero.map.walkable(floori(at.x), floori(at.y))):
			continue
		if used >= pool.size():
			var s = P._film_sprite()
			s.material = _ink()
			pool.append(s)
		var h := hash(Vector2i(i, int(p["a"])))
		var phase := posmod(floori(float(p["t"]) * 12.0) + h, 4)
		var f := PA.fx_pic("dust", (h / 7 % kinds) * 5 + ([1, 2, 3, 2][phase] if fade > 0.4 else 3 + phase % 2))
		var s: Sprite2D = pool[used]
		used += 1
		s.visible = true
		s.texture = f["tex"]
		s.region_rect = f["r"]
		s.position = Vector2(roundf(scr.x), (at.x + at.y) * 16.0)
		s.offset = f["o"] + Vector2(0, roundf(scr.y) - (at.x + at.y) * 16.0)
		s.modulate.a = 0.6 if int(p["done"]) == 1 else 1.0
	for j in range(used, pool.size()):
		pool[j].visible = false


static var _one: ShaderMaterial = null

static func _ink() -> ShaderMaterial:
	if _one == null:
		_one = PA.ink("prince_anew_fx")
	return _one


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
