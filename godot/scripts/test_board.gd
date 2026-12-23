## THE BOARD OF THE TEST PAGE (test_page.gd), in the practice room, on a tester's phone only: a dark plank board on two posts, a row of
## carved lines with a lamp to each of the page's groups, lit cyan for one that is on. Walked up to (or touched: touch.gd walks him there)
## its use button opens the page (test_page_panel.gd), as the boss door opens its list; it stands where that door stood.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const PF := preload("res://scripts/pixel_font.gd")
const TestPage := preload("res://scripts/test_page.gd")

const AT := Vector2(13.0, 7.0)
const USE := 1.7
const NAME := "TRY THE NEW THINGS"

const WOOD := [Color("#2a1c1e"), Color("#59402f"), Color("#8a6040"), Color("#b98654"), Color("#e6b87c")]
const IRON := [Color("#23222f"), Color("#4a4960"), Color("#7d7f99")]
const CYAN := Color("#7af8f0")
const CYAN_LO := Color("#22a8c0")

var main
var hero
var t := 0.0
var _light: Node2D


func _ready() -> void:
	position = Iso.to_screen(AT.x, AT.y)
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_light = Node2D.new()
	_light.z_index = 51
	_light.material = preload("res://scripts/figure_glow.gd").added()
	_light.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	add_child(_light)
	_light.draw.connect(_draw_light)
	# (drawn once, and again as he comes to it: only its light breathes)
	queue_redraw()


func _process(dt: float) -> void:
	t += dt
	_light.queue_redraw()
	if here() and not get_tree().paused and Input.is_action_just_pressed("interact"):
		open_page()


static func spot() -> Vector2:
	return AT + Vector2(0.9, 0.9)


func here() -> bool:
	return hero != null and hero.alive and hero.world.distance_to(spot()) < USE


func prompt() -> Array:
	return ["E: Try the new things", "testboard"] if here() else ["", ""]


## The page up, the game held behind it. Returns it (null: something is up already).
func open_page():
	if main == null or main.get("door_list") != null:
		return null
	var layer := CanvasLayer.new()
	layer.layer = 45
	var p = preload("res://scripts/test_page_panel.gd").new()
	p.main = main
	layer.add_child(p)
	main.add_child(layer)
	main.door_list = layer
	main.sfx.play("click")
	main.get_tree().paused = true
	return p


func _r(x: float, y: float, w: float, h: float, c: Color) -> void:
	draw_rect(Rect2(x, y, w, h), c)


func _draw() -> void:
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	# (its shadow on the floor)
	for k in 3:
		_r(-24 + k * 3, -1 + k, 48 - k * 6, 1, Color(0, 0, 0, 0.35))
	# (the two posts, a foot across each)
	for x in [-20.0, 16.0]:
		_r(x, -46, 4, 47, WOOD[1])
		_r(x, -46, 1, 47, WOOD[3])
		_r(x - 3, -1, 10, 3, WOOD[1])
		_r(x - 3, -1, 10, 1, WOOD[3])
		_r(x, -48, 4, 2, IRON[1])
	# (the board: four planks, each its own tone, their joints dark, the lamp's iron band at the head)
	for i in 4:
		var y := -44.0 + i * 8.0
		_r(-25, y, 50, 8, WOOD[2 if i % 2 == 0 else 1].lerp(WOOD[2], 0.5))
		_r(-25, y, 50, 1, WOOD[4] if i == 0 else WOOD[3])
		_r(-25, y + 7, 50, 1, WOOD[0])
		_r(-19 + i * 9, y + 4, 11, 1, WOOD[1])
	_r(-26, -45, 1, 34, WOOD[4])
	_r(25, -45, 1, 34, WOOD[0])
	for x in [-23.0, 21.0]:
		for y in [-42.0, -16.0]:
			_r(x, y, 2, 2, IRON[2])
			_r(x, y + 1, 2, 1, IRON[0])
	# (a carved line and a lamp to each group, as many as it has room for)
	var on := TestPage.chosen()
	var n := mini(TestPage.rows().size(), 6)
	for i in n:
		var y := -41.0 + i * 5.0
		_r(-16, y, 22 - (i * 5) % 9, 2, WOOD[0])
		_r(-16, y + 2, 22 - (i * 5) % 9, 1, WOOD[4])
		_r(11, y - 1, 5, 4, IRON[0])
		_r(12, y, 3, 2, CYAN if on.has(TestPage.rows()[i][0]) else IRON[1])
	var lw := PF.width(NAME, "small")
	_r(-floorf(lw / 2.0) - 3, -60, lw + 6, 9, Color(WOOD[0], 0.88))
	PF.draw(self, NAME, 0, -58, CYAN, {"font": "small", "align": "center"})
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _draw_light() -> void:
	var L := _light
	L.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var breath := 0.5 + 0.5 * sin(t * 2.2)
	for k in 4:
		L.draw_rect(Rect2(-25.0 - k * 2.0, -44.0 - k * 2.0, 50.0 + k * 4.0, 34.0 + k * 3.0), Color(CYAN_LO, 0.05 + 0.02 * breath))
	PF.draw(L, NAME, 0, -58, Color(CYAN, 0.5), {"font": "small", "align": "center"})
	L.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
