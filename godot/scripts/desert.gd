## THE OPEN DUNES, the desert's first floor (src/art/dunes.ts painted it, tools/godot_dunes.ts baked it: assets/dunes/). Behind
## DESERT: off, nothing here is ever made (`--desert=1` for its pictures; main.gd _build, the place "dunes").
##   THE LAND HAS TRUE HEIGHT: `at` is the painter's own height field; floor_map.gd lift_at asks it, so whatever walks, falls or is
##     drawn on the floor rises and sinks with the dunes. No slope hides the ground behind it, so nobody is lost behind a dune.
##   THE LETTERS stand among the figures, each cut into slices by its stone's depth, so that a body goes behind, under and before them.
##   THE PRINTS: one MultiMesh of PRINTS marks, the oldest used again; the wind fills each in FILL seconds (its own shader).
##   THE BLOWING SAND: one MultiMesh of long thin strips set along the crests, drawn by a shader; nothing moved by the script.
##   THE LONG SHADOWS of whoever walks, over the lit sand only.
extends Node2D

## PICTURES FIRST: off until the yes.
static var DESERT := false

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/dunes/"
const PRINTS := 6000
const FILL := 40.0
## (a step along the shadows on the screen: the light goes along (0.965, -0.262), 25 degrees over the sand: art/dunes.ts SUN)
const CAST := Vector2(39.3, 11.2)

var hero = null
var monsters = null
var flats: Node2D
var stands: Node2D
var land := {}
var _h := PackedFloat32Array()
var _shade := PackedByteArray()
var _g := 4
var _w := 0
var _prints: MultiMesh
var _print_mat: ShaderMaterial
var _wind_mat: ShaderMaterial
var _next := 0
var _t := 1000.0
var _walkers := {}
var _casts: Node2D


func _init() -> void:
	land = JSON.parse_string(FileAccess.get_file_as_string(DIR + "land.json"))
	_g = int(land["hg"])
	_w = int(land["w"]) * _g + 1
	_h = FileAccess.get_file_as_bytes(DIR + "heights.bin").to_float32_array()
	_shade = FileAccess.get_file_as_bytes(DIR + "shade.bin")


## How high the sand is at (x, y), picture pixels.
func at(x: float, y: float) -> float:
	var rows := _h.size() / _w
	var fx := clampf(x * _g, 0.0, _w - 1.001)
	var fy := clampf(y * _g, 0.0, rows - 1.001)
	var i := int(fx)
	var j := int(fy)
	var u := fx - i
	var v := fy - j
	var o := j * _w + i
	return lerpf(lerpf(_h[o], _h[o + 1], u), lerpf(_h[o + _w], _h[o + _w + 1], u), v)


func shaded(x: float, y: float) -> bool:
	var o := clampi(roundi(y * _g), 0, _h.size() / _w - 1) * _w + clampi(roundi(x * _g), 0, _w - 1)
	return _shade[o] != 0


func on_screen(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0, at(p.x, p.y))


## Laid as the place is built: the sand under everything, the letters among what stands.
func lay(ground: Node2D) -> void:
	for k in land["pieces"]:
		var s := Sprite2D.new()
		s.texture = load(DIR + "ground_%s.png" % k)
		s.centered = false
		s.position = Vector2(land["pieces"][k]["x"], land["pieces"][k]["y"])
		ground.add_child(s)
	var sheet: Texture2D = load(DIR + "letters.png")
	for e in JSON.parse_string(FileAccess.get_file_as_string(DIR + "letters.json")):
		var s := Sprite2D.new()
		s.texture = sheet
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(e["sx"], e["sy"], e["w"], e["h"])
		s.position = Vector2(0, float(e["d"]) * Iso.HH)
		s.offset = Vector2(e["x"], float(e["y"]) - s.position.y)
		stands.add_child(s)
	_make_prints()
	_casts = Node2D.new()
	_casts.draw.connect(_draw_casts)
	flats.add_child(_casts)
	_make_wind()


func _quad(w: float, h: float) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = PackedVector2Array([Vector2(0, 0), Vector2(w, 0), Vector2(w, h), Vector2(0, h)])
	a[Mesh.ARRAY_TEX_UV] = PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)])
	a[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 0, 2, 3])
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return m


const PRINT_W := 36.0
const PRINT_H := 22.0
const PRINT_SHADER := """
shader_type canvas_item;
uniform float now = 0.0;
uniform float fill = 40.0;
varying flat vec4 what;
varying vec2 at;
void vertex() { what = INSTANCE_CUSTOM; at = VERTEX; }
float foot(vec2 p, vec2 dir, float size) {
	vec2 f = vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5;
	return length(vec2(dot(f, dir), dot(f, vec2(-dir.y, dir.x)) * 1.7)) / size;
}
void fragment() {
	float age = (now - what.x) / fill;
	if (age < 0.0 || age >= 1.0) discard;
	vec2 p = floor(at) + 0.5 - vec2(18.0, 11.0);
	vec2 dir = vec2(cos(what.z), sin(what.z));
	// (the wind fills it from its sunward side: it closes and pales)
	float size = what.y * (1.0 - 0.45 * age * age);
	float d = foot(p, dir, size);
	float up = foot(p + vec2(-2.0, -1.0), dir, size);
	float down = foot(p + vec2(-2.0, -1.0), dir, size);
	bool dark = what.w > 0.5;
	float left = 1.0 - floor(age * 5.0) / 5.0;
	if (d < 1.0) {
		vec3 deep = dark ? vec3(0.255, 0.192, 0.305) : vec3(0.549, 0.373, 0.408);
		vec3 mid = dark ? vec3(0.353, 0.267, 0.376) : vec3(0.69, 0.486, 0.361);
		COLOR = vec4(up > 1.0 ? deep : mid, 0.8 * left);
	} else if (down < 1.0) {
		COLOR = vec4(dark ? vec3(0.549, 0.373, 0.408) : vec3(0.965, 0.851, 0.6), 0.5 * left);
	} else discard;
}
"""


func _make_prints() -> void:
	_prints = MultiMesh.new()
	_prints.transform_format = MultiMesh.TRANSFORM_2D
	_prints.use_custom_data = true
	_prints.mesh = _quad(PRINT_W, PRINT_H)
	_prints.instance_count = PRINTS
	for i in PRINTS:
		_prints.set_instance_custom_data(i, Color(-1000, 0, 0, 0))
	_print_mat = ShaderMaterial.new()
	_print_mat.shader = Shader.new()
	_print_mat.shader.code = PRINT_SHADER
	_print_mat.set_shader_parameter("fill", FILL)
	var n := MultiMeshInstance2D.new()
	n.multimesh = _prints
	n.material = _print_mat
	flats.add_child(n)


## One print at `p`, made `ago` seconds ago by a foot `size` tiles long going along `way`.
func print_at(p: Vector2, way: Vector2, size: float, ago := 0.0) -> void:
	var s := on_screen(p) - Vector2(PRINT_W, PRINT_H) / 2.0
	_prints.set_instance_transform_2d(_next, Transform2D(0.0, s.round()))
	_prints.set_instance_custom_data(_next, Color(_t - ago, size, way.angle(), 1.0 if shaded(p.x, p.y) else 0.0))
	_next = (_next + 1) % PRINTS


## The prints of one `r` round who went from `a` to `b`, winding a little, there `ago` seconds ago.
func trail(a: Vector2, b: Vector2, r: float, ago := 0.0, wind := 0.6, seed := 0.0) -> void:
	var n := int(a.distance_to(b) / _stride(r))
	var side := (b - a).normalized().orthogonal()
	var was := a
	for i in n:
		var k := float(i) / maxi(1, n)
		var c := a.lerp(b, k) + side * wind * sin(k * 7.0 + seed * 2.3) * sin(k * PI)
		_foot(c, (c - was) if i > 0 else b - a, r, i, ago + (1.0 - k) * a.distance_to(b) / 3.0)
		was = c


func _stride(r: float) -> float:
	return 0.3 + r * 0.85


func _foot(c: Vector2, way: Vector2, r: float, i: int, ago := 0.0) -> void:
	var f := way.normalized()
	print_at(c + f.orthogonal() * r * (0.42 if i % 2 == 0 else -0.42), f, 0.035 + r * 0.27, ago)


func _process(dt: float) -> void:
	_t += dt
	_print_mat.set_shader_parameter("now", _t)
	_wind_mat.set_shader_parameter("now", fmod(_t, 512.0))
	if hero != null and is_instance_valid(hero):
		_walked(hero, 0.36)
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.kind != "vulture" and m.kind != "bat" and m.is_visible_in_tree():
				_walked(m, m.r)
	_casts.queue_redraw()
	_lift_loot()


## What lies dropped on the sand, at the sand's height there: its place among what stands is kept, only its picture is raised
## (loot.gd lays everything as if on a flat floor).
func _lift_loot() -> void:
	if monsters == null or monsters.loot == null:
		return
	for d in monsters.loot._drops:
		var n = d["node"]
		if not is_instance_valid(n):
			continue
		var up := roundf(at(d["at"].x, d["at"].y))
		var had: float = n.get_meta("up", 0.0)
		if up == had:
			continue
		n.set_meta("up", up)
		if n.get("anchor") != null:
			n.anchor.y += up - had
		for c in n.get_children():
			if c is Node2D and c != d.get("tag"):
				c.position.y -= up - had


func _walked(who, r: float) -> void:
	var id: int = who.get_instance_id()
	var w = _walkers.get(id)
	if w == null:
		_walkers[id] = [who.world, 0]
		return
	var d: Vector2 = who.world - w[0]
	if d.length() < _stride(r):
		return
	# (set down somewhere else: no step between)
	if d.length() < 2.5:
		_foot(who.world, d, r, w[1])
	w[0] = who.world
	w[1] += 1


func _draw_casts() -> void:
	var tex := _soft()
	if hero != null and is_instance_valid(hero) and hero.is_visible_in_tree():
		_cast(tex, hero.world, 0.36)
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.is_visible_in_tree() and m._sprite != null and m._sprite.visible:
				_cast(tex, m.world, m.r)
	_casts.draw_set_transform_matrix(Transform2D.IDENTITY)


func _cast(tex: Texture2D, p: Vector2, r: float) -> void:
	if shaded(p.x, p.y):
		return
	# (as long as its light is low, laid on the ground as it lies: short up a slope, long down one)
	var far := p + Vector2(0.965, -0.262) * (1.3 + r * 3.2)
	var a := on_screen(p)
	var b := on_screen(far)
	var way := b - a
	var wide := Vector2(-way.y, way.x).normalized() * r * 34.0
	wide.y *= 0.75
	_casts.draw_set_transform_matrix(Transform2D(way * 0.62, wide, a + way * 0.5))
	_casts.draw_texture_rect(tex, Rect2(-1, -1, 2, 2), false, Color(0.31, 0.215, 0.36, 0.72))


var _blot: GradientTexture2D


## A soft round of white, to be laid in the shade's own violet.
func _soft() -> Texture2D:
	if _blot == null:
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.45, 1.0])
		g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.8), Color(1, 1, 1, 0)])
		_blot = GradientTexture2D.new()
		_blot.gradient = g
		_blot.width = 64
		_blot.height = 64
		_blot.fill = GradientTexture2D.FILL_RADIAL
		_blot.fill_from = Vector2(0.5, 0.5)
		_blot.fill_to = Vector2(1.0, 0.5)
	return _blot


const WIND_W := 230.0
const WIND_H := 64.0
const WIND_SHADER := """
shader_type canvas_item;
uniform float now = 0.0;
varying flat vec4 what;
varying vec2 at;
void vertex() {
	what = INSTANCE_CUSTOM;
	VERTEX.y += VERTEX.x * 0.5;
	at = VERTEX;
}
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y);
}
void fragment() {
	vec2 p = floor(at);
	float k = p.x / 230.0;
	// (a gust takes one stretch of the crest and leaves the next: most of it is still at any moment)
	float gust = smoothstep(0.42, 0.72, vn(vec2(now * 0.35 + what.x * 9.0, what.z * 0.16 - now * 0.12)));
	// (thrown off the crest nearly level, bending down the wind, snaking a little as it goes)
	float v = p.y - floor(p.x * 0.5) - 26.0 + 20.0 * k * (1.0 - 0.6 * k) + 3.5 * sin(k * 7.0 - now * 3.0 + what.x * 6.3) * k;
	float wide = 1.5 + 10.0 * sqrt(k);
	float off = abs(v) / wide;
	if (off > 1.0) discard;
	// (its body: a veil of grains, thick at the crest, torn into threads, then single grains)
	float s = vn(vec2(p.x / 70.0 - now * 3.0 + what.x * 77.0, v / 4.0 + what.x * 13.0));
	float grain = r2(vec2(floor(p.x / 3.0 - now * 60.0), floor(v) + 91.0 * what.x));
	float have = (0.35 + 0.65 * s) * gust * what.y * (1.0 - 0.5 * off * off) * (1.0 - k * k) * (1.0 - 0.45 * k);
	if (have < 0.2 + 0.42 * grain) discard;
	COLOR = vec4(k < 0.3 ? vec3(0.965, 0.851, 0.6) : vec3(0.929, 0.776, 0.51), k < 0.3 ? 0.9 : (k < 0.6 ? 0.7 : 0.5));
}
"""


func _make_wind() -> void:
	var c: Array = land["crests"]
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_2D
	mm.use_custom_data = true
	mm.mesh = _quad(WIND_W, WIND_H)
	mm.instance_count = c.size()
	for i in c.size():
		var p := Iso.to_screen(c[i][0], c[i][1]) - Vector2(4, float(c[i][2]) + 26.0)
		mm.set_instance_transform_2d(i, Transform2D(0.0, p.round()))
		mm.set_instance_custom_data(i, Color(fmod(i * 0.618034, 1.0), 0.75 + 0.5 * float(c[i][3]), float(c[i][1]) + 40.0 * floorf(float(c[i][0]) / 17.0), 0))
	_wind_mat = ShaderMaterial.new()
	_wind_mat.shader = Shader.new()
	_wind_mat.shader.code = WIND_SHADER
	var n := MultiMeshInstance2D.new()
	n.multimesh = mm
	n.material = _wind_mat
	n.z_index = 1
	add_child(n)
