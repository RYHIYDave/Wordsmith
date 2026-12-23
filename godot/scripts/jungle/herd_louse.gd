## A SMALL LOUSE of the walking herd (herd.gd): the queen's young as louse_young.gd draws them, here on open ground: they come in a stream, each
## by a curve of its own, bite and are knocked away. They live on the beasts, and the beasts suffer from them.
extends RefCounted

const Ink := preload("res://scripts/jungle/louse_ink.gd")
const Iso := preload("res://scripts/iso.gd")
const SPEED := 3.3
const BITE := 0.95

var S = null
var n := 0
var t := 0.0
var look := 0
var pace := 0.0
var bite := 0.5
var node: Node2D = null
static var _at := {}


func _make(m) -> void:
	if _at.is_empty():
		_at = JSON.parse_string(FileAccess.get_file_as_string(Ink.DIR + "louse.json"))
	node = Node2D.new()
	node.material = Ink.mat("young")
	node.draw.connect(_draw)
	m.add_child(node)
	pace = n % 6


func step(m, dt: float, hero) -> void:
	t += dt
	var to: Vector2 = hero.world - m.world
	var d := to.length()
	var go := to.normalized().rotated(0.6 * sin(t * 2.3 + n * 2.0) * clampf(d - 0.8, 0.0, 1.0))
	# (round what stands in the way, and to the ledge if he is across: the floor's own way-finding)
	if d > 2.0:
		var way: Vector2 = m.mgr.flow_dir(m.world)
		if way != Vector2.ZERO:
			go = (way + go * 0.45).normalized()
	if d > 0.72 and hero.alive:
		m.world = m.mgr.map.slide(m.world, 0.22, go * dt * (SPEED + 0.12 * (n % 5)))
	var s := Iso.to_screen(go.x, go.y)
	look = (0 if s.x < 0 else 1) if s.y >= 0 else (3 if s.x < 0 else 2)
	bite -= dt
	if d < BITE and bite < 0.0 and hero.alive:
		bite = 1.25
		m.harm_hero(hero, m._roll())
		S.sfx.play("atkBite", -12.0)
	pace += dt * 15.0


func died(m) -> void:
	var way: Vector2 = (Iso.to_screen(m.world.x, m.world.y) - Iso.to_screen(S.hero.world.x, S.hero.world.y)).normalized() * 230.0
	S.sfx.play("break_bone", -8.0)
	S._bits.append({"p": Iso.to_screen(m.world.x, m.world.y), "z": 10.0, "v": way, "up": 210.0, "c": Color("#c7ad97"), "s": 9, "t": 0.0, "fall": false})
	if node != null:
		node.visible = false


func _draw() -> void:
	var c: Array = _at["young_%d_%d" % [look, int(pace) % 6]]
	node.draw_texture_rect_region(Ink.sheet(c[0]), Rect2(Vector2(c[5], c[6]), Vector2(c[3], c[4])), Rect2(c[1], c[2], c[3], c[4]))


func shown(m) -> Dictionary:
	if node == null:
		_make(m)
	node.position = Vector2(0, -m._lift)
	node.queue_redraw()
	return {"hide": true}


func aloft(m) -> bool:
	return S._climb.has(m)


func held_still(_m) -> bool:
	return false


func reachable(m) -> bool:
	return not S._climb.has(m)
