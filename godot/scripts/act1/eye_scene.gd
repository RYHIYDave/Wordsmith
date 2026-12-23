## THE DROWNED EYE'S ENTRANCE, ITS STILLS (floor 10; its pictures: src/art/eye_scene.ts, tools/eye_scene_pics.ts): each moment of the
## scene held still on his own stone, in the game's own light, at the scene's own zoom. Made by check_eye_scene.gd alone: nothing of the
## game loads this file, and his fight (colossus*.gd) knows nothing of it.
## WHERE: everything is laid from the middle of the stone's back edge (`base`), the same in every laying of the floor.
##   the light in the deep: on the floor's flat layer, over the water, the stone and its jetty left black against it;
##   the hill: among the figures (stands.gd), its foot at the stone's back edge, so that the hero always stands before it;
##   its light: on the stone (added, on the flat layer), a hole in the place's dark, and the hero's shadow thrown down the stone from it.
extends Node2D

const F := preload("res://scripts/act1/colossus_fight.gd")
const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")

## (eye_scene.ts EYE_FRAME: where the back edge's middle is on the hill's picture, game pixels)
const AT := Vector2(340, 270)
const BARS := 0.09
## Each moment: its picture; where the hero stands (u, v); the camera: how close, and where it looks from the back edge's middle (game
## pixels); the eye's light: how strong.
const POSES := {
	"step": {"pic": "", "at": Vector2(8.5, 10.4), "zoom": 0.82, "look": Vector2(0, 14), "lit": 0.0},
	"under": {"pic": "", "at": Vector2(8.5, 4.9), "zoom": 0.82, "look": Vector2(0, 38), "lit": 0.0, "deep": 40.0},
	"lift": {"pic": "lift", "at": Vector2(8.5, 4.9), "zoom": 0.82, "look": Vector2(0, -60), "lit": 0.25},
	"shut": {"pic": "shut", "at": Vector2(8.5, 4.9), "zoom": 0.82, "look": Vector2(0, -74), "lit": 0.0},
	"white": {"pic": "white", "at": Vector2(8.5, 4.9), "zoom": 1.0, "look": Vector2(0, -33), "lit": 0.4},
	"you": {"pic": "you", "at": Vector2(8.5, 4.9), "zoom": 1.0, "look": Vector2(0, -33), "lit": 1.0},
}

var main
var hero
var stone := Vector2.INF
var pics := ""
var at := Vector2(8.5, 10.4)
var P: Dictionary = {}
var base := Vector2.ZERO
var _made: Array = []
var _bars: CanvasLayer


func _ready() -> void:
	# (after the hero's step and the stone's own camera)
	process_priority = 200
	var w := F.stone_to_world(stone, F.STONE["w"] / 2.0, 0.0)
	base = Iso.to_screen(w.x, w.y)
	main.stone.set_process(false)
	for m in main._monsters.list.duplicate():
		if is_instance_valid(m):
			m.visible = false
			main._monsters.list.erase(m)
	_bars = CanvasLayer.new()
	_bars.layer = 20
	add_child(_bars)
	var V := get_viewport().get_visible_rect().size
	var bh := roundf(V.y * BARS)
	for i in 2:
		var r := ColorRect.new()
		r.color = Color.BLACK
		r.size = Vector2(V.x, bh)
		r.position = Vector2(0, 0.0 if i == 0 else V.y - bh)
		_bars.add_child(r)


func _exit_tree() -> void:
	_clear()


func _clear() -> void:
	for n in _made:
		if is_instance_valid(n):
			n.queue_free()
	_made = []


func _pic(name: String) -> Texture2D:
	return ImageTexture.create_from_image(Image.load_from_file("%s/%s.png" % [pics, name]))


func _add(n: Node2D, to: Node) -> void:
	to.add_child(n)
	_made.append(n)


## A pool of light laid added on the floor: its middle and its reach, game pixels from `base`.
func _pool(mid: Vector2, reach: Vector2, col: Color, strong: float) -> void:
	var s := Sprite2D.new()
	s.texture = Glow.tex()
	s.material = Glow.added()
	s.position = base + mid * 2.0
	s.scale = reach * 4.0 / 64.0
	s.modulate = Color(col, strong)
	_add(s, main.look.flat_layer)


func _dark(pts: PackedVector2Array, a: float) -> void:
	var p := Polygon2D.new()
	p.polygon = pts
	p.position = base
	p.color = Color(0.02, 0.015, 0.05, a)
	_add(p, main.look.flat_layer)


static func _oval(mid: Vector2, r: Vector2) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in 40:
		out.append((mid + Vector2(cos(TAU * i / 40.0) * r.x, sin(TAU * i / 40.0) * r.y)) * 2.0)
	return out


## (how far in the stone's edge is broken there, picture pixels)
static func _rag(side: int, at_px: float) -> float:
	return float(hash([side, floori(at_px / 6.0)]) % 4)


func pose(name: String) -> void:
	_clear()
	P = POSES[name]
	at = P["at"]
	if P.has("deep"):
		_deep(float(P["deep"]))
	var foot := Vector2((at.x - 8.5) * 22.63, at.y * 11.31)
	if P["pic"] != "":
		# (its shadow on the stone under where it leans)
		for k in 3:
			_dark(_oval(Vector2(0, -6), Vector2(306 - 10 * k, 56 - 5 * k)), 0.24)
		var lit := float(P["lit"])
		if lit > 0.0:
			_pool(Vector2(0, 44), Vector2(250, 92), Color("#ff5a86") if lit > 0.9 else Color("#e8cfa4"), 0.42 * lit)
			_pool(Vector2(0, 40), Vector2(130, 62), Color("#ffc23d") if lit > 0.9 else Color("#e8cfa4"), 0.5 * lit)
			# (his shadow, long, down the stone and away from the eye)
			if lit > 0.3:
				for k in 3:
					var w := 5.0 - k
					_dark(PackedVector2Array([(foot + Vector2(-w, -2)) * 2.0, (foot + Vector2(w, -2)) * 2.0, (foot + Vector2(w * 3.2, 62 - 5 * k)) * 2.0,
						(foot + Vector2(w * 1.6, 70 - 5 * k)) * 2.0, (foot + Vector2(-w * 1.6, 70 - 5 * k)) * 2.0, (foot + Vector2(-w * 3.2, 62 - 5 * k)) * 2.0]), 0.42 * lit)
		var s := Sprite2D.new()
		s.centered = false
		s.texture = _pic(P["pic"])
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.position = base + Vector2(0, 40)
		s.offset = -AT * 2.0 - Vector2(0, 40)
		_add(s, main.look.stands)


## THE LIGHT IN THE DEEP, `by` game pixels to the right of the stone's middle: over the water, the stone and its jetty cut out of it.
func _deep(by: float) -> void:
	var img := Image.load_from_file("%s/light.png" % pics)
	var size := Vector2(img.get_size())
	# (where the picture's corner is, picture pixels from the back edge's middle: the light's middle under the stone's)
	var corner := Vector2(by * 2.0, 62 * 2.0) - size / 2.0
	var half := F.STONE["w"] * 22.63 as float
	var deep := F.STONE["d"] * 11.31 * 2.0 as float
	for y in int(size.y):
		var py := corner.y + y
		if py < -2 or py > deep + 3:
			continue
		# (its edge broken, as the stone's own is)
		for x in range(maxi(0, int(-half + _rag(2, py) - corner.x)), mini(int(size.x), int(half - _rag(3, py) - corner.x))):
			var px := corner.x + x
			if py < _rag(4, px) or py > deep - _rag(5, px):
				continue
			img.set_pixel(x, y, Color(0, 0, 0, 0))
	# (the stone gone dark against it)
	_dark(PackedVector2Array([Vector2(-half + 4, 4), Vector2(half - 4, 4), Vector2(half - 4, deep - 4), Vector2(-half + 4, deep - 4)]), 0.5)
	for k in 2:
		var s := Sprite2D.new()
		s.centered = false
		s.texture = ImageTexture.create_from_image(img)
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.material = Glow.added()
		s.position = base + corner
		s.modulate = Color(1, 1, 1, 0.9 if k == 0 else 0.3)
		_add(s, main.look.flat_layer)
	# (the first ring, spreading from nowhere; the second in it)
	var r := Node2D.new()
	r.position = base + Vector2(-70, -104) * 2.0
	r.draw.connect(func() -> void:
		for q in [[150.0, 0.45], [84.0, 0.8]]:
			var pts := _oval(Vector2.ZERO, Vector2(q[0], q[0] * 0.42))
			pts.append(pts[0])
			r.draw_polyline(pts, Color(0.78, 0.84, 0.72, q[1]), 2.0))
	_add(r, main.look.flat_layer)


func _process(_dt: float) -> void:
	if P.is_empty():
		return
	if main._hud != null:
		main._hud.card_only = true
	if main._mini != null:
		main._mini.visible = false
	# (the first dungeon's ghost of a thumb, a new save's: touch.gd)
	if main.guide != null:
		main.guide.gesture = {}
	var cam: Camera2D = hero._cam
	cam.zoom = Vector2.ONE * float(P["zoom"])
	cam.offset = base + (P["look"] as Vector2) * 2.0 - cam.global_position
	# (the place's dark opened where the scene is to be seen)
	var g := base / 2.0
	if P["pic"] != "":
		main.look.spot(g + Vector2(-130, -90), 220.0, 0.9)
		main.look.spot(g + Vector2(130, -90), 220.0, 0.9)
		main.look.spot(g + Vector2(0, -70), 260.0, 0.9)
		main.look.spot(g + Vector2(0, 50), 170.0, 0.6 + 0.4 * float(P["lit"]))
	elif P.has("deep"):
		for x in [-260.0, 0.0, 260.0]:
			main.look.spot(g + Vector2(x + float(P["deep"]), 62), 330.0, 0.95)
