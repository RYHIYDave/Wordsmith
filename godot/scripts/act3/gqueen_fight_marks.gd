## WHAT THE QUEEN OF GLASS LAYS ON THE FLOOR IN HER NEW FIGHT (act3/gqueen_fight.gd, off with it), all of it of her own stuff:
##   gqueen:f_rake     where the comb will come down: five scratches start in the floor before her, and run on till it does.
##   gqueen:f_furrow   five furrows torn by its teeth, poison standing in them; it bites whoever stands in them.
##   gqueen:f_line     HER LINE: the squares freeze one after another, then she is over them, splinters fly up behind her, and the ice stays a while:
##                     whoever goes on it slides.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const GP := preload("res://scripts/act2/gp.gd")
const A1 := preload("res://scripts/act1/act1.gd")

const VENOM: Array[Color] = [Color("#0c0418"), Color("#4c1068"), Color("#962aaa"), Color("#d860e0"), Color("#fcd6ff")]
const ICE: Array[Color] = [Color("#16225c"), Color("#3a58a8"), Color("#7ca0e2"), Color("#c4dcfc"), Color("#fafdff")]
const RAKE_LONG := 2.3
const RAKE_HALF := 0.5
const STAYS := 3.6
const MELT := 0.7
const BITE := {"every": 0.5, "half": 0.55}


static func _acting(p: Dictionary) -> bool:
	var src = p.get("src")
	return src != null and is_instance_valid(src) and not src.dead and src.h2 != null and src.h2.act != null and is_same(src.h2.act, p["act"])


static func _fx() -> GDScript:
	return load("res://scripts/act3/gqueen_fight.gd")


static func step(P, p: Dictionary, dt: float) -> bool:
	var hero = P.hero
	match str(p["a1"]):
		"gqueen:f_rake":
			return _acting(p) and float(p["src"].h2.act["t"]) < 0.76
		"gqueen:f_furrow":
			var f := Vector2(p["fx"], p["fy"])
			var d: Vector2 = hero.world - Vector2(p["x"], p["y"])
			var t: float = p["t"]
			if t > 0.25 and t < float(p["dur"]) - 0.5 and hero.alive and t >= float(p["a"]) and d.dot(f) > -0.2 and d.dot(f) < RAKE_LONG and absf(d.x * f.y - d.y * f.x) < float(BITE["half"]) and A1.open_to(hero):
				p["a"] = t + float(BITE["every"])
				P._hurt(p, p["dmg"], Vector2(p["x"], p["y"]), "", true)
		"gqueen:f_line":
			if float(p["left"]) < 0.0:
				var src = p["src"]
				if not is_instance_valid(src) or src.dead or src.h2 == null or src.h2.act == null or not (src.h2._id() in ["gqueen:line", "gqueen:fly"]):
					# (she is over it, or never went)
					p["left"] = 0.0
				elif src.h2._id() == "gqueen:fly" and not p.has("gone_at"):
					p["gone_at"] = p["t"]
			else:
				p["left"] = float(p["left"]) + dt
				_slides(P, p, dt)
			_ice(P, p)
			if float(p["left"]) > STAYS + MELT:
				gone(P, p)
				return false
	return float(p["t"]) < float(p["dur"])


static func gone(_P, p: Dictionary) -> void:
	var n = p.get("node")
	if n != null and is_instance_valid(n):
		n.queue_free()
	p.erase("node")


## How far square `i` of a line is frozen, 0 to 1.
static func frozen(p: Dictionary, i: int) -> float:
	var LN: Dictionary = _fx().LN
	var k := clampf((float(p["t"]) - i * float(LN["each"])) / 0.15, 0.0, 1.0)
	if float(p["left"]) >= 0.0:
		k = minf(k, clampf((STAYS + MELT - float(p["left"]) - 0.12 * GP.hash(i, 3, 5)) / MELT, 0.0, 1.0))
	return k


## (on the ice he goes on the way he went)
static func _slides(P, p: Dictionary, dt: float) -> void:
	var hero = P.hero
	var on := Vector2i(floori(hero.world.x), floori(hero.world.y))
	var src = p["src"]
	if not (on in p["line"]) or not hero.alive or not is_instance_valid(src) or src.h2 == null:
		p["slip"] = Vector2.ZERO
		return
	var v: Vector2 = src.h2.a1.get("hv", Vector2.ZERO)
	var s: Vector2 = p.get("slip", Vector2.ZERO)
	s = s.lerp(v, minf(1.0, 1.6 * dt)) if v.length() > 0.5 else s.move_toward(Vector2.ZERO, 2.2 * dt)
	p["slip"] = s
	var go := s * 0.4 * dt
	for ax in [Vector2(go.x, 0), Vector2(0, go.y)]:
		if hero.monsters.clear(hero.world.x + ax.x, hero.world.y + ax.y, 0.3, false):
			hero.world += ax


static func _ice(P, p: Dictionary) -> void:
	var n = p.get("node")
	if n == null or not is_instance_valid(n):
		n = Ice.new()
		n.p = p
		P.add_child(n)
		# (under her train)
		P.move_child(n, 0)
		p["node"] = n
	n.queue_redraw()


class Ice extends Node2D:
	var p: Dictionary
	static var _mat: ShaderMaterial

	func _init() -> void:
		if _mat == null:
			_mat = ShaderMaterial.new()
			_mat.shader = Shader.new()
			_mat.shader.code = """
shader_type canvas_item;
render_mode unshaded;
// a square of her floor gone to ice: white rime at its edge, clear and streaked in its middle. UV: in it, -1 to 1 either way; COLOR: r how far, g which.
varying vec2 wp;
float h(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
float sn(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void vertex() { wp = VERTEX; }
void fragment() {
	vec2 q = floor(wp) + 0.5;
	float u = max(abs(UV.x), abs(UV.y));
	float rime = u + 0.24 * (sn(q / vec2(6.0, 3.0) + COLOR.g * 90.0) - 0.5);
	if (rime <= 1.0 - COLOR.r * 1.06) discard;
	float s = mod(floor((q.x + 2.0 * q.y) / 6.0), 4.0);
	vec3 c = rime > 0.86 ? vec3(0.98, 0.992, 1.0) : rime > 0.66 ? vec3(0.77, 0.863, 0.988) : s < 1.5 ? vec3(0.70, 0.80, 0.96) : vec3(0.44, 0.57, 0.85);
	COLOR = vec4(c, rime > 0.66 ? 0.94 : 0.72);
}
"""
		material = _mat

	func _draw() -> void:
		var FM = load("res://scripts/act3/gqueen_fight_marks.gd")
		var L: Array = p["line"]
		for i in range(1, L.size()):
			var k: float = FM.frozen(p, i)
			if k <= 0.0:
				continue
			var s: Vector2i = L[i]
			var pts := PackedVector2Array([Iso.to_screen(s.x, s.y), Iso.to_screen(s.x + 1, s.y), Iso.to_screen(s.x + 1, s.y + 1), Iso.to_screen(s.x, s.y + 1)])
			var c := Color(k, GP.hash(s.x, s.y, 9), 0, 1)
			draw_primitive(pts, PackedColorArray([c, c, c, c]), PackedVector2Array([Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)]))


# --- on the floor ---

static func draw(P, p: Dictionary) -> void:
	match str(p["a1"]):
		"gqueen:f_rake":
			if _acting(p):
				var src = p["src"]
				var t: float = src.h2.act["t"]
				_scratches(P, src.world + src.face * 1.9, src.face, clampf((t - 0.15) / 0.58, 0.0, 1.0), 0.0, 1.0)
		"gqueen:f_furrow":
			var t: float = p["t"]
			_scratches(P, Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), 1.0, minf(1.0, t / 0.06), clampf((float(p["dur"]) - t) / 0.6, 0.0, 1.0))


## Five lines torn the way `f` from `at`: `k` how far they have run; `deep` 0 scratches that start to glow, 1 furrows with poison in them.
static func _scratches(P, at: Vector2, f: Vector2, k: float, deep: float, a: float) -> void:
	if k <= 0.0 or a <= 0.0:
		return
	var n := Vector2(f.y, -f.x)
	for i in 5:
		var v := (i / 4.0 - 0.5) * 2.0
		var long: float = RAKE_LONG * [0.8, 0.95, 1.0, 0.92, 0.74][i] * k
		var pts := PackedVector2Array()
		for s in 9:
			var u := s / 8.0
			var q: Vector2 = at + f * long * u + n * (v * RAKE_HALF * (0.62 + 0.38 * u) + (GP.hash(i, s, 11) - 0.5) * 0.07)
			pts.append(Iso.to_screen(q.x, q.y))
		for s in 8:
			var w: float = lerpf(2.0, [3.0, 5.0, 6.0, 6.0, 5.0, 5.0, 4.0, 2.0][s], deep)
			P.draw_line(pts[s] - Vector2(0, 1), pts[s + 1] - Vector2(0, 1), Color(VENOM[0], 0.92 * a), w)
			if deep > 0.0 and w > 2.0:
				P.draw_line(pts[s] + Vector2(0, 1), pts[s + 1] + Vector2(0, 1), Color(VENOM[1], a), w - 2.0)
				P.draw_line(pts[s] + Vector2(0, 1), pts[s + 1] + Vector2(0, 1), Color(VENOM[2], a), maxf(1.0, w - 4.0))
			elif deep == 0.0:
				P.draw_line(pts[s], pts[s + 1], Color(VENOM[3].lerp(VENOM[4], k * k), 0.4 + 0.6 * k), 1.0 if s % 3 == 2 else 2.0)
		if deep > 0.0:
			for s in 6:
				# (it glints and works in there)
				var h := GP.hash(i, s, 17)
				var u := fposmod(h + P._clock * 0.05 * (1.0 if s % 2 == 0 else -1.0), 1.0) * 7.9
				var q := pts[floori(u)].lerp(pts[floori(u) + 1], fposmod(u, 1.0)).floor()
				P.draw_rect(Rect2(q, Vector2(3 if h > 0.5 else 2, 2)), Color(VENOM[4 if fposmod(h * 7.0 + P._clock * 0.7, 1.0) < 0.2 else 3], a))


# --- over what stands: the splinters that fly up where she went ---

static func air(P, c: CanvasItem, p: Dictionary) -> void:
	if str(p["a1"]) != "gqueen:f_line" or not p.has("gone_at"):
		return
	var Glass = load("res://scripts/gqueen_anew.gd")
	var since: float = float(p["t"]) - float(p["gone_at"])
	if since > 0.75:
		return
	var L: Array = p["line"]
	for i in range(1, L.size()):
		var t := since - i * 0.045
		if t < 0.0 or t > 0.5:
			continue
		var s: Vector2i = L[i]
		for j in 5:
			var h := GP.hash(i, j, 21)
			var h2 := GP.hash(j, i, 22)
			var at := Iso.to_screen(s.x + h, s.y + h2) + Vector2((h - 0.5) * 90.0, (h2 - 0.5) * 30.0) * t - Vector2(0, (90.0 + 110.0 * h2) * t - 420.0 * t * t)
			Glass.piece(c, at, h * TAU + t * 5.0, 9.0 + 13.0 * h2, 3.0 + 3.0 * h, t * 15.0 + h * 6.0, absf(t - 0.1 - 0.2 * h) < 0.03, clampf((0.5 - t) / 0.15, 0.0, 1.0))
