## WHAT THE SPELLSLINGER SENDS, AS IT IS DRAWN (heroes/spellslinger.gd; OFF with him: heroes/spellslinger_class.gd). A STAND-IN LOOK,
## made to be seen and judged, not his own art: his spell-bullets in flight, a cyan bolt with a pale streak behind it, at the height
## of the Ranger's arrow (his stand-in body holds the Ranger's bow); as he reloads, six cyan pips spinning in round him, one by one;
## the nova, a cyan ring going out; the hammer fanned, a cyan flash at his wands. His glows are cyan, never pink nor gold (what glows
## on a friend is cyan).
extends Node2D

const L := preload("res://scripts/fx_looks.gd")
const Fx := preload("res://scripts/fx.gd")
const Iso := preload("res://scripts/iso.gd")

var kit
var loot
var air: Node2D
var _t := 0.0

## (his cyan, brightest first)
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
	queue_redraw()
	air.queue_redraw()


static func _cols() -> PackedColorArray:
	return PackedColorArray([CYAN[0], CYAN[1], CYAN[2]])


func on_event(e: Dictionary, fx) -> void:
	if fx == null:
		return
	match str(e.get("t", "")):
		"ssNova":
			fx.ring(float(e["x"]), float(e["y"]), float(e["r"]), 0.32, _cols(), false, {"heavy": true})
			fx.ring(float(e["x"]), float(e["y"]), float(e["r"]) * 0.6, 0.22, _cols(), false, {"delay": 0.05})
			fx.spray(float(e["x"]), float(e["y"]), 14, _cols(), 3.0, 60.0, 10.0)
			fx.kick(1.0)
		"ssReload":
			fx.spray(float(e["x"]), float(e["y"]), 6, _cols(), 1.4, 50.0, 14.0)
		"ssFan", "ssDraw":
			fx.spray(float(e["x"]), float(e["y"]), 5, _cols(), 1.8, 30.0, 12.0)


## A floor point on the screen, game pixels.
static func _at(x: float, y: float) -> Vector2:
	return Iso.to_screen(x, y) / 2.0


func _draw() -> void:
	if kit == null or not is_instance_valid(kit.h):
		return
	# (THE RELOAD: six pips spinning in round his feet, one more lit as each sixth of it passes)
	var k: float = kit.reload_k()
	if k >= 0.0:
		var c := _at(kit.h.world.x, kit.h.world.y)
		var n: int = preload("res://scripts/heroes/spellslinger_class.gd").TUNE["shots"]
		var lit := floori(k * n + 1e-6)
		for i in n:
			var a := _t * 7.0 + float(i) / n * TAU
			var rr := 0.7 - 0.25 * k
			var x := c.x + cos(a) * rr * 16.0 * sqrt(2.0)
			var y := c.y + sin(a) * rr * 8.0 * sqrt(2.0)
			var col: Color = CYAN[1] if i < lit else Color(CYAN[3], 0.6)
			draw_rect(Rect2(roundf(x) * 2 - 2, roundf(y) * 2 - 2, 6, 6), col)


## Over the figures: his spell-bullets in flight.
func draw_air(c: CanvasItem) -> void:
	if kit == null:
		return
	var A: Dictionary = kit.T["rangerArrow"]
	for p in kit.shots:
		if str(p.get("look", "")) != "spell":
			continue
		var v := Vector2(p["vx"], p["vy"])
		var s := _at(p["x"], p["y"])
		var sx := s.x
		var sy := s.y - roundf(float(A["height"]))
		var d := Vector2((v.x - v.y) * 16.0, (v.x + v.y) * 8.0)
		var u := d / d.length() if d.length() > 0.0 else Vector2(1, 0)
		var flick := floori(_t * 24.0) % 2 == 0
		Fx.pline(c, sx - u.x * 14, sy - u.y * 14, sx - u.x * 4, sy - u.y * 4, Color(CYAN[2], 0.7))
		Fx.pline(c, sx - u.x * 5, sy - u.y * 5, sx, sy, CYAN[1])
		c.draw_rect(Rect2((roundf(sx) - 1) * 2, (roundf(sy) - 1) * 2, 6, 6), CYAN[1] if flick else CYAN[2])
		c.draw_rect(Rect2(roundf(sx) * 2, roundf(sy) * 2, 2, 2), CYAN[0])
		c.draw_rect(Rect2(roundf(sx - 2) * 2, (roundf(sy) + roundf(float(A["height"]))) * 2, 8, 2), Color(0, 0, 0, 0.35))
