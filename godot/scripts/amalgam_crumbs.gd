## WHAT IS LEFT OF ONE OF THE GIANT AMALGAMATION'S SMALL ONES, or of a skull of its rain (amalgam.gd Kit.ivory, amalgam_giant.gd): a few splinters of its bone
## (src/art/amalgam_small.ts chipPainted, by its own light), thrown outward, turning over; they lie a while duller than what lives, sink, and nothing is left.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/amalgam_ink.gd")
const Small := preload("res://scripts/amalgam_small.gd")
const AIR := 0.34
const SINK := 0.5
## (half way to the floor's own colour once they lie)
const DEAD := Color(0.74, 0.7, 0.78)

var at := Vector2.ZERO
var many := 5
var lie := 1.5
var wide := 1.0
var _t := 0.0
var _p: Array = []
## (where many die at once: past so many heaps at a time each leaves two splinters, gone sooner: never a carpet)
const MANY := 6
static var _live := 0


func _ready() -> void:
	material = Ink.paint()
	position = Iso.to_screen(at.x, at.y)
	for i in many:
		var a := TAU * (i + randf_range(0.15, 0.85)) / many
		_p.append({"to": Vector2.from_angle(a) * randf_range(0.35, 0.95) * wide, "high": randf_range(12.0, 30.0) * wide, "kind": (i + randi() % 2) % 4 if i > 0 else randi() % 4, "turn": randi_range(2, 6), "from": randi() % 4})
	_live += 1
	tree_exiting.connect(func() -> void: _live -= 1)
	if _live > MANY:
		_p = _p.slice(0, 2)
		lie = minf(lie, 0.4)


func _process(dt: float) -> void:
	_t += dt
	if _t >= AIR + lie + SINK:
		queue_free()
		return
	queue_redraw()


func _draw() -> void:
	var k := minf(1.0, _t / AIR)
	var sunk := clampf((_t - AIR - lie) / SINK, 0.0, 1.0)
	var tint := Color.WHITE.lerp(DEAD, clampf((_t - AIR) / 0.3, 0.0, 1.0))
	var tex := Small.sheet("few")
	for p in _p:
		var on: Vector2 = (p["to"] as Vector2) * (1.0 - (1.0 - k) * (1.0 - k))
		var s := Iso.to_screen(on.x, on.y).round()
		s.y -= roundf(float(p["high"]) * 4.0 * k * (1.0 - k))
		var q: Array = Small.data["few"]["chip%d:%d" % [p["kind"], posmod(int(p["from"]) + int(float(p["turn"]) * k), 4)]]
		# (it goes down into the floor: its lower rows first)
		var h := ceilf(float(q[3]) * (1.0 - sunk))
		if h >= 1.0:
			draw_texture_rect_region(tex, Rect2(s - Vector2(q[4], float(q[3]) * 0.62 - (float(q[3]) - h)), Vector2(q[2], h)), Rect2(q[0], q[1], q[2], h), tint)
