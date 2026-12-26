## HIS LAST PICTURE (act2/ratking_heap.gd ends): while his rats run out the hall's lamps sink, one after the other from the far wall to the near one; then only his jars shine,
## the crown among them. The little king looks left, looks right, and goes. Two seconds still; and the lamps come back. How it looks: ratking_dusk.gdshader.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
## (seconds from the tear: the first lamp sinks; the last begins so long after it; each takes so long)
const FROM := 0.35
const ONE_BY_ONE := 1.3
const SINKS := 0.7
## (after the little king has gone it stays so long; it comes back in so long; and it never lasts longer than this)
const STILL := 2.0
const BACK := 1.5
const LAST := 7.6
const ROUND := 92.0

var heap
var _mat: ShaderMaterial
var _back := INF
var _lamps := PackedVector3Array()


func _ready() -> void:
	z_as_relative = false
	z_index = 45
	_mat = ShaderMaterial.new()
	_mat.shader = load("res://scripts/act2/ratking_dusk.gdshader")
	material = _mat
	visible = false
	_find_lamps()


## The hall's lamps by handfuls, far to near.
func _find_lamps() -> void:
	var look = heap.look
	var place = look.get("anew") if look != null else null
	var c := Iso.to_screen(heap.at.x, heap.at.y)
	var by := {}
	if place != null and place.get("_jars") is Dictionary:
		for q in place._jars:
			for j in place._jars[q]:
				var d: Vector2 = j[0] - c
				if absf(d.x) < 1000.0 and absf(d.y) < 620.0:
					var cell := Vector2i((j[0] / Vector2(190.0, 120.0)).floor())
					if not by.has(cell):
						by[cell] = []
					by[cell].append(j[0])
	var out: Array = []
	for q in by:
		var sum := Vector2.ZERO
		for p in by[q]:
			sum += p
		out.append(sum / by[q].size())
	# (the nearest four and twenty)
	out.sort_custom(func(a, b): return c.distance_squared_to(a) < c.distance_squared_to(b))
	out = out.slice(0, 24)
	out.sort_custom(func(a, b): return a.y < b.y)
	for i in out.size():
		_lamps.append(Vector3(out[i].x, out[i].y, ONE_BY_ONE * i / maxf(1.0, out.size() - 1.0)))


func _process(_dt: float) -> void:
	var u: float = heap.clock - heap.torn_at
	if _back == INF and (heap.king.gone or u > LAST - STILL):
		_back = minf(maxf(u, 0.0) + STILL, LAST)
	var whole := ONE_BY_ONE + SINKS
	var t := clampf(u - FROM, 0.0, whole)
	if u > _back:
		t = whole * (1.0 - (u - _back) / BACK)
	visible = t > 0.0
	if not visible:
		if u > _back:
			queue_free()
		return
	var L: Array = []
	var opens := smoothstep(0.3, 1.3, t)
	for j in heap.jars:
		if j["s"].visible:
			var p := Iso.to_screen(j["at"].x, j["at"].y)
			L.append(Vector4(p.x, p.y, ROUND * roundf(opens * 4.0) / 4.0, -1.0))
	if heap.crown != null and heap.crown.visible:
		var p: Vector2 = heap.crown.position
		L.append(Vector4(p.x, p.y, 0.66 * ROUND * roundf(opens * 4.0) / 4.0, -1.0))
	var c := Iso.to_screen(heap._crown_c.x, heap._crown_c.y)
	if not heap.king.gone:
		var g := Iso.to_screen(heap.king.pos.x, heap.king.pos.y)
		# (out of the jars' light he is as dark as all the rest)
		L.append(Vector4(g.x, g.y - 20.0 - heap.king.pos.z * heap.UP, 32.0, 1.0 - smoothstep(60.0, 125.0, g.distance_to(c))))
	if heap.hero != null and is_instance_valid(heap.hero):
		L.append(Vector4(heap.hero.position.x, heap.hero.position.y - 26.0, 27.0, 0.8))
	# (what he leaves is seen in the dark too)
	var loot = heap.m.mgr.loot if is_instance_valid(heap.m) else null
	if loot != null:
		for d in loot._drops:
			var n = d.get("node")
			if L.size() < 28 and n != null and is_instance_valid(n) and n.visible and n.global_position.distance_to(c) < 900.0:
				L.append(Vector4(n.global_position.x, n.global_position.y - 12.0, 34.0, 0.9))
	L = L.slice(0, 28)
	_mat.set_shader_parameter("went", clampf(t / whole, 0.0, 1.0))
	_mat.set_shader_parameter("clock", t)
	_mat.set_shader_parameter("lamps", _lamps.size())
	_mat.set_shader_parameter("lamp", _lamps)
	_mat.set_shader_parameter("lights", L.size())
	_mat.set_shader_parameter("light", PackedVector4Array(L))
	queue_redraw()


func _draw() -> void:
	draw_rect((get_canvas_transform() * get_global_transform()).affine_inverse() * get_viewport_rect().grow(8.0), Color.WHITE)
