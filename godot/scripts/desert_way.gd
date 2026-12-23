## THE WAY HOME from the end of each of the desert's five floors (desert.gd `begun`): a waypoint as every floor has (waypoint.gd: main.gd's
## `_way`, so the use button, the touch and its words are the same), drawn here, for these floors have no recorded look. It is not there till the
## place's boss is dead; where he has none yet, till the hero stands near it and nothing near is awake.
extends "res://scripts/waypoint.gd"

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const STONE := [Color("#2a2331"), Color("#4d4252"), Color("#857888")]
const CYAN := Color("#7af8f0")

var _flat: Node2D
var _light: Node2D
var _t := 0.0
var _up := 0.0
var _flare := 9.0


func _ready() -> void:
	_flat = _layer(false)
	_light = _layer(true)
	_flat.draw.connect(_draw_stone)
	_light.draw.connect(_draw_light)
	main._perils.get_parent().move_child(_flat, main._perils.get_index())


func _layer(lit: bool) -> Node2D:
	var n := Node2D.new()
	n.position = Iso.on_land(at.x, at.y).round()
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if lit:
		n.z_index = 51
		n.material = Glow.added()
	main._place.add_child(n)
	return n


func _open() -> bool:
	var had := false
	for m in main._monsters.list:
		if is_instance_valid(m) and not m.dead:
			if m.boss or (m.state != "sleep" and m.world.distance_to(at) < 14.0):
				return false
		had = had or (is_instance_valid(m) and m.boss)
	return had or main._monsters.boss_fell or hero.world.distance_to(at) < WAKE


func _process(dt: float) -> void:
	_t += dt
	_flare += dt
	if not awake and _open():
		awake = true
		_flare = 0.0
		sfx.play("power", linear_to_db(0.5))
	_up = move_toward(_up, 1.0 if awake else 0.0, dt / 0.8)
	_flat.queue_redraw()
	_light.queue_redraw()
	if here() and not _warping and Input.is_action_just_pressed("interact"):
		warp()


func warp() -> void:
	if _warping or not here():
		return
	_warping = true
	_flare = 0.0
	sfx.play("power", linear_to_db(0.7))
	await get_tree().create_timer(WARP).timeout
	sfx.play("portal")
	main.go_warp(main.home_place())


func _ring(n: Node2D, r: float, c: Color, lift := 0.0) -> void:
	var p := PackedVector2Array()
	for i in 28:
		var a := i / 28.0 * TAU
		p.append((Vector2(cos(a) * r, sin(a) * r * 0.5 - lift) / 2.0).round() * 2.0)
	n.draw_colored_polygon(p, c)


func _draw_stone() -> void:
	# (nothing on the floor while the fight is on: it comes up as it wakes)
	if _up <= 0.0:
		return
	_flat.modulate.a = _up
	_ring(_flat, 56, STONE[0])
	_ring(_flat, 54, STONE[2], 6)
	_ring(_flat, 48, STONE[1], 6)
	_ring(_flat, 36, STONE[0], 6)
	_ring(_flat, 32, STONE[1].lerp(CYAN, 0.55 * _up), 6)
	_ring(_flat, 24, STONE[0], 6)


func _draw_light() -> void:
	if _up <= 0.0:
		return
	var breath := 0.85 + 0.15 * sin(_t * 2.2)
	_light.draw_texture_rect(Glow.tex(), Rect2(-110, -61, 220, 110), false, Color(CYAN, 0.4 * _up * breath))
	for i in 12:
		var k := fmod(_t * (0.22 + 0.05 * (i % 3)) + i * 0.137, 1.0)
		var a := i * 2.4 + _t * 0.3
		_light.draw_rect(Rect2((Vector2(cos(a) * 30.0, sin(a) * 15.0 - 6.0 - k * 84.0) / 2.0).round() * 2.0, Vector2(2, 2)), Color(CYAN, 0.9 * _up * sin(k * PI)))
	# (the column over it as it wakes, and as he goes)
	if _flare < 0.7:
		var f := 1.0 - _flare / 0.7
		for w in [44.0, 30.0, 14.0]:
			_light.draw_rect(Rect2(-w, -260, w * 2.0, 254), Color(CYAN, 0.28 * f))
