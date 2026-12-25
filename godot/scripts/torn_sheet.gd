## A TORN SHEET OF LIGHT laid along the way a weapon went (the Cleric's iron, the Gladiator's blade and shield): the Warrior's own sheet, its burn map and its shader (swipe_true.gd, sheet.gdshader),
## told its places by whoever has them in his bake. Each frame: `begin`, `lay` as many as there are, `end`.
extends Node2D

const Swipe := preload("res://scripts/swipe_true.gd")
const NOSE := 44.0
var _p := PackedVector2Array()
var _u := PackedVector2Array()
var _c := PackedColorArray()
var _i := PackedInt32Array()


func _init() -> void:
	Swipe.ready_up()
	material = Swipe._mat
	z_index = 40


func begin() -> void:
	_p.clear()
	_u.clear()
	_c.clear()
	_i.clear()


## `tips` its places on the screen, the oldest first; `mid` what it goes round: the sheet lies `into` dots inside each place and `out` dots outside it; `ages` 0 the weapon itself, 1 gone.
func lay(tips: PackedVector2Array, ages: PackedFloat32Array, mid: Vector2, into: float, out: float, colours := "cyan", thin := 0.35) -> void:
	if tips.size() < 2:
		return
	var row := (Swipe.row_named(colours) + 0.5) / Swipe.ROWS
	var base := _p.size()
	var full := 0.0
	for i in range(1, tips.size()):
		full += tips[i].distance_to(tips[i - 1])
	var went := 0.0
	var last := Vector2.ZERO
	for i in tips.size():
		if i > 0:
			went += tips[i].distance_to(tips[i - 1])
		var on := tips[mini(i + 1, tips.size() - 1)] - tips[maxi(i - 1, 0)]
		var n := on.normalized().orthogonal() if on.length() > 0.5 else last
		if n.dot(tips[i] - mid) < 0.0:
			n = -n
		last = n
		var age := clampf(ages[i], 0.0, 1.0)
		# (thin where it began, broad behind the iron, and rounded off at it: no square end)
		var front := clampf((full - went) / minf(NOSE if thin > 0.0 else 12.0, full * 0.4), 0.0, 1.0)
		var broad := lerpf(1.0, thin, age) * lerpf(0.12, 1.0, sqrt(front * (2.0 - front)))
		var x := went / Swipe.LONG
		_p.append_array([tips[i] - n * into * broad, tips[i] + n * out * broad])
		_u.append_array([Vector2(x, 0.0), Vector2(x, 1.0)])
		var col := Color(age, row, 0.0, 0.5 * age)
		_c.append_array([col, col])
		if i > 0:
			var b := base + i * 2
			_i.append_array([b - 2, b - 1, b, b - 1, b + 1, b])


## The same way in even steps of `each` dots, its corners rounded: [places, ages].
static func smooth(tips: PackedVector2Array, ages: PackedFloat32Array, each := 7.0) -> Array:
	var p := PackedVector2Array()
	var a := PackedFloat32Array()
	for i in tips.size():
		if i == 0:
			p.append(tips[0])
			a.append(ages[0])
			continue
		var n := maxi(1, int(tips[i].distance_to(tips[i - 1]) / each))
		for q in range(1, n + 1):
			p.append(tips[i - 1].cubic_interpolate(tips[i], tips[maxi(0, i - 2)], tips[mini(i + 1, tips.size() - 1)], q / float(n)))
			a.append(lerpf(ages[i - 1], ages[i], q / float(n)))
	for turn in 3:
		var was := p.duplicate()
		for i in range(2, p.size() - 2):
			p[i] = (was[i - 2] + was[i - 1] + was[i] + was[i + 1] + was[i + 2]) / 5.0
	return [p, a]


func end() -> void:
	RenderingServer.canvas_item_clear(get_canvas_item())
	if not _i.is_empty():
		RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), _i, _p, _c, _u)
