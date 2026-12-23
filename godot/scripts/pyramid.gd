## THE PYRAMID, the desert's fourth floor (src/art/pyramid.ts and pharaoh.ts painted it, tools/godot_pyramid.ts baked it:
## assets/pyramid/). Behind DESERT: off, nothing here is ever made (`--desert=1` for its pictures; main.gd _build, the place "pyramid").
##   THE PAINT IS ALIVE: each figure on a wall is a picture laid on it, its head another; the head is chosen by where the hero is.
##     Where one has stepped off the wall its white shape is laid in its stead.
##   THE BEAM: short pieces of a strip, each among the figures at its own depth, one shader, light added. Whoever stands in it burns
##     white while he does.
##   THE KING: a picture for each of the three stills, his painting behind him another.
extends Node2D

## PICTURES FIRST: off until the yes.
static var DESERT := false

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/pyramid/"

var hero = null
var monsters = null
var flats: Node2D
var stands: Node2D
var land := {}
var _zpx := 39.2
var _wall := {}
var _heads: Array = []
var _beam_mat: ShaderMaterial
var _t := 100.0
var _king_meta := {}
var _king_nodes: Array = []
var _gold_beam: Array = []
var _lit := {}


static func _json(f: String):
	return JSON.parse_string(FileAccess.get_file_as_string(DIR + f + ".json"))


func _init() -> void:
	land = _json("pyramid")
	_zpx = land["zpx"]
	_wall = _json("wall")
	_king_meta = _json("king")


## A place of room `R` (its own tiles, `z` up) on the screen.
func _at(R: Dictionary, x: float, y: float, z := 0.0) -> Vector2:
	return Iso.to_screen(R["at"][0] + x, R["at"][1] + y) - Vector2(0, z * _zpx)


func _pic(tex: Texture2D, at: Vector2, rect := Rect2()) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = tex
	s.centered = false
	s.position = at.round()
	if rect.size.x > 0:
		s.region_enabled = true
		s.region_rect = rect
	return s


## One that stands among the figures: sorted by `d` (its x + y), drawn at `at`.
func _stand(s: Node2D, at: Vector2, d: float) -> void:
	s.position = Vector2(0, d * Iso.HH)
	s.offset = at.round() - s.position
	stands.add_child(s)


func lay(ground: Node2D) -> void:
	for k in land["rooms"]:
		var R: Dictionary = land["rooms"][k]
		ground.add_child(_pic(load(DIR + "ground_%s.png" % k), _at(R, 0, 0) + Vector2(R["view"]["x"], R["view"]["y"])))
	var sheet: Texture2D = load(DIR + "wall.png")
	for k in land["rooms"]:
		var R: Dictionary = land["rooms"][k]
		for f in R["walls"]:
			var onx: bool = f["wall"] == "x"
			var at := _at(R, f["at"] if onx else f["along"], f["along"] if onx else f["at"], f.get("up", land["figUp"]))
			var lit := Color(f["lit"][0], f["lit"][1], f["lit"][2])
			# (bare plaster takes more of the light than paint does)
			if f.get("gone", false):
				lit = lit.lerp(Color.WHITE, 0.6)
			var name: String = f["k"] + ("_gone" if f.get("gone", false) else "") + "_" + f["wall"]
			_figure(ground, sheet, name, at, lit)
			if not f.get("gone", false):
				var along: float = float(f["along"]) + float(R["at"][1 if onx else 0])
				var heads := {}
				for l in ["on", "out", "back"]:
					heads[l] = _figure(ground, sheet, "%s_%s_%s" % [f["k"], l, f["wall"]], at, lit)
				_heads.append([heads, onx, along, float(R["at"][0]) + (float(f["at"]) if onx else float(f["along"]))])
		var i := 0
		for b in R["beam"]:
			var nodes := _beam(R, b[0], b[1], 1.0 if k != "mirror" or i > 0 else 1.7)
			if k == "gold":
				_gold_beam = nodes
			i += 1
	var free: Texture2D = load(DIR + "free.png")
	for e in _json("free"):
		var R: Dictionary = land["rooms"][e["room"]]
		var s := _pic(free, Vector2.ZERO, Rect2(e["sx"], e["sy"], e["w"], e["h"]))
		_stand(s, _at(R, 0, 0) + Vector2(e["x"], e["y"]), float(R["at"][0]) + float(R["at"][1]) + float(e["d"]))
	var C: Dictionary = land["rooms"]["corridor"]
	_glare(_at(C, -7.1, -0.9, 1.5), 150.0, 0.9, 80.9 - 8.0 + 1.2)
	var M: Dictionary = land["rooms"]["mirror"]
	_glare(_at(M, 3.0, -2.4, 1.75), 230.0, 1.0, 130.0 + 1.2)


func _figure(on: Node2D, sheet: Texture2D, name: String, at: Vector2, lit: Color) -> Sprite2D:
	var r: Array = _wall[name]
	var s := _pic(sheet, at + Vector2(r[4], r[5]), Rect2(r[0], r[1], r[2], r[3]))
	s.modulate = lit
	on.add_child(s)
	return s


## THE KING, as he is in one still: seated, risen or unwound; his painting behind him the same. `at`: room tiles.
func king(pose: String, x := 0.0, y := 0.0) -> void:
	for n in _king_nodes:
		n.queue_free()
	_king_nodes = []
	var R: Dictionary = land["rooms"]["gold"]
	var mid: float = float(land["apse"]) / 2.0
	var paint: String = {"seated": "paint_seated", "risen": "paint_risen", "unwound": "paint_gone"}[pose]
	var m: Dictionary = _king_meta[paint]
	var p := _pic(load(DIR + paint + ".png"), _at(R, mid, mid, float(land["figUp"]) + 0.12) + Vector2(m["x"], m["y"]))
	p.modulate = Color(1.0, 0.94, 0.86) if pose != "unwound" else Color(0.98, 0.93, 0.88)
	stands.get_parent().get_child(1).add_child(p)
	_king_nodes.append(p)
	var foot := _at(R, x, y, float(land["dais"]) if pose == "seated" else 0.0)
	m = _king_meta["king_" + pose]
	if pose != "seated":
		var sh := Sprite2D.new()
		sh.texture = _soft()
		sh.position = foot
		sh.scale = Vector2(2.2, 1.1) if pose == "risen" else Vector2(4.6, 2.3)
		sh.modulate = Color(0.04, 0.02, 0.1, 0.75)
		flats.add_child(sh)
		_king_nodes.append(sh)
	var k := _pic(load(DIR + "king_%s.png" % pose), Vector2.ZERO)
	_stand(k, foot + Vector2(m["x"], m["y"]), float(R["at"][0]) + float(R["at"][1]) + x + y + (0.0 if pose != "seated" else -0.2))
	_king_nodes.append(k)
	# (the beam ends on the disc on his head; when that is gone, on the wall where he was painted)
	for b in _gold_beam:
		b.queue_free()
	var from: Array = R["beam"][0][0]
	var disc := foot + ({"seated": Vector2(0, -170), "risen": Vector2(1, -198), "unwound": Vector2.ZERO}[pose] as Vector2)
	if pose == "unwound":
		disc = _at(R, mid, mid, 4.4)
	# (it comes from beyond the picture's edge)
	var src := _at(R, from[0], from[1], from[2])
	_gold_beam = _strip(src + (src - disc) * 0.9, disc, float(R["at"][0]) + float(R["at"][1]) + 14.0, float(R["at"][0]) + float(R["at"][1]) + x + y + 0.5, 1.0)
	_king_nodes.append(_glare(disc, 210.0 if pose != "unwound" else 120.0, 0.85, float(R["at"][0]) + float(R["at"][1]) + x + y + 0.5))


## A mummy of the walls: `step`, still coming out of it, or `out`.
func mummy(which: String, R: Dictionary, x: float, y: float) -> void:
	var m: Dictionary = _king_meta["mummy_" + which]
	var sh := Sprite2D.new()
	sh.texture = _soft()
	sh.position = _at(R, x, y + (0.25 if which == "step" else 0.0))
	sh.scale = Vector2(0.62, 0.31)
	sh.modulate = Color(0.05, 0.03, 0.1, 0.7)
	flats.add_child(sh)
	_stand(_pic(load(DIR + "mummy_%s.png" % which), Vector2.ZERO), _at(R, x, y, 0.36 if which == "step" else 0.0) + Vector2(m["x"], m["y"]), float(R["at"][0]) + float(R["at"][1]) + x + y + 0.3)


func _beam(R: Dictionary, a: Array, b: Array, wide: float) -> Array:
	var d0: float = float(R["at"][0]) + float(R["at"][1])
	return _strip(_at(R, a[0], a[1], a[2]), _at(R, b[0], b[1], b[2]), d0 + a[0] + a[1], d0 + b[0] + b[1], wide)


## The beam from `a` to `b` on the screen, its depth from `da` to `db`: a piece for about each tile of depth it goes through.
func _strip(a: Vector2, b: Vector2, da: float, db: float, wide: float) -> Array:
	if _beam_mat == null:
		_beam_mat = ShaderMaterial.new()
		_beam_mat.shader = Shader.new()
		_beam_mat.shader.code = BEAM
	var out := []
	var n := maxi(1, int(ceilf(absf(db - da))))
	var way := (b - a).normalized()
	var side := way.orthogonal() * 13.0 * wide
	var long := a.distance_to(b)
	for i in n:
		var k0 := float(i) / n
		var k1 := float(i + 1) / n
		var p0 := a.lerp(b, k0)
		var p1 := a.lerp(b, k1)
		var m := ArrayMesh.new()
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		var pos := Vector2(0, lerpf(da, db, (k0 + k1) / 2.0) * Iso.HH)
		arr[Mesh.ARRAY_VERTEX] = PackedVector2Array([p0 - side - pos, p1 - side - pos, p1 + side - pos, p0 + side - pos])
		arr[Mesh.ARRAY_TEX_UV] = PackedVector2Array([Vector2(k0 * long, -1), Vector2(k1 * long, -1), Vector2(k1 * long, 1), Vector2(k0 * long, 1)])
		arr[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 0, 2, 3])
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var node := MeshInstance2D.new()
		node.mesh = m
		node.material = _beam_mat
		node.position = pos
		stands.add_child(node)
		out.append(node)
	return out


const BEAM := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform float now = 0.0;
varying vec2 at;
void vertex() { at = UV; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y); }
void fragment() {
	float v = abs(at.y);
	// (a hard white thread, a body of light round it, a faint edge: in steps, as everything here is painted)
	float body = v < 0.16 ? 0.72 : (v < 0.42 ? 0.40 : (v < 0.7 ? 0.17 : 0.06));
	float smoke = vn(vec2(at.x / 46.0 - now * 0.25, at.y * 1.6 + now * 0.12));
	float a = body * (0.72 + 0.5 * floor(smoke * 4.0) / 4.0);
	// (the dust in it: a mote here and there, turning over and gone)
	vec2 g = vec2(floor(at.x / 2.0 - now * 3.0), floor(at.y * 6.5));
	float m = r2(g + 7.0);
	if (m > 0.955 && v < 0.95) a += 0.85 * step(0.35, fract(m * 91.0 + now * 0.4));
	COLOR = vec4(vec3(1.0, 0.89, 0.62) * a, 1.0);
}
"""


## Where the sun strikes metal: a soft burst and four long thin rays.
func _glare(at: Vector2, r: float, a: float, d: float) -> MeshInstance2D:
	var m := ArrayMesh.new()
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	var pos := Vector2(0, d * Iso.HH)
	var o := at - pos
	arr[Mesh.ARRAY_VERTEX] = PackedVector2Array([o + Vector2(-r, -r), o + Vector2(r, -r), o + Vector2(r, r), o + Vector2(-r, r)])
	arr[Mesh.ARRAY_TEX_UV] = PackedVector2Array([Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)])
	arr[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 0, 2, 3])
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var n := MeshInstance2D.new()
	n.mesh = m
	var mat := ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = GLARE
	mat.set_shader_parameter("size", r)
	mat.set_shader_parameter("power", a)
	n.material = mat
	n.position = pos
	stands.add_child(n)
	return n


const GLARE := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform float size = 100.0;
uniform float power = 1.0;
varying vec2 at;
void vertex() { at = UV; }
void fragment() {
	vec2 p = floor(at * size / 2.0) * 2.0 / size;
	float d = length(p);
	float a = 0.5 * pow(max(0.0, 1.0 - d * 1.25), 3.0);
	float w = atan(p.y, p.x);
	float ray = pow(abs(cos(w * 3.0 + 0.5)), 26.0) + 0.7 * pow(abs(cos(w * 4.0 + 1.3)), 40.0);
	a += 0.34 * ray * pow(max(0.0, 1.0 - d), 1.6);
	a = floor(a * 14.0 + 0.5) / 14.0;
	COLOR = vec4(vec3(1.0, 0.86, 0.55) * a * power, 1.0);
}
"""


var _blot: GradientTexture2D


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


func _process(dt: float) -> void:
	_t += dt
	if _beam_mat != null:
		_beam_mat.set_shader_parameter("now", fmod(_t, 600.0))
	if hero != null and is_instance_valid(hero):
		_turn_heads()
	if monsters != null:
		_burn()


## THE PAINTED HEADS GO AFTER HIM: on their way while he is before them, out of the wall as he passes, back when he has.
func _turn_heads() -> void:
	for h in _heads:
		if absf(float(h[3]) - hero.world.x) > 26.0:
			continue
		var past: float = (hero.world.y if h[1] else hero.world.x) - float(h[2])
		var look := "out" if absf(past) < 1.9 else ("back" if past > 0.0 else "on")
		for l in h[0]:
			h[0][l].visible = l == look


## Whoever stands in the beam burns white while he does.
func _burn() -> void:
	for m in monsters.list:
		if not is_instance_valid(m) or m.dead or m._sprite == null:
			continue
		var k := 0.0
		for n in ["corridor", "mirror"]:
			var R: Dictionary = land["rooms"][n]
			for b in R["beam"]:
				if float(b[1][2]) > 2.5 or (float(b[0][2]) > 2.5):
					continue
				var o := Vector2(R["at"][0], R["at"][1])
				var a := Vector2(b[0][0], b[0][1]) + o
				var e := Vector2(b[1][0], b[1][1]) + o
				var q := Geometry2D.get_closest_point_to_segment(m.world, a, e)
				if q.distance_to(m.world) < 0.42:
					k = 1.0
		var id: int = m.get_instance_id()
		if k > 0.0:
			m._sprite.modulate = Color(11.0, 9.5, 7.0)
			_lit[id] = true
		elif _lit.has(id):
			m._sprite.modulate = Color.WHITE
			_lit.erase(id)
