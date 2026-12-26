## THE KING'S TOMB ANEW: floor 1 under one moon (src/art/king_tomb.ts made it; solid_place.gd draws it: read its head). Behind PRISON_ANEW, off
## (`--prisonanew=1`): off, nothing here is ever made. All four layings, by night and, once the ride up from floor 5 has brought the morning
## (night.gd), by day. What only this place has: the chain that swings in the Warden's hall.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/prison_anew/"

## THE VAULT'S PIECES OVER A WALL WITH ANOTHER ROOM CLOSE BEHIND IT (src/art/king_vault.ts `room`): gone only while he stands behind that wall where they would
## cover him, or near it; from everywhere else each light's opening is seen with it. `_loose`: by the room's number, as they are read; `_vaults`: one to each opening
## (what stands in one piece of the vault is one): its wall, its pieces, where each is on the screen, all of that together, and how much of it is there.
const NEAR_IT := 90.0
var _loose := {}
var _vaults: Array = []
var _swing := Vector2.ZERO
var _chain: Node2D
var _chain_shade: Node2D


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	deep_far = [0.5, Vector2(342, 61)]
	deep_near = [0.26, Vector2(-188, 123)]
	dust_high = 7.5
	dust_much = 150
	await super(place, back, floor_layer)
	_vaults_made()
	var s: Dictionary = head["more"]["swing"]
	_swing = Vector2(s["x"], s["y"])
	_chain = Node2D.new()
	_chain.position = Vector2(0, (_swing.x + _swing.y) * Iso.HH)
	_chain.set_meta("anew", true)
	_chain.draw.connect(_draw_chain)
	stands.add_child(_chain)
	_chain_shade = Node2D.new()
	_chain_shade.draw.connect(_draw_chain_shade)
	_cast.add_child(_chain_shade)


## (what stands comes and goes by its own modulate)
func _materials() -> void:
	super()
	_stand_mat = _mat(STANDS.replace("varying flat int live;", "varying flat int live;\nvarying flat float there;").replace("live = COLOR.r", "there = COLOR.a; live = COLOR.r").replace(".rgb, a);", ".rgb, a * there);"))


func _piece(p: Array, on: Node2D) -> Sprite2D:
	var s: Sprite2D = super(p, on)
	if on == stands and p.size() > 7 and int(p[7]) > 1:
		var r := (int(p[7]) >> 1) - 1
		if not _loose.has(r):
			_loose[r] = []
		_loose[r].append([s, Rect2(p[4], p[5], p[2], p[3])])
	return s


func _vaults_made() -> void:
	for r in main.map.rooms:
		var L: Array = _loose.get(int(r["id"]), [])
		if L.is_empty():
			continue
		var x := float(r["x"])
		var at: Array = (head["more"].get("beams", []) as Array).filter(func(b): return float(b[5]) == x and float(b[1]) > float(r["y"]) - 2.0 and float(b[1]) < float(r["y"]) + float(r["h"]) + 2.0)
		at.sort_custom(func(a, b): return a[1] < b[1])
		var of: Array = []
		for b in at:
			if of.is_empty() or float(b[1]) - float(b[3]) - of[-1]["to"] > 3.5:
				of.append({"x": x, "from": float(b[1]) - float(b[3]), "to": 0.0, "there": 1.0, "of": [], "rects": [], "box": Rect2()})
			of[-1]["to"] = float(b[1]) + float(b[3])
		for q in L:
			var u: float = x + 0.5 - q[1].get_center().x / 32.0
			var best = null
			var bd := INF
			for v in of:
				var d := maxf(v["from"] - u, u - v["to"])
				if d < bd:
					bd = d
					best = v
			if best != null:
				best["box"] = q[1] if best["of"].is_empty() else best["box"].merge(q[1])
				best["of"].append(q[0])
				best["rects"].append(q[1].grow(NEAR_IT))
		_vaults.append_array(of)


func _vaults_go(dt: float) -> void:
	var at := Iso.to_screen(hero.world.x, hero.world.y) - Vector2(0, 28)
	for v in _vaults:
		var covers := false
		if hero.world.x < v["x"] - 0.6 and v["box"].grow(NEAR_IT).has_point(at):
			for q: Rect2 in v["rects"]:
				if q.has_point(at):
					covers = true
					break
		var k: float = move_toward(v["there"], 0.0 if covers else 1.0, dt / 0.35)
		if k == v["there"]:
			continue
		v["there"] = k
		for s in v["of"]:
			s.visible = k > 0.0 and not rests
			s.modulate.a = k


func _process(dt: float) -> void:
	super(dt)
	if not _vaults.is_empty() and hero != null and is_instance_valid(hero) and main != null and main.map != null:
		_vaults_go(dt)
	if _chain == null or hero == null or not is_instance_valid(hero):
		return
	var near: bool = hero.world.distance_squared_to(_swing) < 700.0
	_chain.visible = near
	_chain_shade.visible = near
	# (nothing hangs through whoever is as tall as he: it fades while the Warden stands under it)
	var under := false
	if near and monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss and m.world.distance_squared_to(_swing) < 7.0:
				under = true
				break
	_chain.modulate.a = move_toward(_chain.modulate.a, 0.0 if under else 1.0, dt / 0.4)
	_chain_shade.modulate.a = _chain.modulate.a
	if near:
		_chain.queue_redraw()
		_chain_shade.queue_redraw()


## Where along it a point of the chain is: `h` up from the floor; it hangs from the vault, out of sight, and ends in a hook.
const HOOK := 1.75
const HUNG := 7.5
func _hangs(h: float) -> Vector3:
	var a := 0.13 * sin(_t * 1.25)
	var l := HUNG - h
	return Vector3(_swing.x + sin(a) * l * 0.55, _swing.y - sin(a) * l * 0.55, HUNG - cos(a) * l)


func _draw_chain() -> void:
	var dark := Color("#19183a") if not by_day else Color("#3a3444")
	var mid := Color("#3b3f6c") if not by_day else Color("#6e6872")
	var lit := Color("#9aa4cc") if not by_day else Color("#e8dcc0")
	var i := 0
	var h := HOOK + 0.3
	while h < 5.6:
		var p := _hangs(h)
		var at := (Iso.to_screen(p.x, p.y) - Vector2(0, p.z * ZPX) - _chain.position).round()
		# (its upper links lost in the dark under the vault)
		var a := clampf((5.6 - h) / 1.4, 0.0, 1.0)
		if i % 2 == 0:
			_chain.draw_rect(Rect2(at + Vector2(-6, -8), Vector2(12, 16)), Color(dark, a))
			_chain.draw_rect(Rect2(at + Vector2(-5, -7), Vector2(3, 14)), Color(lit, a))
			_chain.draw_rect(Rect2(at + Vector2(2, -7), Vector2(3, 14)), Color(mid, a))
			_chain.draw_rect(Rect2(at + Vector2(-2, -4), Vector2(4, 8)), Color(dark, a))
		else:
			_chain.draw_rect(Rect2(at + Vector2(-3, -8), Vector2(6, 16)), Color(dark, a))
			_chain.draw_rect(Rect2(at + Vector2(-2, -7), Vector2(2, 14)), Color(lit, a))
		h += 0.29
		i += 1
	var p := _hangs(HOOK + 0.2)
	var o := (Iso.to_screen(p.x, p.y) - Vector2(0, p.z * ZPX) - _chain.position).round()
	for q in [[-2, 0, 5, 9], [2, 7, 5, 6], [4, 11, 5, 7], [-1, 16, 8, 5], [-6, 13, 5, 6], [-8, 8, 4, 7]]:
		_chain.draw_rect(Rect2(o + Vector2(q[0] - 1, q[1] - 1), Vector2(q[2] + 1, q[3] + 1)), dark)
	for q in [[-2, 0, 2, 9], [4, 11, 2, 6], [-1, 16, 6, 2], [-7, 9, 2, 5]]:
		_chain.draw_rect(Rect2(o + Vector2(q[0], q[1]), Vector2(q[2], q[3])), lit)


## (its shadow goes with it, over the floor, where the light would have fallen)
func _draw_chain_shade() -> void:
	var c := Color(0.14, 0.17, 0.35, 0.92) if not by_day else Color(0.33, 0.29, 0.36, 0.9)
	var i := 0
	var h := HOOK
	while h < HUNG - 0.4:
		var p := _hangs(h)
		var w := Vector2(p.x, p.y) + FALL * p.z
		if at_floor(w).r > 0.5:
			var o := Iso.to_screen(w.x, w.y).round()
			_chain_shade.draw_set_transform(o, 0.2, Vector2.ONE)
			_chain_shade.draw_rect(Rect2(-7, -4 if i % 2 == 0 else -2, 14, 8 if i % 2 == 0 else 3), c)
		h += 0.2
		i += 1
	_chain_shade.draw_set_transform(Vector2.ZERO)
