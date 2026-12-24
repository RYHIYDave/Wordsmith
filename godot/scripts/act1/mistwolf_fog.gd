## WHAT THE MIST WOLF PAINTED ANEW DOES TO THE FLOOR AND THE AIR (act1/mistwolf_anew.gd WOLF_ANEW, off): marks9.gd hands each of its marks here when the
## switch is on. Where each thing is, when, and how near it strikes are mistwolf.gd's, and read from it.
##   IT IS ALL ONE STUFF, THE FOG OF ITS GLADE, in the few flat steps of the fog on its own back (src/art/mist_wolf_anew.ts `weather`); worked out as it is
##   shown (one shader, nothing held in memory), torn along the way it goes.
##   ITS WARNINGS ARE FOG AND TEETH. The bite: two rows of teeth on the ground either side of you, closing. The claws: three furrows opening one way along the
##   arc, their lips burning. The lunge: the fog running back to it along both sides of its lane. The cloud: the fog drawn in to it from as far as it will reach.
##   WHAT IS LEFT is the ground torn, and the fog thrown off: gone in half a second.
##   ITS HOWL: its breath lifts off it as two wolves of fog that run down to where its own will come up, and on, into the trees.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Wolf := preload("res://scripts/act1/mistwolf_anew.gd")
const MW := preload("res://scripts/act1/mistwolf.gd")
const Stoker := preload("res://scripts/stoker.gd")
## (its rules' lengths to a tile: f9_boss.gd TILE3 over mistwolf.gd WK)
const OWN := 39.191835884530846 / 1.1

const PINK: Array[Color] = [Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ffb070"), Color("#fff0a0")]
const FOG: Array[Color] = [Color("#514f7c"), Color("#9493b4"), Color("#dadce6"), Color("#f6f7f6")]

const HEAD := """
shader_type canvas_item;
render_mode unshaded;
uniform vec2 o;
uniform vec2 fw = vec2(1.0, 0.0);
uniform vec2 lf = vec2(0.0, -1.0);
uniform float t = 0.0;
uniform float k = 0.0;
uniform float since = -1.0;
uniform float left = 1.0;
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float h(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 1.7 + p.y * 7.3); }
float n(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
float two(vec2 p) { return n(p) * 0.64 + n(p * 2.1 + 7.0) * 0.36; }
// (its rules' own lengths on the floor, from where the move began: before it, to its left)
vec2 own(vec2 p) { vec2 d = p - o; float a = d.x / 32.0; float b = d.y / 16.0; vec2 q = vec2(a + b, b - a) * 0.5; return vec2(dot(q, fw), dot(q, lf)) * 35.629; }
// (so thick a fog, in its three steps; `lit`: how much of the light it has)
vec4 fog(float d, float lit) {
	if (d < 0.3) { return vec4(0.0); }
	float a = d < 0.52 ? 0.26 : d < 0.8 ? 0.5 : 0.74;
	float s = lit + (d < 0.52 ? -0.18 : d < 0.8 ? 0.0 : 0.12);
	vec3 c = s < 0.32 ? vec3(0.44, 0.435, 0.596) : s < 0.5 ? vec3(0.576, 0.576, 0.706) : s < 0.7 ? vec3(0.72, 0.725, 0.81) : vec3(0.855, 0.863, 0.90);
	return vec4(c, a);
}
vec4 over(vec4 a, vec4 b) { float q = a.a + b.a * (1.0 - a.a); return q <= 0.0 ? vec4(0.0) : vec4((a.rgb * a.a + b.rgb * b.a * (1.0 - a.a)) / q, q); }
const vec3 P1 = vec3(0.478, 0.063, 0.345);
const vec3 P2 = vec3(0.753, 0.125, 0.416);
const vec3 P3 = vec3(1.0, 0.31, 0.541);
const vec3 P4 = vec3(1.0, 0.69, 0.44);
const vec3 DEEP = vec3(0.066, 0.05, 0.15);
"""
## THE BITE: two jaws laid on the ground, their teeth toward each other, shutting on whoever stands between them.
const JAWS := """
void fragment() {
	vec2 p = floor(w) + 0.5;
	vec2 q = (own(p) - vec2(74.0, 0.0)) / 33.0;
	float y = abs(q.y);
	float s = q.y > 0.0 ? 1.0 : -1.0;
	float r = length(q);
	float rag = (two(p / vec2(15.0, 8.0) + vec2(t * 2.0, s * 9.0)) - 0.5);
	float shut = k * k * (3.0 - 2.0 * k);
	float gum = mix(0.72, 0.23, shut) * sqrt(max(0.0, 1.0 - q.x * q.x * 0.62));
	float u = q.x * 3.1 + (s > 0.0 ? 0.0 : 0.5);
	float id = floor(u);
	float tri = 1.0 - abs(fract(u) - 0.5) * 2.0;
	float big = 0.30 + 0.12 * h(vec2(id, s + 4.0));
	float edge = gum - big * tri * (1.0 - 0.45 * q.x * q.x);
	vec4 c = vec4(0.0);
	float on = smoothstep(0.0, 0.16, k);
	if (r < 1.12 + rag * 0.4 && abs(q.x) < 1.0) {
		if (y < edge) { c = vec4(DEEP, 0.42 * on); }
		else if (y < gum) {
			float in_ = (y - edge) / big;
			c = vec4(in_ < 0.13 ? P4 : in_ < 0.5 ? P3 : P2, on);
			if (since >= 0.0) { c.rgb = in_ < 0.2 ? vec3(0.96, 0.965, 0.96) : vec3(0.72, 0.725, 0.81); }
		}
	}
	float bank = (1.0 - smoothstep(0.75, 1.35, r)) * smoothstep(gum - 0.02, gum + 0.06, y) * (0.45 + 1.2 * two(vec2(q.x * 3.0 + t * 1.2, (r - k) * 6.0)));
	c = over(c, fog(bank * on * 1.1, two(p / vec2(19.0, 7.0)) * 0.9));
	if (since >= 0.0 && two(p / vec2(9.0, 5.0)) < since * 3.4) { discard; }
	COLOR = c;
}"""
## THE CLAWS: three furrows along the arc, opened from the side the paw comes from; after it the ground lies torn.
const RAKE := """
uniform float side = 1.0;
uniform float cut = 0.0;
void fragment() {
	vec2 p = floor(w) + 0.5;
	vec2 q = own(p) - vec2(22.0, 0.0);
	q.y *= side;
	float r = length(q);
	float a = atan(q.y, q.x);
	float u = (a + 1.12) / 2.34;
	vec4 c = vec4(0.0);
	float sh = two(vec2(u * 7.0, r / 9.0));
	if (u > 0.0 && u < 1.0) {
		for (int i = 0; i < 3; i++) {
			float at = 38.0 + float(i) * 15.5 + (n(vec2(u * 6.0, float(i) * 5.0 + side)) - 0.5) * 7.0;
			float to = 0.93 + 0.07 * h(vec2(float(i), side));
			if (u > to) { continue; }
			// (before the blow three hot scratches, whole and widening; the ground itself is torn only as the paw goes over it)
			float warn = u < cut * 1.04 - float(i) * 0.02 ? 0.0 : 1.0;
			float wide = (warn > 0.5 ? 1.2 + 3.0 * k : 5.8) * pow(max(0.0, sin(3.1416 * clamp(u / to, 0.0, 1.0))), 0.55) * (0.72 + 0.6 * n(vec2(u * 17.0, float(i))));
			if (warn > 0.5 && n(vec2(u * 9.0 + 2.0, float(i) * 3.0)) > 0.35 + 0.75 * k) { continue; }
			float d = (r - at) / max(wide, 0.1);
			if (abs(d) < 0.62) { c = vec4(DEEP, 0.9); if (warn > 0.5 && d < -0.05) { c = vec4(mix(P1, P2, k), 0.95); } }
			else if (abs(d) < 1.0) { c = warn > 0.5 ? vec4(d < 0.0 ? P3 : P4, 1.0) : vec4(d < 0.0 ? vec3(0.44, 0.435, 0.596) : vec3(0.24, 0.22, 0.36), 0.9); }
			else if (warn < 0.5 && d > 1.0 && d < 1.0 + 1.3 * n(vec2(u * 29.0, float(i) + 3.0))) { c = vec4(0.17, 0.15, 0.27, 0.9); }
		}
		if (u > cut) {
			float in_ = smoothstep(26.0, 34.0, r) * (1.0 - smoothstep(76.0, 88.0, r)) * smoothstep(0.0, 0.07, u) * (1.0 - smoothstep(0.93, 1.0, u));
			c = over(c, fog(in_ * (0.36 + 0.62 * sh) * smoothstep(0.0, 0.2, k), sh * 0.8));
		}
	}
	if (two(p / vec2(11.0, 6.0)) > left) { discard; }
	COLOR = c;
}"""
## THE LUNGE: its lane, the fog running back along both sides of it to where it crouches; and then what it went through, cloven and thrown off either way.
const LANE := """
void fragment() {
	vec2 p = floor(w) + 0.5;
	vec2 q = own(p);
	float y = abs(q.y);
	float s = q.y > 0.0 ? 1.0 : 0.0;
	vec4 c = vec4(0.0);
	if (since < 0.0) {
		float to = 20.0 + 212.0 * k;
		if (q.x < 8.0 || q.x > to + 14.0) { discard; }
		float end = 1.0 - smoothstep(to - 26.0, to + 12.0, q.x + (n(vec2(q.y / 6.0, t * 4.0)) - 0.5) * 34.0);
		float go = q.x / 30.0 + t * 5.5;
		float bow = (n(vec2(go * 0.7, s * 7.0)) - 0.5) * 6.0;
		float bank = 1.0 - smoothstep(0.0, 7.5, abs(y - 21.0 - bow));
		float st = two(vec2(go, q.y / 3.6 + s * 11.0));
		float d = (bank * 1.25 + (y < 20.0 ? 0.30 : 0.0)) * (0.3 + 1.15 * st) * end;
		c = fog(d, st);
		// (the lips of it, burning: a torn line either side, never whole)
		float lip = abs(y - 16.5 - bow * 0.8);
		float cut = n(vec2(go * 1.4, s * 3.0 + 20.0));
		if (lip < 2.3 * end * smoothstep(0.25, 0.6, cut)) { c = vec4(lip < 0.9 ? P4 : P3, 1.0); }
		else if (y < 16.0 && st > 0.74 && end > 0.5) { c = vec4(P2, 0.7); }
	} else {
		if (q.x < 0.0 || q.x > 236.0) { discard; }
		float at = 13.0 + 58.0 * (1.0 - exp(-since * 5.0));
		float late = clamp(since - 0.08 * (1.0 - q.x / 200.0), 0.0, 1.0);
		float st = two(vec2(q.x / 17.0 - since * 3.0, (q.y - at) / 5.0 + s * 9.0));
		float bank = 1.0 - smoothstep(0.0, 13.0 + 16.0 * since, abs(y - at - (n(vec2(q.x / 21.0, s)) - 0.5) * 16.0));
		c = fog(bank * (0.35 + 1.2 * st) * (1.1 - late * 1.5), st);
		// (where it went the ground is white with cold, in long splinters)
		float ice = n(vec2(q.x / 26.0, q.y / 1.7)) * 0.6 + n(vec2(q.x / 9.0 + 4.0, q.y / 3.0)) * 0.4;
		if (y < 15.0 * (1.0 - late * 0.5) && ice > 0.46 + late * 0.42) { c = over(c, vec4(ice > 0.66 + late * 0.3 ? vec3(0.965, 0.968, 0.965) : vec3(0.72, 0.725, 0.81), 0.85)); }
	}
	COLOR = c;
}"""
## THE CLOUD: drawn in to it from as far as it will reach; then that whole ground under it, heaped up into the air (`high`), thinnest round the hero.
const BANK := """
uniform vec2 hero;
uniform float high = 0.0;
uniform float under = 0.0;
void fragment() {
	vec2 p = floor(w) + 0.5;
	vec4 c = vec4(0.0);
	if (since < 0.0) {
		vec2 q = own(p) - vec2(20.0, 0.0);
		float a = atan(q.y, q.x);
		float r = length(q) / 110.0;
		float st = two(vec2(a * 9.0, r * 5.0 + t * 5.0));
		float thin = n(vec2(a * 23.0, r * 2.0 + t * 3.0));
		// (its edge never a ring: tongues of it, each its own length, drawn in like breath, the tips burning)
		float tg = n(vec2(a * 4.1 + 11.0, 2.0)) * 0.6 + n(vec2(a * 10.0, 7.0)) * 0.4;
		float out_ = 1.06 - 0.24 * n(vec2(a * 7.3 + 5.0, 19.0));
		float in2 = out_ - 0.13 - 0.5 * tg * k;
		float rim = smoothstep(in2 - 0.05, in2 + 0.05, r) * (1.0 - smoothstep(out_ - 0.05, out_ + 0.03, r));
		float d = (rim * 1.2 + (r < 1.0 ? 0.42 * r + 0.1 : 0.0)) * (0.25 + 1.2 * mix(st, thin, 0.5)) * smoothstep(0.0, 0.3, k);
		c = fog(d, st);
		// (a claw's hook at the end of each: broad at the edge, a point inward)
		float u = a * 3.5014;
		float id = floor(u);
		float cc = fract(u) - 0.32 - 0.36 * h(vec2(id, 5.0)) - (r - 0.95) * (0.5 + 1.1 * h(vec2(id, 3.0)));
		float ln = 0.12 + 0.3 * h(vec2(id, 9.0));
		float up = (1.0 - r) / ln;
		if (up > 0.0 && up < 1.0 && h(vec2(id, 13.0)) > 0.24) {
			float wd = (0.1 + 0.4 * ln) * (1.0 - up) * smoothstep(0.0, 0.16, up + 0.05) * smoothstep(0.1, 0.5, k);
			if (abs(cc) < wd) { c = vec4(cc < -wd * 0.35 ? P4 : cc < wd * 0.4 ? P3 : P2, 1.0); }
		}
	} else {
		float best = 0.0;
		float lit = 0.0;
		float big = 128.0 * k;
		// (a bank of it: the same ground seen at five heights, each lower round the edge)
		for (int i = 0; i < 5; i++) {
			float up = float(i) * high / 4.0;
			vec2 g = p + vec2(0.0, up);
			vec2 q = own(g) - vec2(20.0, 0.0);
			float a = atan(q.y, q.x);
			float r = length(q) / max(big, 1.0);
			float lob = (two(vec2(a * 2.6 + t * 0.7, float(i) * 1.7 + 5.0)) - 0.5) * 0.5;
			float e = 1.0 - smoothstep(0.62 - 0.1 * float(i), 1.06 - 0.12 * float(i), r + lob);
			float sw = two(vec2(a * 3.2 - t * 1.6 + r * 1.8 + float(i) * 2.0, r * 6.5 - t * 0.25));
			float d = e * (0.34 + 1.0 * sw);
			if (d > best) { best = d; lit = sw * 0.75 + 0.09 * float(i) + 0.05; }
		}
		vec2 z = (p - hero - vec2(0.0, -34.0)) / vec2(60.0, 58.0);
		float clear = 1.0 - smoothstep(0.35, 1.0, length(z) + (n(p / 14.0) - 0.5) * 0.35);
		best = best * left * (1.0 - 0.5 * clear * (1.0 - under));
		c = fog(best, lit);
		if (under < 0.5) { c.a *= 0.86; }
	}
	COLOR = c;
}"""
## Fog flung up where a weight comes down, or a mouth shuts: torn tongues out of one place, low and wide, gone in under half a second.
const SPLASH := """
uniform float big = 60.0;
void fragment() {
	vec2 p = floor(w) + 0.5;
	vec2 d = (p - o) / vec2(1.0, 0.62);
	float a = atan(d.y, d.x);
	float r = length(d);
	float at = big * (1.0 - exp(-since * 11.0));
	float tongue = n(vec2(a * 3.4 + 9.0, 1.0)) * 0.62 + n(vec2(a * 9.0, 5.0)) * 0.38;
	float R = at * (0.45 + 1.1 * tongue);
	float st = two(vec2(a * 6.0, r / 9.0 - since * 9.0));
	float body = smoothstep(R * (0.15 + since * 1.9), R * (0.3 + since * 2.0), r) * (1.0 - smoothstep(R * 0.86, R * 1.05, r));
	float gap = n(vec2(a * 4.0 + 3.0, r / 13.0 - since * 5.0));
	COLOR = fog(body * (0.3 + 0.95 * st) * (0.55 + 0.8 * gap) * (1.3 - since * 2.4), st - 0.02);
}"""
## WHERE ONE OF ITS WOLVES COMES UP: the fog winds itself up out of the ground into a post, two eyes kindle in it, and it falls away from what stands there.
const RISING := """
void fragment() {
	vec2 p = floor(w) + 0.5;
	vec2 d = p - o;
	float up = -d.y;
	float tall = 74.0 * k;
	float gone = clamp((since - 0.25) / 0.45, 0.0, 1.0);
	float wide = (15.0 + 15.0 * exp(-up / 11.0) + 7.0 * sin(up / 13.0 + t * 8.0)) * (0.35 + 0.65 * k) * (1.0 + gone * 1.1);
	float x = d.x + 5.0 * sin(up / 17.0 - t * 9.0);
	float e = (1.0 - smoothstep(0.55, 1.0, abs(x) / wide)) * (1.0 - smoothstep(tall * 0.7, tall, up)) * smoothstep(-9.0, -3.0, up + abs(d.x) * 0.1);
	float st = two(vec2(x / 13.0 + up / 9.0 - t * 5.0, up / 7.0 - x / 15.0));
	COLOR = fog(e * (0.42 + 1.05 * st) * (1.1 - gone * 1.2), st - x / wide * 0.16);
}"""

static var _sh := {}


## A sheet of the fog: `code` its shader, `box` how far round its place it may be, world px; gone by itself once its mark is.
class Sheet2 extends Polygon2D:
	var P
	var p := {}
	var seen := 0

	func _process(_dt: float) -> void:
		seen += 1
		if seen > 3 or float(p["t"]) >= float(p["dur"]):
			queue_free()

	func give(vals: Dictionary) -> void:
		seen = 0
		for q in vals:
			(material as ShaderMaterial).set_shader_parameter(q, vals[q])


static func _sheet(P, p: Dictionary, key: String, code: String, box: Rect2, over: bool, before := 0.0) -> Sheet2:
	var g = p.get(key)
	if g != null and is_instance_valid(g):
		return g
	if P.stands == null or P.look == null:
		return null
	if not _sh.has(code):
		_sh[code] = Shader.new()
		_sh[code].code = HEAD + code
	g = Sheet2.new()
	g.P = P
	g.p = p
	g.material = ShaderMaterial.new()
	g.material.shader = _sh[code]
	var at := _px(P, Vector2(p["x"], p["y"]))
	g.position = Vector2(0, at.y + before)
	var a: Vector2 = box.position - g.position
	var b: Vector2 = box.end - g.position
	g.polygon = PackedVector2Array([a, Vector2(b.x, a.y), b, Vector2(a.x, b.y)])
	var F: Dictionary = Stoker.FRAMES[int(p["a"])]
	g.material.set_shader_parameter("o", at)
	g.material.set_shader_parameter("fw", F["f"])
	g.material.set_shader_parameter("lf", Stoker.left_of(int(p["a"])))
	(P.stands if over else P.look.flat_layer).add_child(g)
	p[key] = g
	return g


static func _px(P, q: Vector2) -> Vector2:
	var s := Iso.to_screen(q.x, q.y)
	var map = P.hero.map if P.hero != null else null
	return (s - Vector2(0, map.lift_at(q.x, q.y) if map != null else 0.0)).round()


## A point of its rules' own lengths from where the move began (before it, to its left), world px.
static func _at(P, p: Dictionary, f: float, l: float) -> Vector2:
	return _px(P, Stoker.spot_of(int(p["a"]), Vector2(p["x"], p["y"]), f / OWN, l / OWN))


## The box on the screen round a piece of floor, its corners in its rules' own lengths.
static func _box(P, p: Dictionary, f0: float, f1: float, l: float, up := 0.0) -> Rect2:
	var r := Rect2(_at(P, p, f0, -l), Vector2.ZERO)
	for q in [[f0, l], [f1, -l], [f1, l]]:
		r = r.expand(_at(P, p, q[0], q[1]))
	return r.grow_individual(4, 4 + up, 4, 4)


static func _k(a: float, b: float, t: float) -> float:
	return clampf((t - a) / (b - a), 0.0, 1.0)


## Each frame of a mark of its (marks9.gd stands).
static func lay(P, p: Dictionary, move: String) -> void:
	var t: float = p["t"]
	match move:
		"bite":
			if t > 0.14 and t < 0.98:
				var g := _sheet(P, p, "wf_jaws", JAWS, _box(P, p, 30.0, 118.0, 46.0), false)
				if g != null:
					g.give({"t": t, "k": _k(0.14, 0.66, t), "since": t - 0.66 if t >= 0.66 else -1.0})
			_splash(P, p, "wf_snap", _at(P, p, 74.0, 0.0) - Vector2(0, 8), t - 0.66, 78.0)
			_splash(P, p, "wf_kick", _at(P, p, -20.0, 0.0), t - 0.57, 56.0)
		"claw":
			for i in 2:
				var hit: float = MW.RAKES[i]
				var from: float = 0.18 if i == 0 else 0.6
				if t > from and t < 1.75:
					var g := _sheet(P, p, "wf_rake%d" % i, RAKE, _box(P, p, 10.0, 114.0, 96.0), false)
					if g != null:
						g.give({"t": t, "side": 1.0 if i == 0 else -1.0, "cut": _k(hit - 0.05, hit + 0.02, t), "k": _k(from, hit - 0.04, t), "left": 1.0 - _k(1.1, 1.75, t)})
				_splash(P, p, "wf_fling%d" % i, _at(P, p, 66.0, 34.0 if i == 0 else -34.0) - Vector2(0, 6), t - hit, 50.0)
			for i in 2:
				_splash(P, p, "wf_stomp%d" % i, _at(P, p, 62.0, 24.0 - 48.0 * i), t - float(MW.RAKES[2]), 84.0)
		"lunge":
			if t > 0.2 and t < 1.5:
				var g := _sheet(P, p, "wf_lane", LANE, _box(P, p, 0.0, 240.0, 84.0), false)
				if g != null:
					g.give({"t": t, "k": _k(0.2, 0.62, t), "since": t - 0.74 if t >= 0.74 else -1.0})
			_splash(P, p, "wf_off", _at(P, p, 0.0, 0.0), t - 0.7, 80.0)
			_splash(P, p, "wf_down", _at(P, p, 204.0, 0.0), t - 0.9, 66.0)
		"cloud":
			_cloud(P, p, t)
		"howl":
			for i in MW.HOWL_FOGS.size():
				_breath(P, p, i, t)


static func _splash(P, p: Dictionary, key: String, c: Vector2, since: float, big: float) -> void:
	if since < 0.0 or since > 0.5:
		return
	var had: bool = p.get(key) != null and is_instance_valid(p[key])
	var g := _sheet(P, p, key, SPLASH, Rect2(c - Vector2(big * 1.6, big), Vector2(big * 3.2, big * 2.0)), true, 1.0)
	if g == null:
		return
	if not had:
		# (sorted by where it is, a little before it)
		var y := c.y + 9.0
		var d := g.position.y - y
		g.position.y = y
		var pts := g.polygon
		for i in pts.size():
			pts[i].y += d
		g.polygon = pts
	g.give({"o": c, "since": since, "big": big, "t": since})


static func _cloud(P, p: Dictionary, t: float) -> void:
	var hit: float = p["hit"]
	var thins: float = MW.CLOUD["thins"]
	if t > 0.16 and t < thins + 0.75:
		var box := _box(P, p, -124.0, 164.0, 144.0, 64.0)
		var g := _sheet(P, p, "wf_ground", BANK, box, false)
		if g != null:
			g.give({"t": t, "k": _k(0.16, hit, t) if t < hit else 1.0 - pow(1.0 - _k(hit, hit + 0.3, t), 3.0), "since": t - hit if t >= hit else -1.0, "left": 1.0 - _k(thins, thins + 0.7, t), "high": 0.0, "under": 1.0})
	if t >= hit and t < thins + 0.75:
		var box := _box(P, p, -124.0, 164.0, 144.0, 64.0)
		var g := _sheet(P, p, "wf_bank", BANK, box, true, 70.0)
		if g != null:
			g.give({"t": t + 3.0, "k": 1.0 - pow(1.0 - _k(hit, hit + 0.3, t), 3.0), "since": t - hit, "left": 1.0 - _k(thins - 0.1, thins + 0.6, t), "high": 58.0, "under": 0.0, "hero": _px(P, P.hero.world)})


## ITS BREATH, `i` of the two: off its muzzle as it howls, down to where a wolf of its will come up, there by then, and on into the trees; and that wolf's fog.
static func _breath(P, p: Dictionary, i: int, t: float) -> void:
	var F: Dictionary = MW.HOWL_FOGS[i]
	var at: float = F["at"]
	var to := _at(P, p, F["f"], F["l"])
	if t > at - 0.3 and t < at + 0.75:
		var g := _sheet(P, p, "wf_rise%d" % i, RISING, Rect2(to - Vector2(64, 92), Vector2(128, 106)), true, to.y - _at(P, p, 0.0, 0.0).y + 2.0)
		if g != null:
			g.give({"o": to, "t": t, "k": 1.0 - pow(1.0 - _k(at - 0.3, at, t), 2.0), "since": maxf(0.0, t - at)})
	var src = p.get("src")
	var from := at - 0.36
	var s = p.get("wf_run%d" % i)
	if s != null and is_instance_valid(s) and (t < from or t > at + 0.95):
		s.queue_free()
		return
	if t < from or t > at + 0.95 or src == null or not is_instance_valid(src) or not Wolf.mine(src.art):
		return
	if s == null or not is_instance_valid(s):
		s = Runner.new()
		s.p = p
		s.centered = false
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.material = Wolf.ink()
		P.stands.add_child(s)
		p["wf_run%d" % i] = s
	s.seen = 0
	# (its muzzle, thrown back over it; the spot; and as far again and more beyond it)
	var o := Vector2(p["x"], p["y"])
	var spot: Vector2 = Stoker.spot_of(int(p["a"]), o, float(F["f"]) / OWN, float(F["l"]) / OWN)
	var way: Vector2 = Stoker.left_of(int(p["a"])) * signf(F["l"])
	var u := (t - from) / 0.36
	var on: Vector2 = o.lerp(spot, u) if u < 1.0 else spot + way * (u - 1.0) * 2.6
	var high := 128.0 * pow(maxf(0.0, 1.0 - u), 1.1)
	var f: Dictionary = src.art.frame(way.x, way.y, "breath", posmod(floori(t * 20.0) + i * 4, 10))
	s.texture = f["tex"]
	# (the one that runs up the screen, behind it; the other clear of its breast before it is down)
	s.position = Iso.to_screen(on.x, on.y).round()
	s.offset = f["offset"] - Vector2(0, roundf(high))
	s.modulate.a = _k(0.25, 0.6, u) * 0.9 * (1.0 - _k(at + 0.45, at + 0.95, t))


class Runner extends Sprite2D:
	var p := {}
	var seen := 0

	func _process(_dt: float) -> void:
		seen += 1
		if seen > 3:
			queue_free()


## Over what stands (marks9.gd air): the claws out of its cloud on whoever they strike: three rents, wide in the middle, gone in a sixth of a second.
static func air(P, c: CanvasItem, p: Dictionary, move: String) -> void:
	if move != "cloud":
		return
	var h := Iso.to_screen(P.hero.world.x, P.hero.world.y) - Vector2(0, 34)
	for i in MW.CLOUD["hurts"].size():
		var s: float = float(p["t"]) - float(MW.CLOUD["hurts"][i])
		if (int(p["d"]) & (1 << i)) == 0 or s < 0.0 or s > 0.2:
			continue
		var a := [0.7, 2.35, 0.95, 2.1][i] as float
		var v := Vector2.from_angle(a)
		var o := v.orthogonal()
		var k := minf(1.0, s / 0.05)
		var thin := 1.0 - _k(0.08, 0.2, s)
		for j in 3:
			var m := h + o * (j - 1) * 13.0
			var A := (m - v * (34.0 - 5.0 * absf(j - 1.0))).round()
			var B := A.lerp(m + v * (36.0 - 6.0 * absf(j - 1.0)), k).round()
			var mid := A.lerp(B, 0.56)
			for q in [[6.0, PINK[1]], [4.2, PINK[2]], [2.2, FOG[3]]]:
				var wd := o * float(q[0]) * thin
				c.draw_primitive(PackedVector2Array([A, mid + wd, B]), PackedColorArray([q[1], q[1], q[1]]), PackedVector2Array())
				c.draw_primitive(PackedVector2Array([A, mid - wd * 0.6, B]), PackedColorArray([q[1], q[1], q[1]]), PackedVector2Array())


## Over the whole screen, whatever its size: `flash`, as its last stroke lands; `dark`, its edges while it howls and while it is in its cloud.
static var _dark: GradientTexture2D = null


static func glow(c: CanvasItem, flash: float, dark: float) -> void:
	var V: Vector2 = c.get_viewport_rect().size
	c.draw_set_transform_matrix(c.get_global_transform_with_canvas().affine_inverse())
	if dark > 0.003:
		if _dark == null:
			var g := Gradient.new()
			g.offsets = PackedFloat32Array([0.0, 0.42, 1.0])
			g.colors = PackedColorArray([Color("#0c0a1e00"), Color("#0c0a1e00"), Color("#0c0a1e")])
			_dark = GradientTexture2D.new()
			_dark.gradient = g
			_dark.fill = GradientTexture2D.FILL_RADIAL
			_dark.fill_from = Vector2(0.5, 0.5)
			_dark.fill_to = Vector2(1.0, 0.5)
			_dark.width = 256
			_dark.height = 256
		var r := Vector2(V.x * 0.72, V.x * 0.5)
		c.draw_texture_rect(_dark, Rect2(V / 2.0 - r, r * 2.0), false, Color(1, 1, 1, dark * 0.6))
	if flash > 0.003:
		c.draw_rect(Rect2(Vector2.ZERO, V).grow(60.0), Color(0.95, 0.94, 1.0, flash * 0.8))
	c.draw_set_transform_matrix(Transform2D())
