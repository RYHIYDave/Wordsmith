## (the ground of ws_anew_kit.gd: its colours, shaders, pictures and sums)
## WHAT THE WARPED WORDSMITH'S ANEW WORDS ARE DRAWN WITH (ws_anew_paint.gd): pictures of things (assets/act3/ws_look.png, tools/wsboss_look_bake.ts), the heroes' own fire
## (ws_fire.png: art/attacks-anew, one byte a dot, which tone), and what has no picture at all: smoke, soaked floor, light, wind and beams by shader, cracks, bolts and sparks as pieces.
## Everything in the canvas's own units (two to a game pixel, a dot of his picture): Iso.to_screen.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const FIRE := [Color("#4c0c1a"), Color("#9c2212"), Color("#e65c14"), Color("#ffa834"), Color("#ffeeb4")]
const FROST := [Color("#142860"), Color("#2854a0"), Color("#5496dc"), Color("#a0d6f8"), Color("#ecfaff")]
const BOLT := [Color("#3c2878"), Color("#7a5ad0"), Color("#f0b41e"), Color("#ffe850"), Color("#ffffe4")]
const ROT := [Color("#0e220a"), Color("#285410"), Color("#68a81c"), Color("#b0e23c"), Color("#f0ffbe")]
const RED := [Color("#3c0814"), Color("#7c1226"), Color("#d82c34"), Color("#ff8268"), Color("#ffecd6")]
const PINK := [Color("#3c0822"), Color("#78143c"), Color("#c82864"), Color("#ff6ea0"), Color("#ffd6e6")]
const STONE := [Color("#1e1a28"), Color("#342e40"), Color("#544c62"), Color("#7e748c"), Color("#beb4c8")]
const OF := {"fire": FIRE, "frost": FROST, "lightning": BOLT, "poison": ROT, "power": RED}
## (what a word throws on the floor, as light)
const LIGHT := {"fire": Color(1.0, 0.56, 0.2), "frost": Color(0.42, 0.68, 1.0), "lightning": Color(0.72, 0.62, 1.0), "poison": Color(0.5, 0.85, 0.2), "power": Color(1.0, 0.3, 0.26), "pink": Color(1.0, 0.35, 0.6)}

const NOISE := """
float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p) { vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(p), h(p + vec2(1.0, 0.0)), f.x), mix(h(p + vec2(0.0, 1.0)), h(p + vec2(1.0, 1.0)), f.x), f.y); }
varying vec2 at;
varying float sd;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; sd = h(MODEL_MATRIX[3].xy) * 37.0; }
"""
const CODE := {
	# light on the stones: five torn steps, added; its colour the modulate's, its strength the alpha
	"light": "render_mode blend_add;" + NOISE + """
void fragment() { vec2 q = (UV - 0.5) * 2.0; float d = length(q) + 0.15 * (h(at / vec2(6.0, 3.0)) - 0.5) + 0.12 * (h(at / vec2(17.0, 7.0)) - 0.5); float e = floor((1.0 - d) * 5.4); if (e < 1.0) discard;
	vec3 c = COLOR.rgb; COLOR = vec4(mix(c * c, c, e / 5.0) * (0.1 + 0.115 * e) * COLOR.a, 1.0); }""",
	# the floor's stones turned: three torn steps of one colour; the alpha says how far
	"soak": NOISE + """
void fragment() { float d = length((UV - 0.5) * 2.0); float f = (1.25 - d) * COLOR.a * 1.25 + 0.34 * (0.65 * h(at / vec2(6.0, 3.0)) + 0.35 * n(at / vec2(30.0, 14.0)) - 0.5); float g = clamp(floor(f * 3.6), 0.0, 3.0); if (g < 1.0 || d > 1.0) discard;
	COLOR = vec4(COLOR.rgb * (0.4 + 0.2 * g), 0.2 + 0.14 * g); }""",
	# smoke in torn heaps, four tones; the alpha how thick
	"smoke": NOISE + """
void fragment() { vec2 q = (UV - 0.5) * 2.0; vec2 p = at + vec2(sd * 40.0, sd * 13.0); float v = 0.6 * n(p / vec2(44.0, 25.0) + vec2(0.0, TIME * 0.9)) + 0.28 * n(p / vec2(18.0, 11.0) + vec2(0.0, TIME * 1.6)) + 0.12 * n(p / vec2(8.0, 5.0) + vec2(0.0, TIME * 2.4));
	float f = (1.1 - length(q)) * 1.1 * COLOR.a + (v - 0.5) * 1.15 - (1.0 - COLOR.a) * 0.35; float t = clamp(floor(f * 4.2), 0.0, 4.0); if (t < 1.0 || length(q) > 1.0) discard;
	vec3 c = COLOR.rgb; COLOR = vec4(t < 2.0 ? c * 0.3 : t < 3.0 ? c * 0.52 : t < 4.0 ? c * 0.78 : c, t < 2.0 ? 0.6 : t < 3.0 ? 0.78 : 0.9); }""",
	# a wind that goes round, torn along its own way, nothing in its eye (UV.x of the modulate's red: which half: 0 behind, 1 before)
	"gale": """uniform float eye = 0.22;
uniform vec4 c1 : source_color; uniform vec4 c2 : source_color; uniform vec4 c3 : source_color; uniform vec4 c4 : source_color;""" + NOISE + """
void fragment() { vec2 q = (UV - 0.5) * 2.0; float r = length(q), a = atan(q.y, q.x) / 6.2831853 + 0.5; if ((COLOR.r > 0.5) != (q.y > 0.0) || r > 1.0) discard; float s = a + 0.42 * log(max(r, 0.03)) + TIME * 0.55; float v = 0.0;
	for (int i = 0; i < 3; i++) { float fa = i == 0 ? 8.0 : i == 1 ? 18.0 : 42.0, fr = i == 0 ? 26.0 : i == 1 ? 54.0 : 90.0, amp = i == 0 ? 0.55 : i == 1 ? 0.3 : 0.15; float z = fract(s) * fa; vec2 g = vec2(z, r * fr); vec2 f = fract(g); f = f * f * (3.0 - 2.0 * f); float x0 = floor(z), x1 = mod(x0 + 1.0, fa), y0 = floor(g.y);
		v += amp * mix(mix(h(vec2(x0, y0)), h(vec2(x1, y0)), f.x), mix(h(vec2(x0, y0 + 1.0)), h(vec2(x1, y0 + 1.0)), f.x), f.y); }
	float k = clamp((r - eye) / 0.09, 0.0, 1.0) * clamp((1.0 - r) / 0.14, 0.0, 1.0) * COLOR.a; float t = clamp(floor((v - 0.45) * 13.0 * k), 0.0, 4.0); if (t < 1.0) discard;
	COLOR = t < 2.0 ? vec4(c1.rgb, 0.45) : t < 3.0 ? vec4(c2.rgb, 0.64) : t < 4.0 ? vec4(c3.rgb, 0.8) : vec4(c4.rgb, 0.92); }""",
	# a jet from its root (UV.x 0) outward: white at the root, torn at its end
	"jet": """uniform vec4 c1 : source_color; uniform vec4 c2 : source_color; uniform vec4 c3 : source_color; uniform vec4 c4 : source_color; uniform vec4 c5 : source_color; uniform float long = 400.0;""" + NOISE + """
void fragment() { float u = UV.x, b = (UV.y - 0.5) * 2.0; vec2 p = vec2(u * long, UV.y * 30.0); float v = 0.6 * n(vec2(p.x / 24.0 - TIME * 16.0, p.y / 7.0)) + 0.4 * n(vec2(p.x / 9.0 - TIME * 26.0, p.y / 3.0)); float w = (0.35 + 0.65 * min(1.0, u * 5.0)) * (1.0 - 0.35 * u); float f = 1.0 - abs(b + 0.35 * (n(vec2(p.x / 40.0 - TIME * 9.0, 3.0)) - 0.5)) / w - 0.75 * v * (0.35 + u); if (f < 0.0 || COLOR.a < u) discard;
	float t = f * 1.5 + 0.35 - 0.45 * u; COLOR = vec4(t > 1.05 ? c5.rgb : t > 0.78 ? c4.rgb : t > 0.5 ? c3.rgb : t > 0.24 ? c2.rgb : c1.rgb, 1.0); }""",
	# the heroes' fire: a tone a dot, its row of eight colours
	"flame": """uniform vec4 row[8] : source_color;
void fragment() { int t = int(texture(TEXTURE, UV).r * 255.0 / 24.9 + 0.5); if (t < 1) discard; COLOR = vec4(row[t - 1].rgb, COLOR.a); }""",
	# a flat shadow of a picture
	"dark": "void fragment() { COLOR = vec4(0.02, 0.01, 0.05, COLOR.a * step(0.4, texture(TEXTURE, UV).a)); }",
}
const BLAZE := ["#fffbe6", "#ffe98a", "#ffc23a", "#ff8a1e", "#e84a14", "#96221a", "#2c1a26", "#d8481a"]
const FOUL := ["#fcffd8", "#e8f88a", "#c6e63e", "#94c626", "#5a8e18", "#2e5a10", "#16201a", "#74a01c"]

static var _mats := {}
static var _tex: Texture2D = null
static var _pics := {}
static var _ftex: Texture2D = null
static var _fire := {}
static var _white: Texture2D = null


static func mat(name: String) -> ShaderMaterial:
	if not _mats.has(name):
		var base: String = name.get_slice("_", 0)
		var m := ShaderMaterial.new()
		m.shader = _mats[base].shader if _mats.has(base) else Shader.new()
		if not _mats.has(base):
			m.shader.code = "shader_type canvas_item;\n" + CODE[base]
		match name:
			"flame", "flame_foul":
				var r: Array = (BLAZE if name == "flame" else FOUL).map(func(c): var q := Color(c); return Vector4(q.r, q.g, q.b, 1.0))
				m.set_shader_parameter("row", r)
			"jet_fire", "jet_frost":
				var L: Array = FIRE if name == "jet_fire" else FROST
				for i in 5:
					m.set_shader_parameter("c%d" % (i + 1), L[i])
			"gale_frost", "gale_pink":
				var L: Array = [Color("#346e74"), Color("#68aaa0"), Color("#b0e2c8"), Color("#f0fff4")] if name == "gale_frost" else PINK.slice(1)
				for i in 4:
					m.set_shader_parameter("c%d" % (i + 1), L[i])
				m.set_shader_parameter("eye", 0.225 if name == "gale_frost" else 0.05)
		_mats[name] = m
	return _mats[name]


static func tex() -> Texture2D:
	if _tex == null:
		_tex = load("res://assets/act3/ws_look.png")
		_pics = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act3/ws_look.json"))
		_ftex = load("res://assets/act3/ws_fire.png")
		_fire = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act3/ws_fire.json"))
		var im := Image.create(64, 64, false, Image.FORMAT_RGBA8)
		im.fill(Color.WHITE)
		_white = ImageTexture.create_from_image(im)
	return _tex


static func pic(name: String, i := 0) -> Array:
	tex()
	var L: Array = _pics[name]
	return L[clampi(i, 0, L.size() - 1)]


static func at(q: Vector2) -> Vector2:
	return Iso.to_screen(q.x, q.y)


static func hh(a: float, b: float) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)


static func c01(v: float) -> float:
	return clampf(v, 0.0, 1.0)


## The points of a crack from `o` along `way` (canvas; the floor's slant kept), `long`, jagged; the same for the same seed.
static func split(o: Vector2, way: float, long: float, seed: float, jag := 0.55) -> PackedVector2Array:
	var q := PackedVector2Array([o])
	for i in maxi(2, roundi(long / 15.0)):
		var a := way + (hh(i, seed) - 0.5) * 2.0 * jag
		q.append(q[-1] + Vector2(cos(a), sin(a) * 0.5) * 15.0)
	return q


## A crack over the floor from one of its points toward another (tiles), jagged.
static func rift(a: Vector2, b: Vector2, seed: float, jag := 0.16) -> PackedVector2Array:
	var n := maxi(2, roundi(a.distance_to(b) / 0.42))
	var side := (b - a).orthogonal().normalized()
	var q := PackedVector2Array()
	for i in n + 1:
		q.append(at(a.lerp(b, float(i) / n) + side * (hh(i, seed) - 0.5) * 2.0 * jag * (0.0 if i == 0 else 1.0)))
	return q


## Cracks out of one point all round: made once and kept with the mark.
static func star(p: Dictionary, key: String, o: Vector2, n: int, r0: float, long: float, seed: float) -> Array:
	var K: Dictionary = p.get_or_add("cuts", {})
	if not K.has(key):
		var L: Array = []
		for i in n:
			var a := TAU * i / n + 0.3 + 0.5 * hh(i, seed)
			L.append(split(o + Vector2(cos(a) * r0, sin(a) * r0 * 0.5), a, long * (0.65 + 0.7 * hh(i, seed + 3.0)), seed * 10.0 + i))
			if i % 2 == 0:
				var m: PackedVector2Array = L[-1]
				L.append(split(m[m.size() / 2], a + (0.8 if i % 4 == 0 else -0.8), long * 0.3, seed + i + 50.0))
		K[key] = L
	return K[key]
