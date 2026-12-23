## WHERE THE FOREMAN IS ABOUT TO STRIKE, shown on the ground in his own trade: the place dark, its edge a saw's teeth in fresh dust, the dust running the way the blade
## will go, more of it as the blow comes near. What is drawn here is the place that strikes: foreman.gd asks `inside`.
##   ring  {c, r0, r1, a0, turn}: round `c` (tiles) from `r0` to `r1` tiles, from the plane's angle `a0` on by `turn` radians
##   lane  {c, a, r0, r1, half}: from `c` the way `a`, from `r0` to `r1`, `half` to either side; `back`: the dust runs home
extends Node2D

const Gear := preload("res://scripts/jungle/foreman_gear.gd")
const TILE := 45.2548
const LOOK := """
shader_type canvas_item;
uniform int kind = 0;
uniform float k = 0.0;
uniform float on = 1.0;
uniform float t = 0.0;
uniform float back = 1.0;
uniform vec4 q = vec4(0.0);
uniform float a0 = 0.0;
uniform float struck = 0.0;
varying vec2 v;
void vertex() { v = VERTEX; }
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void fragment() {
	vec2 s = floor(v / 2.0) * 2.0 + 1.0;
	vec2 p = vec2(s.x, s.y * 2.0);
	float run, e, len;
	if (kind == 0) {
		float r = length(p), a = atan(p.y, p.x);
		// (how far round from where the blade begins, the way it goes)
		float g = mod((a - a0) * sign(q.w), 6.2831853), w = abs(q.w);
		run = g * r;
		e = min(r - q.x, q.y - r);
		float ends = min(g, w - g) * r;
		if (w < 6.25) { if (g > w) e = -1.0; else e = min(e, ends); }
		len = w * r;
	} else {
		vec2 d = vec2(cos(a0), sin(a0));
		float x = dot(p, d), y = dot(p, vec2(-d.y, d.x));
		run = back > 0.0 ? x : q.y - x;
		e = min(min(x - q.x, q.y - x), q.z - abs(y));
		len = q.y - q.x;
	}
	// (its edge: a saw's teeth, looking in)
	float tooth = 11.0 * fract(run / 17.0);
	float f = e - tooth * 0.75;
	if (e < 0.0 || on <= 0.0) discard;
	float worn = n2(p / 13.0) * 0.6 + n2(p / 4.0) * 0.4;
	float dith = h2(floor(v / 2.0));
	vec3 dust = mix(vec3(1.0, 0.70, 0.36), vec3(1.0, 0.93, 0.66), step(0.55, worn));
	if (f < 0.0) {
		// (between the teeth: dust, bright, broken where the ground is rough)
		if (worn < 0.30 || dith > on) discard;
		COLOR = vec4(mix(dust, vec3(1.0, 0.36, 0.52), 0.25 + 0.5 * step(0.8, k)), 1.0);
	} else {
		float strip = n2(vec2((run - t * (90.0 + 260.0 * k)) / 46.0, e / 5.0 + 7.0)) ;
		float a = (0.30 + 0.24 * k) * on;
		vec3 c = vec3(0.22, 0.05, 0.17);
		if (strip > 0.93 - 0.10 * k && dith < 0.5 + 0.3 * k) { c = dust * vec3(1.0, 0.72, 0.62); a = 0.78 * on; }
		if (struck > 0.0) { c = mix(c, vec3(1.0, 0.62, 0.55), struck); a = mix(a, 0.75, struck); }
		COLOR = vec4(c, a);
	}
}
"""

var ground = null
var list: Array = []


## A mark of `kind`, for `long` seconds till the blow; it goes a moment after.
func put(kind: String, q: Dictionary, long: float) -> Dictionary:
	var n := Node2D.new()
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = LOOK
	n.material = m
	add_child(n)
	q = q.duplicate()
	q["kind"] = kind
	q["n"] = n
	q["t"] = 0.0
	q["long"] = long
	q["gone"] = -1.0
	list.append(q)
	n.draw.connect(func():
		var R: float = (float(q["r1"]) + 0.8) * TILE
		n.draw_rect(Rect2(-R, -R * 0.5, 2.0 * R, R), Color.WHITE))
	set_(q)
	return q


## (moved or turned: the line follows whoever it is for)
func set_(q: Dictionary) -> void:
	var n: Node2D = q["n"]
	var c := Gear.plane(q["c"])
	n.position = Vector2(c.x, c.y * 0.5)
	var m: ShaderMaterial = n.material
	if q["kind"] == "ring":
		m.set_shader_parameter("kind", 0)
		m.set_shader_parameter("q", Vector4(float(q["r0"]) * TILE, float(q["r1"]) * TILE, 0.0, q["turn"]))
		m.set_shader_parameter("a0", q["a0"])
	else:
		m.set_shader_parameter("kind", 1)
		m.set_shader_parameter("q", Vector4(float(q["r0"]) * TILE, float(q["r1"]) * TILE, float(q["half"]) * TILE, 0.0))
		m.set_shader_parameter("a0", q["a"])
		m.set_shader_parameter("back", -1.0 if q.get("back", false) else 1.0)
	n.queue_redraw()


static func inside(q: Dictionary, w: Vector2) -> bool:
	var p := (Gear.plane(w) - Gear.plane(q["c"])) / TILE
	if q["kind"] == "ring":
		var r := p.length()
		if r < float(q["r0"]) or r > float(q["r1"]):
			return false
		return absf(float(q["turn"])) > 6.25 or fposmod((p.angle() - float(q["a0"])) * signf(float(q["turn"])), TAU) <= absf(float(q["turn"]))
	var d := Vector2.from_angle(q["a"])
	var x := p.dot(d)
	return x > float(q["r0"]) and x < float(q["r1"]) and absf(p.dot(d.orthogonal())) < float(q["half"])


## The blow has fallen (or will not): it goes.
func off(q, struck := true) -> void:
	if q != null and not q.is_empty() and q["gone"] < 0.0:
		q["gone"] = 0.0
		q["hit"] = struck


func clear() -> void:
	for q in list:
		q["n"].queue_free()
	list.clear()


func _process(dt: float) -> void:
	for q in list:
		q["t"] += dt
		var m: ShaderMaterial = q["n"].material
		m.set_shader_parameter("t", q["t"])
		m.set_shader_parameter("k", clampf(q["t"] / maxf(0.05, q["long"]), 0.0, 1.0))
		var on := minf(1.0, q["t"] / 0.12)
		if q["gone"] >= 0.0:
			q["gone"] += dt
			on = 1.0 - q["gone"] / 0.28
			m.set_shader_parameter("struck", clampf(1.0 - q["gone"] / 0.1, 0.0, 1.0) if q.get("hit", false) else 0.0)
			if q["gone"] > 0.28:
				q["n"].queue_free()
		m.set_shader_parameter("on", clampf(on, 0.0, 1.0))
	list = list.filter(func(q): return q["gone"] <= 0.28)
