## THE DAY STONE (daily.gd): a standing stone in the middle of the town's square, where the Lexicon stood (and at the same place in the
## camp, his town from floor 10 on). While today's floor is open its rift is full of the friend's cyan, and the light lies on the
## floor before it; after the try it is dark. In the cups down its face the seals of the last ten days, today's the last: a bronze
## stud, for a day without a fall a cut stone alight. Used, it opens the day's panel (daily_panel.gd).
## Its pictures: src/art/day_stone.ts, assets/daily (tools/godot_day_stone.ts). town.gd lays it as it lays itself (`lay`).
extends Node2D

const Daily := preload("res://scripts/daily/daily.gd")
const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/daily/"
const FRAMES := 12
const RATE := 9.0

var main
var at := Vector2.ZERO
## (what lies flat on the floor, under everyone: its light there)
var flats: Node
var _pics := {}
var _seats: Array = []
var _light: Sprite2D
var _pool: Sprite2D
var _seal_nodes: Array = []
var _t := 0.0
var _look_t := 0.0
var _open := false
var _k := 0.0


## (town.gd _ready) The stone laid, a station of the town like the others.
static func lay(town, spot: Vector2) -> void:
	if town.main == null or town.rim or not Daily.open_to(town.main):
		return
	(town.data["stations"] as Array).append({"kind": "daystone", "x": spot.x, "y": spot.y})
	var s = load("res://scripts/daily/day_stone.gd").new()
	s.main = town.main
	s.at = spot
	s.position = Iso.to_screen(spot.x, spot.y)
	s.flats = town.flats
	town.stands.add_child(s)
	var map = town.main.map
	if map != null:
		map.walk[floori(spot.y) * int(map.w) + floori(spot.x)] = 0
		# (its foot is longer than its tile: nobody stands in it)
		var was = map.fence
		map.fence = func(x: float, y: float, r: float) -> bool:
			return not (absf(x - spot.x) < 0.72 + r and absf(y - spot.y) < 0.24 + r) and (was == null or was.call(x, y, r))


func _ready() -> void:
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "pics.json"))
	_pics = J["pics"]
	_seats = J["seats"]
	_pool = Sprite2D.new()
	_pool.texture = _glow()
	_pool.scale = Vector2(1.0, 0.5)
	_pool.position = position + Vector2(-14, 12)
	var add := CanvasItemMaterial.new()
	add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_pool.material = add
	flats.add_child(_pool)
	add_child(_sprite("stone"))
	_light = _sprite("light 0")
	add_child(_light)
	for q in _seats:
		var n := _sprite("seal")
		n.position = Vector2(q[0], q[1])
		add_child(n)
		_seal_nodes.append(n)
	_read()
	_k = 1.0 if _open else 0.0
	_show()


## (a round of soft light, made once: 128 dots across)
func _glow() -> GradientTexture2D:
	var g := GradientTexture2D.new()
	g.width = 160
	g.height = 160
	g.fill = GradientTexture2D.FILL_RADIAL
	g.fill_from = Vector2(0.5, 0.5)
	g.fill_to = Vector2(1.0, 0.5)
	var c := Gradient.new()
	c.offsets = PackedFloat32Array([0.0, 0.35, 1.0])
	c.colors = PackedColorArray([Color(0.13, 0.82, 0.88, 0.42), Color(0.1, 0.6, 0.72, 0.2), Color(0.0, 0.0, 0.0, 0.0)])
	g.gradient = c
	return g


func _sprite(name_: String) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load(DIR + "pics.png")
	s.region_enabled = true
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_set_pic(s, name_)
	return s


func _set_pic(s: Sprite2D, name_: String) -> void:
	var p: Array = _pics[name_]
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.offset = -Vector2(p[4], p[5])


func _read() -> void:
	_open = Daily.state(Daily.shown()) != "done"
	var S := Daily.seals(_seats.size())
	for i in _seal_nodes.size():
		_seal_nodes[i].visible = S[i] > 0
		if S[i] > 0:
			_set_pic(_seal_nodes[i], "clean" if S[i] == 2 else "seal")


func _process(dt: float) -> void:
	_t += dt
	_look_t += dt
	if _look_t > 1.0:
		# (the day may turn while he stands there)
		_look_t = 0.0
		_read()
	_k = move_toward(_k, 1.0 if _open else 0.0, dt * 0.8)
	_show()


func _show() -> void:
	_set_pic(_light, "light %d" % (int(_t * RATE) % FRAMES))
	_light.modulate.a = _k
	_light.visible = _k > 0.0
	_pool.visible = _k > 0.0
	_pool.modulate.a = _k * (0.85 + 0.15 * sin(_t * 1.7))
	if _k > 0.0 and main != null and main.look != null:
		main.look.spot(position / 2.0 + Vector2(0, -34), 74.0, 0.8 * _k)
