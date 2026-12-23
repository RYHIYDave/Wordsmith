## THE SCRATCH THE WARDEN'S MAUL LEAVES (act1/warden2.gd drag): as he walks, its head grinds along the flags behind him; a groove with a
## pale lip, still burning where it is newest (over the dark, as his own lights are), gone in LASTS seconds. One line drawn on the floor, under everyone; it dies with him.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")

const LASTS := 5.0
## Where the head grinds, tiles behind him and to his right (art/warden2_moves.ts grindAt).
const BACK := 2.09
const RIGHT := 1.17
const APART := 0.09
const HOT := 1.1
const MOST := 160

var who
var _pts: Array = []  # [place on the screen, age, whether it goes on from the one before]
var _last := Vector2.INF
var _on := false
var _step := -1
var _hot: Node2D


func _ready() -> void:
	_hot = Node2D.new()
	_hot.z_index = 51
	_hot.material = Glow.added()
	_hot.draw.connect(_draw_hot)
	add_child(_hot)


func _process(dt: float) -> void:
	for p in _pts:
		p[1] += dt
	while not _pts.is_empty() and (_pts[0][1] > LASTS or _pts.size() > MOST):
		_pts.pop_front()
	if who == null or not is_instance_valid(who):
		if _pts.is_empty():
			queue_free()
	elif not who.dead and who._list == "walk" and who.is_visible_in_tree() and (not who.has_meta("holds") or who.get_meta("holds").grinds()):
		# (each step a weight that lands, and the iron dragged on at the heave after it: two to a round of his walk, 0.4 s apart)
		var step := int(who._anim_t / 0.4)
		if step != _step and who.mgr != null and who.mgr.sfx != null and who.mgr.hero != null and who.world.distance_to(who.mgr.hero.world) < 11.0:
			who.mgr.sfx.play("atkStone", -10.0)
			who.mgr.sfx.play("atkSteel", -17.0)
		_step = step
		var f: Vector2 = who.face.normalized()
		var at: Vector2 = who.world - f * BACK + Vector2(-f.y, f.x) * RIGHT
		if _last == Vector2.INF or at.distance_to(_last) > APART:
			_pts.append([Iso.to_screen(at.x, at.y), 0.0, _on and at.distance_to(_last) < 0.6])
			_last = at
			_on = true
	else:
		_on = false
		_last = Vector2.INF
	queue_redraw()
	_hot.queue_redraw()


func _draw() -> void:
	for i in range(1, _pts.size()):
		if not _pts[i][2]:
			continue
		var a: Vector2 = _pts[i - 1][0].snapped(Vector2(2, 2))
		var b: Vector2 = _pts[i][0].snapped(Vector2(2, 2))
		var k := 1.0 - float(_pts[i][1]) / LASTS
		draw_line(a + Vector2(0, 2), b + Vector2(0, 2), Color(0.62, 0.6, 0.72, 0.42 * k), 2.0)
		draw_line(a, b, Color(0.03, 0.02, 0.05, 0.75 * k), 4.0)


func _draw_hot() -> void:
	# (walking toward the eye the scar lies behind him and his maul, and this is drawn over everyone: what they hide of it is left out)
	var hid := 0.0
	if who != null and is_instance_valid(who) and _on:
		hid = 2.1 * clampf((who.face.x + who.face.y) / 1.4142, 0.0, 1.0)
		if hid < 0.8:
			hid = 0.0
	for i in range(1, _pts.size()):
		var age := float(_pts[i][1]) / HOT
		if not _pts[i][2] or age >= 1.0 or float(_pts.size() - 1 - i) * APART < hid:
			continue
		var a: Vector2 = _pts[i - 1][0].snapped(Vector2(2, 2))
		var b: Vector2 = _pts[i][0].snapped(Vector2(2, 2))
		var c := Color(1.0, 0.85, 0.5).lerp(Color(1.0, 0.25, 0.5), minf(1.0, age * 2.2))
		_hot.draw_line(a, b, Color(c.r, c.g, c.b, (1.0 - age) * 0.9), 4.0 if age < 0.35 else 2.0)
