## THE RIFT, HOW IT LOOKS (its name in files only; players are shown none): a tear in the page the world is written on, another place
## showing through. How it plays: rift_play.gd. BEHIND ITS SWITCH, OFF (`--rift=1`).
##   THE SHIMMER (`Rip`): a hairline rip standing in the air, its edges curling like paper, the other place's cold light behind it.
##   THE TEAR (`tear`): the page ripped open in a circle, `R` tiles from its middle. Inside it the other place: its ground
##     (assets/rift/mere_ground.png, src/art/rift.ts), its trees and its falling snow; the rim torn paper: a white fibrous edge with
##     ink run along it, the page itself peeled back in flaps, letters come loose and blowing off.
##   THE RIM IS NEVER STILL: it runs outward where a letter lands in it (`surge`), its flaps roll in as it draws shut (`closing`), and
##     it shudders when it is nearly shut (`shudder`).
##   WHAT THE FLOOR STANDS THERE is hidden while the circle is over it, and shown again as it draws back past it.
## WHAT IT COSTS: one quad of ground, as big as the circle and its flaps (at 6.2 tiles 730 by 365 picture pixels), three or four looks
## into pictures for each of its pixels, one blend; one mesh of flaps (600 points) and one of snow (1,680 points, 420 flakes), each one
## draw, moved by their shaders. The letters and scraps are drawn by hand each frame, 34 at most. No light, no look back at the screen.
extends Node2D

static var RIFT := false

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/rift/"
## (tiles: it is never wider)
const MOST := 7.5
## (picture pixels to a tile's length stood upright)
const UP := 39.0
## THE PLACES' LOOKS (assets/rift/<place>_ground, _window, _stands, _chest .png, <place>.json): what stands about in each ([its picture,
## tiles from the middle]), what falls or blows there (`air`: which way it goes over the floor, tiles; how high it hangs, picture pixels;
## how quick; its size; near and far), how much of the place runs in over the torn edge (`spill`), how the air shakes over it (`heat`),
## what light it throws into a dark floor (`sun`), its edge's shade, its glow.
const LOOKS := {
	"mere": {
		"stands": [["pine0", -4.0, -3.2], ["pine1", -5.0, -1.1], ["pine2", -2.7, -4.3], ["ice2", 0.7, -4.6], ["ice1", -4.4, 2.3], ["ice0", 4.0, -2.9], ["ice2", 4.4, -2.5]],
		"air": {"wind": Vector2(1.1, -1.1), "high": 170.0, "fall": 1.0, "quick": 1.0, "long": 1.0, "near": Color(0.95, 0.97, 1.0), "far": Color(0.68, 0.75, 0.88)},
		"spill": 0.0, "heat": 0.0, "sun": 0.8, "glow": Color(0.62, 0.72, 1.0)},
	"dunes": {
		"stands": [["stone0", -3.4, -3.5], ["stone2", 0.9, -4.7], ["stone3", -4.9, 1.3], ["stone1", 4.5, -2.2]],
		"air": {"wind": Vector2(6.5, -1.6), "high": 60.0, "fall": 0.25, "quick": 2.6, "long": 5.0, "near": Color(1.0, 0.93, 0.72), "far": Color(0.85, 0.66, 0.42)},
		"spill": 1.0, "heat": 1.0, "sun": 1.0, "glow": Color(1.0, 0.86, 0.6)},
}
const FLAPS := 30
const FLAP_STEPS := 9
const FLAKES := 420

## The rim at angle `a`, tiles in or out of its radius: ragged, the same in the ground's shader and the flaps'.
const RIM_FN := """
uniform float R = 5.0;
uniform float tear_seed = 0.0;
uniform float shake = 0.0;
// (where it runs outward: each the way it lies, how wide, how far)
uniform vec4 surges[5];
float rim(float a) {
	vec2 u = vec2(cos(a), sin(a));
	float out_by = shake * sin(a * 9.0 + TIME * 47.0) * 0.16;
	for (int i = 0; i < 5; i++) {
		if (surges[i].w > 0.0) out_by += surges[i].w * smoothstep(surges[i].z, 1.0, dot(u, surges[i].xy));
	}
	return R + out_by + min(R * 0.12, 1.0) * (0.34 * sin(a * 5.0 + tear_seed) + 0.24 * sin(a * 11.0 + tear_seed * 2.3) + 0.15 * sin(a * 23.0 + tear_seed * 4.1));
}
"""
const GROUND_SHADER := "shader_type canvas_item;\n" + RIM_FN + """
uniform sampler2D place : filter_nearest, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform vec2 place_size = vec2(780.0, 390.0);
uniform float spill = 0.0;
uniform float heat = 0.0;
varying vec2 at;
void vertex() { VERTEX *= clamp((R + 2.3) / 9.4, 0.0, 1.0); at = VERTEX; }
void fragment() {
	vec2 p = floor(at) + 0.5;
	vec2 w = vec2(p.y / 16.0 + p.x / 32.0, p.y / 16.0 - p.x / 32.0) * 0.5;
	float d = length(w);
	float g1 = texture(grain, w * 0.11).r - 0.5;
	float g2 = texture(grain, w * 0.52 + 0.3).r - 0.5;
	float e = d - rim(atan(w.y, w.x)) + g2 * 0.42;
	float lip = 0.13 + max(0.0, g1) * 0.9;
	vec4 c = vec4(0.0);
	if (e < 0.0) {
		// (the air shaking over hot ground)
		vec2 hp = p + heat * vec2(floor(1.6 * sin(p.y * 0.11 + TIME * 4.0) + 0.5), 0.0);
		c = texture(place, hp / place_size + 0.5);
		// (the page lies over the other place: its edge's shade on the ice, deeper under the side the light comes from)
		vec2 q = w + vec2(-0.16, -0.62);
		float over = length(q) - rim(atan(q.y, q.x)) + g2 * 0.42;
		float shade = max(smoothstep(-0.35, 0.05, over) * 0.62, smoothstep(-0.5, 0.0, e) * 0.35);
		c.rgb *= 1.0 - floor(shade * 5.0 + 0.5) / 5.0;
		// (its own cold light, strongest at its middle)
		c.rgb *= 1.0 + 0.35 * smoothstep(1.0, 0.0, d / R);
	} else if (e < lip) {
		// (the torn edge: the page's own thickness, white fibres)
		float f = texture(grain, vec2(atan(w.y, w.x) * 5.0, d * 0.35)).r;
		float t = e / lip;
		c = vec4(mix(vec3(0.70, 0.69, 0.70), vec3(0.97, 0.95, 0.90), step(0.22, t + (f - 0.5) * 0.5)), 1.0);
		if (f > 0.66 && t > 0.3) c.rgb = vec3(0.82, 0.80, 0.77);
	} else {
		// (ink run along the edge and bled into the page, then the shade of the flaps on it)
		float bleed = 0.05 + max(0.0, g1 + g2 * 0.9) * 1.7;
		float o = e - lip;
		if (o < bleed) c = vec4(0.055, 0.05, 0.085, o < bleed * 0.6 ? 0.94 : 0.62);
		else c = vec4(0.05, 0.02, 0.06, 0.42 * floor(4.0 * smoothstep(1.25, 0.0, o) + 0.5) / 4.0);
	}
	if (spill > 0.0 && e > -0.12) {
		// (the place running out over the torn edge: sand in tongues, crawling)
		float a = atan(w.y, w.x);
		float tongue = texture(grain, vec2(a * 1.9, d * 0.10 - TIME * 0.035)).r;
		float far = (tongue - 0.47) * 6.5;
		if (e < far) {
			float line = texture(grain, vec2(a * 7.0, d * 0.5 - TIME * 0.16)).r;
			c = vec4(mix(vec3(0.70, 0.47, 0.36), vec3(0.93, 0.78, 0.51), step(0.44, line + 0.25 * (1.0 - e / max(far, 0.01)))), 1.0);
			if (far - e < 0.05) c.rgb = vec3(0.45, 0.32, 0.41);
		}
	}
	COLOR = c;
}
"""
## A FLAP: a strip of the page torn loose at the rim, stood up from it and rolled back outward. Its points: VERTEX (its angle, how far
## along it 0 to 1), UV (across it -1 to 1, its length in tiles), COLOR (its own number, how wide, how far rolled).
const FLAP_SHADER := "shader_type canvas_item;\n" + RIM_FN + """
uniform sampler2D grain : filter_linear, repeat_enable;
uniform float flutter = 0.0;
uniform float closing = 0.0;
varying vec3 n;
varying vec3 k;
varying float own;
void vertex() {
	float a = VERTEX.x;
	float s = VERTEX.y;
	float size = clamp(R / 5.0, 0.55, 1.15);
	float len = UV.y * size;
	own = COLOR.r;
	float wide = (0.42 + 0.60 * COLOR.g) * size;
	// (nearer the eye they are laid further over, their white side up)
	float near = clamp((cos(a) + sin(a)) * 0.9, 0.0, 1.0);
	float from = 1.25 + 0.45 * COLOR.b + 0.75 * near;
	float roll = 1.7 + 1.9 * COLOR.b + closing * (1.1 + 0.5 * sin(TIME * 5.0 + own * 60.0)) + 0.14 * sin(TIME * (3.0 + own * 4.0) + own * 40.0) * flutter;
	// (the way it goes: 0 toward the middle, a quarter turn straight up, a half turn outward; summed along it)
	float th = from + roll * s;
	float inw = len * (sin(th) - sin(from)) / roll;
	float high = len * (cos(from) - cos(th)) / roll;
	vec2 r = vec2(cos(a), sin(a));
	vec2 t = vec2(-r.y, r.x);
	float half_w = wide * (0.10 + 0.90 * pow(1.0 - s, 0.42)) * (1.0 + 0.2 * sin(s * 17.0 + own * 30.0));
	vec2 w = r * (rim(a) + 0.06 - inw) + t * (UV.x * half_w + 0.3 * (own - 0.5) * s * len);
	VERTEX = vec2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0 - max(high, 0.0) * 39.0);
	// (the way its underside, the white, faces)
	n = vec3(-r * sin(th), -cos(th));
	k = vec3(s, UV.x, len);
}
void fragment() {
	float g = texture(grain, vec2(k.x * k.z * 0.4 + own * 7.0, k.y * 0.24 + own)).r;
	if (abs(k.y) > 0.97 - 0.5 * max(0.0, g - 0.5) * (1.0 + k.x) || k.x > 0.93 + 0.2 * (g - 0.5)) discard;
	vec3 view = normalize(vec3(0.61, 0.61, 0.5));
	vec3 nn = normalize(n);
	bool white = dot(nn, view) > 0.0;
	float l = dot(white ? nn : -nn, normalize(vec3(-0.75, 0.05, 0.66))) * 0.5 + 0.5;
	l = floor((l + (g - 0.5) * 0.10) * 5.0 + 0.5) / 5.0;
	vec3 c;
	if (white) {
		c = mix(vec3(0.47, 0.46, 0.53), vec3(1.0, 0.98, 0.93), clamp(l * 1.25, 0.0, 1.0));
		// (lines of writing, come through from the other side)
		float row = fract(k.x * k.z * 5.2);
		float word = texture(grain, vec2(k.y * 0.9 + own * 3.0, floor(k.x * k.z * 5.2) * 0.37 + own)).r;
		if (row > 0.36 && row < 0.62 && word > 0.46 && abs(k.y) < 0.72 && k.x > 0.06) c = mix(c, vec3(0.09, 0.08, 0.13), 0.80);
	} else {
		c = mix(vec3(0.42, 0.33, 0.30), vec3(0.90, 0.76, 0.58), l);
	}
	if (abs(k.y) > 0.86) c *= 0.62;
	COLOR = vec4(c, 1.0);
}
"""
## THE SNOW: each flake VERTEX (where in the circle, tiles), UV (its corner), COLOR (its own numbers).
const SNOW_SHADER := "shader_type canvas_item;\n" + RIM_FN + """
uniform vec2 wind = vec2(1.1, -1.1);
uniform float high_most = 170.0;
uniform float falls = 1.0;
uniform float quick = 1.0;
uniform float long = 1.0;
uniform vec3 near_tint : source_color;
uniform vec3 far_tint : source_color;
varying vec4 tint;
void vertex() {
	vec2 w = VERTEX;
	float fall = fract(COLOR.r + TIME * quick * (0.16 + 0.22 * COLOR.g));
	float high = mix(COLOR.b, 1.0 - fall, falls) * high_most;
	w += wind * (fall - 0.5) + 0.1 * vec2(sin(TIME * 2.0 + COLOR.b * 40.0), cos(TIME * 1.7 + COLOR.b * 30.0));
	float size = COLOR.g > 0.93 ? 4.0 : (COLOR.g > 0.5 ? 3.0 : 2.0);
	bool in_it = length(w) < rim(atan(w.y, w.x)) - 0.25;
	vec2 p = vec2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0 - high);
	VERTEX = floor(p) + (in_it ? UV * vec2(size * long, size) : vec2(0.0));
	tint = vec4(COLOR.g > 0.5 ? near_tint : far_tint, smoothstep(0.0, 0.12, fall) * (1.0 - (1.0 - falls) * smoothstep(0.85, 1.0, fall)));
}
void fragment() { COLOR = tint; }
"""
static var _shaders := {}
static var _grain: Texture2D = null

var main
var world := Vector2.ZERO
var R := 5.0:
	set(v):
		R = clampf(v, 0.0, MOST)
		_sized()
var seed_n := 1.0
## Which of LOOKS shows through.
var place := "mere"
var _mats: Array = []
var _ground: Polygon2D
var _flaps: MeshInstance2D
var _snow: MeshInstance2D
var _letters: Letters
var _stood: Array = []
## (what the floor's look stands on each tile within reach: tile -> [its nodes]; those hidden now, each with whether it was seen)
var _on_tile := {}
var _hid := {}
var _surges: Array = []
var _hid_at := -1.0


static func shader(name: String, code: String) -> ShaderMaterial:
	if not _shaders.has(name):
		var s := Shader.new()
		s.code = code
		_shaders[name] = s
	var m := ShaderMaterial.new()
	m.shader = _shaders[name]
	return m


## A small picture of noise that meets itself at its edges (made once).
static func grain() -> Texture2D:
	if _grain == null:
		var n := FastNoiseLite.new()
		n.seed = 7
		n.frequency = 0.045
		n.fractal_octaves = 3
		_grain = ImageTexture.create_from_image(n.get_seamless_image(128, 128))
	return _grain


## The circle torn open at `at`, `r` tiles from its middle, on the floor `M` has laid.
func tear(M, at: Vector2, r: float) -> void:
	main = M
	world = at
	position = Iso.to_screen(at.x, at.y)
	seed_n = fposmod(at.x * 1.7 + at.y * 2.9, TAU)
	M._place.add_child(self)
	M._place.move_child(self, M._perils.get_index())
	_ground = Polygon2D.new()
	var half := 9.4 * sqrt(2.0) * Vector2(32, 16)
	_ground.polygon = PackedVector2Array([-half, Vector2(half.x, -half.y), half, Vector2(-half.x, half.y)])
	var gm := shader("ground", GROUND_SHADER)
	gm.set_shader_parameter("place", load(DIR + place + "_ground.png"))
	var L: Dictionary = LOOKS[place]
	gm.set_shader_parameter("spill", L["spill"])
	gm.set_shader_parameter("heat", L["heat"])
	gm.set_shader_parameter("grain", grain())
	_ground.material = gm
	add_child(_ground)
	_flaps = MeshInstance2D.new()
	_flaps.mesh = _flap_mesh()
	var fm := shader("flap", FLAP_SHADER)
	fm.set_shader_parameter("grain", grain())
	fm.set_shader_parameter("flutter", 1.0)
	_flaps.material = fm
	add_child(_flaps)
	_snow = MeshInstance2D.new()
	_snow.mesh = _snow_mesh()
	var sm := shader("snow", SNOW_SHADER)
	for q in [["wind", "wind"], ["high_most", "high"], ["falls", "fall"], ["quick", "quick"], ["long", "long"], ["near_tint", "near"], ["far_tint", "far"]]:
		sm.set_shader_parameter(q[0], L["air"][q[1]])
	_snow.material = sm
	_snow.z_index = 48
	add_child(_snow)
	# (their points are the shaders' to place: always drawn while the circle may be seen)
	var all := Rect2(-half - Vector2(80, 260), half * 2.0 + Vector2(160, 340))
	for n in [_flaps, _snow]:
		RenderingServer.canvas_item_set_custom_rect(n.get_canvas_item(), true, all)
	_letters = Letters.new()
	_letters.rift = self
	_letters.z_index = 47
	add_child(_letters)
	_mats = [gm, fm, _snow.material]
	for m in _mats:
		m.set_shader_parameter("tear_seed", seed_n)
	_stand_things()
	R = r


func _exit_tree() -> void:
	for s in _stood:
		if is_instance_valid(s[0]):
			s[0].queue_free()
	_stood = []
	R = 0.0
	_hide_in()


func _sized() -> void:
	for m in _mats:
		m.set_shader_parameter("R", R)
	for s in _stood:
		if is_instance_valid(s[0]):
			s[0].visible = float(s[1]) < R - 0.75
	if absf(R - _hid_at) > 0.1:
		_hide_in()


func _process(dt: float) -> void:
	# (its own light, thrown into a dark floor: look.gd spot, a hole in the dark as wide as the circle)
	if main != null and is_instance_valid(main) and main.look != null and R > 0.3:
		var c := position / 2.0
		for q in [1.75, 1.25]:
			main.look.spot(c, R * 22.6 * q, LOOKS[place]["sun"])
	if _surges.is_empty():
		return
	for g in _surges:
		g["t"] += dt
	_surges = _surges.filter(func(g): return g["t"] < 0.75)
	var out: Array = []
	for g in _surges:
		var k: float = g["t"] / 0.75
		# (it breaks out where the letter lands, and runs along the rim both ways as it dies down)
		out.append(Vector4(cos(g["a"]), sin(g["a"]), lerpf(0.992, 0.80, sqrt(k)), g["by"] * minf(1.0, k * 7.0) * (1.0 - k) * (1.0 - k)))
	while out.size() < 5:
		out.append(Vector4.ZERO)
	for m in _mats:
		m.set_shader_parameter("surges", out)


## The rim runs outward from where it lies at angle `a`, `by` tiles at first.
func surge(a: float, by: float) -> void:
	if _surges.size() >= 5:
		_surges.pop_front()
	_surges.append({"a": a, "t": 0.0, "by": by})


## How hard it is drawing shut (0 to 1: its flaps rolled in), and how it shudders (0 to 1).
func strain(closing: float, shudder: float) -> void:
	_mats[1].set_shader_parameter("closing", closing)
	for m in _mats:
		m.set_shader_parameter("shake", shudder)


## What the floor's own look stands within the circle hidden; what it no longer covers shown again.
func _hide_in() -> void:
	_hid_at = R
	if main == null or not is_instance_valid(main) or main.look == null or not is_instance_valid(main.look):
		return
	if _on_tile.is_empty():
		var near := {}
		var reach := MOST + 0.4
		for y in range(floori(world.y - reach), ceili(world.y + reach)):
			for x in range(floori(world.x - reach), ceili(world.x + reach)):
				near[y * int(main.map.w) + x] = true
		_on_tile = main.look.stands_on(near)
		_on_tile[-1] = []
	for t in _on_tile:
		var at := Vector2(int(t) % int(main.map.w) + 0.5, floorf(float(t) / main.map.w) + 0.5)
		var inside: bool = R > 0.0 and at.distance_to(world) < R + 0.4
		if inside == _hid.has(t):
			continue
		if inside:
			_hid[t] = true
		else:
			_hid.erase(t)
		for n in _on_tile[t]:
			if is_instance_valid(n):
				if inside:
					n.set_meta("rift_was", n.visible or n.get_meta("fog", false))
					n.set_meta("hid", true)
					n.visible = false
				else:
					n.set_meta("hid", false)
					n.visible = bool(n.get_meta("rift_was", true)) and not n.get_meta("fog", false) and not n.get_meta("blank", false)


func rim_at(a: float) -> float:
	return R + minf(R * 0.12, 1.0) * (0.34 * sin(a * 5.0 + seed_n) + 0.24 * sin(a * 11.0 + seed_n * 2.3) + 0.15 * sin(a * 23.0 + seed_n * 4.1))


## What stands about in the other place, at its far side. Seen only while the circle reaches them.
func _stand_things() -> void:
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + place + ".json"))
	var tex: Texture2D = load(DIR + place + "_stands.png")
	for q in LOOKS[place]["stands"]:
		var b: Array = J["stands"][q[0]]
		var s := Sprite2D.new()
		s.texture = tex
		s.region_enabled = true
		s.region_rect = Rect2(b[0], b[1], b[2], b[3])
		s.centered = false
		s.offset = -Vector2(b[4], b[5])
		s.position = Iso.to_screen(world.x + q[1], world.y + q[2])
		main._monsters.stands.add_child(s)
		_stood.append([s, Vector2(q[1], q[2]).length()])


func _flap_mesh() -> ArrayMesh:
	var rng := RandomNumberGenerator.new()
	rng.seed = 41
	var list: Array = []
	for i in FLAPS:
		var a := (i + rng.randf_range(-0.3, 0.3)) * TAU / FLAPS
		list.append([a, rng.randf(), rng.randf(), rng.randf(), rng.randf_range(1.0, 2.5)])
	list.sort_custom(func(p, q): return cos(p[0]) + sin(p[0]) < cos(q[0]) + sin(q[0]))
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var col := PackedColorArray()
	var ix := PackedInt32Array()
	for f in list:
		var base := v.size()
		for k in FLAP_STEPS + 1:
			for side in [-1.0, 1.0]:
				v.append(Vector2(f[0], float(k) / FLAP_STEPS))
				uv.append(Vector2(side, f[4]))
				col.append(Color(f[1], f[2], f[3]))
		# (laid back to front: at the far side from its tip in, at the near side from its foot out)
		var far: bool = cos(f[0]) + sin(f[0]) < 0.0
		for j in FLAP_STEPS:
			var o: int = base + (FLAP_STEPS - 1 - j if far else j) * 2
			ix.append_array([o, o + 1, o + 2, o + 1, o + 3, o + 2])
	return _mesh(v, uv, col, ix)


func _snow_mesh() -> ArrayMesh:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var col := PackedColorArray()
	var ix := PackedInt32Array()
	for i in FLAKES:
		var at := Vector2.from_angle(rng.randf() * TAU) * MOST * sqrt(rng.randf())
		var c := Color(rng.randf(), rng.randf(), rng.randf())
		var o := v.size()
		for q in [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]:
			v.append(at)
			uv.append(q)
			col.append(c)
		ix.append_array([o, o + 1, o + 2, o, o + 2, o + 3])
	return _mesh(v, uv, col, ix)


static func _mesh(v: PackedVector2Array, uv: PackedVector2Array, col: PackedColorArray, ix: PackedInt32Array) -> ArrayMesh:
	var A := []
	A.resize(Mesh.ARRAY_MAX)
	A[Mesh.ARRAY_VERTEX] = v
	A[Mesh.ARRAY_TEX_UV] = uv
	A[Mesh.ARRAY_COLOR] = col
	A[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A)
	return m


## LETTERS COME LOOSE FROM THE RIM, and scraps of the page with them, blowing off up the wind.
class Letters extends Node2D:
	const N := 34
	const PixelFont := preload("res://scripts/pixel_font.gd")
	var rift
	var t := 0.0

	func _process(dt: float) -> void:
		t += dt
		queue_redraw()

	func _draw() -> void:
		for i in int(clampf(N * rift.R / 5.0, 8.0, N)):
			var own := fposmod(i * 0.61803, 1.0)
			var k := fposmod(t * (0.22 + 0.16 * own) + i * 0.377, 1.0)
			var a: float = i * TAU / N + own
			var r: float = rift.rim_at(a) + 0.2 + k * (1.0 + 1.6 * own)
			var p := Iso.to_screen(cos(a) * r, sin(a) * r) + Vector2(26.0 * k * k, -k * (46.0 + 70.0 * own))
			var turn := sin(t * (2.0 + own * 3.0) + i) * 0.9
			var fade := minf(1.0, (1.0 - k) * 3.0) * minf(1.0, k * 8.0)
			if i % 3 == 0:
				# (a scrap of the page, turning over)
				var w := 5.0 + 6.0 * own
				var flat := absf(cos(t * 3.0 + i * 2.0)) * 0.8 + 0.2
				draw_set_transform(p, turn, Vector2(1.0, flat))
				draw_colored_polygon(PackedVector2Array([Vector2(-w, -w * 0.6), Vector2(w * 0.7, -w), Vector2(w, w * 0.5), Vector2(-w * 0.4, w)]), Color(0.96, 0.94, 0.89, fade))
				draw_rect(Rect2(-w * 0.5, -1.5, w, 2.0), Color(0.09, 0.08, 0.13, fade * 0.8))
			else:
				draw_set_transform(p, turn, Vector2(2, 2))
				PixelFont.draw(self, char(65 + (i * 7) % 26), -3.0, -4.0, Color(0.06, 0.05, 0.09, fade), {"scale": 1 if own < 0.7 else 2, "shadow": Color(0.96, 0.94, 0.89, fade * 0.8)})
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## THE TEAR STANDING IN THE AIR: `tall` picture pixels from its foot to its top, `wide` at its widest, its foot `off` above the floor.
## Small, it is the shimmer; torn wide, what lets the guardian through.
class Rip extends Node2D:
	const STEPS := 22
	const PAPER := [Color("#fffcf4"), Color("#e6e2da"), Color("#aaa6aa"), Color("#6e6a78")]
	const INK := Color("#0e0c16")
	var tall := 124.0
	var wide := 17.0
	var off := 10.0
	var curl := 21.0
	var glow := 0.8
	var t := 0.0
	var _win: Texture2D
	var _halo: Node2D

	var place := "mere"

	func _ready() -> void:
		_win = load("res://assets/rift/%s_window.png" % place)
		texture_repeat = CanvasItem.TEXTURE_REPEAT_DISABLED
		_halo = Node2D.new()
		_halo.show_behind_parent = true
		_halo.material = preload("res://scripts/figure_glow.gd").added()
		_halo.draw.connect(_draw_halo)
		add_child(_halo)

	func _process(dt: float) -> void:
		t += dt
		queue_redraw()
		_halo.queue_redraw()

	func _n(i: int, j: int) -> float:
		return fposmod(sin(i * 12.9898 + j * 78.233) * 43758.5453, 1.0)

	## Its two edges at step `i` from its top.
	func _edge(i: int) -> Array:
		var u := float(i) / STEPS
		var y := -off - tall * (1.0 - u)
		var mid := (sin(u * 9.0) * 0.05 + sin(u * 23.0 + 1.0) * 0.022) * tall * (1.0 - 0.5 * u)
		var w := wide * 0.5 * pow(sin(PI * clampf(u * 0.94 + 0.03, 0.0, 1.0)), 0.8)
		w *= 1.0 + 0.05 * sin(t * 2.2 + u * 5.0)
		if i == 0 or i == STEPS:
			w = 0.0
		return [Vector2(mid - w - (_n(i, 1) - 0.5) * minf(w, maxf(9.0, wide * 0.13)), y), Vector2(mid + w + (_n(i, 2) - 0.5) * minf(w, maxf(9.0, wide * 0.13)), y + 1.0)]

	func _draw() -> void:
		var L: Array = []
		var Q: Array = []
		for i in STEPS + 1:
			var e := _edge(i)
			L.append(e[0])
			Q.append(e[1])
		for i in STEPS:
			var pts := PackedVector2Array([L[i], Q[i], Q[i + 1], L[i + 1]])
			var uv := PackedVector2Array()
			for p in pts:
				uv.append(Vector2(0.5 + p.x / 256.0, clampf(0.667 + (p.y + off + tall * 0.34) / 384.0, 0.0, 1.0)))
			var w := Color(1.32, 1.3, 1.36) if place == "mere" else Color.WHITE
			draw_primitive(pts, PackedColorArray([w, w, w, w]), uv, _win)
		# (its edges: the page peeled back from the rip each way, rolled: lit along the roll, dark where it turns under)
		for side in 2:
			var way := -1.0 if side == 0 else 1.0
			var E: Array = L if side == 0 else Q
			for i in STEPS:
				var a: Vector2 = E[i]
				var b: Vector2 = E[i + 1]
				var ka := _roll(i, side)
				var kb := _roll(i + 1, side)
				var cut := [0.0, 0.16, 0.55, 0.82, 1.0]
				var tone: Array = [PAPER[2], PAPER[0], PAPER[1], PAPER[3]] if side == 1 else [PAPER[1], PAPER[0], PAPER[0], PAPER[2]]
				for j in 4:
					var pa0 := a + Vector2(way * ka * cut[j], -ka * 0.35 * cut[j])
					var pa1 := a + Vector2(way * ka * cut[j + 1], -ka * 0.35 * cut[j + 1])
					var pb0 := b + Vector2(way * kb * cut[j], -kb * 0.35 * cut[j])
					var pb1 := b + Vector2(way * kb * cut[j + 1], -kb * 0.35 * cut[j + 1])
					_quad(pa0, pa1, pb1, pb0, tone[j])
				draw_line(a, b, INK, 2.0)
				draw_line(a + Vector2(way * ka, -ka * 0.35), b + Vector2(way * kb, -kb * 0.35), INK, 2.0)
				# (writing on it)
				for row in (3 if ka > 24.0 else 1):
					if ka < 9.0 or _n(i * 3 + row, 41 + side) < 0.25:
						continue
					var c := a.lerp(b, (row + 0.5) / (3.0 if ka > 24.0 else 1.0)) + Vector2(way * ka * 0.24, -ka * 0.084)
					var long := ka * (0.22 + 0.3 * _n(i * 5 + row, 43 + side))
					draw_line(c, c + Vector2(way * long, -long * 0.35), Color(INK, 0.8), 2.0)

		# (it runs on, a hair's width, past each end; letters and snow come out of it)
		var top: Vector2 = L[0]
		draw_polyline(PackedVector2Array([top, top + Vector2(5, -9), top + Vector2(1, -16), top + Vector2(6, -27)]), INK, 2.0)
		draw_polyline(PackedVector2Array([L[STEPS], Vector2(L[STEPS].x - 4, -off * 0.5), Vector2(L[STEPS].x + 1, 0)]), INK, 2.0)
		for i in 26:
			var own := _n(i, 31)
			var k := fposmod(t * (0.16 + 0.2 * own) + i * 0.377, 1.0)
			var way := -1.0 if i % 2 == 0 else 1.0
			var p := Vector2(way * (wide * 0.3 + k * (30.0 + 0.45 * tall * own)) + 14.0 * k, -off - tall * (0.2 + 0.6 * _n(i, 37)) + (k * k * 60.0 if i % 4 != 0 else -k * 50.0))
			var fade := minf(1.0, (1.0 - k) * 3.0) * minf(1.0, k * 8.0)
			if i % 4 == 0:
				draw_set_transform(p, sin(t * 2.0 + i) * 0.8, Vector2(2, 2))
				preload("res://scripts/pixel_font.gd").draw(self, char(65 + (i * 5) % 26), -3.0, -4.0, Color(INK, fade), {"shadow": Color(PAPER[0], fade * 0.8)})
				draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			else:
				draw_rect(Rect2(p.floor(), Vector2(3, 3) if own > 0.4 else Vector2(2, 2)), Color(LOOKS[place]["air"]["near"], fade))

	func _quad(a: Vector2, b: Vector2, c: Vector2, d: Vector2, col: Color) -> void:
		draw_primitive(PackedVector2Array([a, b, c, d]), PackedColorArray([col, col, col, col]), PackedVector2Array())

	## How far the page is rolled back at step `i`: in torn tongues, none at its two ends.
	func _roll(i: int, side: int) -> float:
		var u := float(i) / STEPS
		return curl * sin(PI * u) * (0.45 + 0.9 * _n(i / 2, 5 + side) + 0.35 * _n(i, 9 + side)) * (1.0 + 0.08 * sin(t * 3.0 + i))

	func _draw_halo() -> void:
		var tex: Texture2D = preload("res://scripts/figure_glow.gd").tex()
		var c := Color(LOOKS[place]["glow"], glow * (0.85 + 0.15 * sin(t * 2.6)))
		var size := Vector2(wide + tall * 1.1 + 40.0, tall * 1.6 + 40.0)
		_halo.draw_texture_rect(tex, Rect2(Vector2(0, -off - tall * 0.5) - size / 2.0, size), false, c)
		# (and on the floor under it)
		_halo.draw_texture_rect(tex, Rect2(-size.x * 0.6, -size.x * 0.3, size.x * 1.2, size.x * 0.6), false, Color(c, c.a * 0.7))
