## THE HIGH GRASS (the way to the Troll Chieftain, jungle/troll_way.gd): a meadow as high as a hero's chest, that he and every beast stands IN.
##   It is strips, one behind the other every ROW dots, sorted among the figures by their foot; what a strip shows, where it stands and how high is asked in the shader (way.solid `grass`,
##     `high`, `tone`, `sun`: src/art/troll_way_grass.ts), so that all of it is some ninety plain meshes of one material.
##   IT BENDS: `MARKS`, each a place, how far, how strong: out of the way of whoever walks there and lower round him, so that he is seen; where something has run it stands up again in a second.
##     And the wind goes over it in long waves, light on their backs.
##   Whoever wants the grass to tell of him calls `press(at, far, strong, lasts)`: `at` in tiles, `far` in dots.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const ROW := 10.0
const CELL := 16.0
const MOST := 40
const BLADES := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D strips : filter_nearest;
uniform sampler2D high : filter_linear;
uniform sampler2D tone : filter_linear;
uniform sampler2D sun : filter_linear;
uniform vec4 field;       // where it begins (tiles), how many dots of it to a tile over its size
uniform vec2 strip;       // a strip's length and height
uniform vec3 pal[18];
uniform vec4 marks[40];
uniform int many = 0;
uniform float t = 0.0;
varying vec2 at;
varying float row;
varying float own;
varying float lean;
varying float press;
varying float crest;
void vertex() {
	at = VERTEX;
	row = UV.y;
	own = UV.x;
	vec2 foot = vec2(VERTEX.x, UV.y);
	float l = 0.0;
	float p = 0.0;
	for (int i = 0; i < many; i++) {
		vec2 d = (foot - marks[i].xy) * vec2(1.0, 2.0);
		float r = length(d);
		float k = smoothstep(marks[i].z, marks[i].z * 0.25, r) * marks[i].w;
		l += d.x / (abs(d.x) + 9.0) * k * 26.0;
		p = max(p, k);
	}
	// (the wind: long fronts that come from the left and a little from behind, steep before, soft behind)
	float a = dot(foot, vec2(0.0098, 0.0125)) - t * 1.55 + 0.9 * sin(foot.y * 0.011 + t * 0.21);
	float w = 0.5 + 0.5 * sin(a + 0.55 * sin(a));
	float g = smoothstep(0.62, 0.98, w);
	lean = l + 2.0 + 12.0 * g + 1.6 * sin(t * 3.1 + foot.x * 0.05 + foot.y * 0.09);
	crest = g;
	press = p;
}
void fragment() {
	vec2 g = floor(at);
	float h = -g.y - 0.5;
	float q = h / strip.y;
	float x = floor(g.x - lean * q * (0.35 + 0.65 * q)) + 0.5;
	vec2 tile = vec2(x / 32.0 + row / 16.0, row / 16.0 - x / 32.0) * 0.5;
	vec2 uv = (tile - field.xy) * field.zw;
	float f = texture(high, uv).r;
	if (f < 0.12 || uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) { discard; }
	float up = floor(h / (f * (1.0 - 0.6 * press)));
	if (up >= strip.y) { discard; }
	float v = floor(texelFetch(strips, ivec2(int(mod(x + own * 97.0, strip.x)), int(mod(own, 6.0)) * int(strip.y) + int(strip.y) - 1 - int(up)), 0).r * 255.0 + 0.5);
	if (v < 0.5) { discard; }
	float straw = step(9.5, v);
	float s = v - 1.0 - 9.0 * straw;
	s += (texture(tone, uv).r - 0.5) * 5.0 + crest * (0.4 + 1.5 * q) - 0.4;
	s = texture(sun, uv).r > 0.5 ? s : min(s - 2.2, 3.4);
	COLOR = vec4(pal[int(clamp(floor(s + 0.5), 0.0, 8.0) + 9.0 * straw)], 1.0);
}
"""

var hero = null
var monsters = null
var _mat: ShaderMaterial
var _t := 0.0
var _pressed: Array = []   # [at (dots), far, strong, born, lasts]
var _field: Image
var _from := Vector2.ZERO
var _fine := 8.0
var _was := Vector2.INF
var _box := Rect2()


func lay(stands: Node2D, head: Dictionary, pic: Callable) -> void:
	var f: Dictionary = head["field"]
	_from = Vector2(f["x0"], f["y0"])
	_fine = float(f["F"])
	_field = pic.call("high")
	var many: int = head["strip"]["n"]
	var long: float = head["strip"]["w"]
	var up: float = head["strip"]["h"]
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = BLADES
	for k in ["tone", "sun"]:
		_mat.set_shader_parameter(k, ImageTexture.create_from_image(pic.call(k)))
	_mat.set_shader_parameter("high", ImageTexture.create_from_image(_field))
	_mat.set_shader_parameter("strips", ImageTexture.create_from_image(pic.call("grass")))
	_mat.set_shader_parameter("field", Vector4(_from.x, _from.y, 1.0 / float(f["w"]), 1.0 / float(f["h"])))
	_mat.set_shader_parameter("strip", Vector2(long, up))
	var pal := PackedVector3Array()
	for r in head["greens"]:
		for c in r:
			var q := Color("#" + str(c))
			pal.append(Vector3(q.r, q.g, q.b))
	_mat.set_shader_parameter("pal", pal)
	var w := float(f["w"])
	var h := float(f["h"])
	_box = Rect2(_from, Vector2(w, h))
	var y0 := (_from.x + _from.y) * Iso.HH
	var y1 := (_from.x + w + _from.y + h) * Iso.HH
	var n := 0
	var y := y0
	while y < y1:
		n += 1
		y += ROW
		var foot := roundf(y + (fposmod(n * 0.618, 1.0) - 0.5) * 4.0)
		_row(stands, foot, n, up, many)


## One strip: only where something stands on it, a little beyond at both ends (it leans).
func _row(stands: Node2D, foot: float, n: int, up: float, many: int) -> void:
	var x0 := (_from.x - _from.y - _box.size.y) * Iso.HW
	var x1 := (_from.x + _box.size.x - _from.y) * Iso.HW
	var on: Array = []
	var high: Array = []
	var x := floorf(x0 / CELL) * CELL
	while x < x1:
		var tall := maxf(stood(Iso.to_world(Vector2(x + 2.0, foot))), stood(Iso.to_world(Vector2(x + CELL - 2.0, foot))))
		high.append(tall)
		on.append(tall > 0.05)
		x += CELL
	var V := PackedVector2Array()
	var U := PackedVector2Array()
	var I := PackedInt32Array()
	var own := float((n * 7) % 60) + float(n % many) / 1.0 - float(((n * 7) % 60) % many)
	for i in on.size():
		if not range(maxi(0, i - 3), mini(on.size(), i + 4)).any(func(k): return on[k]):
			continue
		var a := floorf(x0 / CELL) * CELL + i * CELL
		var b := V.size()
		# (no higher than the grass about it stands: what is drawn for nothing is what costs a phone)
		var top: float = minf(1.0, high.slice(maxi(0, i - 3), mini(high.size(), i + 4)).max() + 0.06) * up
		V.append_array([Vector2(a, -top), Vector2(a + CELL, -top), Vector2(a + CELL, 0), Vector2(a, 0)])
		U.append_array([Vector2(own, foot), Vector2(own, foot), Vector2(own, foot), Vector2(own, foot)])
		I.append_array([b, b + 1, b + 2, b, b + 2, b + 3])
	if V.is_empty():
		return
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_TEX_UV] = U
	arr[Mesh.ARRAY_INDEX] = I
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr, [], {}, Mesh.ARRAY_FLAG_USE_2D_VERTICES)
	var m := MeshInstance2D.new()
	m.mesh = mesh
	m.material = _mat
	m.position = Vector2(0, foot)
	m.set_meta("anew", true)
	stands.add_child(m)


## How high the grass stands at a place (tiles): 0 none, 1 to a hero's chest.
func stood(p: Vector2) -> float:
	var q := ((p - _from) * _fine).floor()
	if q.x < 0.0 or q.y < 0.0 or q.x >= _field.get_width() or q.y >= _field.get_height():
		return 0.0
	return _field.get_pixel(int(q.x), int(q.y)).r


## Something has gone over it, or is going: it lies aside there and stands up again.
func press(at: Vector2, far := 40.0, strong := 1.0, lasts := 1.0) -> void:
	_pressed.append([Iso.to_screen(at.x, at.y), far, strong, _t, lasts])
	if _pressed.size() > MOST * 2:
		_pressed = _pressed.slice(-MOST)


func _process(dt: float) -> void:
	_t += dt
	if hero == null or not is_instance_valid(hero) or _mat == null or not _box.grow(16.0).has_point(hero.world):
		return
	var M := PackedVector4Array()
	var here: Vector2 = Iso.to_screen(hero.world.x, hero.world.y)
	M.append(Vector4(here.x, here.y + 4.0, 58.0, 0.92))
	if _was != Vector2.INF and hero.world.distance_to(_was) > 0.35 and stood(hero.world) > 0.05:
		press(hero.world, 40.0, 0.7, 0.9)
		_was = hero.world
	elif _was == Vector2.INF:
		_was = hero.world
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and _box.has_point(m.world) and M.size() < 16:
				var p: Vector2 = Iso.to_screen(m.world.x, m.world.y)
				M.append(Vector4(p.x, p.y + 2.0, 40.0, 0.7))
	_pressed = _pressed.filter(func(q): return _t - q[3] < q[4])
	for i in range(_pressed.size() - 1, -1, -1):
		if M.size() >= MOST:
			break
		var q: Array = _pressed[i]
		var u: float = (_t - q[3]) / q[4]
		M.append(Vector4(q[0].x, q[0].y, q[1], q[2] * (1.0 - u * u)))
	var n := M.size()
	while M.size() < MOST:
		M.append(Vector4.ZERO)
	_mat.set_shader_parameter("marks", M)
	_mat.set_shader_parameter("many", n)
	_mat.set_shader_parameter("t", fposmod(_t, 4000.0))
