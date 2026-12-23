## THE OASIS TOWN, OVERRUN, the desert's third floor (src/art/oasis.ts painted it, tools/godot_oasis.ts baked it: assets/oasis/). Behind
## OASIS: off, nothing here is ever made (`--oasis=1` for its pictures; main.gd _build, the place "oasis").
##   Each of its places is a ground, and WHAT STANDS on it cut into slices by how far forward each dot of it is, set among the figures:
##     a body goes behind, under and before every wall, stall, lamp and palm truly.
##   THE CLOTH ROOFS are slices of a sheet of their own: before the hero they turn clear round him (ROOFS).
##   THE LAMPS' GLOW: one MultiMesh of small round lights, each flickering by its own time.
extends Node2D

## PICTURES FIRST: off until the yes.
static var OASIS := false

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/oasis/"

var hero = null
var stands: Node2D
var land := {}
var _roofs: ShaderMaterial

const ROOFS := """
shader_type canvas_item;
uniform vec2 him;
uniform float foot_of = 0.0;
varying vec2 world;
varying flat float foot;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	foot = MODEL_MATRIX[3].y;
}
void fragment() {
	COLOR = texture(TEXTURE, UV);
	if (foot > foot_of) {
		vec2 o = (world - him) / vec2(190.0, 118.0);
		float cut = 1.0 - smoothstep(0.55, 1.0, length(o));
		COLOR.a *= 1.0 - 0.86 * cut;
	}
}
"""
const GLOW := """
shader_type canvas_item;
render_mode blend_add;
varying vec4 c;
void vertex() {
	c = INSTANCE_CUSTOM;
}
void fragment() {
	float r = length(UV - 0.5) * 2.0;
	float f = 0.86 + 0.09 * sin(TIME * (5.0 + c.x * 4.0) + c.x * 40.0) + 0.05 * sin(TIME * 17.0 + c.x * 90.0);
	float a = r < 0.3 * f ? 0.28 : (r < 0.6 * f ? 0.12 : (r < f ? 0.04 : 0.0));
	COLOR = vec4(mix(vec3(1.0, 0.62, 0.24), vec3(1.0, 0.42, 0.46), c.y), a);
}
"""


func _init(_from := "") -> void:
	land = JSON.parse_string(FileAccess.get_file_as_string(DIR + "land.json"))


static func _mat(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	return m


func lay(ground: Node2D, _map = null) -> void:
	_roofs = _mat(ROOFS)
	var lights: Array = []
	for name in land["places"]:
		var P: Dictionary = land["places"][name]
		var at := Iso.to_screen(P["at"][0], P["at"][1])
		var g := Sprite2D.new()
		g.texture = load(DIR + name + "_ground.png")
		g.centered = false
		g.position = at + Vector2(P["x"], P["y"])
		ground.add_child(g)
		_cut(load(DIR + name + "_1.png"), P["stands"], at, null)
		_cut(load(DIR + name + "_2.png"), P["roofs"], at, _roofs)
		for q in P["glows"]:
			lights.append([at + Iso.to_screen(q[0], q[1]) - Vector2(0, float(q[2]) * 39.2), float(q[3]), float(q[4])])
	var mm := MultiMesh.new()
	mm.use_custom_data = true
	mm.mesh = QuadMesh.new()
	mm.instance_count = lights.size()
	for i in lights.size():
		mm.set_instance_transform_2d(i, Transform2D(0.0, Vector2.ONE * float(lights[i][1]) * 2.0, 0.0, lights[i][0]))
		mm.set_instance_custom_data(i, Color(fmod(i * 0.618, 1.0), lights[i][2], 0, 0))
	var n := MultiMeshInstance2D.new()
	n.multimesh = mm
	n.material = _mat(GLOW)
	n.z_index = 1
	add_child(n)


func _cut(sheet: Texture2D, slices: Array, at: Vector2, mat: Material) -> void:
	for q in slices:
		var s := Sprite2D.new()
		s.texture = sheet
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(q[5], q[6], q[3], q[4])
		s.material = mat
		s.position = Vector2(at.x, at.y + float(q[0]) * Iso.HH)
		s.offset = Vector2(q[1], float(q[2]) - float(q[0]) * Iso.HH)
		stands.add_child(s)


func _process(_dt: float) -> void:
	if hero != null and is_instance_valid(hero):
		var p := Iso.to_screen(hero.world.x, hero.world.y)
		_roofs.set_shader_parameter("him", p - Vector2(0, 24))
		_roofs.set_shader_parameter("foot_of", p.y)
