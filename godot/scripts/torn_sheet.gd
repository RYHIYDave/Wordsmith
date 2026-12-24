## A TORN SHEET OF LIGHT laid along the way a weapon went (the Cleric's iron, the Gladiator's blade and shield): the Warrior's own sheet, its burn map and its shader (swipe_true.gd, sheet.gdshader),
## told its places by whoever has them in his bake. Each frame: `begin`, `lay` as many as there are, `end`.
extends Node2D

const Swipe := preload("res://scripts/swipe_true.gd")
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
func lay(tips: PackedVector2Array, ages: PackedFloat32Array, mid: Vector2, into: float, out: float, colours := "cyan") -> void:
	if tips.size() < 2:
		return
	var row := (Swipe.row_named(colours) + 0.5) / Swipe.ROWS
	var base := _p.size()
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
		# (thin where it began, broad at the iron)
		var broad := lerpf(1.0, 0.35, age)
		var x := went / Swipe.LONG
		_p.append_array([tips[i] - n * into * broad, tips[i] + n * out * broad])
		_u.append_array([Vector2(x, 0.0), Vector2(x, 1.0)])
		var col := Color(age, row, 0.0, 0.5 * age)
		_c.append_array([col, col])
		if i > 0:
			var b := base + i * 2
			_i.append_array([b - 2, b - 1, b, b - 1, b + 1, b])


func end() -> void:
	RenderingServer.canvas_item_clear(get_canvas_item())
	if not _i.is_empty():
		RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), _i, _p, _c, _u)
