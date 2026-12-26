## THE GREY THAT GOES UP OUT OF THE PRINCE'S COLLAR (his end: prince_fight_hall.gd `midnight`; his drawn page, row MIDNIGHT): one tall torn column, narrow where it leaves him, broad and
## in rags at its head, a light side and a dark one; then it leaves the collar and goes up whole, thinning from its tail. One small square, a shader, no picture and no memory.
extends Node2D

const LONG := 4.6
const WIDE := 330.0
const HIGH := 400.0
static var _shader: Shader
var t := 0.0
## (how high over its place on the floor it begins)
var lift := 0.0
var _mat: ShaderMaterial


func _ready() -> void:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = """
shader_type canvas_item;
render_mode unshaded;
uniform float t = 0.0;
varying vec2 p;
const vec3 GREY[7] = vec3[7](vec3(0.20, 0.18, 0.30), vec3(0.29, 0.27, 0.40), vec3(0.38, 0.36, 0.49), vec3(0.48, 0.46, 0.58), vec3(0.59, 0.57, 0.67), vec3(0.72, 0.70, 0.78), vec3(0.87, 0.86, 0.91));
void vertex() { p = VERTEX; }
float h(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 q) { vec2 i = floor(q); vec2 f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
// (lobes of three sizes that turn over as they rise)
float heap(vec2 q) {
	vec2 up = vec2(0.0, t * 78.0);
	vec2 w = vec2(vn((q + up * 0.8) / 34.0), vn((q + up * 0.8) / 34.0 + 9.0)) * 26.0;
	return 0.58 * vn((q + up + w) / vec2(44.0, 50.0)) + 0.30 * vn((q + up * 1.12 - w * 0.6) / vec2(20.0, 23.0) + 4.0) + 0.12 * vn((q + up * 1.25) / vec2(8.0, 9.0) + 8.0);
}
void fragment() {
	vec2 q = floor(p / 2.0) * 2.0 + 1.0;
	float up = -q.y;
	float head = 372.0 * (1.0 - exp(-2.1 * t));
	float tail = max(0.0, t - 1.2) * 150.0;
	float x = q.x - (13.0 * sin(up * 0.017 - t * 1.4) + 6.0 * sin(up * 0.041 - t * 2.3)) * clamp(up / 120.0, 0.0, 1.0);
	float wide = 10.0 + 92.0 * pow(clamp(up / 300.0, 0.0, 1.0), 0.66);
	float n = heap(q);
	float in_ = 1.0 - pow(abs(x) / wide, 2.0);
	// (its head tears into rags; its tail thins; all of it goes at last)
	float d = in_ * 0.9 + (n - 0.50) * (1.6 + 2.6 * clamp(up / 300.0, 0.0, 1.0)) - smoothstep(head - 90.0, head + 14.0, up) * 2.2 - max(0.0, up - head) * 0.05 - (1.0 - smoothstep(tail - 10.0, tail + 90.0, up)) * (tail > 0.0 ? 1.6 : 0.0) - smoothstep(2.2, 4.3, t) * 1.7;
	if (d < 0.0 || up < 0.0) discard;
	float side = heap(q + vec2(-9.0, -11.0));
	float lit = 1.7 + (n - side) * 6.4 - x / wide * 1.2 + min(d, 1.2) * 1.9 + 0.5 * (up / 330.0);
	COLOR = vec4(GREY[clamp(int(floor(lit + 0.5)), 0, 6)], d < 0.13 ? 0.32 : d < 0.34 ? 0.68 : 0.95);
}
"""
	_mat = ShaderMaterial.new()
	_mat.shader = _shader
	var q := Polygon2D.new()
	q.polygon = PackedVector2Array([Vector2(-WIDE / 2, -HIGH), Vector2(WIDE / 2, -HIGH), Vector2(WIDE / 2, 0), Vector2(-WIDE / 2, 0)])
	q.material = _mat
	q.position = Vector2(0, -lift)
	add_child(q)


func _process(dt: float) -> void:
	t += dt
	_mat.set_shader_parameter("t", t)
	if t > LONG:
		queue_free()
