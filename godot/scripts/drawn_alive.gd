## DRAWN ALIVE: a figure that is not painted in pictures but drawn as it moves, in a small scene of its own whose camera looks down exactly as
## the game does (30 degrees), one dot of it one dot of the game's pictures; what comes out is laid into the game as one picture. For any
## boss: `extends` this; give it `ramps` (rows of ten tones) and `grain`, call `make_scene`, `add` its shapes, move them each frame, then
## `lay_in`. Nothing in here knows what the figure is. The flood spirit (flood_spirit.gd) is the first drawn so.
##   THE ROOM: tiles. x to the right of the screen, y up, z toward the eye; (0, 0, 0) the floor under its foot. `room` and `world_of` go
##     from the game's floor to it and back.
##   SOLIDS: meshes baked by a tool (src/art/flood_solids.ts `sculpt`), each dot with its stuff, how far it bends and how open it lies.
##   DROPS: told once where they leave, how fast and when; the shader flies them. `loose`: solids let go, falling with their own weight.
##   OVER THE HERO: what of it is nearer the eye than he is, is drawn once more in a small window round him.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const TILE := 45.254834
const UP := 39.191836
const DOWN := 22.627417
const WIN := 224

const COMMON := """
uniform sampler2D ramps : filter_nearest, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform vec4 lamp = vec4(0.0, -99.0, 0.0, 0.0);
uniform float now = 0.0;
uniform float flash = 0.0;
// (lightning: for two pictures everything stands in cold light)
uniform float bolt = 0.0;
uniform vec3 blow = vec3(0.0);
const vec3 SUN = vec3(-0.52, 0.74, 0.42);
const vec3 EYE = vec3(0.0, 0.5, 0.8660254);
// (this small scene's colours reach the game as they are given: nothing is turned to light and back)
vec3 back(vec3 c) { return c; }
vec3 pick(float tone, float row, vec2 at) {
	float d = (mod(floor(at.x) + floor(at.y), 2.0) - 0.5) * 0.55;
	vec3 c = texelFetch(ramps, ivec2(int(clamp(floor(tone + bolt * 2.6 + 0.5 + d), 0.0, 9.0)), int(row)), 0).rgb;
	return mix(c, vec3(0.82, 0.95, 1.0) * (0.35 + 0.65 * dot(c, vec3(0.34))), bolt * 0.45);
}
"""
## WHAT IT HAS TAKEN: wood, bone, iron, rock and canvas, wet. A tree's roots bend by `grip` about its root ball.
const SOLID := """
shader_type spatial;
render_mode unshaded, cull_back;
""" + COMMON + """
uniform float grip = 0.0;
uniform float spread = 0.0;
uniform float ball = 3.7;
uniform float deep = 0.0;
varying vec3 wp;
varying vec3 wn;
varying vec3 lp;
void vertex() {
	vec3 P = VERTEX;
	vec3 N = NORMAL;
	float w = COLOR.g;
	if (w > 0.0) {
		P.x *= 1.0 + spread * w;
		float a = grip * w;
		vec2 q = vec2(P.y - ball, P.z);
		q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
		P.y = q.x + ball;
		P.z = q.y;
		N.yz = vec2(N.y * cos(a) - N.z * sin(a), N.y * sin(a) + N.z * cos(a));
	}
	lp = VERTEX;
	VERTEX = P;
	NORMAL = N;
	wp = (MODEL_MATRIX * vec4(P, 1.0)).xyz;
	wn = normalize(mat3(MODEL_MATRIX) * N);
}
void fragment() {
	// (the rock it stands on hides what is under it)
	if (wp.y < -0.02) discard;
	vec3 N = normalize(wn);
	float stuff = floor(COLOR.r * 8.0 + 0.5);
	vec2 at = vec2(lp.x * 0.23 + lp.z * 0.31, lp.y * 0.09);
	vec4 a = texture(grain, stuff == 3.0 ? at * 2.0 : at);
	vec4 b = texture(grain, at * vec2(2.7, 4.1) + 0.4);
	float lit = dot(N, SUN);
	vec3 to = lamp.xyz - wp;
	float dl = dot(to, to);
	float warm = lamp.w * 3.4 * max(dot(N, normalize(to)), 0.0) / (1.0 + dl * 0.5);
	vec3 R = reflect(-EYE, normalize(N + 0.35 * (vec3(a.r, b.g, a.g) - 0.5)));
	float shine = smoothstep(0.9, 0.99, dot(R, normalize(vec3(-0.35, 0.9, 0.05))));
	float base = stuff == 1.0 ? 4.0 : (stuff == 2.0 ? 2.6 : (stuff == 4.0 ? 4.2 : 3.1));
	float cut = stuff == 1.0 ? 1.6 : 3.6;
	float tone = base + 3.5 * lit + warm + cut * (a.r - 0.5) + 1.6 * (b.g - 0.5) - 3.4 * (1.0 - COLOR.b) + (stuff == 1.0 || stuff == 3.0 ? 1.0 : 2.4) * shine;
	if (stuff == 1.0 && a.b < 0.07) tone -= 1.7;
	tone -= deep;
	vec3 c = pick(tone, 3.0 + stuff, FRAGCOORD.xy);
	// (a seam of dark where one part turns away before another)
	if (dot(N, EYE) < 0.16) c = mix(c, vec3(0.055, 0.047, 0.14), 0.75);
	c = mix(c, vec3(1.0, 0.86, 0.9), flash * (0.12 + 0.75 * exp(-dot(wp - blow, wp - blow) / 5.0)));
	ALBEDO = back(c);
}
"""
## A FIRE of a few dots: the eyes' (pink to gold) and the lamp's (honest orange).
const FIRE := """
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never;
""" + COMMON + """
uniform float kind = 0.0;
uniform float k = 1.0;
uniform float seed = 0.0;
void vertex() {
	vec3 o = MODEL_MATRIX[3].xyz;
	vec3 P = o + vec3(1.0, 0.0, 0.0) * VERTEX.x + vec3(0.0, 0.8660254, -0.5) * VERTEX.y + EYE * VERTEX.z;
	POSITION = PROJECTION_MATRIX * (VIEW_MATRIX * vec4(P, 1.0));
}
void fragment() {
	vec2 p = floor(vec2(UV.x, 1.0 - UV.y) * vec2(9.0, 13.0));
	float beat = floor(now * 11.0);
	float x = abs(p.x - 4.0 - (p.y > 5.0 ? floor(fract(sin(beat * 12.9 + seed + p.y) * 43.7) * 3.0) - 1.0 : 0.0));
	float high = 6.0 + floor(4.0 * fract(sin(beat * 7.3 + seed * 3.0) * 91.1)) * k + 1.0;
	float w = p.y < 1.0 ? 1.0 : (p.y < 5.0 ? 2.0 : (p.y < high - 1.0 ? 1.0 : 0.0));
	if (p.y >= high || x > w + (kind > 0.5 && p.y < 5.0 ? 0.0 : 0.0) || k <= 0.02) discard;
	float hot = (w - x) + (p.y < 5.0 ? 1.0 : 0.0) - (p.y < 1.0 ? 1.0 : 0.0);
	vec3 c;
	if (kind < 0.5) c = hot > 2.5 ? vec3(1.0, 0.95, 0.72) : (hot > 1.5 ? vec3(1.0, 0.69, 0.44) : (hot > 0.5 ? vec3(1.0, 0.31, 0.54) : vec3(0.75, 0.125, 0.416)));
	else c = hot > 2.5 ? vec3(1.0, 0.99, 0.86) : (hot > 1.5 ? vec3(1.0, 0.88, 0.5) : (hot > 0.5 ? vec3(1.0, 0.66, 0.24) : vec3(0.82, 0.36, 0.12)));
	ALBEDO = back(c);
	ALPHA = 1.0;
}
"""
## DROPS thrown: each told once where it left, how fast and when; it flies and falls by itself.
const DROPS := """
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, skip_vertex_transform;
""" + COMMON + """
varying float tone;
varying flat float gone;
varying flat float row;
void vertex() {
	vec3 from = MODEL_MATRIX[3].xyz;
	vec3 v = MODEL_MATRIX[0].xyz;
	vec3 q = MODEL_MATRIX[1].xyz; // born, life, size
	float t = now - q.x;
	gone = (t < 0.0 || t > q.y) ? 1.0 : 0.0;
	float gr = 9.2;
	vec3 P = from + v * t - vec3(0.0, 0.5 * gr * t * t, 0.0);
	vec3 vel = v - vec3(0.0, gr * t, 0.0);
	vec2 s = vec2(vel.x, vel.y * 0.866 - vel.z * 0.5);
	float sp = length(s);
	vec2 d = sp > 0.01 ? s / sp : vec2(0.0, 1.0);
	float long_ = q.z * (1.0 + min(sp * 0.16, 2.2));
	float wide = q.z * (1.0 - 0.4 * t / q.y);
	// (come down: a flat star of it, and gone)
	float down = (v.y + sqrt(max(v.y * v.y + 2.0 * gr * from.y, 0.0))) / gr;
	if (t > down) { P = from + v * down; P.y = 0.03; long_ = q.z * 0.5; wide = q.z * (1.4 + 9.0 * (t - down)); d = vec2(0.0, 1.0); if (t > down + 0.14) gone = 1.0; }
	vec2 o = d * VERTEX.y * long_ + vec2(d.y, -d.x) * VERTEX.x * wide;
	P += vec3(1.0, 0.0, 0.0) * o.x + vec3(0.0, 0.8660254, -0.5) * o.y + EYE * 0.05;
	row = MODEL_MATRIX[2].x;
	tone = (row > 0.5 ? 3.4 : 6.0) + 3.2 * fract(q.x * 77.7 + q.z * 31.0) - 1.5 * t / q.y;
	VERTEX = (VIEW_MATRIX * vec4(P, 1.0)).xyz;
	if (gone > 0.5) VERTEX = vec3(0.0, 0.0, 999.0);
}
void fragment() {
	if (gone > 0.5) discard;
	ALBEDO = back(pick(tone, row, vec2(0.0)));
	ALPHA = 0.4;
}
"""
## THE LAMP'S OWN LIGHT, once it stands on the rock with no water round it: rings of it, dithered.
const HALO := """
shader_type canvas_item;
render_mode unshaded, blend_add;
uniform float bright = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at);
	float d = length(p * vec2(1.0, 1.25)) / 84.0;
	float dith = (mod(p.x + p.y, 2.0) - 0.5) * 0.12;
	float l = floor(clamp((1.0 - d) * bright + dith, 0.0, 1.0) * 6.0 + 0.5) / 6.0;
	COLOR = vec4(vec3(1.0, 0.55, 0.2) * l * l * 0.62, 1.0);
}
"""
## THE PICTURE LAID INTO THE GAME: the enemy's edge round what is solid; drops and sheets have none.
const LAY := """
shader_type canvas_item;
render_mode unshaded;
uniform float edge = 1.0;
uniform float shown = 1.0;
// (over the hero: where it would hide him it is seen through: his middle in it, how far round him)
uniform vec4 open = vec4(0.0);
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	float a = t.a;
	vec3 c = a > 0.0 ? t.rgb / a : vec3(0.0);
	if (a > 0.0 && a < 0.55) a = 0.86;
	else if (a >= 0.55) a = max(a, 0.7);
	if (t.a < 0.55 && edge > 0.0) {
		float n = max(max(texture(TEXTURE, UV + vec2(TEXTURE_PIXEL_SIZE.x, 0.0)).a, texture(TEXTURE, UV - vec2(TEXTURE_PIXEL_SIZE.x, 0.0)).a), max(texture(TEXTURE, UV + vec2(0.0, TEXTURE_PIXEL_SIZE.y)).a, texture(TEXTURE, UV - vec2(0.0, TEXTURE_PIXEL_SIZE.y)).a));
		if (n >= 0.55) { c = mix(c, vec3(1.0, 0.31, 0.54), a > 0.0 ? 0.5 : 1.0); a = max(a, 0.72 * edge); }
	}
	if (open.z > 0.0) {
		vec2 d = (UV / TEXTURE_PIXEL_SIZE - open.xy) / open.zw;
		float e = dot(d, d);
		if (e < 1.0) a *= 0.34;
		else if (e < 1.35 && mod(floor(UV.x / TEXTURE_PIXEL_SIZE.x) + floor(UV.y / TEXTURE_PIXEL_SIZE.y), 2.0) < 1.0) a *= 0.34;
	}
	COLOR = vec4(c, a * shown);
}
"""

var hero = null
## where its foot stands on the game's floor
var home := Vector2.ZERO
var now := 0.0
var _part := {}
var _mats: Array = []
var _view: SubViewport
var _near: SubViewport
var _near_cam: Camera3D
var _lay: Sprite2D
var _near_lay: Sprite2D
var _foot := Vector2i.ZERO
var _ramps: Texture2D
var _grain: Texture2D
var _drops: MultiMesh
var _next := 0
var _rng := RandomNumberGenerator.new()
var _loose: Array = []
## what stands where they fall: x, z, how thick, how tall
var _stand: Array = []
## how far from the middle they may roll (the hall's wall)
var _within := 99.0


## The ramps as a picture: a row to each, ten tones, dark to light.
static func ramps_of(list: Array) -> ImageTexture:
	var img := Image.create(10, list.size(), false, Image.FORMAT_RGBA8)
	for y in list.size():
		var l: PackedStringArray = list[y].split(" ")
		for x in 10:
			img.set_pixel(x, y, Color(l[x]))
	return ImageTexture.create_from_image(img)


## The small scene, `size` dots, its foot at `foot` in it; its layers among the game's `stands`.
func make_scene(size: Vector2i, foot: Vector2i, stands: Node2D, ramps: Texture2D, grain: Texture2D) -> void:
	_ramps = ramps
	_grain = grain
	_foot = foot
	_view = SubViewport.new()
	_view.size = size
	_view.transparent_bg = true
	_view.own_world_3d = true
	_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	_view.msaa_3d = Viewport.MSAA_DISABLED
	_view.positional_shadow_atlas_size = 0
	add_child(_view)
	_cam(_view, Vector2(size) / 2.0 - Vector2(foot), size.y)
	_near = SubViewport.new()
	_near.size = Vector2i(WIN, WIN)
	_near.transparent_bg = true
	_near.render_target_update_mode = SubViewport.UPDATE_DISABLED
	_near.positional_shadow_atlas_size = 0
	add_child(_near)
	_near.world_3d = _view.find_world_3d()
	_near_cam = _cam(_near, Vector2.ZERO, WIN)
	_lay = _layer(_view, 1.0)
	_near_lay = _layer(_near, 0.0)
	# (he stands 40 dots under the window's middle, and is some 60 tall)
	_near_lay.material.set_shader_parameter("open", Vector4(WIN / 2.0, WIN / 2.0 + 40 - 30, 27, 42))
	stands.add_child(_lay)
	stands.add_child(_near_lay)


func make_drops(many: int, order: int) -> void:
	_drops = MultiMesh.new()
	_drops.transform_format = MultiMesh.TRANSFORM_3D
	var q := QuadMesh.new()
	q.size = Vector2.ONE
	_drops.mesh = q
	_drops.instance_count = many
	for i in many:
		_drops.set_instance_transform(i, Transform3D(Basis(Vector3.ZERO, Vector3(-99, 0.1, 0.0), Vector3.ZERO), Vector3.ZERO))
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = _drops
	mi.material_override = _mat(DROPS, order)
	mi.custom_aabb = AABB(Vector3(-30, -5, -20), Vector3(60, 30, 40))
	_view.add_child(mi)
	_part["drops"] = mi


func _exit_tree() -> void:
	for n in [_lay, _near_lay]:
		if n != null and is_instance_valid(n):
			n.queue_free()


## Its picture under him; what is nearer the eye than he is over him.
func lay_in() -> void:
	_lay.position = position + Vector2(0, -900)
	_lay.offset = -Vector2(_foot) + Vector2(0, 900)
	if hero == null or not is_instance_valid(hero):
		return
	var at := room(hero.world)
	var on := absf(at.x) < 20.0 and absf(at.z) < 12.0
	_near.render_target_update_mode = SubViewport.UPDATE_ALWAYS if on else SubViewport.UPDATE_DISABLED
	_near_lay.visible = on
	if not on:
		return
	var o := (Vector2(at.x * TILE, at.z * DOWN) - Vector2(0, 40)).round()
	_near_cam.transform = _aim(o)
	_near_cam.far = 60.0 - at.z * 0.8660254 - 0.95 * 0.5
	_near_lay.position = position + Vector2(0, 900)
	_near_lay.offset = o - Vector2(WIN, WIN) / 2.0 - Vector2(0, 900)


func _layer(v: SubViewport, edge: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = v.get_texture()
	s.centered = false
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = LAY
	m.set_shader_parameter("edge", edge)
	s.material = m
	return s


## A camera that looks as the game does: a tile to the right TILE dots, a tile up UP, a tile nearer DOWN down.
func _cam(v: SubViewport, off: Vector2, tall: int) -> Camera3D:
	var c := Camera3D.new()
	c.projection = Camera3D.PROJECTION_ORTHOGONAL
	c.size = tall / TILE
	c.near = 0.1
	c.far = 120.0
	v.add_child(c)
	c.transform = _aim(off)
	c.current = true
	return c


func _aim(off: Vector2) -> Transform3D:
	var x := Vector3(1, 0, 0)
	var u := Vector3(0, 0.8660254, -0.5)
	var b := Vector3(0, 0.5, 0.8660254)
	return Transform3D(Basis(x, u, b), x * off.x / TILE - u * off.y / TILE + b * 60.0)


func _mat(code: String, order: int) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	m.render_priority = order
	m.set_shader_parameter("ramps", _ramps)
	m.set_shader_parameter("grain", _grain)
	_mats.append(m)
	return m


func _add(k: String, mesh: Mesh, code: String, order: int) -> void:
	var n := MeshInstance3D.new()
	n.mesh = mesh
	n.material_override = _mat(code, order)
	if code != SOLID and code != FIRE:
		n.custom_aabb = AABB(Vector3(-30, -5, -20), Vector3(60, 30, 40))
	else:
		n.extra_cull_margin = 4.0
	_view.add_child(n)
	_part[k] = n


func _solid(d: Dictionary) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = _v3(d["pos"])
	a[Mesh.ARRAY_NORMAL] = _v3(d["nor"])
	a[Mesh.ARRAY_COLOR] = Marshalls.base64_to_raw(d["col"]).to_color_array()
	a[Mesh.ARRAY_INDEX] = Marshalls.base64_to_raw(d["idx"]).to_int32_array()
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return m


func _v3(s: String) -> PackedVector3Array:
	return Marshalls.base64_to_raw(s).to_vector3_array()


## `nu` by `nv` squares; round = a tube, its last edge its first.
func _grid(nu: int, nv: int, uv2 := Vector2.ZERO, into = null) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	var v := PackedVector3Array()
	var u := PackedVector2Array()
	var w := PackedVector2Array()
	var x := PackedInt32Array()
	for j in nv + 1:
		for i in nu + 1:
			v.append(Vector3.ZERO)
			u.append(Vector2(float(i) / nu, float(j) / nv))
			w.append(uv2)
	for j in nv:
		for i in nu:
			var o := j * (nu + 1) + i
			x.append_array([o, o + 1, o + nu + 1, o + 1, o + nu + 2, o + nu + 1])
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_NORMAL] = v
	a[Mesh.ARRAY_TEX_UV] = u
	a[Mesh.ARRAY_TEX_UV2] = w
	a[Mesh.ARRAY_INDEX] = x
	var m: ArrayMesh = into if into != null else ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return m


## (`row`: its colours, a row of the ramps)
func drop(at: Vector3, v: Vector3, life: float, size: float, row := 0.0) -> void:
	_drops.set_instance_transform(_next, Transform3D(Basis(v, Vector3(now, life, size), Vector3(row, 0, 0)), at))
	_next = (_next + 1) % _drops.instance_count


## A crown of water thrown up all round a place on the floor.
func splash(at: Vector3, n: int, wide: float, high: float) -> void:
	for i in n:
		var a := _rng.randf() * TAU
		var k := _rng.randf()
		drop(at + Vector3(cos(a), 0, sin(a)) * 0.5, Vector3(cos(a) * wide * (0.4 + k), high * (1.15 - 0.8 * k) * _rng.randf_range(0.6, 1.1), sin(a) * wide * (0.4 + k)), _rng.randf_range(0.8, 1.7), _rng.randf_range(0.05, 0.19))


func _many(x: float) -> int:
	return int(x) + (1 if _rng.randf() < x - int(x) else 0)


## A place on the game's floor in its own room, and back.
func room(w: Vector2) -> Vector3:
	var d := w - home
	return Vector3((d.x - d.y) / sqrt(2.0), 0, (d.x + d.y) / sqrt(2.0))


func world_of(p: Vector3) -> Vector2:
	return home + Vector2(p.x + p.z, p.z - p.x) / sqrt(2.0)


static func _frame(u: Vector3, v: Vector3) -> Basis:
	var x := u.normalized()
	var z := x.cross(v).normalized()
	return Basis(x, z.cross(x), z)


## They fall as what they are: each a few points that keep their distances, dropped on the rock.
func _fall(dt: float) -> void:
	var steps := maxi(1, roundi(dt * 60.0))
	for b in _loose:
		if b["still"] > 1.0:
			continue
		var p: Array = b["p"]
		var o: Array = b["o"]
		var rest: Array = b["rest"]
		var fr: Array = b["on"]
		var moved := 0.0
		for s in steps:
			for i in p.size():
				var v: Vector3 = (p[i] - o[i]) * 0.997
				moved = maxf(moved, v.length())
				o[i] = p[i]
				p[i] += v - Vector3(0, 13.0 / 3600.0, 0)
			for q in 6:
				for i in p.size():
					for j in range(i + 1, p.size()):
						var d: Vector3 = p[j] - p[i]
						var l := d.length()
						var want: float = (rest[j] - rest[i]).length() * b["sc"]
						d *= 0.5 * (l - want) / maxf(l, 0.0001)
						p[i] += d
						p[j] -= d
				for i in p.size():
					var r: float = fr[i][3] * b["sc"]
					# (against what stands there: out of it, the short way)
					var far := Vector2(p[i].x, p[i].z).length()
					if far > _within:
						p[i].x *= _within / far
						p[i].z *= _within / far
					for w in _stand:
						var off := Vector2(p[i].x - w.x, p[i].z - w.y)
						var l := off.length()
						if p[i].y < w.w and l < w.z + r:
							off *= (w.z + r) / maxf(l, 0.001)
							p[i].x = w.x + off.x
							p[i].z = w.y + off.y
							o[i] = o[i].lerp(p[i], 0.3)
					if p[i].y < r:
						if not b["hit"] and o[i].y - p[i].y > 0.05:
							b["hit"] = true
							_landed(b, Vector3(p[i].x, 0, p[i].z))
						p[i].y = r
						o[i] = Vector3(lerpf(o[i].x, p[i].x, 0.12), minf(o[i].y, r + (p[i].y - o[i].y) * -0.18) if o[i].y > r else r, lerpf(o[i].z, p[i].z, 0.12))
		b["still"] = b["still"] + dt if moved < 0.0044 else 0.0
		# (fallen, if it still settles a little: slower than two tiles a second)
		b["down"] = float(b.get("down", 0.0)) + dt if moved < 0.033 and b["hit"] else 0.0
		# (its place read back from its points)
		var c := Vector3.ZERO
		for v in p:
			c += v
		c /= p.size()
		var a := _frame(rest[1] - rest[0], rest[2] - rest[0])
		var w := _frame(p[1] - p[0], p[2] - p[0])
		var B := w * a.inverse()
		b["n"].transform = Transform3D(B.scaled_local(Vector3.ONE * b["sc"]), c - B * (b["mid"] * b["sc"]))


## A loose thing touches the floor hard for the first time (its splash, its sound: the figure's own).
func _landed(_b: Dictionary, _at: Vector3) -> void:
	pass
