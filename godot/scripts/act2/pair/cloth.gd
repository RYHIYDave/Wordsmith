## THE PAIR'S CLOTH (floor 13, painted anew: pair_anew.gd): the bleached sheets of their fight as they hang, fall, are carried and lie, each a net of
## points (tiles, and dots over the floor) laid flat piece by flat piece in the seven tones of their linen, by one light from the upper left; and THE
## COVER, the wet sheet over the hero as he sees it from under it.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
## (src/art/pair_anew_kit.ts LINEN, SUNNED)
const LINEN: Array[Color] = [Color("38305e"), Color("5e5688"), Color("908aac"), Color("bfbac8"), Color("e2dcd2"), Color("f8f1e0"), Color("fffef6")]
const WARM: Array[Color] = [Color("bb7c54"), Color("dca866"), Color("f0cc88"), Color("fbe6b2"), Color("fff4d6"), Color("fffef6")]
const GOLD: Array[Color] = [Color("bb7c54"), Color("dca866"), Color("f0cc88"), Color("fbe6b2")]
const RIM := Color("30224a")
const BLACK := Color("100d28")
const SHADE := Color(0.10, 0.06, 0.24)

const NU := 18
const NV := 7

## Its points, a row after a row: tiles x, tiles y, dots up.
var pts := PackedVector3Array()
var alpha := 1.0
## (the net's patch, from and to along it; none: 2 past 1)
var patch := Vector2(2.0, 2.0)
## (he has gone through it)
var torn := false
## How dark its shadow lies on the floor under it.
var shadow := 0.42
## (how often a second it is laid again)
var fps := 30.0
## (hung in the low light, that comes through it: warm in its folds; `pleat`: how deep they are)
var warm := false
var pleat := 0.0
var _due := 0.0
var _floor: Node2D


func _init() -> void:
	pts.resize((NU + 1) * (NV + 1))


func _ready() -> void:
	_floor = Node2D.new()
	_floor.z_index = -1
	_floor.show_behind_parent = true
	_floor.draw.connect(_draw_shadow)
	add_child(_floor)


func at(i: int, j: int) -> Vector3:
	return pts[j * (NU + 1) + i]


func put(i: int, j: int, p: Vector3) -> void:
	pts[j * (NU + 1) + i] = p


## Laid again: it stands among the figures where its foot is (`depth`, tiles x + y).
func lay(depth: float, dt: float) -> void:
	position = Vector2(0.0, depth * 16.0)
	_due -= dt
	if _due <= 0.0:
		_due = 1.0 / fps
		queue_redraw()
		if _floor != null:
			_floor.queue_redraw()


func _on(p: Vector3) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0.0, p.z) - position


## The late light's shadow: what hangs so high falls so far to the right and down.
func _draw_shadow() -> void:
	if shadow <= 0.0 or alpha <= 0.05:
		return
	var edge := PackedVector2Array()
	var ring: Array[Vector2i] = []
	for i in NU + 1:
		ring.append(Vector2i(i, 0))
	for j in range(1, NV + 1):
		ring.append(Vector2i(NU, j))
	for i in range(NU - 1, -1, -1):
		ring.append(Vector2i(i, NV))
	for j in range(NV - 1, 0, -1):
		ring.append(Vector2i(0, j))
	for q in ring:
		var p := at(q.x, q.y)
		edge.append((Iso.to_screen(p.x, p.y) + Vector2(p.z * 0.62, p.z * 0.3) - position).round())
	if Geometry2D.triangulate_polygon(edge).size() > 0:
		_floor.draw_colored_polygon(edge, Color(SHADE, shadow * alpha))


func _draw() -> void:
	if alpha <= 0.02:
		return
	var scr := PackedVector2Array()
	for p in pts:
		scr.append(_on(p).round())
	var W := NU + 1
	# (its outline first, a dot wider)
	for j in [0, NV]:
		for i in NU:
			if torn and _in_patch(i, 3):
				continue
			draw_line(scr[j * W + i] + Vector2(0, -1 if j == 0 else 1), scr[j * W + i + 1] + Vector2(0, -1 if j == 0 else 1), Color(RIM, alpha), 2.0)
	for i in [0, NU]:
		for j in NV:
			draw_line(scr[j * W + i], scr[(j + 1) * W + i], Color(RIM, alpha), 3.0)
	for j in NV:
		for i in NU:
			var gold := _in_patch(i, j)
			if gold and torn:
				continue
			var a := pts[j * W + i]
			var b := pts[j * W + i + 1]
			var c := pts[(j + 1) * W + i + 1]
			var d := pts[(j + 1) * W + i]
			var u := Vector3((c.x - a.x) - (c.y - a.y), ((c.x - a.x) + (c.y - a.y)), (c.z - a.z) / 32.0)
			var v := Vector3((d.x - b.x) - (d.y - b.y), ((d.x - b.x) + (d.y - b.y)), (d.z - b.z) / 32.0)
			var n := u.cross(v)
			if n.length_squared() < 1e-9:
				continue
			n = n.normalized()
			if n.y < 0.0 or (absf(n.y) < 0.05 and n.z < 0.0):
				n = -n
			var lit := 3.7 + (-0.62 * n.x + 0.72 * n.z + 0.12 * n.y) * 2.6 + pleat * (sin(i * 2.3 + 0.6) + 0.6 * sin(i * 1.1 + j * 0.25))
			var q := PackedVector2Array([scr[j * W + i], scr[j * W + i + 1], scr[(j + 1) * W + i + 1], scr[(j + 1) * W + i]])
			var col: Color = GOLD[clampi(roundi(lit - 2.6), 0, 3)] if gold else (WARM[clampi(roundi(lit), 0, 5)] if warm else LINEN[clampi(roundi(lit), 1, 6)])
			for k in [[0, 1, 2], [0, 2, 3]]:
				var tri := PackedVector2Array([q[k[0]], q[k[1]], q[k[2]]])
				if absf((tri[1] - tri[0]).cross(tri[2] - tri[0])) > 0.6:
					draw_primitive(tri, PackedColorArray([Color(col, alpha), Color(col, alpha), Color(col, alpha)]), PackedVector2Array())
	if patch.x < 1.0 and not torn:
		_stitches(scr, W)
	elif torn:
		_frays(scr, W)


func _in_patch(i: int, j: int) -> bool:
	var u := (i + 0.5) / NU
	return u > patch.x and u < patch.y and j >= 1 and j <= NV - 2


## (the patch sewn on in black, big stitches: one sees from afar where it is thin)
func _stitches(scr: PackedVector2Array, W: int) -> void:
	var i0 := 0
	while i0 < NU and not _in_patch(i0, 2):
		i0 += 1
	var i1 := i0
	while i1 < NU and _in_patch(i1, 2):
		i1 += 1
	for i in range(i0, i1):
		for j in [1, NV - 1]:
			for h in [0.25, 0.75]:
				var p := scr[j * W + i].lerp(scr[j * W + i + 1], h)
				draw_line(p + Vector2(-1, -4), p + Vector2(1, 4), BLACK, 2.0)
	for j in range(1, NV - 1):
		for i in [i0, i1]:
			for h in [0.25, 0.75]:
				var p := scr[j * W + i].lerp(scr[(j + 1) * W + i], h)
				draw_line(p + Vector2(-4, -1), p + Vector2(4, 1), BLACK, 2.0)


func _frays(scr: PackedVector2Array, W: int) -> void:
	for i in range(1, NU):
		if _in_patch(i, 3) == _in_patch(i - 1, 3):
			continue
		var way := 1.0 if _in_patch(i, 3) else -1.0
		for j in range(1, NV - 1):
			var p := scr[j * W + i]
			draw_line(p, p + Vector2(way * (5.0 + (j * 7) % 5), 3.0 - (j * 3) % 5), LINEN[4], 2.0)


# --- THE COVER -----------------------------------------------------------------------------------------------------------------------------------------

## From under the wet sheet: the light comes through it, folds run from where it lies on his head, and what goes on outside is only shadows on it. It lies over
## the whole picture and under every button (they are on layers of their own).
class Cover extends Node2D:
	const CODE := """shader_type canvas_item;
render_mode unshaded;
uniform float t = 0.0;
uniform float down = 1.0;
uniform float open = 0.0;
uniform vec2 slit[3];
uniform float cut[3];
varying vec2 w;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { w = VERTEX; }
void fragment() {
	vec2 p = floor(w / 2.0) * 2.0;
	vec2 q = (p - vec2(0.0, -52.0)) * vec2(1.0, 1.35);
	float d = length(q);
	float a = atan(q.y, q.x) + 0.05 * sin(t * 1.7 + d * 0.02);
	// (creases run out from where it lies on his head; farther off a few long folds, soft on one side and sharp on the other)
	float ray = 0.62 * sin(a * 7.0 + 0.7) + 0.5 * sin(a * 11.0 + 2.1) + 0.36 * sin(a * 18.0 + 4.0);
	float fold = ray * smoothstep(18.0, 70.0, d) * exp(-d / 210.0) * 1.15;
	float far = smoothstep(110.0, 300.0, d);
	float l1 = fract((p.x * 0.86 + p.y * 0.62) / 268.0 + 0.12 * sin(p.y * 0.008 + t * 0.5) + 0.31);
	float l2 = fract((p.x * 0.95 - p.y * 0.44) / 391.0 + 0.10 * sin(p.x * 0.006 - t * 0.4) + 0.12);
	fold -= far * (0.95 * pow(l1, 9.0) + 0.8 * pow(l2, 12.0));
	fold += far * 0.9 * exp(-l1 * l1 * 900.0);
	fold += 0.9 * exp(-d * d / 3000.0);
	vec3 c = fold > 0.55 ? vec3(1.0, 0.996, 0.965) : fold > -0.24 ? vec3(0.973, 0.945, 0.878) : fold > -0.56 ? vec3(0.886, 0.863, 0.824) : vec3(0.749, 0.729, 0.784);
	float al = 1.0;
	// (it comes down over him from above; and is thrown off him from the last slit out)
	if (p.y > -420.0 + 1000.0 * down + 26.0 * sin(p.x * 0.03)) al = 0.0;
	for (int i = 0; i < 3; i++) {
		if (cut[i] <= 0.0) continue;
		vec2 s = p - slit[i];
		s = vec2(s.x * 0.86 + s.y * 0.5, s.y * 0.86 - s.x * 0.5);
		float wide = (17.0 + 3.0 * sin(s.x * 0.13 + float(i))) * (1.0 - pow(abs(s.x) / (92.0 * cut[i]), 2.0));
		if (abs(s.x) < 92.0 * cut[i] && abs(s.y) < wide) al = 0.0;
		else if (abs(s.x) < 97.0 * cut[i] && abs(s.y) < wide + 5.0) c = vec3(0.565, 0.541, 0.675);
	}
	if (open > 0.0) {
		float r = 900.0 * open * open + 13.0 * (1.0 + sin(a * 9.0) * sin(a * 5.0 + 1.0));
		if (d < r) al = 0.0;
		else if (d < r + 14.0) c = vec3(0.565, 0.541, 0.675);
	}
	COLOR = vec4(c, al);
}"""
	const DARK := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest, repeat_disable;
varying vec2 w;
void vertex() { w = VERTEX; }
void fragment() {
	float a = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0).a;
	COLOR = vec4(0.42, 0.36, 0.66, a > 0.5 ? COLOR.a : 0.0);
}"""
	var hero
	var foes: Array = []
	var age := 0.0
	var off := -1.0
	var cuts := 0
	var _mat: ShaderMaterial
	var _shades: Array = []
	var _was_z := 0
	var _slits := PackedVector2Array([Vector2.ZERO, Vector2.ZERO, Vector2.ZERO])
	var _cut := PackedFloat32Array([0.0, 0.0, 0.0])

	func _ready() -> void:
		z_index = 80
		_mat = ShaderMaterial.new()
		_mat.shader = Shader.new()
		_mat.shader.code = CODE
		material = _mat
		_mat.set_shader_parameter("down", 0.0)
		_was_z = hero.z_index
		hero.z_index = 90
		for m in foes:
			var s := Sprite2D.new()
			s.centered = false
			s.z_index = 1
			var M := ShaderMaterial.new()
			M.shader = Shader.new()
			M.shader.code = DARK
			s.material = M
			add_child(s)
			_shades.append(s)
		queue_redraw()

	func _draw() -> void:
		draw_rect(Rect2(-1100, -760, 2200, 1500), Color.WHITE)

	## A blow of his from inside: it opens there.
	func slash() -> void:
		if cuts < 3:
			_slits[cuts] = [Vector2(-96, -58), Vector2(104, -44), Vector2(-20, -128)][cuts]
			_cut[cuts] = 1.0
		cuts += 1

	func throw_off() -> void:
		if off < 0.0:
			off = 0.0
			hero.z_index = _was_z

	func _exit_tree() -> void:
		if hero != null and is_instance_valid(hero) and off < 0.0:
			hero.z_index = _was_z

	func _process(dt: float) -> void:
		if hero == null or not is_instance_valid(hero):
			queue_free()
			return
		age += dt
		position = hero.position
		_mat.set_shader_parameter("t", age)
		_mat.set_shader_parameter("down", clampf(age / 0.16, 0.0, 1.0))
		_mat.set_shader_parameter("slit", _slits)
		_mat.set_shader_parameter("cut", _cut)
		for i in foes.size():
			var m = foes[i]
			var s: Sprite2D = _shades[i]
			s.visible = is_instance_valid(m) and not m.dead and off < 0.0 and age > 0.1 and m._sprite.texture != null
			if not s.visible:
				continue
			s.texture = m._sprite.texture
			s.offset = m._sprite.offset
			s.flip_h = m._sprite.flip_h
			s.material.set_shader_parameter("ink", m._sprite.material.get_shader_parameter("ink") if m._sprite.material != null else null)
			# (thrown on the cloth by the light behind them: larger than they are, and the nearer the darker)
			var by: Vector2 = m.position + m._sprite.position - position
			s.scale = m._sprite.scale * 1.22
			s.position = by * 1.05 + Vector2(0, 10)
			s.self_modulate = Color(1, 1, 1, clampf(1.15 - by.length() / 620.0, 0.35, 0.92))
		if off >= 0.0:
			off += dt
			_mat.set_shader_parameter("open", clampf(off / 0.3, 0.001, 1.0))
			if off > 0.32:
				queue_free()
