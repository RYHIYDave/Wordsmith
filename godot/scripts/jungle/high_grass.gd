## THE HIGH GRASS (the way to the Troll Chieftain, jungle/troll_way.gd): a meadow as high as a hero's chest, that he and every beast stands IN.
##   It is strips, one behind the other, sorted among the figures by their foot; what a strip shows, where it stands and how high is painted (way.solid `grass`, `high`, `tone`, `sun`:
##     src/art/troll_way_grass.ts); all of it is some forty plain meshes of one material.
##   IT BENDS: `MARKS`, each a place, how far, how strong: out of the way of whoever walks there and lower round him, so that he is seen; where something has run it stands up again in a second.
##     And the wind goes over it in long waves, light on their backs.
##   Whoever wants the grass to tell of him calls `press(at, far, strong, lasts)`: `at` in tiles, `far` in dots; `strong` below 0: it parts and is not trodden down.
##     A finback only parts it: what one sees of it is its sail.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const ROW := 10.0
const CELL := 16.0
const MOST := 40
## IT IS PUT TOGETHER ONCE, as the place is laid: two rows of it to a strip (`PAIR`), each strip's picture drawn upright, in numbers, into one sheet (GROWN); a frame only reads that and bends it (BLADES).
## (Every blade worked out afresh in every frame, five strips deep, cost twice what any other room does.)
const PAIR := 2
## (a dot's number: 0 nothing, else 1 + how light in quarters + 36 for straw + 72 in the shade)
const GROWN := """
shader_type canvas_item;
render_mode unshaded, blend_disabled;
uniform sampler2D strips : filter_nearest;
uniform sampler2D high : filter_linear;
uniform sampler2D tone : filter_linear;
uniform sampler2D sun : filter_linear;
uniform vec4 field;       // where it begins (tiles), how many dots of it to a tile over its size
uniform vec2 strip;       // a strip's length and height
uniform float row;        // the row's foot (the place's dots), which part of the strips' picture is its own
uniform float own;
uniform vec2 lies;        // where in the sheet it lies: how far it is moved aside, the line of its foot
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	float x = floor(at.x) + 0.5 - lies.x;
	float h = lies.y - floor(at.y) - 0.5;
	vec2 tile = vec2(x / 32.0 + row / 16.0, row / 16.0 - x / 32.0) * 0.5;
	vec2 uv = (tile - field.xy) * field.zw;
	float f = texture(high, uv).r;
	if (f < 0.12 || uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0 || h < 0.0) { discard; }
	float up = floor(h / f);
	if (up >= strip.y) { discard; }
	float v = floor(texelFetch(strips, ivec2(int(mod(x + own * 97.0, strip.x)), int(mod(own, 6.0)) * int(strip.y) + int(strip.y) - 1 - int(up)), 0).r * 255.0 + 0.5);
	if (v < 0.5) { discard; }
	float straw = step(9.5, v);
	float s = v - 1.0 - 9.0 * straw + (texture(tone, uv).r - 0.5) * 5.0 - 0.4;
	float dark = step(texture(sun, uv).r, 0.5);
	COLOR = vec4((1.0 + clamp(floor((s + 1.0) * 4.0 + 0.5), 0.0, 35.0) + 36.0 * straw + 72.0 * dark) / 255.0, 0.0, 0.0, 1.0);
}
"""
const BLADES := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D grown : filter_nearest;
uniform float tall;       // a strip's height
uniform vec3 pal[18];
uniform vec4 marks[40];
uniform int many = 0;
uniform float t = 0.0;
varying vec2 at;
varying vec2 sheet;
varying float lean;
varying float press;
varying float crest;
void vertex() {
	at = VERTEX;
	sheet = UV;
	vec2 foot = vec2(VERTEX.x, (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).y);
	float l = 0.0;
	float p = 0.0;
	for (int i = 0; i < many; i++) {
		vec2 d = (foot - marks[i].xy) * vec2(1.0, 2.0);
		float r = length(d);
		float k = smoothstep(marks[i].z, marks[i].z * 0.25, r) * abs(marks[i].w);
		l += d.x / (abs(d.x) + 9.0) * k * 26.0;
		// (one that parts it and does not tread it down is told below 0)
		p = max(p, marks[i].w > 0.0 ? k : 0.0);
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
	float h = -floor(at.y) - 0.5;
	float q = h / tall;
	// (sheet: where in it this strip's foot lies, straight under)
	float x = floor(at.x + sheet.x - lean * q * (0.35 + 0.65 * q));
	float up = floor(h / (1.0 - 0.6 * press));
	if (up >= tall) { discard; }
	float v = floor(texelFetch(grown, ivec2(int(x), int(sheet.y) - 1 - int(up)), 0).r * 255.0 + 0.5) - 1.0;
	if (v < 0.0) { discard; }
	float dark = step(71.5, v);
	v -= 72.0 * dark;
	float straw = step(35.5, v);
	float s = (v - 36.0 * straw) / 4.0 - 1.0 + crest * (0.4 + 1.5 * q);
	s = dark < 0.5 ? s : min(s - 2.2, 3.4);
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
	var up: float = head["strip"]["h"]
	var pal := PackedVector3Array()
	for r in head["greens"]:
		for c in r:
			var q := Color("#" + str(c))
			pal.append(Vector3(q.r, q.g, q.b))
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = BLADES
	_mat.set_shader_parameter("pal", pal)
	_box = Rect2(_from, Vector2(float(f["w"]), float(f["h"])))
	var how := {"field": Vector4(_from.x, _from.y, 1.0 / float(f["w"]), 1.0 / float(f["h"])), "strip": Vector2(head["strip"]["w"], up)}
	for k in ["tone", "sun", "high"]:
		how[k] = ImageTexture.create_from_image(_field if k == "high" else pic.call(k))
	how["strips"] = ImageTexture.create_from_image(pic.call("grass"))
	var y0 := (_from.x + _from.y) * Iso.HH
	var y1 := (_box.end.x + _box.end.y) * Iso.HH
	var rows: Array = []
	var y := y0
	while y < y1:
		var n := rows.size() + 1
		y += ROW
		rows.append([roundf(y + (fposmod(n * 0.618, 1.0) - 0.5) * 4.0), float((n * 7) % 60) + float(n % many) - float(((n * 7) % 60) % many)])
	# (the sheet, filled in shelves, as high as a strip is)
	var tall := up + ROW * PAIR + 4.0
	_mat.set_shader_parameter("tall", tall)
	var grow := Shader.new()
	grow.code = GROWN
	var V := SubViewport.new()
	V.transparent_bg = true
	V.render_target_update_mode = SubViewport.UPDATE_ONCE
	var at := Vector2(0, tall)
	for i in range(0, rows.size(), PAIR):
		var pair: Array = rows.slice(i, i + PAIR)
		var on := _spread(pair, up)
		if on.is_empty():
			continue
		var x0: float = on[0][0] - CELL
		var wide: float = on.back()[0] + CELL * 2.0 - x0
		if at.x + wide > SHEET:
			at = Vector2(0, at.y + tall)
		var foot: float = pair.back()[0]
		for r in pair:
			var p := Polygon2D.new()
			var base: float = at.y - (foot - float(r[0]))
			p.polygon = PackedVector2Array([Vector2(at.x, base - up), Vector2(at.x + wide, base - up), Vector2(at.x + wide, base), Vector2(at.x, base)])
			var m := ShaderMaterial.new()
			m.shader = grow
			for k in how:
				m.set_shader_parameter(k, how[k])
			m.set_shader_parameter("row", r[0])
			m.set_shader_parameter("own", r[1])
			m.set_shader_parameter("lies", Vector2(at.x - x0, base))
			p.material = m
			V.add_child(p)
		_strip(stands, foot, on, Vector2(at.x - x0, at.y))
		at.x += wide
	V.size = Vector2i(SHEET, int(at.y) + 1)
	add_child(V)
	_take(V)


const SHEET := 2048
## Drawn once, then kept as one byte a dot.
func _take(V: SubViewport) -> void:
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	if not is_instance_valid(V):
		return
	var img: Image = V.get_texture().get_image() if DisplayServer.get_name() != "headless" else null
	V.queue_free()
	if img != null and not img.is_empty():
		img.convert(Image.FORMAT_R8)
		_mat.set_shader_parameter("grown", ImageTexture.create_from_image(img))


## Where along a pair of rows something stands, a little beyond at both ends (it leans): [where a piece begins, how high the grass about it is].
func _spread(pair: Array, up: float) -> Array:
	var x0 := floorf((_from.x - _from.y - _box.size.y) * Iso.HW / CELL) * CELL
	var x1 := (_from.x + _box.size.x - _from.y) * Iso.HW
	var high: Array = []
	var x := x0
	while x < x1:
		var tall := 0.0
		for r in pair:
			tall = maxf(tall, maxf(stood(Iso.to_world(Vector2(x + 2.0, r[0]))), stood(Iso.to_world(Vector2(x + CELL - 2.0, r[0])))))
		high.append(tall)
		x += CELL
	var out: Array = []
	for i in high.size():
		var about: float = high.slice(maxi(0, i - 3), mini(high.size(), i + 4)).max()
		if about > 0.05:
			# (no higher than it stands there: what is drawn for nothing is what costs a phone)
			out.append([x0 + i * CELL, minf(1.0, about + 0.06) * up + float(pair.back()[0]) - float(pair[0][0])])
	return out


## One strip among what stands; `lies`: where it lies in the sheet.
func _strip(stands: Node2D, foot: float, on: Array, lies: Vector2) -> void:
	var V := PackedVector2Array()
	var U := PackedVector2Array()
	var I := PackedInt32Array()
	for q in on:
		var a: float = q[0]
		var top: float = q[1]
		var b := V.size()
		V.append_array([Vector2(a, -top), Vector2(a + CELL, -top), Vector2(a + CELL, 0), Vector2(a, 0)])
		U.append_array([lies, lies, lies, lies])
		I.append_array([b, b + 1, b + 2, b, b + 2, b + 3])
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


## Whether its meadow lies within `by` tiles of a place.
func near(p: Vector2, by := 0.0) -> bool:
	return _box.grow(by).has_point(p) and p.x > _from.x - by and p.y > _from.y - by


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
			if is_instance_valid(m) and not m.dead and _box.has_point(m.world) and M.size() < 30:
				var p: Vector2 = Iso.to_screen(m.world.x, m.world.y)
				M.append(Vector4(p.x, p.y + 2.0, 40.0, 0.7) if m.kind != "jungle_finback" else Vector4(p.x, p.y + 4.0, 34.0, -0.75))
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
