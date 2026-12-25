## WHAT HAPPENS WHERE THE QUEEN OF GLASS IS ABOUT TO STRIKE (her new fight: act3/gqueen_fight_marks.gd). No shape is drawn on the floor and no line round anything
## (the owner, 25 Dec 2026: these fights are built so that no such shapes are needed): something goes on in the room, and it goes from her toward where the blow will land.
##   comb, lash, way   HER STUFF COMES UP THROUGH THE PAVING: single shards of mirror push up out of the joints, one after another, the ones nearest her first (the lash: the
##                     way her train will come); no two of a size, some lean, some lie tipped; their own edges are pink, and gold at the very last. As the blow falls they
##                     burst and are gone.
##   sun               gold dust gathers on the stones along the way the light will take, thicker and thicker.
## Where they come up is where she strikes: `sites` are strewn over the strike's own reach (act3/gqueen_fight.gd RK, LS, LN), never beyond a hand's breadth of it.
## Her line on the board (its squares freeze) and her pieces (a shade tips over, the square cracks) have theirs in gqueen_fight_marks.gd.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const GP := preload("res://scripts/act2/gp.gd")
## (how far apart the shards stand, tiles; how long they fly as the blow has fallen, seconds)
const APART := 0.33
const GONE := 0.22
## (a shard's tones: its lit side, its other side; the rare ones that blaze)
const TONES := [[Color("#dfe8ff"), Color("#7089c2")], [Color("#b8c8f4"), Color("#4a5c96")], [Color("#8fa6dc"), Color("#323f72")], [Color("#ffffff"), Color("#9db2e6")]]

var kind := "comb"
## (each: where on the floor from `at`, how soon it comes 0 to 1, how tall, how it leans, which tone, whether it stands or lies tipped, its hash)
var _sites: Array = []
var _at := Vector2.ZERO
var _k := 0.0
var _burn := 0.0
var _left := -1.0
var _pts := PackedVector2Array()
var _cols := PackedColorArray()


static func made(P, kind_: String, under := 0):
	var n = load("res://scripts/act3/gqueen_signs.gd").new()
	n.kind = kind_
	if kind_ == "sun":
		n.material = _dust()
	P.add_child(n)
	# (on the floor, under her train)
	P.move_child(n, under)
	return n


## Strewn once, over all of `size` (tiles) round `at` that `reaches` says is struck: reaches.call(offset) gives how soon a shard comes there, 0 to 1; under 0: none.
func strew(size: float, reaches: Callable, seed_: int, apart := APART) -> void:
	_sites = []
	var n := ceili(size / apart)
	for j in range(-n, n + 1):
		for i in range(-n, n + 1):
			var h1 := GP.hash(i, j, seed_ + 1)
			var h2 := GP.hash(i, j, seed_ + 2)
			var q := Vector2(i + (h1 - 0.5) * 0.8, j + (h2 - 0.5) * 0.8) * apart
			var soon: float = reaches.call(q)
			if soon < 0.0:
				continue
			var h3 := GP.hash(i, j, seed_ + 3)
			_sites.append([q, soon, h3, GP.hash(i, j, seed_ + 4), GP.hash(i, j, seed_ + 5)])
	# (the far ones first, so that the near ones stand before them)
	_sites.sort_custom(func(a, b): return a[0].x + a[0].y < b[0].x + b[0].y)


## `at`: where it is measured from; `k` how far it has come, `burn` how far its edges burn, 0 to 1 each.
func rise(at: Vector2, k: float, burn: float) -> void:
	_at = at
	_k = clampf(k, 0.0, 1.0)
	_burn = clampf(burn, 0.0, 1.0)
	queue_redraw()


## The blow has fallen.
func go() -> void:
	if _left < 0.0:
		_left = GONE


func _process(dt: float) -> void:
	if _left < 0.0:
		return
	_left -= dt
	if kind == "sun":
		modulate.a = maxf(0.0, _left) / GONE
	queue_redraw()
	if _left <= 0.0:
		queue_free()


func _tri(a: Vector2, b: Vector2, c: Vector2, col: Color) -> void:
	_pts.append_array([a, b, c])
	_cols.append_array([col, col, col])


func _edge(a: Vector2, b: Vector2, col: Color, w := 1.0) -> void:
	var d := b - a
	if d.length_squared() < 0.5:
		return
	var n := Vector2(-d.y, d.x).normalized() * w * 0.5
	_tri(a + n, b + n, b - n, col)
	_tri(a + n, b - n, a - n, col)


func _draw() -> void:
	if kind == "sun":
		draw_rect(_box, Color.WHITE)
		return
	_pts.clear()
	_cols.clear()
	var hot := Color("#ff4f8a").lerp(Color("#ff86a8"), _k * 0.4)
	if _burn > 0.45:
		hot = Color("#ffe8a0")
	var fly := 0.0 if _left < 0.0 else 1.0 - maxf(0.0, _left) / GONE
	for s in _sites:
		var u: float = clampf((_k * 1.22 - float(s[1])) / 0.2, 0.0, 1.0)
		if u <= 0.0:
			continue
		var h: float = s[2]
		var h2: float = s[3]
		var h3: float = s[4]
		# (up with a jerk, a little too far, and it stands)
		var up := u * (1.0 + 0.5 * (1.0 - u) * u * 4.0) + 0.10 * _burn
		var w: Vector2 = _at + (s[0] as Vector2)
		var c := Iso.to_screen(w.x, w.y).round()
		var T: Array = TONES[3 if h3 > 0.86 or _burn > 0.7 and h3 > 0.45 else int(h * 3.0) % 3]
		if fly > 0.0:
			# (burst: up and out, turning over, smaller and smaller)
			var way := Vector2((h2 - 0.5) * 60.0, -26.0 - 34.0 * h) * fly + Vector2(0, 70.0 * fly * fly)
			var r := (3.0 + 5.0 * h) * (1.0 - fly)
			var a := h3 * TAU + fly * 6.0
			_tri(c + way + Vector2.from_angle(a) * r, c + way + Vector2.from_angle(a + 2.3) * r * 0.8, c + way + Vector2.from_angle(a + 4.1) * r, T[0])
			continue
		if h2 < 0.66:
			# IT STANDS: two faces with a ridge between, leaning the way it was pushed
			var tall := (9.0 + 21.0 * h * h + 6.0 * h3) * up
			var half := 3.4 + 4.0 * h3
			var tip := c + Vector2((h3 - 0.5) * 13.0 * up, -tall)
			var l := c + Vector2(-half, -half * 0.25)
			var r := c + Vector2(half, half * 0.1)
			var m := c + Vector2(half * (0.5 - h) * 0.9, half * 0.55)
			# (the stone it has broken through: dark round its foot, a chip pushed aside)
			_tri(l + Vector2(-3, 1), m + Vector2(0, 3), r + Vector2(4, 1), Color(0.05, 0.05, 0.16, 0.75))
			_tri(r + Vector2(2, 1), r + Vector2(6, 0), r + Vector2(4, 3), Color("#7c809c"))
			_tri(l, tip, m, T[0])
			_tri(m, tip, r, T[1])
			_edge(l, tip, hot, 1.0 + 0.6 * _burn)
			_edge(tip, r, hot.darkened(0.12), 1.0)
		else:
			# IT LIES TIPPED: a broad flat piece, its near edge still in the joint, its far one pushed up, so that one sees the whole face of it
			var r := (7.5 + 6.0 * h) * (0.55 + 0.45 * u)
			var a := h3 * TAU
			var lift := (6.0 + 9.0 * h3) * up
			var P := []
			for i in 4:
				var v := Vector2.from_angle(a + (i + 0.35 * GP.hash(i, int(h * 997.0), 3)) * TAU / 4.0) * r * (0.75 + 0.45 * GP.hash(int(h2 * 997.0), i, 4))
				P.append(c + Vector2(v.x, v.y * 0.5) - Vector2(0, lift * clampf(0.5 - v.y / r, 0.0, 1.2)))
			_tri(P[0] + Vector2(2, 3), P[1] + Vector2(2, 3), P[2] + Vector2(2, 3), Color(0.05, 0.05, 0.16, 0.7))
			_tri(P[0] + Vector2(2, 3), P[2] + Vector2(2, 3), P[3] + Vector2(2, 3), Color(0.05, 0.05, 0.16, 0.7))
			_tri(P[0], P[1], P[2], T[0])
			_tri(P[0], P[2], P[3], T[1])
			for i in 4:
				if GP.hash(i, int(h3 * 997.0), 5) > 0.22:
					_edge(P[i], P[(i + 1) % 4], hot, 1.0 + 0.4 * _burn)
	if not _pts.is_empty():
		RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), PackedInt32Array(range(_pts.size())), _pts, _cols)


# --- the sun's dust ---

var _box := Rect2()

## From `at` along `way`; `half` tiles to either side; `k` how much has gathered, `burn` how bright it is by then.
func gather(at: Vector2, way: Vector2, half: float, k: float, burn: float) -> void:
	material.set_shader_parameter("at", at)
	material.set_shader_parameter("way", way)
	material.set_shader_parameter("half_", half)
	material.set_shader_parameter("k", clampf(k, 0.0, 1.0))
	material.set_shader_parameter("burn", clampf(burn, 0.0, 1.0))
	var a := Iso.to_screen(at.x, at.y)
	var b := Iso.to_screen(at.x + way.x, at.y + way.y)
	_box = Rect2(a, Vector2.ZERO).expand(b).grow(half * 64.0 + 8.0)
	queue_redraw()


static var _dust_code: Shader
static func _dust() -> ShaderMaterial:
	if _dust_code == null:
		_dust_code = Shader.new()
		_dust_code.code = """
shader_type canvas_item;
render_mode unshaded;
// gold dust on the stones along a way: drifts of it, thickest along the middle, thin and torn at the sides; it runs from her on
uniform vec2 at;
uniform vec2 way;
uniform float half_ = 0.5;
uniform float k = 0.0;
uniform float burn = 0.0;
varying vec2 wp;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float sn(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void vertex() { wp = VERTEX; }
void fragment() {
	vec2 q = floor(wp / vec2(2.0, 1.0)) * vec2(2.0, 1.0) + 0.5;
	vec2 t = vec2(q.x / 64.0 + q.y / 32.0, q.y / 32.0 - q.x / 64.0);
	vec2 v = t - at;
	float R = max(length(way), 0.001);
	vec2 f = way / R;
	float on = dot(v, f), side = v.x * f.y - v.y * f.x;
	float out_ = length(v - f * clamp(on, 0.0, R)) / half_;
	float drift = sn(vec2(on * 2.3, side * 7.0) + 11.0) * 0.6 + sn(vec2(on * 6.0, side * 13.0)) * 0.4;
	// (it has come so far along by now)
	float come = clamp((k * 1.3 - on / R) / 0.3, 0.0, 1.0);
	float thick = come * (1.0 - out_ * out_ * (0.62 + 0.5 * drift)) * (0.30 + 0.85 * k);
	float r = h(q + floor(TIME * 9.0) * 0.371 * step(0.72, h(q * 1.7)));
	if (thick <= 0.0 || r > thick) discard;
	float b = r / max(thick, 0.001);
	vec3 c = b < 0.10 + 0.22 * burn ? vec3(1.0, 1.0, 0.98) : b < 0.45 + 0.25 * burn ? vec3(1.0, 0.91, 0.63) : b < 0.8 ? vec3(0.925, 0.698, 0.33) : vec3(0.59, 0.376, 0.275);
	COLOR = vec4(c, 0.95);
}
"""
	var m := ShaderMaterial.new()
	m.shader = _dust_code
	return m
