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


## (the ledge's rim falls away where nobody walks: over it lies no sign)
func lies_at(x: int, y: int) -> bool:
	return m.mgr.map.walkable(x, y)


func _drop() -> Dictionary:
	var a = brain.act
	if a == null or m.dead:
		return {}
	var A: Dictionary = brain.acts()[int(a["i"])]
	return {"t": float(a["t"]), "hit": float(A["hit"])} if str(A["id"]) in ["queen:drop", "queen:home"] else {}


func goes(_dt: float) -> void:
	var d := _drop()
	if d.is_empty() and _blow():
		return
	_on.visible = not d.is_empty() and float(d["t"]) >= float(QA.SHADE_AT) and float(d["t"]) < float(d["hit"])
	if not _on.visible:
		_flags.gone()
		# (her wings lie left and right in the picture: she comes up it or down it, by the way she flies, and keeps to it)
		_aim = PI / 4.0 if m.face.x + m.face.y > 0.0 else -PI * 0.75
		return
	var k := clampf((float(d["t"]) - float(QA.SHADE_AT)) / (float(d["hit"]) - float(QA.SHADE_AT)), 0.0, 1.0)
	_flags.show_on(round_box(m.world, 3.7), {"c": m.world, "k": clampf(0.16 + 0.84 * k * k, 0.0, 1.0) * eased(0.0, 0.15, k), "side": 2.6, "bare": true, "deep_": 0.8, "still": 0.76, "ext": Vector4(1, 0, 0, 0), "flare": 0.0, "clock": clock})
	if _o.distance_to(m.world) > 0.5:
		_o = m.world
		_on.queue_redraw()
	_shade.queue_redraw()


## HER GUST AND HER RAKE: the flags they will go over stir under the wind of her wing, from her outward, some give, light in a joint here and there; and the wind draws the dust along.
func _blow() -> bool:
	var a = brain.act
	if a == null or m.dead:
		return false
	var A: Dictionary = brain.acts()[int(a["i"])]
	var id := str(A["id"])
	var t: float = a["t"]
	var hit: float = A["hit"]
	if not id in ["queen:gust", "queen:rake"] or t < 0.22 or t >= hit:
		return false
	var gust := id == "queen:gust"
	var G: Dictionary = brain.GUST if gust else brain.RAKE
	var from: float = -0.3 if gust else float(G["from"])
	var to: float = float(G["far"]) if gust else float(G["to"])
	var k := clampf((t - 0.22) / (hit - 0.22), 0.0, 1.0)
	# (it runs out from her, whole when six tenths of the warning are over)
	var end := lerpf(from + 0.8, to, eased(0.0, 0.55, k))
	var f: Vector2 = m.face
	var c: Vector2 = m.world + f * (from + end) * 0.5
	_flags.show_on(round_box(m.world + f * to * 0.5, to * 0.5 + 3.4), {"c": c, "k": 0.22 + 0.55 * k, "side": 2.0, "bare": true, "deep_": 0.55 if gust else 0.8, "still": 0.80 if gust else 0.55, "clock": clock,
		"ext": Vector4(f.x, f.y, (end - from) * 0.5, float(G["wide"]) if gust else brain.rake_half(from)), "flare": float(G["spread"]) if gust else (brain.rake_half(to) - brain.rake_half(from)) / (to - from)})
	_on.visible = true
	if _o.distance_to(m.world) > 0.5:
		_o = m.world
		_on.queue_redraw()
	_shade.queue_redraw()
	return true


func _lay_floor() -> void:
	var c := Vector2i(_o.floor())
	for y in range(c.y - 10, c.y + 11):
		for x in range(c.x - 10, c.x + 11):
			if lies_at(x, y):
				_on.draw_colored_polygon(PackedVector2Array([at(Vector2(x - 0.02, y - 0.02)), at(Vector2(x + 1.02, y - 0.02)), at(Vector2(x + 1.02, y + 1.02)), at(Vector2(x - 0.02, y + 1.02))]), Color.WHITE)


func _paint() -> void:
	var d := _drop()
	if d.is_empty() and brain.act != null and not mute and str(brain.acts()[int(brain.act["i"])]["id"]) == "queen:gust":
		QA._wind_comes(_shade, brain, m.world, m.face.angle(), brain.act["t"])
	if not d.is_empty() and not mute:
		QA._falling_wide(_shade, m.world, _aim, d["t"], d["hit"])
