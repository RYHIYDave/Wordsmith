## WHAT LIES ON THE STONES OF THE DJINN'S SQUARE (djinn_fight.gd): where his next blow comes down, and THE WATER of the bazaar's jars.
## Places in the picture's dots; the ground lies back, so a dot down counts for 1.9 across (DEEP).
extends RefCounted

const DEEP := 1.9
const DIR := "res://assets/djinn/"

## WHERE A BLOW COMES DOWN: the stones crack and glow from under, brighter till it lands (0 a round of it, 1 a lane); 2 the shadow of
## the stall in the air.
const OMEN := """
shader_type canvas_item;
uniform sampler2D tones : filter_nearest;
uniform sampler2D boil : filter_nearest, repeat_enable;
uniform int kind = 0;
uniform vec2 at;
uniform vec2 way = vec2(1.0, 0.0);
uniform float r = 100.0;
uniform float far = 0.0;
uniform float u = 0.0;
uniform float t = 0.0;
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = floor(world);
	vec2 o = q + 0.5 - at;
	o.y *= 1.9;
	float n = texture(boil, q / 128.0).r;
	float m = texture(boil, (q * vec2(1.0, 1.9) * 0.5 + vec2(17.0, 40.0)) / 128.0).r;
	float d;
	if (kind == 1) {
		float along = dot(o, way);
		float side = abs(dot(o, vec2(-way.y, way.x)));
		d = side / r;
		if (along < 0.0) { d = max(d, 1.0 - along / r); }
		if (along > far * min(1.0, u * 1.8)) { d = 9.0; }
	} else if (kind == 2) {
		d = max(max(abs(o.x) * 1.05, abs(o.y) * 1.2), (abs(o.x) + abs(o.y)) * 0.8) / (r * (0.35 + 0.65 * u));
	} else {
		d = length(o) / r;
	}
	d += (n - 0.5) * 0.36;
	COLOR = vec4(0.0);
	if (d < 1.0) {
		if (kind == 2) {
			float a = d < 0.72 ? 0.62 : (fract((q.x + q.y) * 0.5) < 0.5 ? 0.5 : 0.24);
			COLOR = vec4(0.10, 0.03, 0.16, a * (0.55 + 0.45 * u));
		} else {
			// (cracks: where the lumps of the noise are half way up)
			float crack = abs(m - 0.5) + abs(n - 0.5) * 0.12;
			float hot = u * (1.15 - 0.45 * d) + 0.06 * sin(t * 24.0 + m * 9.0);
			if (crack < 0.02 + 0.075 * hot) {
				float heat = clamp(floor(5.0 + 10.0 * hot - crack * 45.0), 5.0, 15.0);
				COLOR = vec4(texelFetch(tones, ivec2(int(4.0 + heat * 8.0), 0), 0).rgb, 1.0);
			} else {
				COLOR = vec4(0.86, 0.12, 0.42, floor((0.16 + 0.42 * u * (1.0 - 0.4 * d)) * 8.0) / 8.0);
			}
		}
	}
}
"""
## THE WATER: it runs out one way over the stones, low and fast, with the evening's sky and the fires lying in it; it dries in patches.
const WATER := """
shader_type canvas_item;
uniform sampler2D boil : filter_nearest, repeat_enable;
uniform vec2 at;
uniform vec2 way;
uniform float wide = 0.9;
uniform float reach = 340.0;
uniform float t = 0.0;
uniform vec4 fires[10];
uniform float hue[10];
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float lumps(vec2 p) { return texture(boil, p / 128.0).r; }
void fragment() {
	vec2 q = floor(world);
	vec2 o = q + 0.5 - at;
	o.y *= 1.9;
	float l = length(o);
	float a = atan(o.y * way.x - o.x * way.y, dot(o, way));
	float n = lumps(vec2(a * 70.0 + 300.0, 20.0));
	float k = abs(a) / wide;
	float front = reach * (1.0 - exp(-t * 5.5));
	// (tongues of it run ahead; behind the jar a small pool)
	float edge = max(front * (1.0 - 0.42 * k * k + (n - 0.5) * 0.55) * (k < 1.35 ? 1.0 : 0.0), min(front, 26.0 + 14.0 * n));
	float dry = (t - 7.5) / 4.5;
	float gone = lumps(q * vec2(0.8, 1.5)) * 0.75 + l / reach * 0.25;
	COLOR = vec4(0.0);
	if (l < edge && gone > dry * 1.05) {
		float still = smoothstep(0.2, 1.4, t);
		vec3 c = vec3(0.13, 0.15, 0.36);
		float sky = lumps(vec2(q.x * 0.55 + floor(t * 3.0) * 0.5, q.y * 5.0 + floor(t * 5.0) * 0.3));
		if (sky > 0.62) { c = vec3(0.27, 0.27, 0.55); }
		if (sky > 0.74) { c = vec3(0.52, 0.47, 0.74); }
		for (int i = 0; i < 10; i++) {
			if (fires[i].w <= 0.05) { continue; }
			// (a fire lies in it under itself, broken into bars)
			vec2 f = q - fires[i].xy;
			float w = (10.0 + fires[i].z * 0.09) * min(1.6, fires[i].w) * (0.55 + 0.9 * sky);
			if (f.y > -30.0 && f.y < fires[i].z * 0.6 && abs(f.x + (sky - 0.5) * 24.0) < w * (1.0 - max(0.0, f.y) / (fires[i].z * 0.6))) {
				c = mix(c, hue[i] > 0.5 ? vec3(1.0, 0.45, 0.55) : vec3(1.0, 0.62, 0.28), sky > 0.5 ? 0.85 : 0.4);
			}
		}
		float deep = edge - l;
		// (broken dots of foam where it runs, none once it lies still)
		float dots = fract(sin(dot(floor(q / 2.0), vec2(12.9898, 78.233))) * 43758.5453);
		if (deep < 34.0 && dots < 0.42 * (1.0 - still) * (1.0 - deep / 40.0)) { c = vec3(0.72, 0.78, 0.95); }
		COLOR = vec4(c, deep < 5.0 || gone < dry * 1.05 + 0.03 ? 0.5 : 0.86);
	} else if (l < edge + 9.0 && gone > dry * 0.7) {
		// (the stones dark with wet)
		COLOR = vec4(0.07, 0.06, 0.2, 0.42);
	}
}
"""

static var _shaders := {}


static func _mat(code: String, boil: Texture2D) -> ShaderMaterial:
	if not _shaders.has(code):
		var s := Shader.new()
		s.code = code
		_shaders[code] = s
	var m := ShaderMaterial.new()
	m.shader = _shaders[code]
	m.set_shader_parameter("boil", boil)
	return m


class Flat:
	extends Node2D
	var box := Rect2()

	func _draw() -> void:
		draw_rect(box, Color.WHITE)


## Is a place inside a blow's ground? `more`: so many dots outside it still count.
static func inside(q: Dictionary, p: Vector2, more := 0.0) -> bool:
	var o: Vector2 = (p - q["at"]) * Vector2(1, DEEP)
	if q["kind"] == 1:
		var along := o.dot(q["way"])
		return along > -q["r"] - more and along < q["far"] + more and absf(o.dot((q["way"] as Vector2).orthogonal())) < q["r"] + more
	return o.length() < q["r"] + more


## A blow told on the ground: `last` seconds till it lands.
class Omen:
	extends Flat
	var q := {}
	var t := 0.0
	var last := 1.0
	var over := 0.0

	func _init(kind: int, at: Vector2, r: float, secs: float, boil: Texture2D, way := Vector2(1, 0), far := 0.0) -> void:
		last = secs
		q = {"kind": kind, "at": at, "r": r, "way": way, "far": far, "left": secs, "age": 0.0}
		material = load("res://scripts/djinn_ground.gd")._mat(OMEN, boil)
		material.set_shader_parameter("tones", load(DIR + "tones.png"))
		material.set_shader_parameter("kind", kind)
		_lay()

	func _lay() -> void:
		var R: float = q["r"] * 1.25
		box = Rect2(q["at"] - Vector2(R, R / DEEP), Vector2(R, R / DEEP) * 2.0)
		if q["kind"] == 1:
			var e: Vector2 = q["at"] + q["way"] * float(q["far"]) / Vector2(1, DEEP)
			box = box.merge(Rect2(e - Vector2(R, R / DEEP), Vector2(R, R / DEEP) * 2.0))
		for k in ["at", "r", "way", "far"]:
			material.set_shader_parameter(k, q[k])
		queue_redraw()

	func move_to(p: Vector2) -> void:
		q["at"] = p.round()
		_lay()

	func _process(dt: float) -> void:
		t += dt
		q["age"] += dt
		q["left"] = last - t
		var u := clampf(t / last, 0.0, 1.0)
		material.set_shader_parameter("u", maxf(0.0, u - maxf(0.0, t - last) * 7.0))
		material.set_shader_parameter("t", t)
		if t > last + 0.15:
			queue_free()


## The water of one jar, run out: it puts out what it comes to (`reached(blaze)`), and lies 12 s.
class Water:
	extends Flat
	const REACH := 350.0
	const WIDE := 0.95
	var t := 0.0
	var at := Vector2.ZERO
	var way := Vector2(1, 0)
	var town

	func _init(p: Vector2, w: Vector2, boil: Texture2D, oasis) -> void:
		at = p
		way = w
		town = oasis
		material = load("res://scripts/djinn_ground.gd")._mat(WATER, boil)
		material.set_shader_parameter("at", at)
		material.set_shader_parameter("way", way)
		material.set_shader_parameter("wide", WIDE)
		material.set_shader_parameter("reach", REACH)
		box = Rect2(at - Vector2(REACH, REACH / DEEP) * 1.3, Vector2(REACH, REACH / DEEP) * 2.6)

	## How long till its front is at a place; INF if it never comes there.
	func when(p: Vector2) -> float:
		var o := (p - at) * Vector2(1, DEEP)
		var k := absf(way.angle_to(o)) / WIDE
		var far := REACH * (1.0 - 0.3 * k * k)
		if k > 1.1 or o.length() > far:
			return INF
		return -log(maxf(0.02, 1.0 - o.length() / (far * 1.02))) / 5.5

	func _process(dt: float) -> void:
		t += dt
		material.set_shader_parameter("t", t)
		if not town.lit.is_empty():
			for k in ["fires", "hue"]:
				material.set_shader_parameter(k, town.lit[0].get_shader_parameter(k))
		if t > 12.2:
			queue_free()
