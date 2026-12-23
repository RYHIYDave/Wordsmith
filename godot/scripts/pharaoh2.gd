## THE PHARAOH MADE AGAIN: a dead king four heroes tall, on his own feet in his gold room (behind PHARAOH_2, off: `--pharaoh2=1` with
## `--desert=1`; pyramid_floor.gd _lay_king makes him in the old one's stead). src/art/pharaoh2_*.ts built and painted him,
## tools/godot_pharaoh2.ts baked him: assets/pharaoh2, one byte a dot and one list of colours.
## THIS IS HIS LOOK, not his fight: `show_moment(<name>)` stands him in one of his seven (MOMENTS); check_pharaoh2.gd takes their pictures.
## HIS ROOM IS DARK round him: the walls' own light is taken down and one shaft of sun put on him (HALL, laid over the floor's own shader
## in this room only); twenty coffins stand in its two walls. When he has torn himself open the shaft goes out and the light is the curse's.
extends Node2D

static var PHARAOH_2 := false
const Iso := preload("res://scripts/iso.gd")
const Figure := preload("res://scripts/tombfolk/figure.gd")
const DIR := "res://assets/pharaoh2/"
const ZPX := 39.2
const KINDS := ["mummy_bare", "mummy_shroud", "mummy_dragger", "mummy_gilded", "mummy_onearm"]
## lit: where the shaft lands, from him. at: where he stands (tiles, from his throne); hero, looks: where the hero is, which way he turns; eye: what the camera looks at (picture
## dots from the king's feet); zoom; sun: the shaft is on him; dead: how many coffins stand open; lies: his tools are on the floor
const MOMENTS := {
	"stand": {"at": Vector2(1.9, 1.9), "hero": Vector2(4.6, 4.9), "looks": Vector2(-1, -1), "eye": Vector2(0, -112), "zoom": 1.0, "sun": 3.3},
	"up": {"at": Vector2(5.4, -2.9), "hero": Vector2(2.9, 2.7), "looks": Vector2(-0.2, 1), "eye": Vector2(-110, -182), "zoom": 1.0, "sun": 3.6},
	"down": {"at": Vector2(5.4, -2.9), "hero": Vector2(4.3, 6.2), "looks": Vector2(0.1, 1), "eye": Vector2(-230, -30), "zoom": 1.0, "sun": 5.3, "lit": Vector2(-1.1, 5.4), "floor": "floor_down"},
	"haul": {"at": Vector2(5.4, -2.9), "hero": Vector2(7.6, 1.2), "looks": Vector2(1, -0.3), "eye": Vector2(-130, -112), "zoom": 1.0, "sun": 4.7, "lit": Vector2(0.2, 3.4), "floor": "floor_haul"},
	"tear": {"at": Vector2(1.9, 1.9), "hero": Vector2(4.7, 5.3), "looks": Vector2(-1, -1), "eye": Vector2(0, -122), "zoom": 1.0, "curse": 6.0, "dead": 11, "out": 6},
	"low": {"at": Vector2(3.4, 1.1), "hero": Vector2(3.6, 5.8), "looks": Vector2(0, -1), "eye": Vector2(-10, -50), "zoom": 1.0, "curse": 5.4, "dead": 20, "out": 13, "lies": Vector2(8.6, 0.4), "floor": "carpet"},
	"end": {"at": Vector2(1.9, 1.9), "hero": Vector2(5.6, 3.8), "looks": Vector2(-1, -0.6), "eye": Vector2(0, -90), "zoom": 1.0, "sun": 3.0, "dead": 20, "down": 9, "lies": Vector2(8.4, 2.6), "mask": Vector2(3.3, 5.2), "rings": Vector2(5.0, 1.4)},
}
const HALL := """
		if (hall.z > 0.5) {
			vec2 o = q - hall.xy;
			if (o.x > -19.0 && o.y > -19.0 && o.x < 14.0 && o.y < 19.0) {
				float own = c.g * 255.0 / 28.0;
				vec2 d2 = q - sun.xy;
				vec2 g2 = floor(w / 2.0);
				float grain = fract(sin(dot(g2, vec2(12.9898, 78.233))) * 43758.5453);
				v = own * 0.36 - 0.12 + add * 0.5;
				float up2 = z < 0.9 && f == 0 ? 1.0 : 0.0;
				if (sun.z > 0.0) {
					float r = length(d2) / sun.z + 0.05 * sin(atan(d2.y, d2.x) * 9.0) + 0.05 * (grain - 0.5);
					v += up2 * (r < 1.0 ? 4.7 : (r < 1.14 ? 2.6 : 1.3 * max(0.0, 1.0 - (r - 1.2) / 1.1)));
					vec3 t3 = vec3(sun.xy, 1.6) - vec3(q, z);
					float m3 = dot(t3, t3);
					v += (1.0 - up2) * (length(q - hall.xy) < 3.4 ? 0.3 : 2.0) * max(0.0, 0.1 + 0.9 * dot(t3, n) / sqrt(m3 + 0.001)) / (1.0 + m3 / 20.0);
				}
				if (curse.z > 0.0) {
					vec3 t3 = vec3(curse.xy, 2.6) - vec3(q, z);
					float m3 = dot(t3, t3);
					pink = max(0.0, 0.25 + 0.75 * dot(t3, n) / sqrt(m3 + 0.001)) * 2.3 / (1.0 + m3 / (curse.z * curse.z));
					pink = floor(pink * 4.0 + 0.35 * grain) / 4.0;
					pink *= up2 > 0.5 ? 1.0 : 0.55;
					v += pink * 1.7;
				}
			}
		}
		v = clamp(v, 0.0, 8.0);"""
const TINT := """
		if (pink > 0.0) { vec3 k = COLOR.rgb; float l = dot(k, vec3(0.4, 0.45, 0.15)); COLOR.rgb = mix(k, mix(vec3(0.20, 0.03, 0.17), vec3(1.0, 0.42, 0.50), clamp(l * 1.9, 0.0, 1.0)), min(0.78, pink * 0.72)); }
"""
const INKS := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
uniform vec4 tint = vec4(1.0);
void fragment() {
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(inks, ivec2(i, 0), 0);
	COLOR = vec4(c.rgb * tint.rgb, c.a);
}
"""
const SHADE := """
shader_type canvas_item;
uniform vec4 tone : source_color = vec4(0.035, 0.02, 0.10, 0.62);
void fragment() { COLOR = texture(TEXTURE, UV).r > 0.001 ? tone : vec4(0.0); }
"""
## THE SHAFT OF SUN: blades of it, dark bars between, widest where it lands; in the game's own dots, in four steps.
const SHAFT := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform float strong = 1.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float r1(float n) { return fract(sin(n * 91.7) * 4371.13); }
void fragment() {
	float x = UV.x;
	float b = floor((x + 1.0) * 9.0 + 0.7 * sin(UV.x * 5.0));
	float a = 0.35 + 0.65 * r1(b + 3.0);
	a *= r1(b + 40.0) < 0.24 ? 0.12 : 1.0;
	a *= 1.0 - 0.8 * smoothstep(0.55, 1.0, abs(x));
	a *= 1.0 - 0.75 * smoothstep(0.1, 1.0, UV.y);
	vec2 g = floor(at / 2.0);
	float n = fract(sin(dot(g, vec2(12.9898, 78.233))) * 43758.5453);
	a = floor(a * 4.0 + n * 0.5) / 4.0;
	float mote = n > 0.9965 ? 0.55 * (1.0 - UV.y) : 0.0;
	COLOR = vec4(vec3(1.0, 0.80, 0.46) * (a * 0.36 + mote) * strong, 1.0);
}
"""

var P = null
var at := Vector2.ZERO
var moment := ""
var _where := {}
var _pics := {}
var _inks: Texture2D
var _ink_mats := {}
var _shade_mat: ShaderMaterial
var _walls: Node2D
var _floor: Node2D
var _up: Array = []
var _figs: Array = []
var _shaft: MeshInstance2D
var _eye := Vector2.INF
var _zoom := 1.0


func lay(floor_of_it) -> void:
	P = floor_of_it
	at = Vector2(P.land["gold"][0], P.land["gold"][1])
	_where = JSON.parse_string(FileAccess.get_file_as_string(DIR + "pharaoh2.json"))
	_inks = _png(DIR + "inks.png")
	_shade_mat = ShaderMaterial.new()
	_shade_mat.shader = Shader.new()
	_shade_mat.shader.code = SHADE
	_darken()
	_walls = Node2D.new()
	P.flats.add_child(_walls)
	_floor = Node2D.new()
	P.flats.add_child(_floor)
	P.stands.add_child(self)
	show_moment("stand")


static func _png(path: String) -> Texture2D:
	return load(path) if ResourceLoader.exists(path) else ImageTexture.create_from_image(Image.load_from_file(ProjectSettings.globalize_path(path)))


func _pic(k: String) -> Texture2D:
	if not _pics.has(k):
		var b := FileAccess.get_file_as_bytes(DIR + k + ".bin")
		var w := b.decode_u32(0)
		var h := b.decode_u32(4)
		_pics[k] = ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_L8, b.slice(8).decompress(w * h, FileAccess.COMPRESSION_DEFLATE)))
	return _pics[k]


func _ink(tint := Color.WHITE) -> ShaderMaterial:
	if not _ink_mats.has(tint):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = INKS
		m.set_shader_parameter("inks", _inks)
		m.set_shader_parameter("tint", tint)
		_ink_mats[tint] = m
	return _ink_mats[tint]


## THE ROOM'S OWN LIGHT taken down, in this room only: the floor's shader with HALL in it.
func _darken() -> void:
	for m in [P._ground_mat, P._front_mat]:
		var s: String = m.shader.code
		s = s.replace("uniform float see = 1.0;", "uniform float see = 1.0;\nuniform vec4 hall = vec4(0.0);\nuniform vec4 sun = vec4(0.0);\nuniform vec4 curse = vec4(0.0);")
		s = s.replace("		float par = mod", "		float pink = 0.0;\n		float par = mod")
		s = s.replace("		v = clamp(v, 0.0, 8.0);", HALL)
		s = s.replace("stuff), 0).rgb, c.a * see);\n", "stuff), 0).rgb, c.a * see);\n" + TINT)
		m.shader.code = s
		m.set_shader_parameter("hall", Vector4(at.x, at.y, 1.0, 0.0))
	# (the painted people of this room give their walls to the coffins)
	for i in P._fig.size():
		var f: Dictionary = P._fig[i]
		if absf(float(f["at"]) - ((at.x if f["x"] else at.y) - 6.5)) < 0.1 and float(f["along"]) > (at.y if f["x"] else at.x):
			f["gone"] = true
			for q in 2:
				P._figs.set_instance_transform_2d(i * 2 + q, Transform2D(Vector2.ZERO, Vector2.ZERO, f["px"]))


func _light(sun: Vector4, curse: Vector4) -> void:
	for m in [P._ground_mat, P._front_mat]:
		m.set_shader_parameter("sun", sun)
		m.set_shader_parameter("curse", curse)


## A picture of his, its own (0, 0) at `p` (tiles from his throne), `z` tiles up; standing (`d`: that much nearer the eye) or flat on `on`.
func _put(k: String, p: Vector2, tint := Color.WHITE, on: Node2D = null, z := 0.0, d := 0.0) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _pic(k)
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.material = _shade_mat if k.ends_with("_shade") else _ink(tint)
	var w := at + p
	var o := Iso.to_screen(w.x, w.y).round() - Vector2(0, roundf(z * ZPX)) + Vector2(_where[k][0], _where[k][1])
	if on != null:
		s.position = o
		on.add_child(s)
	else:
		s.position = Vector2(0, (w.x + w.y + d) * Iso.HH)
		s.offset = o - s.position
		P.stands.add_child(s)
		_up.append(s)
	return s


func _clear() -> void:
	for n in _walls.get_children() + _floor.get_children() + _up:
		n.queue_free()
	_up.clear()
	for f in _figs:
		f.free_all()
	_figs.clear()


func show_moment(k: String) -> void:
	_clear()
	moment = k
	var M: Dictionary = MOMENTS[k]
	var p: Vector2 = M["at"]
	var w := at + p
	var cursed := M.has("curse")
	# (where the shaft lands: on him, or thrown on what he has just struck)
	var l: Vector2 = w + M.get("lit", Vector2.ZERO)
	_light(Vector4(l.x, l.y, M["sun"], 0) if M.has("sun") else Vector4.ZERO, Vector4(w.x + 0.6, w.y + 0.6, M["curse"], 0) if cursed else Vector4.ZERO)
	_stand_coffins(int(M.get("dead", 0)), p, cursed)
	if M.has("floor"):
		_put(M["floor"], p, Color.WHITE, _floor)
	if M.has("lies"):
		_put("tools", M["lies"], Color(0.95, 0.72, 0.86) if cursed else Color(0.8, 0.76, 0.86), _floor)
	if not cursed:
		_put(k + "_shade", p, Color.WHITE, _floor)
	for q in ["mask", "rings"]:
		if M.has(q):
			_put(q + "_shade", M[q], Color.WHITE, _floor)
			_put(q, M[q])
	if M.has("sun"):
		_put_shaft(l, float(M["sun"]), w)
	_put(k, p)
	_eye = Iso.to_screen(w.x, w.y) + M["eye"]
	_zoom = M["zoom"]
	_raise_dead(int(M.get("out", 0)), int(M.get("down", 0)), p)


## THE COFFINS: ten in each wall, in two rows; `open` of them without their lids, which lie before the wall.
const ALONG := [2.25, 3.9, 5.55, 7.2, 8.85]
func _stand_coffins(open: int, king: Vector2, cursed: bool) -> void:
	for i in 20:
		var y := i % 2 == 0
		var a: float = ALONG[(i / 2) % 5]
		var row := i / 10
		var p := Vector2(a, -6.5) if y else Vector2(-6.5, a)
		# (which of them have given up their dead: here and there first, then all)
		var opened := (i * 7) % 20 < open
		var near := clampf(1.0 - (p - king).length() / 13.0, 0.0, 1.0)
		var l := (0.42 if y else 0.52) + 0.55 * near - 0.12 * row
		var tint := Color(l * 1.05, l * 0.62, l * 0.92) if cursed else Color(l, l * 0.92, l * 1.02)
		tint = Color(snappedf(tint.r, 0.04), snappedf(tint.g, 0.04), snappedf(tint.b, 0.04))
		var s := "y" if y else "x"
		_put(("open_%s%d" % [s, i % 2]) if opened else "coffin_%s%d" % [s, (i * 3 + row) % 5], p, tint, _walls, 0.06 + 3.4 * row)
		if opened and row == 0 and i % 4 < 2:
			_put("lid_%s%d" % [s, i % 3], p + (Vector2(0.3, 1.0) if y else Vector2(1.0, 0.3)), tint * Color(1.15, 1.15, 1.15), _floor)


func _raise_dead(out: int, down: int, king: Vector2) -> void:
	for i in maxi(out, down):
		var y := i % 2 == 0
		var a: float = ALONG[(i / 2) % 5] + 0.5 * sin(i * 2.7)
		var far := 0.9 + 1.05 * (i / 10) + (1.5 if i % 3 == 0 and out > 8 else 0.0) + 0.5 * absf(sin(i * 1.9))
		var p := Vector2(a, -6.2 + far) if y else Vector2(-6.2 + far, a)
		var f = Figure.new(P.stands, _floor, KINDS[i % 5], at + p, 2 if y else 0, "stand", null, 0.0)
		var m: Dictionary = f.K["moves"]
		if down > 0:
			f.play("die" if m.has("die") else "stand")
			f.t = 99.0
		else:
			f.play("walk" if m.has("walk") else "stand")
			f.t = 0.37 * i
		f.pace = 0.0
		f.step(0.0)
		_figs.append(f)


func _put_shaft(w: Vector2, r: float, him: Vector2) -> void:
	if _shaft != null:
		_shaft.queue_free()
	_shaft = MeshInstance2D.new()
	var mat := ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = SHAFT
	_shaft.material = mat
	var o := Iso.to_screen(w.x, w.y)
	var pos := Vector2(0, (him.x + him.y - 0.6) * Iso.HH)
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var n := 28
	for i in n + 1:
		var x := -1.0 + 2.0 * i / n
		# (its foot: the near half of the round it makes on the floor)
		v.append(o + Vector2(x * r * 45.25, sqrt(maxf(0.0, 1.0 - x * x)) * r * 22.6) - pos)
		uv.append(Vector2(x, 0))
		v.append(o + Vector2(-430.0 + x * r * 27.0, -760.0) - pos)
		uv.append(Vector2(x, 1))
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_TEX_UV] = uv
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, arr)
	_shaft.mesh = m
	_shaft.position = pos
	P.stands.add_child(_shaft)
	_up.append(_shaft)
	_shaft = null


## The camera stands back as far as it must to hold him and the hero together. (Only while a moment is shown to it: `looking`.)
var looking := false
func _process(_dt: float) -> void:
	if not looking or P == null or P.hero == null or _eye == Vector2.INF:
		return
	var h = P.hero
	h._cam.zoom = Vector2(_zoom, _zoom)
	h.lean = (_eye - h.position + Vector2(0, 24)).round()
