## THE TROLLS' CITY, the Troll Chieftain's hall in the jungle (src/art/troll_city.ts made it: its ground, its light, what stands in it; troll_city_jungle.ts the forest round it;
## solid_place.gd draws it: read its head). OFF: `--chiefjungle=1` lays it in place of floor 9 (main.gd _files_today: assets/trollcity/), with him alone in it. Off, nothing here is ever made.
## The way through the jungle to it comes with the jungle's own levels. What only this place has:
##   HIGH NOON THROUGH A ROOF OF LEAVES (`_draw_air`): a few broad warm shafts between the trunks, none over the middle, where he is fought; dust that turns in them; a leaf that falls.
##   ITS TREES (`_trees`): those he can tear out, the same that then lie in his hands (chief_jungle_tree.ts); one goes thin while somebody stands behind it.
##   WHAT HIS FIGHT ASKS (act1/chief_anew_fight.gd): `camp_pieces()`, `camp_down(mover)`, as the pinewood's camp has them; `jungle()`: its trees and its earth are of the jungle.
##   THE FIRST SIGHT OF IT (chief_anew.gd look_up): while he still lies there as a hill, the picture goes up and back till the great head is in it whole.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/troll_city/"
## The name its files go by (assets/trollcity/, assets/looks/trollcity.json).
const FILES := "trollcity"
static var ON := false

## [where it lands (dots from the middle), how wide there, how long, how strong]
const SHAFTS := [[Vector2(-150, -170), 74.0, 620.0, 0.24], [Vector2(150, -190), 48.0, 620.0, 0.17], [Vector2(400, -96), 86.0, 640.0, 0.22], [Vector2(-470, 110), 80.0, 640.0, 0.2]]
const WARM := Color(1.0, 0.86, 0.46)
const SMOKE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D cloth : filter_linear, repeat_enable;
uniform float t;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	// (at: from the fire's middle, up is below 0; it widens and leans as it goes up)
	vec2 g = floor(at / 2.0) * 2.0;
	float u = -g.y / 330.0;
	float lean = 54.0 * u * u + 9.0 * sin(t * 0.7 + u * 5.0) * u;
	float wide = 9.0 + 50.0 * u;
	float x = (g.x - lean) / wide;
	float n = texture(cloth, vec2((g.x - lean) * (0.9 - 0.4 * u), g.y * 0.8 + t * 46.0) / vec2(320.0, 320.0)).r * 0.75 + texture(cloth, vec2((g.x - lean) * 0.35 + 60.0, g.y * 0.4 + t * 30.0) / vec2(320.0, 320.0)).r * 0.6;
	float h = n * (1.0 - x * x) - 0.26 - 0.5 * u * u;
	vec3 c = mix(vec3(0.66, 0.66, 0.60), vec3(0.88, 0.90, 0.80), clamp(u * 1.2 + 0.25, 0.0, 1.0));
	COLOR = u < 0.0 || u > 1.0 || h < 0.0 ? vec4(0.0) : vec4(h > 0.22 ? c * 1.08 : c, (0.42 - 0.38 * u) * step(0.03, u));
}
"""

var _trees: Array = []     # {node, shade, at, gone, thin}
var _smoke: Polygon2D
var _shafts: Node2D
var _mid_at := Vector2.ZERO


static func here(_where: String, name: String) -> bool:
	return ON and name == FILES and made(HERE, name)


func jungle() -> bool:
	return true


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	FALL = Vector2(0.16, -0.5)
	night_cast = Vector3(0.12, 0.20, 0.13)
	day_cast = night_cast
	thrown = Color(0.62, 0.50, 0.34)
	in_shade = Color(0.76, 0.88, 0.84)
	in_light = Color(1.06, 1.05, 0.98)
	day_shade = in_shade
	day_light = in_light
	run_by = Vector2.ZERO
	super(place, back, floor_layer)
	# (the forest on every side: the sky is never seen)
	_deep[0].visible = false
	var more: Dictionary = head["more"]
	_mid_at = Iso.to_screen(more["fire"][0], more["fire"][1])
	var sh: Array = _open(dir + "shared.solid")
	_smoke = Polygon2D.new()
	_smoke.polygon = PackedVector2Array([Vector2(-120, -330), Vector2(120, -330), Vector2(120, 0), Vector2(-120, 0)])
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = SMOKE
	m.set_shader_parameter("cloth", ImageTexture.create_from_image(_numbers(dir + "shared.solid", sh[1], sh[0]["smoke"]["at"])))
	_smoke.material = m
	_smoke.position = _mid_at - Vector2(0, 34)
	_smoke.z_index = 2
	place.add_child(_smoke)
	_shafts = Node2D.new()
	_shafts.z_index = 2
	_shafts.material = CanvasItemMaterial.new()
	_shafts.material.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_shafts.draw.connect(_draw_shafts)
	place.add_child(_shafts)
	for i in more["camps"].size():
		_prop_shadow(_movers["camp%d" % i])
	for i in more["pulls"].size():
		_tree(i, Vector2(more["pulls"][i][0], more["pulls"][i][1]))


## One of the trees he can tear out, and the shade of its roof on the grass, torn, a little to the right of it: it is noon.
func _tree(i: int, at: Vector2) -> void:
	var n: Sprite2D = preload("res://scripts/act1/chief_anew_fight.gd").tree_of("tree%d" % (i % 3))
	n.position = Iso.to_screen(at.x, at.y)
	n.set_meta("anew", true)
	stands.add_child(n)
	var s := Polygon2D.new()
	var v := PackedVector2Array()
	for k in 44:
		var a := TAU * k / 44.0
		var r := 1.0 + 0.10 * sin(a * 5.0 + i) + 0.09 * (_rand(k, i) - 0.5) - (0.12 if k % 3 == 0 else 0.0)
		v.append((Vector2(66.0 + cos(a) * 84.0 * r, -16.0 + sin(a) * 33.0 * r) / 2.0).round() * 2.0)
	s.polygon = v
	s.color = Color(0.09, 0.20, 0.17, 0.42)
	s.position = n.position
	_flat.add_child(s)
	_trees.append({"node": n, "shade": s, "at": at, "gone": false})


func held() -> String:
	return "%.1f MB held" % [(_most * BLOCK * BLOCK + _sheet.get_width() * _sheet.get_height() + _floor.get_width() * _floor.get_height()) / 1048576.0]


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _under == null or rests:
		return
	_smoke.material.set_shader_parameter("t", _t)
	_shafts.queue_redraw()
	for q in _trees:
		if q["gone"] or not is_instance_valid(q["node"]):
			continue
		var n: Sprite2D = q["node"]
		var behind := false
		for w in [hero.world] + (monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).map(func(m): return m.world) if monsters != null else []):
			var p: Vector2 = Iso.to_screen(w.x, w.y) - n.position
			behind = behind or (p.y < -24.0 and p.y > -230.0 and absf(p.x) < 92.0)
		n.modulate.a = move_toward(n.modulate.a, 0.42 if behind else 1.0, dt * 3.0)


# --- the air ---

## The shafts, laid over all that stands in them as light is: blades side by side, out of the roof where the sun is; where they land, a warm torn pool.
func _draw_shafts() -> void:
	var mid := _mid()
	for i in SHAFTS.size():
		var q: Array = SHAFTS[i]
		var at: Vector2 = _mid_at + q[0]
		if absf(at.x - mid.x) > 1100.0 or absf(at.y - mid.y) > 900.0:
			continue
		var up := Vector2(-0.54, -1.0) * float(q[2])
		var breath := 0.88 + 0.12 * sin(_t * 0.5 + i * 1.9)
		var w: float = q[1]
		for y in range(-int(w * 0.4), int(w * 0.4) + 1, 2):
			var half := roundf(sqrt(maxf(0.0, 1.0 - pow(y / (w * 0.42), 2.0))) * w * 0.5 + 2.0 * sin(y * 0.9 + i)) * 2.0
			_shafts.draw_rect(Rect2(at + Vector2(-half, y), Vector2(half * 2.0, 2)), Color(WARM, float(q[3]) * 0.5 * breath))
		for b in [[-1.0, 0.34, 1.0], [0.46, 1.0, 0.6]]:
			var l := Vector2(float(b[0]) * w, 0.0)
			var r := Vector2(float(b[1]) * w, 0.0)
			var a: float = float(q[3]) * float(b[2]) * breath
			_shafts.draw_polygon(PackedVector2Array([at + l, at + r, at + r * 0.8 + up, at + l * 0.8 + up]), PackedColorArray([Color(WARM, a * 0.7), Color(WARM, a * 0.7), Color(WARM, a), Color(WARM, a)]))
		for k in 12:
			var u := fposmod(_t * 0.025 * (0.6 + _rand(k, i)) + _rand(k, i + 9), 1.0)
			var p := at + up * (0.02 + 0.5 * u) + Vector2((_rand(k, i + 20) - 0.5) * w * 1.6 + 6.0 * sin(_t + k), 0)
			_shafts.draw_rect(Rect2(p.round(), Vector2(2, 2)), Color(1.0, 0.97, 0.78, 0.8 * sin(u * PI)))


func _draw_air() -> void:
	super()
	# (now and then a leaf comes down out of the roof, turning)
	for k in 7:
		var u := fposmod(_t * (0.05 + 0.02 * _rand(k, 41)) + _rand(k, 42), 1.0)
		var x := (_rand(k, 43 + int(_t * (0.05 + 0.02 * _rand(k, 41)) + _rand(k, 42))) - 0.5) * 900.0
		var y := (_rand(k, 44) - 0.5) * 360.0
		var p := _mid_at + Vector2(x + 26.0 * sin(u * 17.0 + k), y - 420.0 * (1.0 - u))
		var wide := 2.0 + 4.0 * absf(sin(u * 23.0 + k))
		_air.draw_rect(Rect2((p / 2.0).round() * 2.0, Vector2(roundf(wide / 2.0) * 2.0, 2)), Color([Color("#e3b254"), Color("#74aa38"), Color("#e47a38"), Color("#a8c446")][k % 4], minf(1.0, (1.0 - u) * 8.0)))


# --- what his fight is told ---

## WHAT STANDS IN HIS CAMP: {pieces: [{mover, what, node, at}], edge: [{mover, node, at}] (trees he can tear out), fire: {node, at}}.
func camp_pieces() -> Dictionary:
	var more: Dictionary = head["more"]
	var out := {"pieces": [], "edge": [], "fire": {}}
	for i in more["camps"].size():
		var c: Array = more["camps"][i]
		out["pieces"].append({"mover": "camp%d" % i, "what": str(c[0]), "node": _movers["camp%d" % i]["steps"][0][0], "at": Vector2(c[1], c[2])})
	for i in _trees.size():
		if not _trees[i]["gone"]:
			out["edge"].append({"mover": "pull%d" % i, "node": _trees[i]["node"], "at": _trees[i]["at"]})
	var at := Vector2(more["fire"][0], more["fire"][1])
	for f in _flames:
		if f[0].distance_to(Iso.to_screen(at.x, at.y)) < 24.0:
			out["fire"] = {"node": f[1], "at": at}
	return out


## One of them goes down (its splinters lie there) or is torn out.
func camp_down(mover: String) -> void:
	if mover.begins_with("pull"):
		var q: Dictionary = _trees[int(mover.trim_prefix("pull"))]
		q["gone"] = true
		q["node"].visible = false
		q["shade"].visible = false
		_burst(q["node"].position - Vector2(0, 16), 22, 150.0)
		return
	var m = _movers.get(mover)
	if m == null:
		return
	_show(mover, 1)
	if m["shadow"] != null:
		m["shadow"].visible = false
	_burst(Iso.to_screen(m["at"].x, m["at"].y) - Vector2(0, 16), 18, 140.0)


## The top of the great head, on the screen's own dots (chief_anew.gd look_up).
func great_head() -> Vector2:
	return _mid_at + Vector2(-34, -478)
