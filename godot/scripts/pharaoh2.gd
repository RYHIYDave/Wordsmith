## THE PHARAOH MADE AGAIN: a dead king four heroes tall, on his own feet in his gold room (behind PHARAOH_2, off: `--pharaoh2=1` with
## `--desert=1`; pyramid_floor.gd _lay_king makes him in the old one's stead). src/art/pharaoh2_*.ts built, moved and painted him,
## tools/godot_pharaoh2.ts baked him: assets/pharaoh2, one byte a dot and one list of colours; every move eight sides, none mirrored.
## HIS MOVES: play(<clip>, <side>). WHAT HE DOES in the fight: `mind`, asked each step by his rules (pharaoh2_boss.gd).
##   wound: he walks at you, every step a blow; THE FLAIL (three cracks run fanwise from where it lands: stand between them); THE CROOK
##   (its hook comes down behind you and is hauled home along its lane, with all that lies in it); A COFFIN torn out of the wall and thrown.
##   Coffins rattle and open by themselves: struck in time they stay shut for good. THE SHAFT OF SUN stands on the floor and wanders from
##   place to place: while HE is in it his linen smokes and every blow bites far deeper. Lead him there.
##   HALFWAY he tears himself open (3.8 s, nothing harms anybody in it). Then he is fast and low: LUNGES, and THE CURSE, scarabs in three
##   lanes. The sun is out: now his open ribs are where he is hurt, and they lie open after each lunge and while he screams.
## HIS ROOM IS DARK: the walls' own light is taken down (HALL, laid over the floor's own shader in this room only).
extends Node2D

static var PHARAOH_2 := false
const Iso := preload("res://scripts/iso.gd")
const Act1 := preload("res://scripts/act1/act1.gd")
const Figure := preload("res://scripts/tombfolk/figure.gd")
const DIR := "res://assets/pharaoh2/"
const ZPX := 39.2
const FPS := 30.0
const S := 0.70711
const SIZE := 0.87
const KINDS := ["mummy_bare", "mummy_shroud", "mummy_dragger", "mummy_gilded", "mummy_onearm"]
const HALL := """
		if (hall.z > 0.5) {
			vec2 o = q - hall.xy;
			if (o.x > -19.0 && o.y > -19.0 && o.x < 14.0 && o.y < 19.0) {
				float own = c.g * 255.0 / 28.0;
				vec2 d2 = q - sun.xy;
				vec2 g2 = floor(w / 2.0);
				float grain = fract(sin(dot(g2, vec2(12.9898, 78.233))) * 43758.5453);
				v = (own * 0.36 - 0.12 + add * 0.5) * (1.0 - hall.w);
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
					pink *= (up2 > 0.5 ? 1.0 : 0.55) * curse.w;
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
uniform float white = 0.0;
// (where the hero stands behind him: a window in him of every other dot)
uniform vec3 him = vec3(0.0);
// (a crack that runs: seen as far as `run` from `from`, tiles; gone again by `fade`)
uniform vec3 from = vec3(0.0, 0.0, 999.0);
uniform float fade = 0.0;
// (what lies on the floor lies on this room's: its middle's own corner, tiles; 0: not asked)
uniform vec2 room = vec2(0.0);
// (HE AS A STATUE, boss_cines/pharaoh2.gd: x how much of him is stone, y how light it is where no sun is on it, z his eyes shut in it; where the
// sun has been he is himself: `disc`s, dots from his foot, and the `beam` now; `falls`: a statue going to pieces)
uniform vec3 stone = vec3(0.0);
uniform vec2 foot = vec2(0.0);
uniform vec3 disc[14];
uniform int discs = 0;
uniform vec3 beam = vec3(0.0);
uniform float falls = 0.0;
varying vec2 at;
float hs(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vs(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
void vertex() {
	// (each piece of it goes down by itself)
	VERTEX.y += falls * falls * (26.0 + 60.0 * fract(VERTEX.x * 0.137)); VERTEX.x += falls * falls * (fract(VERTEX.x * 0.311) - 0.5) * 40.0;
	at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}
vec3 as_stone(vec3 c, vec2 p, float light) {
	vec2 q = floor(p);
	float l = dot(c, vec3(0.36, 0.48, 0.16)) * 1.12 + 0.03;
	l += 0.10 * (vs(q / 7.0) - 0.5) - (vs(q / vec2(5.0, 13.0) + 31.0) > 0.80 ? 0.10 : 0.0);
	// (the dust of all that time on whatever looks up: on his head, his shoulders, his arms)
	float d = step(0.40, l) * step(0.40, vs(q / vec2(9.0, 4.0) + 7.0));
	l = floor(clamp(l * 6.5 + 0.5 * (mod(q.x + q.y, 2.0) - 0.5), 0.0, 6.0)) / 6.0;
	vec3 g = mix(vec3(0.075, 0.062, 0.125), vec3(0.70, 0.66, 0.68), l);
	return mix(g, vec3(0.80, 0.73, 0.64), 0.42 * d) * light;
}
void fragment() {
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(inks, ivec2(i, 0), 0);
	vec2 g = floor(at);
	if (him.z > 0.5 && length((at - him.xy) * vec2(1.0, 0.62)) < 27.0 && mod(g.x + g.y, 2.0) < 0.5) { c.a = 0.0; }
	if (room.x > 0.0) { vec2 q = vec2(at.x / 64.0 + at.y / 32.0, at.y / 32.0 - at.x / 64.0) - room; if (q.x < -6.5 || q.y < -6.5 || q.x > 9.45 || q.y > 9.45) { c.a = 0.0; } }
	if (from.z < 900.0 && length((at - from.xy) * vec2(1.0, 2.0)) / 45.25 > from.z) { c.a = 0.0; }
	if (fade > 0.0 && fract(sin(dot(floor(g / 2.0), vec2(12.9898, 78.233))) * 43758.5453) < fade) { c.a = 0.0; }
	if (stone.x > 0.0) {
		vec2 p = at - foot;
		float n = 13.0 * (vs(floor(p) / 9.0) - 0.5) + 7.0 * (vs(floor(p) / 3.0 + 5.0) - 0.5);
		float in_by = -999.0;
		for (int k = 0; k < discs; k++) { in_by = max(in_by, disc[k].z - length(p - disc[k].xy) + n); }
		bool shut = stone.z > 0.5 && length((p - vec2(-9.0, -249.0)) / vec2(6.5, 4.0)) < 1.0;
		float lit = beam.z > 0.0 ? clamp((beam.z - length(p - beam.xy) + 0.5 * n) / 16.0, 0.0, 1.0) : 0.0;
		lit = floor(lit * 3.0 + 0.5) / 3.0;
		if (in_by > 0.0 && !shut) {
			c.rgb *= mix(0.62, 1.16, lit);
			// (the edge of it, where the grey is just going)
			if (in_by < 3.0) { c.rgb = mix(c.rgb, vec3(1.0, 0.86, 0.52), 0.75); }
		} else {
			c.rgb = as_stone(shut ? vec3(0.40) + 0.12 * c.rgb : c.rgb, p, mix(stone.y, 1.05, shut ? min(lit, 0.8) : lit));
			if (in_by > -4.0 && hs(floor(p / 2.0)) > 0.72) { c.rgb = vec3(1.0, 0.92, 0.70); }
		}
	}
	COLOR = vec4(mix(c.rgb * tint.rgb, vec3(1.0, 0.95, 0.82), white * step(0.5, c.a)), c.a);
}
"""
## (his shadow: his own shape laid over on the floor, one tone)
const SHADE := """
shader_type canvas_item;
void fragment() { COLOR = texture(TEXTURE, UV).r > 0.001 ? vec4(0.035, 0.02, 0.10, 0.55) : vec4(0.0); }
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
## his throne; where he stands now (tiles from it); which of his eight sides (0 toward the eye, on toward the right of the screen)
var at := Vector2.ZERO
var kp := Vector2(1.9, 1.9)
var side := 0
## wound, tearing, bare, dead
var state := "wound"
var awake := false
var boss = null
var threats: Array = []
var _moves := {}
var _where := {}
var _pics := {}
var _inks: Texture2D
var _ink_mats := {}
var _body_mat: ShaderMaterial
var _shade_mat: ShaderMaterial
var _walls: Node2D
var _floor: Node2D
var _figure: Node2D
var _shadow: Node2D
var clip := ""
var ct := 0.0
var _pic_n := -1
var _side_n := -1
var _pace := 1.0
var _todo: Array = []
var _fx: Array = []
var _clock := 0.0
var _told := {}
## THE SUN: where it stands (tiles from his throne), how strong, where it goes next; THE CURSE'S LIGHT, 0 to 1
var sun := Vector2(1.9, 1.9)
var sun_r := 2.7
var sun_on := 1.0
var _sun_want := 1.0
var curse := 0.0
var _curse_want := 0.0
var _shaft: MeshInstance2D
var _shaft_mat: ShaderMaterial
## his coffins: {"n", "wall": x or y, "a": along it, "row", "is": shut / rattles / open / broken, "t", "s": its sprite}
var coffins: Array = []
var risen: Array = []
var _whites := {}
var looking := true
## (his moves chosen by whoever shows them: check_pharaoh2.gd)
var scripted := false
var _lean := Vector2.ZERO
var _zoom := 1.0
## (his entrance, behind a switch of its own: boss_cines/pharaoh2.gd: its stage while he stands as a statue and wakes; null otherwise)
const Cine := preload("res://scripts/boss_cine.gd")
var scene = null


func lay(floor_of_it) -> void:
	P = floor_of_it
	at = Vector2(P.land["gold"][0], P.land["gold"][1])
	_where = JSON.parse_string(FileAccess.get_file_as_string(DIR + "pharaoh2.json"))
	_moves = JSON.parse_string(FileAccess.get_file_as_string(DIR + "moves.json"))
	_inks = _png(DIR + "inks.png")
	_shade_mat = ShaderMaterial.new()
	_shade_mat.shader = Shader.new()
	_shade_mat.shader.code = SHADE
	_body_mat = _ink().duplicate()
	_darken()
	_walls = Node2D.new()
	P.flats.add_child(_walls)
	_floor = Node2D.new()
	P.flats.add_child(_floor)
	_shadow = Node2D.new()
	_shadow.material = _shade_mat
	_shadow.draw.connect(_draw_shadow)
	P.flats.add_child(_shadow)
	P.stands.add_child(self)
	_figure = Node2D.new()
	_figure.material = _body_mat
	_figure.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_figure.draw.connect(func() -> void: _draw_him(_figure))
	_stands_there(_figure)
	_make_shaft()
	_stand_coffins()
	play("idle", 0)
	_show()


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
		# (his hall made again: it is in it)
		if s.contains("uniform vec4 hall"):
			continue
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


## Where a place of the room (tiles from his throne, `z` up) is on the ground's picture.
func seen(p: Vector2, z := 0.0) -> Vector2:
	return Iso.to_screen(at.x + p.x, at.y + p.y) - Vector2(0, z * ZPX)


## The way one of his sides looks, on the floor.
static func way_of(q: float) -> Vector2:
	var a := sin(q * PI / 4.0)
	var b := cos(q * PI / 4.0)
	return Vector2((a + b) * S, (b - a) * S)


## Which side of his looks along `d`.
static func side_to(d: Vector2) -> int:
	return posmod(roundi(atan2((d.x - d.y) * S, (d.x + d.y) * S) / (PI / 4.0)), 8)


## A place of his own ground (x to his left, y before him, in the sculpt's tiles) on the room's floor.
func before(x: float, y: float, q := -1) -> Vector2:
	var f := way_of(side if q < 0 else q)
	return kp + (Vector2(f.y, -f.x) * x + f * y) * SIZE


## A picture of his laid, its own (0, 0) at `p`: standing among what stands, or flat on `on`.
func _put(k: String, p: Vector2, tint := Color.WHITE, on: Node2D = null, z := 0.0, d := 0.0) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _pic(k)
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.material = _shade_mat if k.ends_with("_shade") else _ink(tint)
	var o := seen(p, z).round() + Vector2(_where[k][0], _where[k][1])
	if on != null:
		s.position = o
		on.add_child(s)
	else:
		s.position = Vector2(0, (at.x + at.y + p.x + p.y + d) * Iso.HH)
		s.offset = o - s.position
		_stands_there(s)
	return s


## (all of his that stands among what stands: put away with him, `gone`)
var _own: Array = []
func _stands_there(n: Node) -> void:
	_own = _own.filter(func(q): return is_instance_valid(q))
	_own.append(n)
	P.stands.add_child(n)


## HE IS TAKEN AWAY, everything of his fight with him: the hero fell, and another is laid in his place (pyramid_floor.gd again).
func gone() -> void:
	_shut_in(false)
	if scene != null:
		scene.clear()
		scene = null
	for n in _own + [_walls, _floor, _shadow]:
		if is_instance_valid(n):
			n.queue_free()
	for m in [P._ground_mat, P._front_mat]:
		m.set_shader_parameter("sun", Vector4.ZERO)
		m.set_shader_parameter("curse", Vector4.ZERO)
	set_process(false)
	queue_free()


func say(name: String, db := 0.0) -> void:
	P.main.sfx.play(name, db)


func burst(p: Vector2, z: float, n: int, colour: String, power: float) -> void:
	P.burst(at + p, n, power, colour, maxf(6.0, z * ZPX))


# --- HE HIMSELF ---

func play(c: String, q := -1, pace := 1.0) -> void:
	clip = c
	ct = 0.0
	_pace = pace
	if q >= 0:
		side = q
	_pic_n = -1


func _key() -> String:
	return {"tear": "100", "end": "101"}.get(clip, str(side))


## The picture he is in now.
func _frames() -> Array:
	return _moves[clip]["sides"][_key()]


func _show() -> void:
	var M: Dictionary = _moves[clip]
	var n := 0
	var f := fmod(ct * FPS, float(M["len"])) if M["loop"] else minf(ct * FPS, float(M["len"]) - 0.01)
	for i in M["pics"].size():
		if float(M["pics"][i]) <= f + 0.001:
			n = i
	if n != _pic_n or side != _side_n:
		_pic_n = n
		_side_n = side
		_figure.queue_redraw()
		_shadow.queue_redraw()
	var o := seen(kp).round()
	_figure.position = Vector2(o.x, (at.x + at.y + kp.x + kp.y) * Iso.HH)
	_shadow.position = o


func _draw_him(n: Node2D) -> void:
	if state == "dead" and clip == "":
		return
	var t := _pic("m_" + clip)
	var F: Array = _frames()[_pic_n]
	for i in range(0, F.size(), 6):
		n.draw_texture_rect_region(t, Rect2(F[i + 4], F[i + 5], F[i + 2], F[i + 3]), Rect2(F[i], F[i + 1], F[i + 2], F[i + 3]))


## (his own shape laid down away from the light; none when the sun is out and his own fire lights him)
func _draw_shadow() -> void:
	_shadow.draw_set_transform_matrix(Transform2D(Vector2(1.0, 0.0), Vector2(-0.62, 0.17), Vector2.ZERO))
	_draw_him(_shadow)


# --- THE LIGHT ---

func _light() -> void:
	var w := at + sun
	for m in [P._ground_mat, P._front_mat]:
		m.set_shader_parameter("sun", Vector4(w.x, w.y, sun_r, 0) if sun_on > 0.5 else Vector4.ZERO)
		m.set_shader_parameter("curse", Vector4(at.x + kp.x + 0.5, at.y + kp.y + 0.5, 6.0, curse) if curse > 0.02 else Vector4.ZERO)


func _make_shaft() -> void:
	_shaft = MeshInstance2D.new()
	_shaft_mat = ShaderMaterial.new()
	_shaft_mat.shader = Shader.new()
	_shaft_mat.shader.code = SHAFT
	_shaft.material = _shaft_mat
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var n := 28
	for i in n + 1:
		var x := -1.0 + 2.0 * i / n
		v.append(Vector2(x * sun_r * 45.25, sqrt(maxf(0.0, 1.0 - x * x)) * sun_r * 22.6))
		uv.append(Vector2(x, 0))
		v.append(Vector2(-430.0 + x * sun_r * 27.0, -760.0))
		uv.append(Vector2(x, 1))
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_TEX_UV] = uv
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, arr)
	_shaft.mesh = m
	var hold := Node2D.new()
	hold.add_child(_shaft)
	_stands_there(hold)


## In the sun: it bites.
func in_sun(p := kp) -> bool:
	return sun_on > 0.5 and p.distance_to(sun) < sun_r + 0.35


# --- THE COFFINS AND THE DEAD ---

const ALONG := [2.25, 3.9, 5.55, 7.2, 8.85]
func _stand_coffins() -> void:
	for i in 20:
		var c := {"n": i, "wall": "y" if i % 2 == 0 else "x", "a": ALONG[(i / 2) % 5], "row": i / 10, "is": "shut", "t": 0.0, "s": null, "lid": null}
		coffins.append(c)
		_dress_coffin(c)


static func foot_of(c: Dictionary) -> Vector2:
	return Vector2(c["a"], -6.5) if c["wall"] == "y" else Vector2(-6.5, c["a"])


func _dress_coffin(c: Dictionary) -> void:
	if c["s"] != null:
		c["s"].queue_free()
	var p := foot_of(c)
	var l: float = (0.62 if c["wall"] == "y" else 0.72) - 0.12 * c["row"]
	var tint := Color(l, l * 0.92, l * 1.02).lerp(Color(l * 1.08, l * 0.66, l * 0.92), snappedf(curse, 0.5))
	var k := ("coffin_%s%d" % [c["wall"], (c["n"] * 3 + c["row"]) % 5]) if c["is"] in ["shut", "rattles"] else "open_%s%d" % [c["wall"], c["n"] % 2]
	c["s"] = _put(k, p, tint, _walls, 0.06 + 3.4 * c["row"])
	c["at0"] = c["s"].position


## One coffin begins to shake: whoever strikes it in time breaks it, and it stays shut for good.
func rattle(c: Dictionary, secs: float) -> void:
	if c["is"] == "shut":
		c["is"] = "rattles"
		c["t"] = secs
		c["t0"] = secs
		say("bones_aggro", -10.0)


func open_up(c: Dictionary, out := true) -> void:
	c["is"] = "open"
	_dress_coffin(c)
	var p := foot_of(c)
	var f := Vector2(0, 1) if c["wall"] == "y" else Vector2(1, 0)
	burst(p + f * 0.6, 1.0 + 3.0 * c["row"], 10, "#c8a26a", 110.0)
	say("slam", -9.0)
	if c["row"] == 0 and c["lid"] == null:
		c["lid"] = _put("lid_%s%d" % [c["wall"], c["n"] % 3], p + f * 0.9 + Vector2(f.y, f.x) * 0.3, Color(0.74, 0.68, 0.76), _floor)
	if out:
		raise_dead(p + f * 1.05)


## (a coffin struck: smashed where it stands)
func smash(c: Dictionary) -> void:
	c["is"] = "broken"
	_dress_coffin(c)
	c["s"].modulate = Color(0.6, 0.55, 0.6)
	burst(foot_of(c) + (Vector2(0, 0.6) if c["wall"] == "y" else Vector2(0.6, 0)), 1.2, 22, "#d8a24a", 190.0)
	say("break_pottery", -1.0)
	say("break_bone", -4.0)
	_told["smashed"] = int(_told.get("smashed", 0)) + 1


const DEAD_MOST := 8
var dead_most := DEAD_MOST
const MUMMY := {"kind": "skeleton", "figure": "skeleton", "name": "Shambling Mummy", "r": 0.32, "life": 120, "maxLife": 120, "dmgMin": 36.0, "dmgMax": 44.0, "speed": 1.9, "boss": false, "xp": 0, "words": [], "half": [], "carries": []}
func raise_dead(p: Vector2, off_floor := false) -> void:
	var mgr = P.monsters
	if mgr == null or risen.filter(func(e: Dictionary) -> bool: return not e["gone"]).size() >= dead_most:
		return
	p = Vector2(clampf(p.x, -5.6, 9.0), clampf(p.y, -5.6, 9.0))
	var m = mgr.call_up_as(MUMMY, at + p, 7007, P.hero.world - at - p)
	if m == null:
		return
	var f := Figure.new(P.stands, _floor, KINDS[int(_told.get("raised", 0)) * 2 % 5], m.world, 2, "raised" if off_floor else "walk")
	f.led = true
	_own.append(f.sprite)
	if off_floor:
		f.pace = 72.0 / Figure.FPS / 1.1
		m.rise(1.1)
	risen.append({"m": m, "f": f, "n": f.sprite, "k": randf(), "was": m.world, "gone": false, "t": 0.0, "p": p})
	_told["raised"] = int(_told.get("raised", 0)) + 1


## (his own blow is coming: theirs wait, so that no two things strike at once)
func _still_dead(secs: float) -> void:
	for e in risen:
		var m = e["m"]
		if e["gone"] or not is_instance_valid(m) or m.dead:
			continue
		m._cd = maxf(m._cd, secs)
		if m.state == "windup":
			m.state = "chase"


func _the_risen(dt: float) -> void:
	for e in risen:
		var m = e["m"]
		e["t"] += dt
		if e["gone"]:
			if e["t"] < 1.8 and e["f"].move == "die":
				e["f"].step(dt)
			if e["t"] > 5.0 and e["n"] != null:
				e["n"].queue_free()
				e["n"] = null
			elif e["n"] != null and e["t"] > 4.0:
				e["n"].modulate.a = 5.0 - e["t"]
			continue
		if not is_instance_valid(m) or m.dead:
			e["gone"] = true
			e["t"] = 0.0
			if is_instance_valid(m):
				m.visible = false
			burst(e["p"], 0.8, 8, "#d8c090", 100.0)
			e["n"].material = e["f"].K["ink"]
			e["f"].at = at + e["p"]
			e["f"].pace = 1.0
			e["f"].play("die")
			continue
		if state == "dead" and e["t"] > 0.6 + e["k"] * 2.0:
			m.life = 0.0
			m._die()
			continue
		m.look = 0.0001
		var p := Vector2(m.world.x - at.x, m.world.y - at.y)
		e["p"] = p
		var went: float = m.world.distance_to(e["was"])
		e["was"] = m.world
		var f: Figure = e["f"]
		if f.move == "raised" and not f.done:
			f.at = m.world
			f.step(dt)
			continue
		var d: Vector2 = m.face
		f.side = (0 if d.x > 0.0 else 3) if absf(d.x) > absf(d.y) * (1.0 if f.side in [0, 3] else 1.35) else (2 if d.y > 0.0 else 1)
		var want := "walk" if went > 0.002 else "stand"
		if P._burning.has(m):
			want = "burn"
		elif m.state == "windup" or m.state == "recover":
			want = "attack"
		if f.move != want:
			f.at = m.world
			f.play(want)
		if want == "attack":
			# (its two steps and its hands: they are on him as the game's blow falls; what the steps carry it is taken off again, for it
			# stands where the game has it)
			var hit := float(f.K["moves"]["attack"]["hit"])
			f.t = (maxf(0.0, hit - m._t * Figure.FPS) if m.state == "windup" else minf(53.0, maxf(hit, f.t * Figure.FPS + dt * Figure.FPS))) / Figure.FPS
			f.pace = 0.0
			f.at = m.world
			f.at -= f.here() - m.world
		else:
			f.pace = clampf(went / maxf(dt, 0.001) / 0.46, 0.8, 2.6) if want == "walk" else 1.0
			f.at = m.world
		f.step(dt)
		if m._flash > 0.0:
			if not _whites.has(f.kind):
				_whites[f.kind] = f.K["ink"].duplicate()
				_whites[f.kind].set_shader_parameter("tint", Color(1, 1, 1, 0.85))
			e["n"].material = _whites[f.kind]
		else:
			e["n"].material = f.K["ink"]


# --- WHAT GOES WITH IT ---

func _fx_new(life: float, f: Callable, on_floor := false, d := 0.0) -> Dictionary:
	var n := Node2D.new()
	if on_floor:
		_floor.add_child(n)
	else:
		n.position = Vector2(0, (at.x + at.y + kp.x + kp.y + d) * Iso.HH)
		_stands_there(n)
	var o := {"node": n, "t": 0.0, "life": life}
	n.draw.connect(func() -> void: f.call(n, o["t"]))
	_fx.append(o)
	return o


func _then(t: float, f: Callable) -> void:
	_todo.append([t, f])


## THE FLOOR BROKEN: a picture of it on his side's own way, running out from `from` at `speed` tiles a second; gone after some seconds.
func _floor_pic(k: String, from: Vector2, speed: float, first := 0.6, stays := 5.0) -> void:
	var s := _put(k, kp, Color.WHITE, _floor)
	var m: ShaderMaterial = _ink(Color(1.2, 1.2, 1.24)).duplicate()
	s.material = m
	m.set_shader_parameter("room", at)
	var o := seen(from)
	_fx_new(stays + 1.2, func(_n: Node2D, t: float) -> void:
		m.set_shader_parameter("from", Vector3(o.x, o.y, first + t * speed if t < 2.0 else 999.0))
		m.set_shader_parameter("fade", clampf((t - stays) / 1.1, 0.0, 1.0))
		if t > stays + 1.1:
			s.visible = false, true)
	_told["pics"] = _told.get("pics", []) + [[s, _clock + stays + 1.3]]


## Dust thrown up along the floor from under what came down: torn, low, in the floor's own colours; gone in half a second.
func dust(p: Vector2, r: float, n := 16, colour := Color(0.36, 0.33, 0.50)) -> void:
	var q := []
	for i in n:
		q.append([randf() * TAU, randf_range(0.5, 1.0), randf_range(3.0, 9.0), randf_range(0.0, 0.10)])
	_fx_new(0.62, func(m: Node2D, t: float) -> void:
		for e in q:
			var u := clampf((t - float(e[3])) / 0.5, 0.0, 1.0)
			if u <= 0.0 or u >= 1.0:
				continue
			var w := p + Vector2.from_angle(e[0]) * r * float(e[1]) * (1.0 - (1.0 - u) * (1.0 - u))
			var c := seen(w, 0.35 * sin(u * PI)).snapped(Vector2(2, 2))
			var z := snappedf(float(e[2]) * (0.6 + u) * (1.0 - u * 0.55), 2.0)
			for k in 3:
				var d := Vector2(((k * 5) % 7 - 3) * z * 0.32, -k * z * 0.35).snapped(Vector2(2, 2))
				m.draw_rect(Rect2(c + d - Vector2(z, z * 0.5) * 0.5, Vector2(z, z * 0.6)), (colour if k == 0 else colour.lightened(0.16 * k)) * Color(1, 1, 1, 0.8 * (1.0 - u))), true)


## WHERE A BLOW COMES THE FLOOR SAYS IT, never a shape drawn on it (the owner's rule for every boss's fight): its joints go dark, chips of stone hop up and dust
## spurts out between them, higher and quicker till the blow is there. `k`: how near it is, 0 to 1.
func _shakes(n: Node2D, q: PackedVector2Array, k: float) -> void:
	# (only on this room's floor, never up its walls)
	var t := Time.get_ticks_msec() / 1000.0
	for part in Geometry2D.intersect_polygons(q, PackedVector2Array([Vector2(-6.4, -6.4), Vector2(9.4, -6.4), Vector2(9.4, 9.4), Vector2(-6.4, 9.4)])):
		var lo: Vector2 = part[0]
		var hi: Vector2 = part[0]
		for v in part:
			lo = lo.min(v)
			hi = hi.max(v)
		for iy in range(floori(lo.y / 0.4), ceili(hi.y / 0.4) + 1):
			for ix in range(floori(lo.x / 0.4), ceili(hi.x / 0.4) + 1):
				var h := absi(hash(Vector2i(ix, iy)))
				var w := Vector2(ix + (h % 97) / 97.0, iy + (h / 97 % 89) / 89.0) * 0.4
				if not Geometry2D.is_point_in_polygon(w, part):
					continue
				var c := (seen(w) / 2.0).round() * 2.0
				var wide := (6.0 + h % 7) * 2.0
				n.draw_rect(Rect2(c.x - wide / 2.0, c.y - 2.0, wide, 4.0), Color(0.07, 0.04, 0.1, 0.25 + 0.5 * k))
				if h % 3 == 0:
					n.draw_rect(Rect2(c.x - 2.0, c.y - 6.0, 4.0, 12.0), Color(0.07, 0.04, 0.1, 0.25 + 0.5 * k))
				if h % 4 < 2:
					var up := roundf(absf(sin(t * (8.0 + 8.0 * k) + h % 63)) * (0.25 + 0.75 * k) * (8.0 + h % 15) / 2.0) * 2.0
					var z := 4.0 + 2.0 * (h % 3)
					n.draw_rect(Rect2(c.x - z / 2.0, c.y - up - z, z, z), Color("#8a6a48"))
					n.draw_rect(Rect2(c.x - z / 2.0, c.y - up - z, z, 2.0), Color("#f0d8a0"))


func _lane(n: Node2D, q: Array, a: float) -> void:
	_shakes(n, PackedVector2Array(q), clampf(a * 3.0, 0.15, 1.0))


## What falls there throws its shadow first, small and then as broad as itself.
func _falls_on(n: Node2D, to: Vector2, r: float, k: float) -> void:
	var g := PackedVector2Array()
	var q := PackedVector2Array()
	for i in 24:
		var d := Vector2.from_angle(i * TAU / 24.0)
		q.append(to + d * r)
		g.append(seen(to + d * r * (0.35 + 0.65 * k) * (1.0 + 0.08 * sin(i * 2.7))))
	n.draw_colored_polygon(g, Color(0.05, 0.03, 0.08, 0.3 + 0.35 * k))
	_shakes(n, q, k)


func _band(a: Vector2, b: Vector2, w: float) -> Array:
	var d := (b - a).normalized().orthogonal() * w
	return [a + d, b + d * 0.8, b - d * 0.8, a - d]


func _warn_bands(L: Array, life: float) -> void:
	_fx_new(life, func(n: Node2D, t: float) -> void:
		for q in L:
			_lane(n, q, 0.05 + 0.17 * clampf(t / life, 0.0, 1.0)), true)


func _warn_round(p: Vector2, r: float, life: float) -> void:
	_fx_new(life, func(n: Node2D, t: float) -> void:
		var k := clampf(t / life, 0.0, 1.0)
		var g := []
		for i in 26:
			g.append(p + Vector2.from_angle(i * TAU / 26.0) * r)
		_lane(n, g, 0.05 + 0.17 * k), true)


# --- HIS BLOWS ---

var _hit_at := -9.0
var _hit_by := ""
func hero_at() -> Vector2:
	return P.hero.world - at


## THE HERO STRUCK: `share` of a whole hero; which way it throws him and how far. No two of his different blows within 0.42 s.
func _hits(what: String, share: float, way: Vector2, far: float) -> bool:
	var h = P.hero
	if not Act1.open_to(h) or state == "tearing" or (_clock - _hit_at < 0.42 and _hit_by != what):
		return false
	_hit_at = _clock
	_hit_by = what
	_told["hit:" + what] = int(_told.get("hit:" + what, 0)) + 1
	if boss != null and is_instance_valid(boss):
		boss.set_meta("by", what)
		boss.harm_hero(h, h.max_life * share * randf_range(0.93, 1.07) * HARD)
	else:
		h.hurt(h.max_life * share)
	if way != Vector2.ZERO and far > 0.0:
		h.knock(way.normalized(), far)
	h.shake()
	if h.fx != null and h.fx.has_method("hold_for"):
		h.fx.hold_for(0.1)
	burst(hero_at(), 0.8, 10, "#fff0b0", 150.0)
	return true


## Something of his will strike in `secs`, wherever `f`(a place of the room) says so. His dead hold their own blows till it is past.
func _threat(what: String, secs: float, f: Callable, lasts := 0.12) -> void:
	threats.append({"what": what, "born": _clock, "strike": _clock + secs, "until": _clock + secs + lasts, "in": f})


static func _in_band(p: Vector2, a: Vector2, b: Vector2, w: float) -> bool:
	return Geometry2D.get_closest_point_to_segment(p, a, b).distance_to(p) < w


func _hit_time(c: String) -> float:
	return float(_moves[c]["hit"]) / FPS / _pace


const STARS := [[-2.1, 8.1, -0.55], [0.05, 8.9, 0.0], [2.15, 8.0, 0.55]]
## THE FLAIL.
func flail() -> void:
	play("flail")
	say("gust", -3.0)
	var q := side
	var hit := _hit_time("flail")
	var L := []
	for s in STARS:
		L.append([before(s[0], s[1], q), before(s[0] + sin(s[2]) * 6.4, s[1] + cos(s[2]) * 6.4, q)])
	var mid := before(0.0, 5.0, q)
	# (his own foot comes down with it: under him is no shelter)
	var stamp := before(0.4, 1.9, q)
	_then(0.5, func() -> void:
		_warn_bands(L.map(func(l: Array) -> Array: return _band(l[0], l[1], 0.62)), hit - 0.5)
		_warn_round(stamp, 1.75, hit - 0.5))
	_then(0.9, func() -> void: say("lunge_charge", -8.0))
	_threat("flail", hit, func(p: Vector2) -> bool:
		return p.distance_to(stamp) < 1.95 or _in_band(p, mid, before(0.0, 7.6, q), 1.1) or L.any(func(l: Array) -> bool: return p.distance_to(l[0]) < 1.45 or _in_band(p, l[0], l[1], 0.8)), 0.5)
	_then(hit - 0.12, func() -> void: say("whirl", 0.0))
	_then(hit, func() -> void:
		say("slab_quake", 0.0)
		say("slam", 0.0)
		say("golem_hammer", -4.0)
		P.hero.kick(7.0)
		_rattle_all(0.4)
		_floor_pic("floor_down_%d" % q, before(0.0, 8.2, q), 13.0, 2.3)
		for l in L:
			dust(l[0], 1.9, 14)
			burst(l[0], 0.3, 9, "#6f7ad0", 190.0)
		dust(stamp, 1.6, 12)
		var p := hero_at()
		if L.any(func(l: Array) -> bool: return p.distance_to(l[0]) < 1.25) or _in_band(p, mid, before(0.0, 7.6, q), 0.9):
			_hits("flail", 0.38, p - kp, 2.6)
		elif p.distance_to(stamp) < 1.75:
			_hits("foot", 0.20, p - kp, 1.8))
	for i in 9:
		_then(hit + 0.05 + i * 0.05, func() -> void:
			var p := hero_at()
			for l in L:
				var a: Vector2 = l[0].lerp(l[1], i / 9.0)
				var b: Vector2 = l[0].lerp(l[1], (i + 1.6) / 9.0)
				if i % 2 == 0:
					dust(b, 0.8, 5)
				if _in_band(p, a, b, 0.62):
					_hits("crack", 0.24, Vector2(l[1] - l[0]).orthogonal() * signf(Vector2(l[1] - l[0]).orthogonal().dot(p - l[0]) + 0.001), 1.0))
	_told["used:flail"] = int(_told.get("used:flail", 0)) + 1


const HOOK_X := 1.6
const HOOK_FAR := 8.7
const HOOK_NEAR := 3.7
## THE CROOK.
func crook() -> void:
	play("crook")
	say("gust", -5.0)
	var q := side
	var hit := _hit_time("crook")
	var a := before(HOOK_X, HOOK_FAR, q)
	var b := before(HOOK_X, HOOK_NEAR, q)
	_then(0.2, func() -> void: _warn_bands([_band(b, a, 1.0)], hit - 0.2))
	_threat("crook", hit, func(p: Vector2) -> bool: return _in_band(p, a, b, 1.2), 0.72)
	_then(hit - 0.1, func() -> void: say("whirl", -2.0))
	_then(hit, func() -> void:
		say("slam", -1.0)
		say("hook", 0.0)
		P.hero.kick(5.0)
		dust(a, 1.7, 14)
		burst(a, 0.3, 12, "#6f7ad0", 170.0)
		if hero_at().distance_to(a) < 1.0:
			_hits("hook", 0.22, Vector2.ZERO, 0.0))
	var t0 := 42.0 / FPS
	var secs := 7.0 / FPS
	_then(t0, func() -> void:
		say("colossus_tentacle_drag", 0.0)
		say("slab_quake", -4.0)
		P.hero.kick(4.0)
		_floor_pic("floor_haul_%d" % q, a, 20.0, 0.6)
		var held := {"it": false, "dead": []}
		_fx_new(secs + 0.02, func(_n: Node2D, t: float) -> void:
			var u := clampf(t / secs, 0.0, 1.0)
			u = 1.0 - (1.0 - u) * (1.0 - u)
			var now := a.lerp(b, u)
			dust(now, 0.8, 3)
			var p := hero_at()
			if not held["it"] and _in_band(p, now, a.lerp(b, maxf(0.0, u - 0.4)), 1.0) and (p - now).dot(b - a) >= -1.6 and _hits("crook", 0.18, Vector2.ZERO, 0.0):
				held["it"] = true
			if held["it"] and P.hero.alive:
				var to := now + (b - a).normalized() * 0.5
				if P.monsters.clear(at.x + to.x, at.y + to.y, 0.3):
					P.hero.world = at + to
			# (and whatever else lies in its way comes too)
			for e in risen:
				if e["gone"] or not is_instance_valid(e["m"]):
					continue
				if held["dead"].has(e) or _in_band(e["p"], now, a.lerp(b, maxf(0.0, u - 0.3)), 0.9):
					if not held["dead"].has(e):
						held["dead"].append(e)
						e["m"].hurt(40.0)
					if is_instance_valid(e["m"]) and not e["m"].dead:
						e["m"].world = at + now + Vector2(0.4 * sin(e["k"] * 9.0), 0.4 * cos(e["k"] * 9.0)), true)
		_told["hauled"] = held)
	_then(t0 + secs, func() -> void:
		dust(b, 2.0, 16)
		burst(b, 0.4, 14, "#6f7ad0", 180.0))
	_told["used:crook"] = int(_told.get("used:crook", 0)) + 1


## WHOEVER STANDS AT HIS FEET: he winds up, steps, and mows the crook round before him, a hand off the floor. Behind him, clear of his heels, is out of it.
const MOWS := 5.6
func sweep() -> void:
	play("sweep", -1, 0.82)
	say("gust", -1.0)
	say("lunge_charge", -6.0)
	var q := side
	var o := kp
	var f := way_of(q)
	var hit := _hit_time("sweep")
	var G := []
	for i in 21:
		G.append(o + f.rotated(lerpf(-1.75, 1.75, i / 20.0)) * MOWS)
	for i in 8:
		G.append(o + f.rotated(lerpf(1.9, TAU - 1.9, i / 7.0)) * 1.75)
	_warn_bands([G], hit)
	var into := func(p: Vector2, more: float) -> bool: return p.distance_to(o) < 1.75 + more or p.distance_to(o) < MOWS + more and absf(f.angle_to(p - o)) < 1.75
	_threat("sweep", hit, func(p: Vector2) -> bool: return into.call(p, 0.2), 0.12)
	_then(hit - 0.1, func() -> void: say("whirl", 1.0))
	_then(hit - 0.06, func() -> void:
		P.hero.kick(6.0)
		say("slab_quake", -4.0)
		say("golem_hammer", -5.0)
		_rattle_all(0.3)
		for i in 9:
			dust(o + f.rotated(lerpf(1.5, -1.5, i / 8.0)) * 4.4, 0.8, 4)
		var p := hero_at()
		if into.call(p, 0.0):
			_hits("sweep", 0.36, (p - o).normalized() + f.rotated(-1.2) * 0.8, 3.2)
		for e in risen:
			if not e["gone"] and is_instance_valid(e["m"]) and into.call(e["p"], 0.0):
				e["m"].hurt(60.0))
	_told["used:sweep"] = int(_told.get("used:sweep", 0)) + 1


## A COFFIN OUT OF THE WALL: he stands before the shelf, his crook left standing by itself; tears one out; turns on his heel and throws it.
var _box := {}
func rip(c: Dictionary) -> void:
	_box = c
	_crook_home()
	var home := side
	var st := _put("crook_%d" % home, kp, Color.WHITE, null, 0.0, 0.1)
	_told["standing"] = st
	side = 3 if c["wall"] == "y" else 5
	play("rip")
	say("colossus_grip", -4.0)
	_then(19.0 / FPS, func() -> void: say("lunge_charge", -6.0))
	_then(23.0 / FPS, func() -> void:
		c["is"] = "open"
		_dress_coffin(c)
		say("break_bone", 0.0)
		say("slab_quake", -4.0)
		P.hero.kick(4.0)
		burst(foot_of(c) + (Vector2(0, 0.6) if c["wall"] == "y" else Vector2(0.6, 0)), 1.8, 26, "#c8a26a", 180.0))
	_then(34.0 / FPS, func() -> void:
		side = side_to(hero_at() - kp)
		play("throw")
		say("gust", 0.0)
		var to := hero_at()
		var hit := _hit_time("throw")
		var air := 0.5
		_told["to"] = to
		_fx_new(hit + air, func(n: Node2D, t: float) -> void:
			var k := clampf(t / (hit + air), 0.0, 1.0)
			_falls_on(n, to, 1.5, k), true)
		_threat("coffin", hit + air, func(p: Vector2) -> bool: return p.distance_to(to) < 1.7, 0.1)
		_then(hit, func() -> void:
			say("whirl", 0.0)
			var from := before(0.5, 4.0)
			var spr := _put("box_0", from, Color.WHITE, null, 5.0, 1.0)
			_fx_new(air + 0.02, func(_n: Node2D, t: float) -> void:
				var u := clampf(t / air, 0.0, 1.0)
				var p := from.lerp(to, u)
				var z := lerpf(3.0, -1.8, u) + 2.2 * sin(u * PI)
				var k := "box_%d" % (int(t * 17.0) % 8)
				spr.texture = _pic(k)
				spr.position = Vector2(0, (at.x + at.y + p.x + p.y + 1.0) * Iso.HH)
				spr.offset = seen(p, z).round() + Vector2(_where[k][0], _where[k][1]) - spr.position
				if u >= 1.0:
					spr.visible = false)
			_told["pics"] = _told.get("pics", []) + [[spr, _clock + air + 0.3]])
		_then(hit + air, func() -> void:
			say("shatter", -2.0)
			say("break_pottery", 0.0)
			say("slam", -3.0)
			P.hero.kick(5.0)
			dust(to, 2.2, 18, Color(0.55, 0.45, 0.38))
			burst(to, 0.6, 30, "#d8a24a", 220.0)
			burst(to, 0.5, 12, "#3448b4", 200.0)
			_put("lid_y1", to + Vector2(0.4, -0.5), Color(0.8, 0.74, 0.8), _floor)
			if hero_at().distance_to(to) < 1.45:
				_hits("coffin", 0.30, hero_at() - to, 2.0)
			raise_dead(to + Vector2(0.2, 0.2), true)))
	_told["used:coffin"] = int(_told.get("used:coffin", 0)) + 1


func _crook_home() -> void:
	var s = _told.get("standing")
	if s != null and is_instance_valid(s):
		s.queue_free()
	_told["standing"] = null


## THE TEARING: 3.8 s in which nothing harms the hero.
func tear() -> void:
	state = "tearing"
	threats = []
	_todo = []
	_crook_home()
	play("tear", 0)
	_sun_want = 0.0
	say("palimpsest_hurt", 0.0)
	_still_dead(5.0)
	_then(11.0 / FPS, func() -> void:
		say("bell_ring", -4.0)
		say("chain_snap", -2.0)
		say("colossus_ward_ping", -4.0)
		P.hero.kick(3.0)
		dust(before(3, 1, 0), 1.4, 10)
		dust(before(-3, 1, 0), 1.4, 10))
	_then(14.0 / FPS, func() -> void: _put("laid", kp, Color(0.95, 0.82, 0.92), _floor))
	_then(24.0 / FPS, func() -> void: say("lunge_charge", -2.0))
	_then(30.0 / FPS, func() -> void: say("jab", -4.0))
	_then(38.0 / FPS, func() -> void:
		curse = 0.6
		_curse_want = 1.0
		say("shatter", -2.0)
		say("page_turn", 2.0)
		say("patient_scream", -1.0)
		P.hero.kick(7.0)
		burst(kp + Vector2(0.6, 0.6), 4.0, 40, "#e8cc90", 260.0))
	_then(43.0 / FPS, func() -> void:
		say("palimpsest_roar", 0.0)
		say("curse", 0.0)
		say("f13_whirl", -3.0)
		_wall_of_dust()
		P.hero.kick(8.0))
	# (every lid in the walls falls, the nearest first; and every mummy there is room for steps out)
	var near := coffins.duplicate()
	near.sort_custom(func(p: Dictionary, q: Dictionary) -> bool: return foot_of(p).distance_to(kp) < foot_of(q).distance_to(kp))
	for i in near.size():
		_then(46.0 / FPS + i * 0.075, func() -> void:
			if near[i]["is"] in ["shut", "rattles"]:
				open_up(near[i], near[i]["row"] == 0 and i < 14))
	_then(72.0 / FPS, func() -> void:
		var s := _put("mask", kp + _tear_ground(4.9, 3.0), Color(0.95, 0.8, 0.88))
		_told["mask"] = s
		say("bell_ring", -6.0)
		say("coin", -2.0)
		dust(kp + _tear_ground(4.9, 3.0), 1.0, 8))
	_then(80.0 / FPS, func() -> void: _curse_want = 0.5)
	_then(116.0 / FPS, func() -> void:
		state = "bare"
		_busy = ""
		side = 0
		play("low", 0)
		_rest = 0.35
		_curse_want = 0.42)


## (the tearing has a way of its own, between two of his sides)
func _tear_ground(x: float, y: float) -> Vector2:
	var a := (x * cos(-0.22) + y * sin(-0.22)) * SIZE
	var b := (-x * sin(-0.22) + y * cos(-0.22)) * SIZE
	return Vector2((a + b) * S, (b - a) * S)


## A WALL OF DUST AND LIGHT over the room, out from under him: one front, rolling, torn along its top, hot at its foot; the far half of it
## behind him, the near half before him and low.
const FRONT := """
shader_type canvas_item;
uniform float age = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void fragment() {
	float x = floor(UV.x * 300.0) / 300.0;
	float y = floor(UV.y * 26.0) / 26.0;
	float n = 0.62 * vn(vec2(x * 46.0, y * 2.6 - age * 5.0)) + 0.38 * vn(vec2(x * 120.0 + 7.0, y * 6.0 - age * 9.0));
	float top = 0.45 + 0.55 * vn(vec2(x * 30.0, age * 2.0));
	float d = n + 0.30 - 0.95 * (y / top) - 0.9 * max(0.0, age - 0.45);
	vec4 c = vec4(0.0);
	if (d > 0.0) { c = vec4(0.27, 0.09, 0.25, 0.62); }
	if (d > 0.17) { c = vec4(0.52, 0.16, 0.34, 0.66); }
	if (d > 0.36) { c = vec4(0.86, 0.32, 0.42, 0.72); }
	if (d > 0.55) { c = vec4(1.0, 0.70, 0.46, 0.85); }
	if (y < 0.16 * vn(vec2(x * 90.0, age * 3.0 + 4.0))) { c.a = 0.0; }
	COLOR = c;
}
"""
func _wall_of_dust() -> void:
	var o := kp
	for near in [false, true]:
		var n := Node2D.new()
		var mesh := MeshInstance2D.new()
		var mat := ShaderMaterial.new()
		mat.shader = Shader.new()
		mat.shader.code = FRONT
		mesh.material = mat
		n.position = Vector2(0, (at.x + at.y + o.x + o.y + (5.0 if near else -0.8)) * Iso.HH)
		n.add_child(mesh)
		_stands_there(n)
		_fx_new(0.95, func(_m: Node2D, t: float) -> void:
			var r := 1.0 + 11.5 * (1.0 - pow(1.0 - t / 0.95, 1.8))
			var c := seen(o) - n.position
			var v := PackedVector2Array()
			var uv := PackedVector2Array()
			for i in 49:
				var w := PI * i / 48.0 + (0.0 if near else PI)
				var q := Vector2(cos(w), sin(w)) * r
				# (it breaks on the walls: no further than they stand)
				var f := Vector2((q.x + q.y) * S, (q.y - q.x) * S) + o
				f = Vector2(clampf(f.x, -6.3, 9.4), clampf(f.y, -6.3, 9.4)) - o
				var g := Vector2((f.x - f.y) * 32.0, (f.x + f.y) * 16.0) + c
				v.append(g)
				uv.append(Vector2(float(i) / 48.0 + (0.0 if near else 1.0), 0.0))
				v.append(g - Vector2(0, 46.0 if near else 104.0))
				uv.append(Vector2(float(i) / 48.0 + (0.0 if near else 1.0), 1.0))
			var arr := []
			arr.resize(Mesh.ARRAY_MAX)
			arr[Mesh.ARRAY_VERTEX] = v
			arr[Mesh.ARRAY_TEX_UV] = uv
			var m := ArrayMesh.new()
			m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, arr)
			mesh.mesh = m
			mat.set_shader_parameter("age", t)
			if t > 0.9:
				n.visible = false)
		_told["pics"] = _told.get("pics", []) + [[n, _clock + 1.2]]


## THE LUNGE: from where he crouches to you, both claws.
var _carry := {}
func lunge() -> void:
	_deep = GAPE
	play("lunge", -1, 0.9)
	say("princess_roar", -4.0)
	var q := side
	var hit := _hit_time("lunge")
	var f := way_of(q)
	var go := clampf((hero_at() - kp).dot(f) - 3.4, 0.0, 6.0)
	while go > 0.0 and not _stands(kp + f * go):
		go -= 0.25
	go = maxf(go, 0.0)
	var land := kp + f * (go + 3.7 * SIZE)
	_carry = {"t0": 17.0 / FPS / _pace, "t1": 21.0 / FPS / _pace, "from": kp, "to": kp + f * go}
	_then(0.12, func() -> void:
		_fx_new(hit - 0.12, func(n: Node2D, t: float) -> void:
			var k := clampf(t / (hit - 0.12), 0.0, 1.0)
			_falls_on(n, land, 1.75, k), true))
	_threat("lunge", hit, func(p: Vector2) -> bool: return p.distance_to(land) < 1.95 or _in_band(p, land - f * 3.0, land, 1.1), 0.12)
	_then(hit - 0.14, func() -> void: say("colossus_lunge", 0.0))
	_then(hit, func() -> void:
		say("slam", 0.0)
		say("golem_hammer", -3.0)
		P.hero.kick(6.0)
		_floor_pic("floor_slam_%d" % q, land, 9.0, 0.4, 3.0)
		dust(land, 2.4, 22)
		burst(land, 0.3, 14, "#6f7ad0", 200.0)
		if hero_at().distance_to(land) < 1.75 or _in_band(hero_at(), land - f * 2.6, land, 0.9):
			_hits("lunge", 0.36, hero_at() - kp, 2.4))
	_told["used:lunge"] = int(_told.get("used:lunge", 0)) + 1


## THE CURSE: he rears and screams it out: scarabs in three lanes from under his ribs.
const LANES := [-0.62, 0.0, 0.62]
func spew() -> void:
	_deep = GAPE
	play("spew")
	say("surge_warn", -5.0)
	var q := side
	var hit := _hit_time("spew")
	var o := before(0.0, 1.6, q)
	var L := []
	for a in LANES:
		L.append([o + way_of(q).rotated(a) * 0.8, o + way_of(q).rotated(a) * 10.5])
	_warn_bands(L.map(func(l: Array) -> Array: return _band(l[0], l[1], 0.72)), hit)
	_threat("scarabs", hit, func(p: Vector2) -> bool: return L.any(func(l: Array) -> bool: return _in_band(p, l[0], l[1], 1.0)), 1.9)
	_then(hit, func() -> void:
		say("patient_scream", -1.0)
		say("curse", -4.0)
		P.hero.kick(4.0)
		_curse_want = 0.9
		for l in L:
			_bugs(l[0], l[1]))
	_then(hit + 1.1, func() -> void: _curse_want = 0.42)
	_told["used:spew"] = int(_told.get("used:spew", 0)) + 1


var _swarms: Array = []
func _bugs(a: Vector2, b: Vector2) -> void:
	var d := (b - a).normalized()
	var L := []
	for i in 58:
		L.append([randf_range(0.0, 1.15), randfn(0.0, 0.34), randf_range(6.2, 8.0), randf() * 6.0])
	var q := side_to(d)
	var o := {"a": a, "d": d, "long": a.distance_to(b), "t": 0.0, "bugs": L, "q": q, "tick": 0.0, "n": Node2D.new()}
	o["n"].material = _ink()
	o["n"].texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_floor.add_child(o["n"])
	o["n"].draw.connect(func() -> void:
		for w in 2:
			var k := "bug_%d%d" % [q, w]
			var t := _pic(k)
			var off := Vector2(_where[k][0], _where[k][1])
			for i in L.size():
				var e: Array = L[i]
				var s: float = (o["t"] - float(e[0])) * float(e[2])
				if s < 0.0 or s > o["long"] or (int(o["t"] * 14.0 + float(e[3])) & 1) != w:
					continue
				var p: Vector2 = a + d * s + d.orthogonal() * (float(e[1]) * (0.6 + 0.5 * minf(1.0, s / 3.0)) + 0.1 * sin(s * 2.2 + float(e[3])))
				if p.x < -6.2 or p.y < -6.2 or p.x > 9.4 or p.y > 9.4:
					continue
				o["n"].draw_texture(t, (seen(p) + off).round()))
	_swarms.append(o)


func _swarm(dt: float) -> void:
	for o in _swarms.duplicate():
		o["t"] += dt
		o["tick"] -= dt
		o["n"].queue_redraw()
		var head: float = o["t"] * 7.2
		var tail: float = maxf(0.0, (o["t"] - 1.15) * 6.6)
		if o["tick"] <= 0.0 and tail < o["long"] and _in_band(hero_at(), o["a"] + o["d"] * tail, o["a"] + o["d"] * minf(head, o["long"]), 0.62):
			if _hits("scarabs", 0.12, Vector2.ZERO, 0.0):
				o["tick"] = 0.34
				say("jab", -10.0)
		if o["t"] > 3.2:
			o["n"].queue_free()
			_swarms.erase(o)


## HIS END.
func _dies() -> void:
	state = "dead"
	threats = []
	_todo = []
	for o in _swarms:
		o["n"].queue_free()
	_swarms = []
	play("end", 0)
	say("princess_death", 0.0)
	P.hero.kick(6.0)
	sun = kp
	_sun_want = 1.0
	_curse_want = 0.0
	_then(0.5, func() -> void: say("choir_rise", -2.0))
	for i in 5:
		_then(1.6 + i * 0.8, func() -> void:
			say("smoke_puff", -5.0)
			burst(kp + Vector2(randf_range(-0.6, 0.8), randf_range(-0.6, 0.8)), 2.5 - i * 0.3, 14, "#e2c694", 90.0))
	# (his rings of gold, one after another)
	for i in 4:
		_then(2.4 + i * 0.72, func() -> void:
			_ring_falls(i))
	_then(5.9, func() -> void:
		say("breeze", 0.0)
		say("choir_silent", -4.0))
	_then(6.4, func() -> void:
		_shut_in(false)
		clip = ""
		_figure.queue_redraw()
		_shadow.queue_redraw())
	# (last, the mask, rocking)
	var m = _told.get("mask")
	if m != null and is_instance_valid(m):
		_then(5.6, func() -> void:
			say("coin", -4.0)
			var y0: float = m.position.y
			_fx_new(2.6, func(_n: Node2D, t: float) -> void:
				var a := 0.16 * exp(-t * 1.3) * sin(t * 8.0)
				var piv := Vector2(m.offset.x + m.texture.get_width() * 0.5, m.offset.y + m.texture.get_height() * 0.86)
				m.transform = Transform2D(0.0, Vector2(0, y0)) * Transform2D(0.0, piv) * Transform2D(a, Vector2.ZERO) * Transform2D(0.0, -piv)))


func _ring_falls(i: int) -> void:
	var to: Vector2 = kp + [Vector2(1.6, 0.4), Vector2(0.3, 2.0), Vector2(2.3, 1.7), Vector2(1.1, 2.9)][i]
	var from := kp + Vector2(0.2, 0.2)
	var n := Node2D.new()
	n.position = Vector2(0, (at.x + at.y + to.x + to.y) * Iso.HH)
	_stands_there(n)
	var o := {"t": 0.0}
	n.draw.connect(func() -> void:
		var t: float = o["t"]
		var u := clampf(t / 0.5, 0.0, 1.0)
		var p := from.lerp(to, u)
		var z := lerpf(3.2 - 0.4 * i, 0.0, u * u) + (0.0 if t < 0.5 else 0.45 * absf(sin((t - 0.5) * 9.0)) * exp(-(t - 0.5) * 3.0))
		var c := seen(p, z + 0.12) - n.position
		var tip := 1.0 if t > 1.6 else absf(cos(t * 9.0)) * 0.55 + 0.45
		for q in [[17.0, Color("#4a1c38"), 7.0, 2.0], [17.0, Color("#c8741c"), 5.0, 0.0], [16.0, Color("#f2ae2c"), 3.0, -1.0]]:
			var g := PackedVector2Array()
			for k in 25:
				var a := k * TAU / 24.0
				g.append((c + Vector2(cos(a) * q[0], sin(a) * q[0] * 0.5 * tip + q[3])).snapped(Vector2(1, 1)))
			n.draw_polyline(g, q[1], q[2])
		n.draw_rect(Rect2((c + Vector2(-14, 1)).round(), Vector2(5, 3)), Color("#ffdf6c")))
	_fx_new(1.7, func(_m: Node2D, t: float) -> void:
		o["t"] = t
		n.queue_redraw())
	_then(_since() + 0.5, func() -> void: say("coin", -1.0 - i))


func _since() -> float:
	return ct


func _rattle_all(secs: float) -> void:
	_told["shake"] = _clock + secs


# --- HIS RULES ---

## (how hard he strikes; how much life: set against what a good hand and a careless one make of him: check_pharaoh2.gd)
## (tuned on his own branch against floor 13's hero at 1.35 and 13,600; carried up to floor 24's)
const HARD := 1.4
const LIFE := 34000
const DEF := {"kind": "pharaoh2", "name": "The Pharaoh", "life": 600, "dmgMin": 20, "dmgMax": 26, "speed": 0, "radius": 1.15, "range": 3.0, "windup": 1.0, "cooldown": 2,
	"xp": 300, "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "minDepth": 99, "weight": 0, "size": "boss"}
## what a blow on him is worth: in the shade, in the sun; torn open, his ribs shut away under him, his ribs bare
const BITE := {"shade": 0.36, "sun": 1.5, "low": 0.36, "open": 1.3}
var _rest := 0.0
var _busy := ""
var _coffin_in := 6.0
var _sun_in := 11.0
var _throw_in := 9.0
var _walked := 0.0
var _last := ""
var _going = null


## LAID DOWN IN HIS ROOM as the floor begins (pyramid_floor.gd begin): his life in the game.
func begun_in(mgr) -> void:
	mgr._defs["pharaoh2"] = DEF.duplicate()
	var m = mgr.call_up_as({"kind": "pharaoh2", "name": "The Pharaoh", "figure": "skeleton", "r": 1.15, "life": LIFE, "maxLife": LIFE, "dmgMin": 92.0, "dmgMax": 112.0, "speed": 0.0,
		"boss": true, "xp": 1400, "words": [], "half": [], "carries": []}, at + kp, -7, Vector2(S, S))
	# (written down as the floor's own bosses are, to be laid again if the hero falls: main.gd _retry_wake)
	mgr.boss_recs = [{"m": {"id": m.id, "kind": "pharaoh2", "name": "The Pharaoh", "figure": "skeleton", "x": m.world.x, "y": m.world.y, "fx": S, "fy": S, "r": 1.15, "life": LIFE, "maxLife": LIFE,
		"dmgMin": 92.0, "dmgMax": 112.0, "speed": 0.0, "elite": false, "champion": false, "boss": true, "packId": -7, "xp": 1400, "words": [], "half": [], "carries": [], "state": "sleep"},
		"def": mgr._defs["pharaoh2"], "figure": "skeleton", "drawn": "skeleton", "own": true}]
	take(m)


## He is the one the game's blows know as `m`.
func take(m) -> void:
	m.state = "sleep"
	boss = m
	if Cine.takes(m):
		load("res://scripts/boss_cines/pharaoh2.gd").stand(self)


func come_in(hero) -> bool:
	var h: Vector2 = hero.world - at
	if not hero.alive or h.y > 8.6 or h.x < -6.4 or h.x > 9.5 or h.y < -6.4:
		return false
	# (his entrance: begun as the hero comes in; the fight, once it has let go of him)
	if scene != null:
		if scene.c == null:
			Cine.begin(boss, hero, P.main)
			scene.c = Cine._on
		if scene.c == null or is_instance_valid(scene.c) and not scene.c._out:
			return false
		scene.clear()
		scene = null
		kp = before(0.0, 1.4, 0)
		play("idle", 0)
		awake = true
		_noted()
		_rest = 1.0
		return true
	if not awake:
		awake = true
		_noted()
		_rest = 1.0
		say("colossus_rise", -2.0)
		_shut_in()
	return true


## (his floor has no doors of the game's own, doors.gd, that would note it: the fight has begun; fallen in it, the hero wakes before the gold door)
func _noted() -> void:
	var D: Dictionary = P.land["front"]
	if P.main.retry.is_empty():
		P.main.boss_fight_begun(Vector2((float(D["door"][0]) + float(D["door"][1])) / 2.0, float(D["y"]) + 3.0))


## THE WAY OUT IS SHUT as he wakes: two coffins come down across it, and lie there till he is dust.
var _bars: Array = []
func _shut_in(yes := true) -> void:
	var land: Dictionary = P.land["front"]
	for x in range(int(land["door"][0]) - 1, int(land["door"][1]) + 1):
		P.map.shut[(int(at.y + 9.5)) * P.map.w + x] = 1 if yes else 0
	# (and a fence there: the hero, walking or thrown, is not held by a shut tile)
	var o := at
	P.map.fence = (func(x: float, y: float, r: float) -> bool: return x < o.x - 8.0 or x > o.x + 11.0 or y + r < o.y + 9.42 or y - r > o.y + 10.5) if yes else null
	if yes:
		for i in 2:
			var p := Vector2(-2.3 + 2.5 * i, 9.3)
			_then(0.12 + 0.2 * i, func() -> void:
				_bars.append(_put("lid_x%d" % i, p, Color(0.86, 0.8, 0.88)))
				say("slam", -2.0)
				P.hero.kick(3.0)
				dust(p + Vector2(1.2, 0), 1.6, 14, Color(0.5, 0.42, 0.38)))
	else:
		for b in _bars:
			if is_instance_valid(b):
				burst(Vector2(0, 9.3), 0.4, 10, "#c8a26a", 90.0)
				b.queue_free()
		_bars = []


## His ribs lie bare: after a lunge, while he heaves himself up; and while he screams.
func ribs_bare() -> bool:
	return state == "bare" and (clip == "lunge" and ct * FPS * _pace > 22.0 or clip == "spew" and ct * FPS > 10.0 and ct * FPS < 50.0)


## Whether a blow bites deep now: he stands in the sun, or his ribs are bare; and there is still something there to bite.
func ripe() -> bool:
	return _deep > 0.0 and (in_sun() if state == "wound" else ribs_bare())


## WHO STRIKES BETTER WINS FASTER, by a soft hand on the scales: the more of him goes in a second, the less a blow of it bites, by a power (EVEN):
## struck twice as hard he falls in two thirds of the time. And one stay in the sun, one opening of his ribs costs him STAY and GAPE of his life at
## the very most; then the shaft goes out and comes in elsewhere, or his ribs clap shut.
const STAY := 0.26
const GAPE := 0.13
const EVEN := 0.42
const PACE_OF := 0.0085
const OVER_SECS := 9.0
var _deep := STAY
var _rate := PACE_OF
var _life_was := -1.0
## (for check_pharaoh2.gd: a hero who strikes so many times harder)
var gear := 1.0
func bitten() -> float:
	var k := gear * _soft()
	if ripe():
		return k * (BITE["sun"] if state == "wound" else BITE["open"])
	return k * (BITE["shade"] if state == "wound" else BITE["low"])


func _soft() -> float:
	return clampf(pow(PACE_OF / maxf(_rate, 0.0001), EVEN), 0.35, 1.7)


func _count_life(m, dt: float) -> void:
	_rate *= exp(-dt / OVER_SECS)
	if _life_was < 0.0 or m.life > _life_was:
		_life_was = m.life
	if m.life < _life_was:
		var lost: float = (_life_was - m.life) / m.max_life
		_life_was = m.life
		_rate += lost / _soft() / OVER_SECS
		if _deep > 0.0 and (in_sun() if state == "wound" else ribs_bare()):
			_deep -= lost
			if _deep <= 0.0:
				_told["spent"] = int(_told.get("spent", 0)) + 1
				if state == "wound":
					_sun_in = 0.0
					say("smoke_puff", 0.0)
					burst(kp + Vector2(0.7, 0.7), 4.0, 30, "#e8cc90", 200.0)
				else:
					say("jab", -2.0)
					if clip == "lunge":
						_pace = 1.7


func life_floor(m) -> float:
	var least: float = ceilf(m.max_life * 0.5) if state in ["wound", "tearing"] else 0.0
	if ripe() and _life_was > 0.0:
		least = maxf(least, _life_was - m.max_life * (_deep + 0.004))
	return least if least > m.max_life * 0.015 else 0.0


var _white := 0.0
func pained(_dmg: float, crit: bool) -> void:
	_white = 1.0 if ripe() else 0.45
	if _clock - float(_told.get("pained", -9.0)) < (0.3 if crit else 0.5):
		return
	_told["pained"] = _clock
	var p := kp + Vector2(0.7, 0.7)
	if ripe():
		say("palimpsest_hurt", -3.0)
		P.hero.kick(2.0)
		burst(p, 2.6, 16, "#ffdf6c" if state == "wound" else "#ff4f8a", 190.0)
	else:
		say("hit", -5.0)
		burst(p, 2.2, 5, "#94694f", 90.0)


func _stands(p: Vector2) -> bool:
	return p.distance_to(Vector2(2.6, 2.6)) < kp.distance_to(Vector2(2.6, 2.6)) - 0.001 and p.x + p.y > 2.4 or p.x > -5.0 and p.y > -5.0 and p.x < 8.4 and p.y < 8.4 and p.x + p.y > 2.4


func _turn_to(d: Vector2) -> bool:
	var want := side_to(d)
	if want == side:
		return true
	if _clock - float(_told.get("turned", -9.0)) > (0.12 if state == "wound" else 0.055):
		_told["turned"] = _clock
		side = posmod(side + (1 if posmod(want - side, 8) <= 4 else -1), 8)
	return side == want


## The hero in one of his sides' own ground: x to his left, y before him, in the sculpt's tiles.
func _in_side(q: int) -> Vector2:
	var d := (hero_at() - kp) / SIZE
	var f := way_of(q)
	return Vector2(d.dot(Vector2(f.y, -f.x)), d.dot(f))


## WHAT HE DOES NEXT, asked every step he is awake (pharaoh2_boss.gd tick).
func mind(m, dt: float) -> void:
	# (his body in the game is where he stands, brought a little toward the hero: by the throne a bolt would else end on its steps)
	var w := kp + Vector2(0.35, 0.35)
	var to: Vector2 = hero_at() - w
	for i in 7:
		var c := w + to.normalized() * minf(0.2 * i, maxf(0.0, to.length() - 0.6))
		if i == 6 or P.hero.map.flies(at.x + c.x, at.y + c.y, 0.3):
			w = c
			break
	m.world = at + w
	m.face = way_of(side)
	if scripted or not awake and not come_in(P.hero):
		return
	_count_life(m, dt)
	if state == "wound" and m.life <= m.max_life * 0.5 + 1.0 and _busy in ["", "walk"]:
		_busy = "tear"
		tear()
		return
	if state == "tearing" or state == "dead":
		return
	if not P.hero.alive:
		if _busy == "walk":
			_stop()
		return
	_rest -= dt
	_watch(dt)
	if state == "wound":
		_as_king(dt)
	else:
		_as_beast(dt)


## HOW LONG THE HERO HAS STOOD at his feet, and in one place: the first is trodden on, the second closed round by the dead of the racks.
const AT_FEET := 1.8
const STOOD := 2.6
var _near := 0.0
var _stood := 0.0
var _anchor := Vector2.INF
var _closer := 0.0
func _watch(dt: float) -> void:
	var h := hero_at()
	_near = _near + dt if h.distance_to(kp) < 2.9 else maxf(0.0, _near - dt * 1.4)
	if _anchor == Vector2.INF or h.distance_to(_anchor) > 1.7:
		_anchor = h
		_stood = 0.0
	_stood += dt
	_closer -= dt
	var close := _stood > STOOD
	var up := 0
	for e in risen:
		if e["gone"] or not is_instance_valid(e["m"]):
			continue
		up += 1
		e["m"].speed = 3.3 if close else 1.9
	if not close or _closer > 0.0 or up >= 6:
		return
	_closer = 1.9
	# (the nearest lid; torn open they stand open already, and one steps out)
	var L := coffins.filter(func(q: Dictionary) -> bool: return q["row"] == 0 and (q["is"] == "shut" if state == "wound" else q["is"] == "open"))
	if L.is_empty():
		return
	L.sort_custom(func(p: Dictionary, q: Dictionary) -> bool: return foot_of(p).distance_to(h) < foot_of(q).distance_to(h))
	if state == "wound":
		rattle(L[0], 1.5)
	else:
		var c: Dictionary = L[randi() % mini(3, L.size())]
		burst(foot_of(c), 1.0, 8, "#c8a26a", 90.0)
		raise_dead(foot_of(c) + (Vector2(0, 1.05) if c["wall"] == "y" else Vector2(1.05, 0)))


func _stop() -> void:
	_busy = ""
	play("idle" if state == "wound" else "low")


func _done() -> bool:
	return ct * FPS * _pace >= float(_moves[clip]["len"]) - 0.5


func _as_king(dt: float) -> void:
	_coffin_in -= dt
	_sun_in -= dt
	_throw_in -= dt
	# (his coffins open by themselves, one after another)
	if _coffin_in <= 0.0:
		_coffin_in = 8.5
		var c := coffins.filter(func(q: Dictionary) -> bool: return q["is"] == "shut" and q["row"] == 0)
		if not c.is_empty() and risen.filter(func(e: Dictionary) -> bool: return not e["gone"]).size() < 5:
			rattle(c.pick_random(), 4.2)
	if _near >= AT_FEET and (_busy == "walk" or _busy == "" and _clip_is("idle")) and hero_at().distance_to(kp) < 3.4:
		_near = 0.0
		_busy = "turn"
		_told["next"] = "sweep"
		_told["on"] = side_to(hero_at() - kp)
		play("idle")
		return
	if _busy == "" and _clip_is("idle"):
		var d := hero_at() - kp
		if _rest > 0.0:
			_turn_to(d)
			return
		# (what reaches him from here, which of his two nearest sides puts it on him; else he walks)
		var q0 := side_to(d)
		var pick := ""
		var on := q0
		for q in [q0, posmod(q0 + 1, 8), posmod(q0 - 1, 8)]:
			var v := _in_side(q)
			if pick == "" and _last != "crook" and absf(v.x - HOOK_X) < 1.25 and v.y > 3.2 and v.y < 9.0:
				pick = "crook"
				on = q
		if pick == "":
			var v := _in_side(q0)
			if v.y > -1.0 and v.y < 13.5 and (_last != "flail" or bool(_told.get("came", false))):
				pick = "flail"
		if _throw_in <= 0.0:
			var c := _nearest_box()
			if not c.is_empty():
				pick = "coffin"
				_going = c
		# (between two blows he comes on, always: so he can be drawn where the sun is)
		if not bool(_told.get("came", false)) and pick != "coffin" and d.length() > 1.6:
			pick = ""
		if pick in ["crook", "flail"]:
			_busy = "turn"
			_told["next"] = pick
			_told["on"] = on
		else:
			_busy = "walk"
			_walked = 0.0
			_told["came"] = true
			_told["next"] = pick
			play("walk")
	elif _busy == "turn":
		if _turn_to(way_of(int(_told["on"]))):
			_busy = "blow"
			_last = _told["next"]
			_told["came"] = false
			call(_last)
	elif _busy == "walk":
		_step(dt)
	elif _busy == "blow" and _done() and clip != "rip":
		if clip == "throw":
			_crook_home()
		_rest = 0.45
		_stop()


func _clip_is(c: String) -> bool:
	return clip == c


func _nearest_box() -> Dictionary:
	var best := {}
	var far := 99.0
	for c in coffins:
		if c["is"] == "shut" and c["row"] == 0 and _box_place(c).distance_to(kp) < far:
			far = _box_place(c).distance_to(kp)
			best = c
	return best


## Where he stands to tear that one out.
func _box_place(c: Dictionary) -> Vector2:
	var p := foot_of(c) + (Vector2(0.8, 2.75) if c["wall"] == "y" else Vector2(2.75, -0.8))
	return Vector2(minf(p.x, 7.9), minf(p.y, 7.9))


## A STEP OF HIS: every one is a blow. He goes along his sides' own ways only, turns at a footfall, and his feet do not slide.
const STRIDE := 2.24 * SIZE / (0.6 * 48.0 / FPS)
func _step(dt: float) -> void:
	var box: bool = _told["next"] == "coffin"
	var goal := _box_place(_going) if box else hero_at()
	var d := goal - kp
	var was := fmod(ct - dt, 0.8)
	var foot := fmod(ct, 0.8) < was or ct <= dt
	if foot:
		_walked += 1.0
		var q := side_to(d)
		if q != side:
			side = posmod(side + (1 if posmod(q - side, 8) <= 4 else -1), 8)
		if ct > dt:
			_footfall()
	var to := kp + way_of(side) * STRIDE * dt
	if _stands(to):
		kp = to
	elif foot and _walked > 1.0:
		if box:
			_throw_in = 7.0
		_rest = 0.0
		_stop()
		return
	if box:
		if d.length() < 0.9 or _walked > 10.0:
			if d.length() < 1.6 and _going["is"] == "shut":
				kp += d
				_busy = "blow"
				_last = "coffin"
				_throw_in = 14.0
				side = side_to(hero_at() - kp)
				rip(_going)
			else:
				_throw_in = 8.0
				_stop()
	elif foot and _walked > 2.5:
		var v := _in_side(side_to(hero_at() - kp))
		if v.length() < 9.0 or _walked > 5.0:
			_rest = 0.05
			_stop()
			if _walked > 5.0 and v.y <= 0.0:
				_busy = "turn"
				_told["next"] = "flail"
				_told["on"] = side_to(hero_at() - kp)


func _footfall() -> void:
	var p := before(0.72 if int(roundf(ct / 0.8)) % 2 == 0 else -0.72, 1.1)
	say("slam", -7.0)
	P.hero.kick(2.2)
	dust(p, 1.1, 8)
	_rattle_all(0.18)
	if hero_at().distance_to(p) < 1.15:
		_hits("foot", 0.16, hero_at() - kp, 1.2)


const PROWL := 4.0 * 1.45 * SIZE / (20.0 / FPS)
const PROWL_PACE := 0.42
func _as_beast(dt: float) -> void:
	var d := hero_at() - kp
	if _busy == "" and _clip_is("low"):
		if _rest > 0.0:
			_turn_to(d)
			return
		var v := _in_side(side_to(d))
		if _last != "spew" and int(_told.get("lunges", 0)) >= 2:
			_told["next"] = "spew"
			_told["lunges"] = 0
			_busy = "turn"
		elif v.y < 10.5 and absf(v.x) < 2.8 and (_last != "near" or v.y > 3.4 or _near >= AT_FEET):
			_near = 0.0
			_told["next"] = "lunge"
			_told["lunges"] = int(_told.get("lunges", 0)) + 1
			_busy = "turn"
		else:
			_busy = "prowl"
			_walked = 0.0
			play("prowl", -1, PROWL_PACE)
	elif _busy == "turn":
		if _turn_to(d):
			_busy = "blow"
			_last = _told["next"]
			call(_last)
	elif _busy == "prowl":
		_walked += dt
		# (round him rather than at him, when he is near)
		var go := d if d.length() > 5.0 else (d.orthogonal() * (1.0 if int(_told.get("used:lunge", 0)) % 2 else -1.0) - d * 0.35)
		_turn_to(go)
		var to := kp + way_of(side) * PROWL * PROWL_PACE * dt
		if _stands(to):
			kp = to
		else:
			_walked += dt * 3.0
		if _walked > 0.95:
			_rest = 0.0
			_last = "prowl"
			_stop()
	elif _busy == "blow" and _done():
		_rest = 0.12
		if d.length() < 3.0:
			_last = "near"
		_stop()


## (a blow near a coffin that is opening breaks it: pyramid_floor.gd struck)
func struck(where: Vector2, rad: float) -> void:
	for c in coffins:
		if c["is"] == "rattles" and (foot_of(c) + (Vector2(0, 0.5) if c["wall"] == "y" else Vector2(0.5, 0))).distance_to(where - at) < rad + 1.25:
			smash(c)


# --- EVERY STEP ---

const SPOTS := [Vector2(2.0, 2.0), Vector2(6.3, 1.4), Vector2(1.4, 6.3), Vector2(5.8, 5.8), Vector2(5.0, -2.2), Vector2(-2.2, 5.0)]
func _sunshine(dt: float) -> void:
	# (till he has stepped off his plinth the light is his entrance's)
	_shaft.visible = scene == null or scene.dark() < 1.0
	if scene != null and scene.dark() > 0.0:
		_shaft_mat.set_shader_parameter("strong", snappedf(1.0 - scene.dark(), 0.25))
		_shaft_place()
		return
	var was := sun_on
	sun_on = move_toward(sun_on, _sun_want, dt / 0.35)
	if state == "wound" and awake:
		if _sun_in <= 0.0 and _sun_want > 0.5:
			_sun_want = 0.0
		if sun_on <= 0.0 and _sun_want < 0.5:
			# (it comes in somewhere else: not on him, not far from the hero)
			var L := SPOTS.filter(func(p: Vector2) -> bool: return p.distance_to(sun) > 1.0 and p.distance_to(kp) > 2.9)
			L.sort_custom(func(p: Vector2, q: Vector2) -> bool: return p.distance_to(hero_at()) < q.distance_to(hero_at()))
			sun = L[randi() % mini(3, L.size())]
			_sun_want = 1.0
			_sun_in = 14.0
			_deep = STAY
			say("mirror_rise", -10.0)
	curse = move_toward(curse, _curse_want, dt / 0.5)
	if was != sun_on or curse > 0.0 or int(_told.get("lit", 0)) == 0:
		_told["lit"] = 1
		_light()
	_shaft_mat.set_shader_parameter("strong", snappedf(sun_on, 0.25))
	_shaft_place()
	_smokes()


func _shaft_place() -> void:
	var o := seen(sun)
	_shaft.get_parent().position = Vector2(o.x, (at.x + at.y + maxf(sun.x + sun.y, 0.0) - 0.4) * Iso.HH)
	_shaft.position = Vector2(0, o.y - _shaft.get_parent().position.y)


func _smokes() -> void:
	# (in it his linen smokes)
	if state == "wound" and in_sun() and awake:
		if _clock - float(_told.get("smoke", -9.0)) > 0.13:
			_told["smoke"] = _clock
			var p := kp + Vector2(randf_range(-0.5, 0.9), randf_range(-0.5, 0.9))
			burst(p, randf_range(2.0, 6.0), 2, ["#ffdf6c", "#e8cc90", "#fffbe2"].pick_random(), 60.0)
		if not bool(_told.get("in_sun", false)):
			say("smoke_puff", -2.0)
	_told["in_sun"] = state == "wound" and in_sun()


func _open_them(dt: float) -> void:
	var shake: bool = _clock < float(_told.get("shake", -9.0))
	for c in coffins:
		if c["is"] == "rattles":
			c["t"] -= dt
			if c["t"] <= 0.0:
				open_up(c)
				continue
			if int(_clock * 5.0) != int((_clock - dt) * 5.0):
				say("jab", -16.0)
				burst(foot_of(c) + (Vector2(0, 0.5) if c["wall"] == "y" else Vector2(0.5, 0)), 1.6, 1, "#ff4f8a", 40.0)
		if c["s"] != null and is_instance_valid(c["s"]) and (shake or c["is"] == "rattles" or c.has("off")):
			var k := 0.0
			if c["is"] == "rattles":
				k = 1.0 + 1.6 * (1.0 - c["t"] / c["t0"])
			elif shake:
				k = 1.0
			c["s"].position = c["at0"] + (Vector2(randf_range(-k, k), randf_range(-k, 0.3)).round() if k > 0.0 else Vector2.ZERO)
			if k > 0.0:
				c["off"] = true
			else:
				c.erase("off")
			if c["is"] == "rattles":
				c["s"].modulate = Color(1.7, 0.95, 1.25) if int(_clock * 7.0) % 2 == 0 else Color(1.25, 1.0, 1.1)


## THE CAMERA: he is the biggest thing in the room: it stands back a little and looks between him and the hero, softly, the hero never near an edge.
const FAR_BACK := 0.88
const FARTHEST := 0.70
## How high he reaches in this move, dots over his feet, his raised hand with him (a crook's end may leave the picture).
var _tops := {}
func _top() -> float:
	var k := clip + _key()
	if not _tops.has(k):
		var up := 0.0
		for F in _frames():
			for i in range(0, F.size(), 6):
				up = maxf(up, -float(F[i + 5]))
		_tops[k] = clampf(up, 200.0, 385.0)
	return _tops[k]


func _look(dt: float) -> void:
	var h = P.hero
	if h == null or h._cam == null or not looking:
		return
	var here: bool = awake and h.alive and hero_at().length() < 16.0 and h.world.y < at.y + 10.0
	if not here and _zoom >= 0.999 and _lean == Vector2.ZERO:
		return
	var z := FAR_BACK if here else 1.0
	# (the hero's feet and his raised hand, both in the picture: up toward him, and further off if it must be)
	var high := 0.0
	if here and clip != "":
		high = seen(kp).y - _top() - 42.0 / _zoom
		z = clampf(h.get_viewport_rect().size.y / maxf(1.0, maxf(h.position.y + 62.0, seen(kp).y + 20.0) - seen(kp).y + _top() + 60.0), FARTHEST, FAR_BACK)
	_zoom += (z - _zoom) * (1.0 - exp(-dt * 2.2))
	if absf(_zoom - z) < 0.002:
		_zoom = z
	h._cam.zoom = Vector2(_zoom, _zoom)
	var to := Vector2.ZERO
	if here:
		var view: Vector2 = h.get_viewport_rect().size / _zoom
		var me: Vector2 = h.position - Vector2(0, 34)
		var o := seen(kp) - Vector2(0, 150.0 if state != "bare" else 90.0)
		var k := 0.5 if state in ["wound", "bare"] else 0.85
		# (a great blow: where it comes down is in the picture with him)
		if clip in ["flail", "crook", "spew", "lunge"]:
			o = o.lerp(seen(before(0.0, 7.0)), 0.42)
			k = 0.6
		var want := me.lerp(o, k)
		want.x = clampf(want.x, me.x - view.x * 0.33, me.x + view.x * 0.33)
		want.y = clampf(want.y, me.y - view.y * 0.27, me.y + view.y * 0.32)
		if clip != "":
			want.y = minf(want.y, high + view.y * 0.5 - 24.0)
			want.y = maxf(want.y, me.y + 34.0 + 40.0 - view.y * 0.5 - 24.0)
		to = want - h.position + Vector2(0, 24)
	_lean += (to - _lean) * (1.0 - exp(-dt * 3.0))
	if not here and _lean.length() < 0.5:
		_lean = Vector2.ZERO
	h.lean = _lean.round()


func _process(dt: float) -> void:
	if P == null or P.hero == null or not is_instance_valid(P.hero):
		return
	_clock += dt
	ct += dt * _pace
	# (the game's own retry of him: he stands there awake)
	if scene != null and scene.c == null and not Cine.takes(boss):
		scene.clear()
		scene = null
		play("idle", 0)
	threats = threats.filter(func(t: Dictionary) -> bool: return _clock < t["until"])
	if threats.any(func(t: Dictionary) -> bool: return t["strike"] - _clock < 0.55):
		_still_dead(0.5)
	for q in _todo.duplicate():
		q[0] -= dt
		if q[0] <= 0.0:
			_todo.erase(q)
			q[1].call()
	if clip == "lunge" and not _carry.is_empty():
		var u := clampf((ct / _pace - float(_carry["t0"])) / (float(_carry["t1"]) - float(_carry["t0"])), 0.0, 1.0)
		if u > 0.0:
			kp = Vector2(_carry["from"]).lerp(_carry["to"], u)
	if _told.has("march") and _stands(kp + way_of(side) * float(_told["march"]) * dt):
		kp += way_of(side) * float(_told["march"]) * dt
		if clip == "walk" and fmod(ct, 0.8) < dt:
			_footfall()
	if clip != "":
		_show()
	_white = maxf(0.0, _white - dt / 0.14)
	_body_mat.set_shader_parameter("white", 0.38 if _white > 0.6 else (0.16 if _white > 0.1 else 0.0))
	var hp: Vector2 = P.hero.position
	var behind: bool = scene == null and P.hero.world.x + P.hero.world.y < at.x + at.y + kp.x + kp.y and state != "tearing"
	_body_mat.set_shader_parameter("him", Vector3(hp.x, hp.y - 34.0, 1.0 if behind else 0.0))
	# (nobody walks through his legs)
	if state in ["wound", "bare"] and awake and clip != "lunge":
		var d := hero_at() - kp
		if d.length() < 0.95 and P.hero._act != "lunge":
			var to: Vector2 = P.hero.world + (d.normalized() if d.length() > 0.01 else Vector2(S, S)) * minf(0.95 - d.length(), dt * 6.0)
			if P.monsters != null and P.monsters.clear(to.x, to.y, 0.3):
				P.hero.world = to
	# (fallen, he gets up elsewhere: the way in is open again, and the king waits)
	if awake and not scripted and state in ["wound", "bare"] and hero_at().length() > 16.0:
		awake = false
		_shut_in(false)
		if boss != null and is_instance_valid(boss):
			boss.state = "sleep"
	_sunshine(dt)
	_open_them(dt)
	_swarm(dt)
	_the_risen(dt)
	_look(dt)
	for f in _fx.duplicate():
		f["t"] += dt
		if f["t"] > f["life"]:
			f["node"].queue_free()
			_fx.erase(f)
		else:
			f["node"].queue_redraw()
	for q in _told.get("pics", []).duplicate():
		if _clock > q[1]:
			if is_instance_valid(q[0]):
				q[0].queue_free()
			_told["pics"].erase(q)
