## ONE OF HER YOUNG (louse.gd, a proof): out of a nostril, down the snout's face, off the lip, and after him; struck, it rolls up and is gone.
extends RefCounted

const Ink := preload("res://scripts/jungle/louse_ink.gd")
const Iso := preload("res://scripts/iso.gd")
const OUT := 1.25

var S = null
var side := 1.0
var n := 0
var t := 0.0
var look := 0
var pace := 0.0
var bite := 0.6
var node: Node2D = null
var _at := Vector2.ZERO
var _up := 0.0
var _gone := -1.0
var _way := Vector2.ZERO


func step(m, dt: float, hero) -> void:
	if node == null:
		node = Node2D.new()
		node.material = Ink.mat("young")
		node.draw.connect(_draw)
		m.add_child(node)
	t += dt
	if t < OUT:
		# (its way down, on the head: from the hole's lip, over the roll of the upper lip, then the drop)
		var way := [Vector3(10.9, side * 2.75, 3.95), Vector3(11.75, side * 2.8, 3.5), Vector3(12.05, side * 2.9, 2.0), Vector3(12.7, side * 3.0, 0.0)]
		var k := t / OUT * 3.0
		var i := mini(2, int(k))
		var u := k - i
		if i == 2:
			u = u * u
		var p: Vector3 = (way[i] as Vector3).lerp(way[i + 1], u)
		m.world = S.floor_at(p.x, p.y)
		_up = p.z * float(S.P["k"]) * 39.192
		look = 0 if side < 0 else 1
	else:
		_up = 0.0
		var to: Vector2 = hero.world - m.world
		var d := to.length()
		# (it comes at him in a curve of its own, never two on one line)
		var go := to.normalized().rotated(0.55 * sin(t * 2.3 + n * 2.0) * clampf(d - 0.8, 0.0, 1.0))
		if d > 0.75:
			m.world += go * dt * (3.1 + 0.25 * n)
			var h: Vector2 = S.head_at(m.world)
			m.world = S.floor_at(clampf(h.x, 11.7, 15.9), clampf(h.y, -5.3, 5.3))
		for o in S.young:
			if is_instance_valid(o) and o != m and not o.dead and o.world.distance_to(m.world) < 0.75:
				m.world += (m.world - o.world).normalized() * dt * 2.0
		var s := Iso.to_screen(go.x, go.y)
		look = (0 if s.x < 0 else 1) if s.y >= 0 else (3 if s.x < 0 else 2)
		bite -= dt
		if d < 1.0 and bite < 0.0:
			bite = 1.3
			m.harm_hero(hero, m._roll() * 0.3)
			S.sfx.play("atkBite", -8.0)
	pace += dt * 15.0
	node.queue_redraw()


func died(m) -> void:
	_gone = 0.0
	_way = (Iso.to_screen(m.world.x, m.world.y) - Iso.to_screen(S.hero.world.x, S.hero.world.y)).normalized() * 230.0
	S.sfx.play("break_bone", -3.0)
	S._clods(m.world, 5, 0.4)
	# (its ball flung over the edge: drawn by the place, the figure being gone)
	S._bits.append({"p": Iso.to_screen(m.world.x, m.world.y), "z": 14.0, "v": _way, "up": 230.0, "c": Color("#c7ad97"), "s": 9, "t": 0.0})
	if node != null:
		node.visible = false


func _draw() -> void:
	var k := clampf(t / 0.3, 0.0, 1.0)
	S.put(node, "young_%d_%d" % [look, int(pace) % 6], Vector2(0, -_up), Color(k, k, k))


func shown(_m) -> Dictionary:
	return {"hide": true}


func aloft(_m) -> bool:
	return t < OUT


func held_still(_m) -> bool:
	return true


func reachable(_m) -> bool:
	return t >= OUT
