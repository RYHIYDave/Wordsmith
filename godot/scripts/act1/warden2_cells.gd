## A CELL DOOR OF THE WARDEN'S HALL, ANSWERING HIM (act1/warden2.gd cells): the door's own bars, as its wall's picture has them
## (src/dev/floor1_look_paint.ts: an arched opening 32 picture pixels across and 44 high, bars every six), thrown up in their frame and
## dropped again, twice, glinting, with the dust shaken out of the arch; at his call something behind them lights up. Only seen and heard:
## no door opens, nothing comes out. One stands before each door near him while it jumps, and frees itself.
extends Node2D

const Glow := preload("res://scripts/figure_glow.gd")

## (the opening, in the wall's own pixels: half its width; where its foot and its arch's spring are over the wall's foot; the arch)
const HALF := 16
const FOOT := 12
const SPRING := 42.0
const ARCH := 14.0

var way := 1
var wait := 0.0
var lift := 9.0
var woke := false
var wall: Sprite2D
## (him: his glint is drawn over the dark and so over everyone; a door he stands before keeps its own)
var who
var _t := 0.0
var _seed := 0.0
var _hot: Node2D


func _ready() -> void:
	_seed = position.x * 0.37 + position.y * 0.11
	# (over the dark, as his own lights are: a hall this black would hide it)
	_hot = Node2D.new()
	_hot.z_index = 51
	_hot.material = Glow.added()
	_hot.draw.connect(_draw_hot)
	add_child(_hot)


func lasts() -> float:
	return 1.5 if woke else 1.0


func _process(dt: float) -> void:
	_t += dt
	if _t - wait >= lasts():
		queue_free()
		return
	# (seen as its wall is: faded with it round the hero, gone with it)
	if is_instance_valid(wall):
		visible = wall.is_visible_in_tree()
		modulate.a = wall.modulate.a * wall.self_modulate.a
	queue_redraw()
	if who != null and is_instance_valid(who):
		var d: Vector2 = who.position - position
		_hot.visible = not (absf(d.x) < 84.0 and d.y > 0.0 and d.y < 170.0)
	_hot.queue_redraw()


## How far the bars stand up in their frame, `s` seconds after it began: two throws, the second the smaller, each dropped hard.
func up(s: float) -> float:
	for q in [[0.0, 0.26, 1.0], [0.26, 0.18, 0.5], [0.44, 0.12, 0.22]]:
		var u: float = (s - q[0]) / q[1]
		if u >= 0.0 and u < 1.0:
			return lift * q[2] * (sin(u / 0.55 * PI / 2.0) if u < 0.55 else 1.0 - pow((u - 0.55) / 0.45, 2.0))
	return 0.0


func _at(m: float, h: float) -> Vector2:
	return Vector2(m, float(way) * m / 2.0 - h).floor()


func _top(m: int) -> float:
	return SPRING + ARCH * sqrt(maxf(0.0, 1.0 - pow(m / float(HALF), 2.0)))


func _draw() -> void:
	var s := _t - wait
	if s < 0.0:
		return
	if s < 0.56:
		var y := up(s)
		var x := roundi(sin(s * 90.0 + _seed) * minf(1.5, y * 0.4))
		for m in range(-HALF + 1, HALF):
			var top := _top(m)
			draw_rect(Rect2(_at(m, top), Vector2(1, top - FOOT)), Color(0.03, 0.02, 0.05))
			var b := posmod(m - x + HALF, 6)
			if b < 2:
				draw_rect(Rect2(_at(m, top), Vector2(1, top - FOOT - y)), Color(0.5, 0.5, 0.58) if b == 0 else Color(0.2, 0.2, 0.25))
			for c in [24, 46]:
				if c + y + 2 < top:
					draw_rect(Rect2(_at(m, c + y + 2), Vector2(1, 1)), Color(0.42, 0.42, 0.5))
					draw_rect(Rect2(_at(m, c + y + 1), Vector2(1, 1)), Color(0.18, 0.18, 0.22))
			if absi(m - x) <= 3:
				draw_rect(Rect2(_at(m, 34 + y), Vector2(1, 7)), Color(0.36, 0.36, 0.43))
	# (the dust: shaken from the arch, and blown out along the sill as the bars land)
	for i in 16:
		var r := absf(sin(i * 12.9 + _seed) * 43758.5)
		r -= floorf(r)
		var low := i % 2 == 0
		var born := (0.24 if low else 0.02) + r * 0.12
		var u := (s - born) / 0.62
		if u <= 0.0 or u >= 1.0:
			continue
		var m := (r * 2.0 - 1.0) * 15.0
		var p := _at(m, FOOT - 2.0) + Vector2(m * 1.1 * u + way * -5.0 * u, -10.0 * u * (1.0 - u) + 6.0 * u) if low else _at(m, _top(roundi(m)) + 1.0) + Vector2(0, 52.0 * u * u)
		var big := (3.0 + 5.0 * u) if low else 2.0
		draw_rect(Rect2((p - Vector2(big, big) / 2.0).snapped(Vector2(2, 2)), Vector2(big, big).snapped(Vector2(2, 2))), Color(0.62, 0.6, 0.58, 0.5 * (1.0 - u)))


## (at his blow: the bars glint as they are thrown up, cold iron, and strike sparks off the sill as they land. At his call: a low light
## of his own colour behind them besides, and two eyes in it, opened as the door lands and gone again)
func _draw_hot() -> void:
	var s := _t - wait
	if s < 0.0:
		return
	var y := up(s) if s < 0.56 else 0.0
	var g := clampf(1.0 - s / 0.6, 0.0, 1.0)
	if g > 0.0:
		for m in range(-HALF + 1, HALF):
			if posmod(m + HALF, 6) == 0:
				var top := _top(m)
				_hot.draw_rect(Rect2(_at(m, top), Vector2(1, top - FOOT - y)), Color(0.62, 0.6, 1.0, 0.75 * g))
			elif FOOT + 12 + y + 2 < _top(m):
				_hot.draw_rect(Rect2(_at(m, 26 + y), Vector2(1, 1)), Color(0.62, 0.6, 1.0, 0.6 * g))
		for i in 12:
			var u := (s - 0.25) / 0.3
			if u <= 0.0 or u >= 1.0:
				break
			var m := -14.0 + i * 2.5
			var v := Vector2(m * 1.3 - way * 9.0, -22.0 - 13.0 * float((i * 7) % 5) / 4.0)
			_hot.draw_rect(Rect2((_at(m, FOOT) + v * u + Vector2(0, 34.0 * u * u)).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(1.0, 0.75, 1.0, 1.0 - u))
	if not woke:
		return
	var a := minf(1.0, s / 0.12) * clampf((lasts() - s) / 0.7, 0.0, 1.0)
	for m in range(-HALF + 1, HALF):
		if posmod(m + HALF, 6) < 2:
			continue
		var k := 1.0 - absf(m) / float(HALF)
		for h in range(FOOT + 2, 44, 4):
			_hot.draw_rect(Rect2(_at(m, h + 4), Vector2(1, 4)), Color(0.85, 0.2, 0.75, 0.55 * a * k * (1.0 - (h - FOOT) / 48.0)))
	for e in [-5, 4]:
		_hot.draw_rect(Rect2(_at(e, 40), Vector2(2, 2)), Color(1.0, 0.55, 0.9, a))
