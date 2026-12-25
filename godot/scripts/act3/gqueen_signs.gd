## WHERE THE QUEEN OF GLASS WILL STRIKE (her new fight: act3/gqueen_fight_marks.gd): THE FLOOR GOES TO MIRROR. Every place on it that one of her moves is about to
## strike turns, piece by piece, into the stuff of her train; all of it is seen from the first moment, faint; it fills from where the blow comes from; it blazes in
## the last quarter. Its edge is the enemy's pink, and burns to gold at the very last. There is no red field under her: this is her sign (the owner, 25 Dec 2026).
## What it covers is the strike's own reach, by the strike's own numbers: who stands outside it is safe.
##   comb    a fan before her, and in it the five lines its teeth will plough
##   lash    half a ring behind her, as far as her train is long; it fills the way the train will come
##   way     a way along the floor: out of her glass at him
##   line    her line on the board: its squares freeze by themselves (act3/gqueen_fight_marks.gd Ice), and the rime beside them says how far she strikes
##   spot    where one of her pieces will come down
##   sun     the way the light will take: gold dust on the paving instead of glass
extends Node2D

const KINDS := {"comb": 0, "lash": 1, "way": 2, "spot": 3, "sun": 4, "line": 5}
## (how long it takes to be gone once the blow has fallen, seconds)
const GONE := 0.16

static var _code: Shader

var _left := -1.0


static func made(P, kind: String, under := 0):
	var n = load("res://scripts/act3/gqueen_signs.gd").new()
	if _code == null:
		_code = Shader.new()
		_code.code = SIGN
	n.material = ShaderMaterial.new()
	n.material.shader = _code
	n.material.set_shader_parameter("kind", KINDS[kind])
	P.add_child(n)
	# (on the floor, under her train)
	P.move_child(n, under)
	return n


## `at` where it begins, `to` the way it goes (its length: how far); `half`: tiles to either side, or degrees for a ring; `k` how far it has filled, `burn` how
## far it burns, 0 to 1 each.
func lay(at: Vector2, to: Vector2, half: float, k: float, burn: float) -> void:
	material.set_shader_parameter("at", at)
	material.set_shader_parameter("way", to)
	material.set_shader_parameter("half_", half)
	material.set_shader_parameter("k", clampf(k, 0.0, 1.0))
	material.set_shader_parameter("burn", clampf(burn, 0.0, 1.0))
	var r := to.length() + 1.0
	var kind: int = material.get_shader_parameter("kind")
	var mid := at + (to * 0.5 if kind in [2, 4, 5] else Vector2.ZERO)
	if kind in [2, 4, 5]:
		r = to.length() * 0.5 + half + 0.3
	_box = Rect2(preload("res://scripts/iso.gd").to_screen(mid.x, mid.y) - Vector2(45.3, 22.7) * r, Vector2(90.6, 45.4) * r)
	queue_redraw()


var _box := Rect2()
func _draw() -> void:
	draw_rect(_box, Color.WHITE)


## The blow has fallen: its pieces go out at once, and it with them.
func go() -> void:
	if _left < 0.0:
		_left = GONE


func _process(dt: float) -> void:
	if _left >= 0.0:
		_left -= dt
		material.set_shader_parameter("gone", 1.0 - maxf(0.0, _left) / GONE)
		if _left <= 0.0:
			queue_free()


const SIGN := """
shader_type canvas_item;
render_mode unshaded;
uniform int kind = 0;
uniform vec2 at;
uniform vec2 way;
uniform float half_ = 0.5;
uniform float k = 0.0;
uniform float burn = 0.0;
uniform float gone = 0.0;
varying vec2 wp;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { wp = VERTEX; }
void fragment() {
	vec2 q = floor(wp) + 0.5;
	vec2 t = vec2(q.x / 64.0 + q.y / 32.0, q.y / 32.0 - q.x / 64.0);
	vec2 v = t - at;
	float R = length(way), far = length(v);
	vec2 f = way / max(R, 0.001);
	float on = dot(v, f), side = v.x * f.y - v.y * f.x;
	// d: how far inside its edge, tiles; o: how soon it fills there, 0 first
	float d = -1.0, o = 0.0;
	bool tooth = false;
	if (kind == 0) {
		// (act3/gqueen_fight.gd RK: within 2.6 and 0.7 of a turn's way before her, and close by, within 1.2, nearly all round her: one fan, its sides straight from the one to
		// the other, cut off behind her; the five lines are its teeth, and run on as far as they will plough)
		float a = abs(atan(side, on)), s = abs(side);
		d = min(R - far, (1.2 + (R * sin(half_) - 1.2) * clamp(on / (R * cos(half_)), 0.0, 1.0) - s) * 0.97);
		if (on < 0.0) d = min(1.2 - far, on + 0.38);
		o = clamp(on / R, 0.0, 1.0);
		float v5 = side / 0.55 * 2.0, to = 3.3 * (0.74 + 0.26 * cos(v5 * 0.8)) * clamp(k * 1.25, 0.0, 1.0);
		tooth = abs(side) < 0.70 && abs(v5 - floor(v5 + 0.5)) * 0.275 < 0.042 && on > 0.45 && on < to;
		if (tooth) d = max(d, 0.2);
	} else if (kind == 1) {
		// (`way`: the way her back is turned; from her one side round behind her to the other)
		float a = atan(side, on);
		d = min(R - far, (radians(half_) - abs(a)) * far);
		o = clamp((radians(half_) + a) / (2.0 * radians(half_)), 0.0, 1.0);
	} else if (kind == 3) {
		d = R - far;
		o = far / R;
	} else {
		float u = clamp(on, 0.0, R);
		d = half_ - length(v - f * u);
		o = u / max(R, 0.001);
	}
	if (d <= 0.0) discard;
	// a piece of mirror: the nearest of a scatter of middles
	vec2 g0 = t / 0.27;
	vec2 b = floor(g0);
	float d1 = 1e9, d2 = 1e9, id = 0.0, mx = 0.0;
	for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
		vec2 g = b + vec2(float(i), float(j));
		vec2 w = g0 - g - 0.12 - 0.76 * vec2(h(g), h(g.yx + 40.0));
		float l = length(w);
		if (l < d1) { d2 = d1; d1 = l; id = h(g * 7.0 + 9.0); mx = w.x + w.y; } else if (l < d2) d2 = l;
	}
	float tick = floor(TIME * 15.0);
	float full = clamp((k * 1.35 - o) / 0.35, 0.0, 1.0);
	bool has = h(vec2(id * 91.0, 3.0)) < full;
	vec4 c;
	if (kind == 4) {
		// (dust that shines on the paving, thicker and thicker)
		float r = h(q + tick * 0.37);
		c = vec4(0.925, 0.698, 0.33, 0.16 + 0.22 * full);
		if (r < 0.05 + 0.22 * full + 0.2 * burn) c = vec4(r < 0.09 ? vec3(1.0, 1.0, 0.98) : vec3(1.0, 0.91, 0.63), 0.95);
	} else if (kind == 5) {
		// (fine rime, thicker as she comes)
		c = vec4(0.72, 0.80, 0.98, 0.16 + 0.14 * full);
		if (h(floor(q / vec2(2.0, 1.0)) * 0.37) < 0.008 + 0.02 * full + 0.03 * burn) c = vec4(0.93, 0.96, 1.0, 0.9);
	} else {
		c = vec4(0.72, 0.80, 0.98, 0.24);
		if (has) {
			if (d2 - d1 < 0.10) c = vec4(0.16, 0.18, 0.40, 0.85);
			else if (id > 0.62 - 0.45 * burn) c = vec4(mx < 0.0 ? vec3(1.0) : vec3(0.933, 0.957, 1.0), 0.95);
			else if (id > 0.30) c = vec4(mx < 0.0 ? vec3(0.80, 0.86, 1.0) : vec3(0.70, 0.78, 0.97), 0.90);
			else c = vec4(0.50, 0.58, 0.88, 0.86);
		}
	}
	// its edge: pink, thicker as the blow comes, and gold at the very last
	float thick = 0.055 + 0.05 * burn;
	if (d < thick + 0.035 && d >= thick) c = vec4(0.10, 0.06, 0.20, 0.75);
	if (d < thick) {
		vec3 hot = burn > 0.55 ? vec3(1.0, 0.91, 0.63) : vec3(1.0, 0.31, 0.54);
		c = vec4(hot, 0.72 + 0.28 * k);
	}
	if (tooth) c = vec4(burn > 0.55 ? vec3(0.30, 0.03, 0.42) : vec3(0.50, 0.12, 0.62), 0.95);
	if (gone > 0.0 && h(vec2(id, 7.0)) < gone * 1.1) discard;
	COLOR = c;
}
"""
