## THE WAY THROUGH THE JUNGLE TO THE TROLL CHIEFTAIN'S HALL: what of it moves (src/art/troll_way.ts made its ground and what stands on it; it lies in one map with the hall, jungle/troll_city.gd,
## which makes this one and tells it when). Its pictures: assets/troll_city/way.solid (tools/troll_way_pictures.ts).
##   THE HIGH GRASS (high_grass.gd). THE RIVER: its bed lies in the ground's picture; over it go here fine broken lines of light, along the way it runs, and rings round what stands in it.
##   WHAT THE HUNTERS LEFT (way_traps.gd): the cage, the great logs, the net. WHAT LIVES THERE and what still moves where he has been (way_life.gd).
##   LATE SUN: past the hall's street the shades of all that moves are longer (`light`).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Grass := preload("res://scripts/jungle/high_grass.gd")
const Traps := preload("res://scripts/jungle/way_traps.gd")
const Life := preload("res://scripts/jungle/way_life.gd")
const FILE := "res://assets/troll_city/way.solid"
## (troll_way_plan.ts LATE; the hall's own light is troll_city.gd's)
const LATE := Vector2(0.52, -0.88)
const MID := Vector2(46, 46)
const RUNS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D deep : filter_linear;
uniform sampler2D run : filter_linear;
uniform sampler2D side : filter_linear;
uniform vec2 size;
uniform float long;
uniform float wide;
uniform vec3 pal[9];
uniform vec4 stones[10];
uniform int many = 0;
uniform float t = 0.0;
varying vec2 at;
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 g = floor(at) + 0.5;
	vec2 uv = g / size;
	float d = texture(deep, uv).r;
	if (d < 0.02) { discard; }
	float l = texture(run, uv).r * long;
	float u = d * wide;
	float q0 = (texture(side, uv).r * 255.0 - 128.0) / 127.0 * 6.0;
	vec4 c = vec4(0.0);
	// (it runs fastest in the middle, slowest at its banks)
	float s = l * 0.62 - t * (0.35 + 0.5 * smoothstep(0.0, 2.0, u));
	float a = n2(vec2(s + q0 * 0.12, q0 * 5.6 + 1.5 * n2(vec2(s * 1.7, q0 * 1.6))) + 40.0);
	float b = n2(vec2(s * 2.3 + 11.0, q0 * 7.0 + 60.0));
	if (a > 0.81 && b > 0.38) { c = vec4(pal[u < 0.7 ? 7 : 6], u < 0.9 ? 1.0 : 0.62); }
	else if (a > 0.72 && b > 0.5) { c = vec4(pal[5], u < 0.9 ? 0.8 : 0.5); }
	else if (a < 0.13 && u > 0.8) { c = vec4(pal[1], 0.55); }
	// (rings round what stands in it: thin, broken, lit on the side of the light)
	for (int i = 0; i < many; i++) {
		vec2 q = (g - stones[i].xy) * vec2(1.0, 1.9);
		float r = length(q) - stones[i].z;
		if (r < 0.0 || r > 30.0) { continue; }
		float e = r - mod(t * 7.0 + stones[i].w * 5.0, 11.0);
		float w = abs(e - 11.0 * floor(e / 11.0 + 0.5));
		float cut_ = n2(vec2(atan(q.y, q.x) * 3.5 + stones[i].w, floor(r / 11.0) + t * 0.4));
		if (w < 1.0 && cut_ > 0.45 + r * 0.012) { c = vec4(pal[q.x < 0.0 ? 8 : 6], 1.0); }
	}
	COLOR = c;
}
"""

var main = null
var hero = null
var monsters = null
var grass: Grass
var head := {}
var traps: Traps
var life: Life
var _river: Polygon2D
var _rings: Array = []
var _base := 0
var _city = null
var _deep: Image
var _t := 0.0


## Whether a place of the map is of the way, not of the hall.
static func on(p: Vector2) -> bool:
	return p.y > 68.3 or p.x > 68.0


## (`city`: troll_city.gd; `flat`: what lies on the ground, `stands`: what stands)
func lay(city, flat: Node2D, stands: Node2D) -> void:
	_city = city
	var o: Array = city._open(FILE)
	head = o[0]
	_base = o[1]
	var pic := func(k: String) -> Image: return city._numbers(FILE, _base, head[k]["at"])
	grass = Grass.new()
	grass.hero = hero
	grass.monsters = monsters
	add_child(grass)
	grass.lay(stands, head, pic)
	var r: Dictionary = head["river"]
	var w := float(head["deep"]["w"]) * 2.0
	var h := float(head["deep"]["h"]) * 2.0
	_river = Polygon2D.new()
	_river.polygon = PackedVector2Array([Vector2.ZERO, Vector2(w, 0), Vector2(w, h), Vector2(0, h)])
	_river.position = Iso.to_screen(MID.x, MID.y) + Vector2(r["x"], r["y"])
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = RUNS
	_deep = pic.call("deep")
	m.set_shader_parameter("deep", ImageTexture.create_from_image(_deep))
	m.set_shader_parameter("run", ImageTexture.create_from_image(pic.call("run")))
	m.set_shader_parameter("side", ImageTexture.create_from_image(pic.call("side")))
	m.set_shader_parameter("size", Vector2(w, h))
	m.set_shader_parameter("long", float(r["long"]))
	m.set_shader_parameter("wide", float(r["wide"]))
	var pal := PackedVector3Array()
	for c in r["tones"]:
		var q := Color("#" + str(c))
		pal.append(Vector3(q.r, q.g, q.b))
	m.set_shader_parameter("pal", pal)
	for s in r["stones"]:
		_rings.append([Iso.to_screen(s[0], s[1]) - _river.position, float(s[2]) * 38.0])
	_river.material = m
	flat.add_child(_river)
	traps = Traps.new()
	traps.lay(self, city)
	life = Life.new()
	life.lay(self, city, flat, stands)


func _process(dt: float) -> void:
	_t += dt
	if main != null and main.map != null and not main.map.steps_by.is_valid():
		main.map.steps_by = step_on
	# (the floor's monsters are made after its place)
	if _city != null and _city.monsters != monsters:
		monsters = _city.monsters
		grass.monsters = monsters
	if _river == null or hero == null or not is_instance_valid(hero):
		return
	traps.step(dt)
	life.step(dt)
	var p: Vector2 = Iso.to_screen(hero.world.x, hero.world.y)
	_river.visible = Rect2(_river.position, _river.material.get_shader_parameter("size")).grow(760.0).has_point(p)
	if _river.visible:
		var S := PackedVector4Array()
		for i in _rings.size():
			S.append(Vector4(_rings[i][0].x, _rings[i][0].y, _rings[i][1], float(i)))
		S.append(Vector4(p.x - _river.position.x, p.y - _river.position.y, 9.0, 9.0))
		var n := S.size()
		while S.size() < 10:
			S.append(Vector4.ZERO)
		_river.material.set_shader_parameter("stones", S)
		_river.material.set_shader_parameter("many", n)
		_river.material.set_shader_parameter("t", fposmod(_t, 4000.0))


## How deep the river is at a place (0: dry, or a stone one steps on; 1: to the hip).
func wet(p: Vector2) -> float:
	var d: Vector2 = (Iso.to_screen(p.x, p.y) - _river.position) / 2.0
	if d.x < 0.0 or d.y < 0.0 or d.x >= _deep.get_width() or d.y >= _deep.get_height():
		return 0.0
	var u: float = _deep.get_pixelv(Vector2i(d)).r * float(head["river"]["wide"])
	if u < 0.05:
		return 0.0
	for s in head["river"]["stones"]:
		if p.distance_to(Vector2(s[0], s[1])) < float(s[2]) * 0.95:
			return 0.0
	return clampf(u / 1.6, 0.0, 1.0)


## What a step sounds like there: earth where he has walked, water, the old paving of the stair.
func step_on(p: Vector2) -> String:
	if not on(p) or _river == null:
		return ""
	if wet(p) > 0.1:
		return "step_water"
	return "step_stone" if p.x < 63.0 and p.y < 107.0 else ""


## A handful of leaves thrown up at a place (the screen's own dots).
func leaves_up(at: Vector2, n: int) -> void:
	life.leaves_up(at, n)


## What goes through the air over the way (troll_city.gd draws it on the air's own sheet).
func air(on: Node2D) -> void:
	if life != null:
		life.air(on)
