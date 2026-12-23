## WHAT IS LEFT OF ONE OF THE GIANT AMALGAMATION'S MITES (amalgam.gd Kit.ivory, AMALGAM_GIANT): four to six pieces of its bone, three to five dots each,
## thrown outward; they lie still two seconds, sink into the floor, and in three nothing is left. Drawn only.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const AIR := 0.34
const LIE := 2.0
const SINK := 0.45
const LIT := [Color("#fff3cf"), Color("#edd49c"), Color("#d3ae74")]
const UNDER := Color("#a5866f")
const EDGE := Color(0.09, 0.06, 0.2, 0.55)

var at := Vector2.ZERO
var _t := 0.0
var _p: Array = []


func _ready() -> void:
	position = Iso.to_screen(at.x, at.y)
	var n := randi_range(4, 6)
	for i in n:
		var a := TAU * (i + randf_range(0.15, 0.85)) / n
		_p.append({"to": Vector2.from_angle(a) * randf_range(0.35, 0.95), "high": randf_range(10.0, 24.0), "long": randi_range(3, 5), "way": randi() % 4, "lit": randi() % 3, "turn": randi_range(3, 7)})


func _process(dt: float) -> void:
	_t += dt
	if _t >= AIR + LIE + SINK:
		queue_free()
		return
	queue_redraw()


## (its dots are the game's own, two to a side; a piece lies one of four ways and goes round them as it flies)
func _draw() -> void:
	var k := minf(1.0, _t / AIR)
	var down := ceili(3.0 * clampf((_t - AIR - LIE) / SINK, 0.0, 1.0))
	for q in _p:
		var on: Vector2 = (q["to"] as Vector2) * (1.0 - (1.0 - k) * (1.0 - k))
		var s: Vector2 = (Iso.to_screen(on.x, on.y) / 2.0).round() * 2.0
		s.y -= roundf(float(q["high"]) * 4.0 * k * (1.0 - k) / 2.0) * 2.0
		var way: int = (int(q["way"]) + int(float(q["turn"]) * k)) % 4
		var step: Vector2 = [Vector2(2, 0), Vector2(2, 1), Vector2(0, 2), Vector2(2, -1)][way]
		var n: int = q["long"]
		var dots: Array = []
		for i in n:
			var d: Vector2 = s + step * (i - n / 2)
			dots.append(Vector2(d.x, roundf(d.y / 2.0) * 2.0))
		# (its lit face and its shaded under side, and a thin shadow below; sinking, the lower rows go first. No dark edge round it: many together would be black)
		if down < 1:
			for d in dots:
				draw_rect(Rect2(d + Vector2(0, 4), Vector2(2, 2)), EDGE)
		if down < 2:
			for d in dots:
				draw_rect(Rect2(d + Vector2(0, 2), Vector2(2, 2)), UNDER)
		if down < 3:
			for d in dots:
				draw_rect(Rect2(d, Vector2(2, 2)), LIT[q["lit"]])
			# (the knob at one end)
			draw_rect(Rect2(dots[0] + Vector2(0, -2), Vector2(2, 2)), LIT[q["lit"]])
