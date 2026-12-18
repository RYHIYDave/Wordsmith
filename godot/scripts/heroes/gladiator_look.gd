## THE GLADIATOR'S CROWD'S FAVOUR, AS IT IS DRAWN (heroes/gladiator.gd; OFF with him). A STAND-IN LOOK, to be seen and judged: the
## favour a thin cyan bar over his head filling as the crowd cheers, pulsing when full; a stylish hit, a cyan burst of motes; the
## finisher, cyan rings. His glows are cyan, never pink nor gold.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const L := preload("res://scripts/fx_looks.gd")

var kit
var loot
var air: Node2D
var _t := 0.0

const CYAN := [Color("#f0ffff"), Color("#9ff6ff"), Color("#38c8e8"), Color("#1a7fa0")]


class _Air extends Node2D:
	var look

	func _draw() -> void:
		look.draw_air(self)


func _ready() -> void:
	L.ready_up()
	air = _Air.new()
	air.look = self
	air.z_index = 40
	add_child(air)


func _process(dt: float) -> void:
	_t += dt
	air.queue_redraw()


static func _cols() -> PackedColorArray:
	return PackedColorArray([CYAN[0], CYAN[1], CYAN[2]])


func on_event(e: Dictionary, fx) -> void:
	if fx == null:
		return
	match str(e.get("t", "")):
		"glStylish":
			fx.spray(float(e["x"]), float(e["y"]), 6, _cols(), 1.6, 60.0, 30.0)
		"glFull":
			fx.ring(float(e["x"]), float(e["y"]), 0.9, 0.3, _cols(), false)
		"glFinish":
			fx.ring(float(e["x"]), float(e["y"]), float(e["r"]), 0.35, _cols(), false, {"heavy": true})
			fx.ring(float(e["x"]), float(e["y"]), float(e["r"]) * 0.6, 0.25, _cols(), false, {"delay": 0.06})
			fx.spray(float(e["x"]), float(e["y"]), 18, _cols(), 3.0, 80.0, 12.0)


## Over him: the favour's bar.
func draw_air(c: CanvasItem) -> void:
	if kit == null or not is_instance_valid(kit.h):
		return
	var s: Vector2 = (Iso.to_screen(kit.h.world.x, kit.h.world.y) / 2.0).round()
	var k: float = clampf(kit.favour / float(preload("res://scripts/heroes/gladiator_class.gd").TUNE["full"]), 0.0, 1.0)
	var w := 24.0
	var x := s.x - w / 2.0
	var y := s.y - 52.0
	c.draw_rect(Rect2(x * 2 - 2, y * 2 - 2, w * 2 + 4, 8), Color(0, 0, 0, 0.55))
	var col: Color = CYAN[1]
	if k >= 1.0:
		col = CYAN[0] if floori(_t * 6.0) % 2 == 0 else CYAN[1]
	c.draw_rect(Rect2(x * 2, y * 2, roundf(w * k) * 2, 4), col)
