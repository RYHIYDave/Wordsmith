## THE SIDE BOSSES' ARRIVALS, WHAT THEIR SCENES ARE LAID WITH (boss_cines/stoker.gd, keyblade.gd, warchief.gd, mistwolf.gd to come):
## their pictures (assets/arrivals, baked by tools/bake_side_arrivals.ts) and the mist. A picture is hung from its own point (pics.json).
extends RefCounted

const DIR := "res://assets/arrivals"
static var _at := {}


static func tex(name: String) -> Texture2D:
	var p := "%s/%s.png" % [DIR, name]
	if ResourceLoader.exists(p):
		return load(p)
	return ImageTexture.create_from_image(Image.load_from_file(ProjectSettings.globalize_path(p)))


## A picture of its own, its point at `where`; `before`: sorted among what stands as if it stood so many world px nearer the eye.
static func put(layer: Node, name: String, where: Vector2, before := 0.0, big := 1.0) -> Sprite2D:
	if _at.is_empty():
		_at = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/pics.json"))
	var s := Sprite2D.new()
	s.texture = tex(name)
	s.centered = false
	s.scale = Vector2.ONE * big
	s.position = where + Vector2(0, before)
	s.offset = -Vector2(_at[name][0], _at[name][1]) - Vector2(0, before / big)
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	layer.add_child(s)
	return s


## THE MIST, KNEE HIGH: one flat sheet of it over the floor, its top `high` world px up, drawn in the game's own dots (two tones and
## every other dot), torn into banks that drift. THE WAKE: a trough in it, `wake` turns round `mid`, its lips thrown up, its head at `turn`.
## The sheet is laid twice: once over the floor, under who stands there; and again before each who stands in it (`foot`: from that
## height on the screen down, so that it hides them to the knee).
const MIST := """shader_type canvas_item;
render_mode unshaded;
uniform float high = 20.0;
uniform float foot = -1e9;
uniform float rag = 0.0;           // how torn the edge it is cut at (before a big thing)
uniform float clock = 0.0;
uniform float thick = 1.0;
uniform vec2 mid = vec2(0.0);
uniform vec2 rad = vec2(900.0, 640.0);
uniform vec4 wake = vec4(0.0);      // from radius, to radius (world px along x), turns, where its head is (turns)
uniform vec4 trail = vec4(0.0);     // the wake that comes straight: from, to where its head is now (world px)
uniform float lift = 0.0;           // how much of it is left, 1 to 0 (closed over)
uniform vec3 burst = vec3(0.0, 0.0, -1.0); // where something came up through it, seconds since
varying vec2 w;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p) { return n(p) * 0.5 + n(p * 2.1 + 7.0) * 0.3 + n(p * 4.3 + 3.0) * 0.2; }
float bayer(vec2 p) { ivec2 q = ivec2(mod(p, 4.0)); int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[q.y * 4 + q.x]) + 0.5) / 16.0; }
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
// (how far from the wake's line a point is, world px on the floor; how near its head)
vec2 path(vec2 f) {
	vec2 d = f - mid;
	d.y *= 2.0;
	float r = length(d);
	float a = atan(d.y, d.x) / TAU;
	float best = 1e6;
	float at = 0.0;
	for (int i = 0; i < 4; i++) {
		float back = fract(wake.w - a) + float(i);
		if (back > wake.z) { break; }
		// (its way: never a true round; closer in as it comes)
		float rr = mix(wake.y, wake.x, pow(back / wake.z, 0.8)) + (n(vec2(a * 9.0 + float(i) * 5.0, 3.0)) - 0.5) * 70.0;
		if (abs(r - rr) < abs(best)) { best = r - rr; at = 1.0 - back / wake.z; }
	}
	return vec2(best, at);
}
void fragment() {
	vec2 p = floor(w) + 0.5;
	if (p.y < foot - (fbm(p / vec2(46.0, 23.0)) - 0.4) * rag * 3.0) { discard; }
	vec2 f = p + vec2(0.0, high);
	vec2 q = (f - mid) / rad;
	float edge = 1.0 - smoothstep(0.55, 1.0, length(q) + (fbm(f / vec2(90.0, 45.0)) - 0.5) * 0.5);
	float b = fbm(vec2(f.x + clock * 14.0, f.y * 2.0) / 64.0);
	float d = edge * thick * (0.62 + b * 0.75);
	float tone = b * 1.15 + 0.12;
	if (wake.z > 0.0) {
		vec2 k = path(f);
		float wide = (7.0 + 24.0 * k.y * k.y) * (0.4 + 1.2 * n(f / 30.0));
		float s = k.x / wide;
		// (the trough: dark, the floor nearly bare in it; its two lips curled up, bright on top, shaded within)
		float tr = 1.0 - smoothstep(0.35, 1.0, abs(s) + (n(f / 9.0) - 0.5) * 0.5);
		float lp = smoothstep(0.75, 1.15, abs(s)) * (1.0 - smoothstep(1.1, 1.9, abs(s) + (n(f / 11.0) - 0.5) * 1.3)) * k.y;
		float on = smoothstep(0.1, 0.6, k.y);
		d = mix(d, d * (0.8 - 0.62 * smoothstep(0.55, 1.0, k.y)), tr * on);
		d += lp * on * 0.5;
		tone = mix(tone, 0.15, tr * on);
		tone += lp * on * 0.55;
	}
	if (lift > 0.0) {
		vec2 go = trail.zw - trail.xy;
		go.y *= 2.0;
		vec2 a = f - trail.zw;
		a.y *= 2.0;
		vec2 u = normalize(go + vec2(0.001, 0.0));
		float back = -dot(a, u);
		float off = abs(dot(a, vec2(-u.y, u.x))) + (n(f / 13.0) - 0.5) * 9.0;
		float len = length(go);
		if (back > -16.0 && back < len) {
			// (a furrow behind its head that falls in again further back; its two lips thrown off it, wider as they go)
			float old = clamp(back / 330.0, 0.0, 1.0);
			float wide = 13.0 + back * 0.2;
			float s = off / wide;
			float k = (1.0 - old) * lift;
			float tr = (1.0 - smoothstep(0.45, 0.95, s)) * k;
			float lp = smoothstep(0.7, 1.05, s) * (1.0 - smoothstep(1.15, 1.75, s)) * k;
			d = mix(d, d * 0.3, tr);
			tone = mix(tone, 0.2, tr) + lp * 0.6;
			d += lp * 0.7;
		}
	}
	if (burst.z >= 0.0) {
		vec2 a = f - burst.xy;
		a.y *= 2.0;
		float r = length(a) + (n(f / 15.0) - 0.5) * 26.0;
		float at = 44.0 + 210.0 * (1.0 - exp(-burst.z * 2.2));
		float k = exp(-burst.z * 1.7);
		float lp = (1.0 - smoothstep(8.0, 30.0, abs(r - at))) * k;
		float in_ = (1.0 - smoothstep(at - 26.0, at, r)) * k;
		d = mix(d, d * 0.45, in_) + lp * 0.6;
		tone = tone - in_ * 0.2 + lp * 0.55;
	}
	if (d < bayer(p) * 1.0) { discard; }
	tone += (bayer(p + 2.0) - 0.5) * 0.22;
	vec3 c = tone < 0.36 ? vec3(0.42, 0.41, 0.54) : tone < 0.56 ? vec3(0.59, 0.57, 0.70) : tone < 0.82 ? vec3(0.77, 0.76, 0.855) : vec3(0.93, 0.925, 0.97);
	COLOR = vec4(c, 1.0);
}"""
static var _mist: Shader


static func mist(layer: Node, mid: Vector2, y: float, box: Rect2) -> Polygon2D:
	if _mist == null:
		_mist = Shader.new()
		_mist.code = MIST
	var g := Polygon2D.new()
	g.position = Vector2(0, y)
	g.polygon = PackedVector2Array([box.position - g.position, Vector2(box.end.x, box.position.y) - g.position, box.end - g.position, Vector2(box.position.x, box.end.y) - g.position])
	var mt := ShaderMaterial.new()
	mt.shader = _mist
	mt.set_shader_parameter("mid", mid)
	g.material = mt
	layer.add_child(g)
	return g
