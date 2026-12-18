## WHAT THE CANNONEER SENDS AND LAYS, AS IT IS DRAWN (heroes/cannoneer.gd; OFF with him: heroes/cannoneer_class.gd). A STAND-IN LOOK,
## made to be seen and judged, not his own art: his cannonballs in flight, iron with a grey smoke trail; his kegs on the floor, small
## wooden barrels banded in iron, a cyan spark on the fuse blinking quicker as it burns down, and in its last second a cyan ring of
## dots where it will reach; as one goes off, a cyan ring. His glows are cyan, never pink nor gold (what glows on a friend is cyan).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Fx := preload("res://scripts/fx.gd")
const L := preload("res://scripts/fx_looks.gd")

var kit
var loot
var air: Node2D
var _t := 0.0

const CYAN := [Color("#f0ffff"), Color("#9ff6ff"), Color("#38c8e8"), Color("#1a7fa0")]
const IRON := [Color("#1c1f26"), Color("#3a404c"), Color("#6a7384")]
const WOOD := [Color("#3a2414"), Color("#6a4428"), Color("#8e6238")]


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
	queue_redraw()
	air.queue_redraw()


static func _cols() -> PackedColorArray:
	return PackedColorArray([CYAN[0], CYAN[1], CYAN[2]])


func on_event(e: Dictionary, fx) -> void:
	if fx == null:
		return
	match str(e.get("t", "")):
		"cnBoom":
			fx.ring(float(e["x"]), float(e["y"]), float(e["r"]), 0.3, _cols(), false, {"heavy": true})
			fx.spray(float(e["x"]), float(e["y"]), 12, PackedColorArray([WOOD[2], WOOD[1], IRON[2]]), 3.0, 70.0, 6.0)
		"cnKeg":
			fx.spray(float(e["x"]), float(e["y"]), 3, PackedColorArray([WOOD[2], WOOD[1]]), 1.0, 20.0, 2.0)


static func _at(x: float, y: float) -> Vector2:
	return Iso.to_screen(x, y) / 2.0


## On the floor: his kegs.
func _draw() -> void:
	if kit == null:
		return
	for g in kit.kegs:
		var s := _at(g["x"], g["y"]).round()
		var left: float = g["t"]
		# (its shadow, its staves, two iron bands, its lid)
		draw_rect(Rect2((s.x - 5) * 2, (s.y - 1) * 2, 20, 4), Color(0, 0, 0, 0.35))
		draw_rect(Rect2((s.x - 4) * 2, (s.y - 11) * 2, 16, 22), WOOD[1])
		draw_rect(Rect2((s.x - 4) * 2, (s.y - 11) * 2, 4, 22), WOOD[0])
		draw_rect(Rect2((s.x + 2) * 2, (s.y - 11) * 2, 4, 22), WOOD[2])
		draw_rect(Rect2((s.x - 4) * 2, (s.y - 9) * 2, 16, 2), IRON[1])
		draw_rect(Rect2((s.x - 4) * 2, (s.y - 3) * 2, 16, 2), IRON[1])
		draw_rect(Rect2((s.x - 3) * 2, (s.y - 12) * 2, 14, 2), WOOD[2])
		# (the fuse and its spark: quicker as it burns down)
		draw_rect(Rect2((s.x + 1) * 2, (s.y - 15) * 2, 2, 6), IRON[2])
		var beat := 2.0 + 10.0 * clampf(1.0 - left / 3.0, 0.0, 1.0)
		if floori(_t * beat) % 2 == 0:
			draw_rect(Rect2(s.x * 2, (s.y - 17) * 2, 6, 6), CYAN[1])
			draw_rect(Rect2((s.x + 1) * 2, (s.y - 16) * 2, 2, 2), CYAN[0])
		# (its last second: where it will reach)
		if left <= 1.0:
			var rad: float = float(kit._def(int(g["skill"]))["radius"])
			var n := 28
			for i in range(0, n, 2):
				var a := float(i) / n * TAU + _t * 0.8
				var x := s.x + cos(a) * rad * 16.0 * sqrt(2.0)
				var y := s.y + sin(a) * rad * 8.0 * sqrt(2.0)
				draw_rect(Rect2(roundf(x) * 2, roundf(y) * 2, 4, 4), Color(CYAN[2], 0.5 + 0.5 * (1.0 - left)))


## Over the figures: his cannonballs.
func draw_air(c: CanvasItem) -> void:
	if kit == null:
		return
	for p in kit.shots:
		if not p.get("cannon", false):
			continue
		var v := Vector2(p["vx"], p["vy"])
		var s := _at(p["x"], p["y"])
		var sy := s.y - 14.0
		var d := Vector2((v.x - v.y) * 16.0, (v.x + v.y) * 8.0)
		var u := d / d.length() if d.length() > 0.0 else Vector2(1, 0)
		for k in 4:
			var q := Vector2(s.x, sy) - u * (6.0 + k * 5.0)
			c.draw_rect(Rect2(roundf(q.x) * 2 - 2, roundf(q.y) * 2 - 2, 6 - k, 6 - k), Color(0.55, 0.57, 0.62, 0.5 - k * 0.1))
		c.draw_rect(Rect2((roundf(s.x) - 3) * 2, (roundf(sy) - 3) * 2, 12, 12), IRON[0])
		c.draw_rect(Rect2((roundf(s.x) - 2) * 2, (roundf(sy) - 3) * 2, 8, 2), IRON[1])
		c.draw_rect(Rect2((roundf(s.x) - 2) * 2, (roundf(sy) - 2) * 2, 4, 4), IRON[2])
		c.draw_rect(Rect2((roundf(s.x) - 3) * 2, (roundf(s.y)) * 2, 12, 2), Color(0, 0, 0, 0.35))
