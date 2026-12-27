## THE CELL ROW'S INSIDE ANEW: the prison's row under the yards of floor 2 (src/art/row_anew.ts made it; solid_place.gd draws it: read its head).
## Laid by yard_anew.gd, resting till he goes in; cell_row.gd still says what happens in it (its doors, its prisoners, its key, its gate)
## and tells this which moment of a door is seen. What only this place has:
##   RATS along the walls, that run from him. DRIPS from the vault. MOTES in the moon's slabs (solid_place.gd's own).
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/yard_anew/"
## (row_anew.ts DOOR: shut, three ways shaken, six moments of being flung open, open)
const SHUT := 0
const SHAKEN := [1, 2, 3, 2]
const FLUNG := [4, 5, 6, 7, 8, 9]
const OPEN := 10
## (where the bars of a door are, dots from its tile's own point: the eyes behind them)
const BARS := Vector2(-16.6, -17.0)

var _beyond: Polygon2D
var _rats: Array = []   # [place, way, its own number, runs until]


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	bare = true
	FALL = Vector2(0.9, -1.5)
	in_shade = Color(0.86, 0.9, 1.1)
	in_light = Color(1.26, 1.24, 1.12)
	await super(place, back, floor_layer)
	var r: Array = head["more"]["rect"]
	dust_in = Rect2(r[0], r[1], r[2], r[3])
	_beyond = Polygon2D.new()
	_beyond.polygon = PackedVector2Array([Vector2(-900, -520), Vector2(900, -520), Vector2(900, 520), Vector2(-900, 520)])
	_beyond.color = Color8(22, 28, 60)
	place.add_child(_beyond)
	place.move_child(_beyond, back.get_index())
	_deep = [_beyond]


## (its floor keeps its own blue stones, whatever the yards' are: src/art/yard_anew.ts rowTones)
func _first(sh: Dictionary) -> Array:
	var all: Array = super(sh)
	if not (sh.get("more") is Dictionary and sh["more"].has("row")):
		return all
	all = all.duplicate()
	var own: Dictionary = sh["more"]["row"]
	var c: Array = own["day" if by_day else "night"]
	for i in c.size():
		all[int(own["at"]) + i] = c[i]
	return all


## The door of cell `i` at a moment of it: "shut", "rattle0" to "rattle3", "bang0" to "bang5", "open".
func cell_door(i: int, what: String) -> void:
	var n := int(what.right(1))
	_show("cell%d" % i, SHAKEN[n] if what.begins_with("rattle") else FLUNG[n] if what.begins_with("bang") else OPEN if what == "open" else SHUT)
	var m = _movers.get("cell%d" % i)
	if m == null:
		return
	var at := Iso.to_screen(m["at"].x, m["at"].y)
	if what == "bang0":
		_burst(at - Vector2(0, 30), 14, 150.0)
	elif what == "bang1":
		_burst(at + Vector2(-30, -34), 18, 110.0)
	elif what.begins_with("rattle"):
		_burst(at - Vector2(0, 66), 2, 14.0)


func _process(dt: float) -> void:
	super(dt)
	if rests or _beyond == null:
		return
	_beyond.position = _mid()
	if main != null and main._veil != null:
		main._veil.material.set_shader_parameter("deep", 0.1)


func _draw_air() -> void:
	super()
	var mid := _mid()
	# (a rat now and then along the foot of a wall, gone into the dark again)
	for i in 5:
		var u := fposmod(_t * (0.09 + 0.03 * _rand(i, 1)) + _rand(i, 2), 1.0)
		if u > 0.3:
			continue
		var s := int(_t * (0.09 + 0.03 * _rand(i, 1)) + _rand(i, 2)) * 17 + i
		var w: Vector2 = (hero.world / 6.0).floor() * 6.0 + Vector2(_rand(s, 3) * 14.0 - 7.0 + u * 22.0 * (1.0 if i & 1 else -1.0), floorf(_rand(s, 4) * 8.0) - 4.0 + 0.16)
		if main.map == null or not main.map.walkable(floori(w.x), floori(w.y)) or main.map.walkable(floori(w.x), floori(w.y) - 1) or w.distance_squared_to(hero.world) < 3.0:
			continue
		var at := Iso.to_screen(w.x, w.y).round()
		var f := 1.0 if i & 1 else -1.0
		var lit := 0.35 + 0.65 * at_floor(w).r
		var c := Color(0.30, 0.25, 0.33) * (0.7 + lit)
		c.a = 1.0
		var hop := float(int(_t * 16.0 + i) % 2)
		_air.draw_rect(Rect2(at + Vector2(-5, -5 - hop), Vector2(9, 4)), c)
		_air.draw_rect(Rect2(at + Vector2(4.0 * f - 2.0, -4 - hop + f), Vector2(4, 3)), c)
		_air.draw_rect(Rect2(at + Vector2(-6.0 * f - 4.0, -3 - f), Vector2(8, 1)), c * Color(0.8, 0.7, 0.8))
