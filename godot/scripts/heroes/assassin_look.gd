## WHAT THE ASSASSIN DOES, AS IT IS DRAWN (heroes/assassin.gd; OFF with him: heroes/assassin_class.gd). A STAND-IN LOOK, made to be
## seen and judged, not his own art: his marks over what he has marked, a cyan diamond each (8 at most), dimming as they run out;
## each stab a quick cyan flick from the dagger whose turn it was; the Execute a cyan cross and ring on what it struck; the dash a
## cyan streak along his way. His glows are cyan, never pink nor gold (what glows on a friend is cyan).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Fx := preload("res://scripts/fx.gd")
const L := preload("res://scripts/fx_looks.gd")

var kit
var loot
var air: Node2D
var _t := 0.0
## (the stabs' flicks and the dash's streaks, fading)
var flicks: Array = []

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
	for i in range(flicks.size() - 1, -1, -1):
		flicks[i]["t"] = float(flicks[i]["t"]) + dt
		if float(flicks[i]["t"]) >= float(flicks[i]["dur"]):
			flicks.remove_at(i)
	queue_redraw()
	air.queue_redraw()


static func _cols() -> PackedColorArray:
	return PackedColorArray([CYAN[0], CYAN[1], CYAN[2]])


func on_event(e: Dictionary, fx) -> void:
	match str(e.get("t", "")):
		"asStab":
			var side := Vector2(-float(e["dy"]), float(e["dx"])) * (0.18 if int(e["hand"]) == 0 else -0.18)
			flicks.append({"a": Vector2(e["x"], e["y"]) + side + Vector2(e["dx"], e["dy"]) * 0.4, "b": Vector2(e["x"], e["y"]) + side + Vector2(e["dx"], e["dy"]) * 1.6, "t": 0.0, "dur": 0.12, "w": 1})
		"asDash":
			flicks.append({"a": Vector2(e["x"], e["y"]), "b": Vector2(e["tx"], e["ty"]), "t": 0.0, "dur": 0.7, "w": 2})
		"asExecute":
			if fx != null:
				fx.ring(float(e["x"]), float(e["y"]), 1.0, 0.3, _cols(), false, {"heavy": true})
				fx.spray(float(e["x"]), float(e["y"]), 6 + 2 * int(e["n"]), _cols(), 2.6, 60.0, 14.0)
				fx.kick(0.6 + 0.1 * int(e["n"]))
			flicks.append({"a": Vector2(e["x"], e["y"]) + Vector2(-0.6, -0.6), "b": Vector2(e["x"], e["y"]) + Vector2(0.6, 0.6), "t": 0.0, "dur": 0.3, "w": 2, "z": 20.0})
			flicks.append({"a": Vector2(e["x"], e["y"]) + Vector2(0.6, -0.6), "b": Vector2(e["x"], e["y"]) + Vector2(-0.6, 0.6), "t": 0.0, "dur": 0.3, "w": 2, "z": 20.0})


## A floor point on the screen, game pixels.
static func _at(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y) / 2.0


func _draw() -> void:
	pass


## Over the figures: the flicks and streaks; the marks over each marked enemy.
func draw_air(c: CanvasItem) -> void:
	if kit == null:
		return
	for f in flicks:
		var k: float = float(f["t"]) / float(f["dur"])
		var a := _at(f["a"]) - Vector2(0, float(f.get("z", 12.0)))
		var b := _at(f["b"]) - Vector2(0, float(f.get("z", 12.0)))
		var col: Color = Color(CYAN[1], 1.0 - k)
		Fx.pline(c, a.x, a.y, b.x, b.y, col)
		if int(f["w"]) > 1:
			Fx.pline(c, a.x, a.y + 1, b.x, b.y + 1, Color(CYAN[2], (1.0 - k) * 0.8))
	var fx = kit.h.fx if kit.h != null else null
	for id in kit.marks:
		var e: Dictionary = kit.marks[id]
		var m = e["m"]
		if not is_instance_valid(m) or m.dead:
			continue
		var s := _at(m.world)
		var top: float = fx._monster_top(m) if fx != null and is_instance_valid(fx) and fx.has_method("_monster_top") else 40.0
		var n: int = e["n"]
		var fade: float = clampf(float(e["t"]) / 1.0, 0.35, 1.0)
		var w := 6.0
		var x0 := roundf(s.x - (n - 1) * w / 2.0)
		var y := roundf(s.y - top - 4.0)
		for i in n:
			var x := x0 + i * w
			# (a small diamond: its middle bright)
			c.draw_rect(Rect2((x - 1) * 2, (y - 2) * 2, 4, 8), Color(CYAN[2], fade))
			c.draw_rect(Rect2((x - 2) * 2, (y - 1) * 2, 8, 4), Color(CYAN[2], fade))
			c.draw_rect(Rect2((x - 1) * 2, (y - 1) * 2, 4, 4), Color(CYAN[0] if n >= int(preload("res://scripts/heroes/assassin_class.gd").TUNE["most"]) else CYAN[1], fade))
