## THE CARRION QUEEN'S SIGN (boss_signs.gd; act1/queen_anew.gd `_falling_wide` paints it, by her drop's own clock): her shade, her wings spread, and the dust that goes round under it.
## It lies on the rock and nowhere else: where the rock ends it ends.
extends "res://scripts/boss_signs.gd"

const QA := preload("res://scripts/act1/queen_anew.gd")

var _on: Node2D
var _shade: Node2D
var _flags: Works
var _aim := PI / 4.0
var _o := Vector2(1e9, 0)


func _ready() -> void:
	# (the ledge under it: its flags give and hop as she comes, from under her outward)
	_flags = Works.new("res://scripts/signs_sag.gdshader")
	add_child(_flags)
	# (what is drawn on `_shade` is seen only where `_on` has laid the open floor)
	_on = Node2D.new()
	_on.clip_children = CanvasItem.CLIP_CHILDREN_ONLY
	_on.draw.connect(_lay_floor)
	add_child(_on)
	_shade = Node2D.new()
	_shade.draw.connect(_paint)
	_on.add_child(_shade)
	_on.visible = false


func _drop() -> Dictionary:
	var a = brain.act
	if a == null or m.dead:
		return {}
	var A: Dictionary = brain.acts()[int(a["i"])]
	return {"t": float(a["t"]), "hit": float(A["hit"])} if str(A["id"]) in ["queen:drop", "queen:home"] else {}


func goes(_dt: float) -> void:
	var d := _drop()
	_on.visible = not d.is_empty() and float(d["t"]) >= float(QA.SHADE_AT) and float(d["t"]) < float(d["hit"])
	if not _on.visible:
		_flags.gone()
		# (her wings lie left and right in the picture: she comes up it or down it, by the way she flies, and keeps to it)
		_aim = PI / 4.0 if m.face.x + m.face.y > 0.0 else -PI * 0.75
		return
	var k := clampf((float(d["t"]) - float(QA.SHADE_AT)) / (float(d["hit"]) - float(QA.SHADE_AT)), 0.0, 1.0)
	_flags.show_on(round_box(m.world, 3.7), {"c": m.world, "k": clampf(0.16 + 0.84 * k * k, 0.0, 1.0) * eased(0.0, 0.15, k), "side": 2.6, "bare": true, "deep_": 0.8, "still": 0.76, "clock": clock})
	if _o.distance_to(m.world) > 0.5:
		_o = m.world
		_on.queue_redraw()
	_shade.queue_redraw()


func _lay_floor() -> void:
	var c := Vector2i(_o.floor())
	for y in range(c.y - 5, c.y + 6):
		for x in range(c.x - 5, c.x + 6):
			if m.mgr.map.open_at(x, y):
				_on.draw_colored_polygon(PackedVector2Array([at(Vector2(x - 0.02, y - 0.02)), at(Vector2(x + 1.02, y - 0.02)), at(Vector2(x + 1.02, y + 1.02)), at(Vector2(x - 0.02, y + 1.02))]), Color.WHITE)


func _paint() -> void:
	var d := _drop()
	if not d.is_empty() and not mute:
		QA._falling_wide(_shade, m.world, _aim, d["t"], d["hit"])
