## THE STILL FIELD'S HEAPS (kind "king_heap"; src/art/king_field.ts, assets/kingarmy/field.png): spears, shields, a wheel, ribs, a grave's stone,
## each with one long banner. The king of the open dunes is under one of them (`his`), and that one's banner blows against the wind and lets a
## thread of sand run. A heap falls to one blow, and act4/sandking_army.gd is told which.
extends "res://scripts/act1/act1.gd"

const DIR := "res://assets/kingarmy/"
const FX := preload("res://scripts/act4/sandking_fx.gd")
const MK := preload("res://scripts/act4/sandking_marks.gd")
const People := preload("res://scripts/act4/king_people.gd")
const DEF := {"kind": "king_heap", "name": "", "life": 1, "dmgMin": 0, "dmgMax": 0, "speed": 0.0, "radius": 0.7, "range": 1, "windup": 0.3, "cooldown": 1.0, "xp": 0,
	"ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "minDepth": 99, "weight": 0, "size": "large"}
const RISE := 0.55
static var _D := {}

var his := false
var which := 0
var t := 0.0
var gone := -1.0
var king = null
var pic: Sprite2D
var thread: Thread_


## (sand running off him, grain after grain, where the others stand dry)
class Thread_ extends Node2D:
	var t := 0.0
	func _process(dt: float) -> void:
		t += dt
		queue_redraw()
	func _draw() -> void:
		for q in [[-8.0, -58.0, 0.0], [15.0, -44.0, 0.4]]:
			for i in 13:
				var k := fposmod(float(i) / 13.0 + t * 1.5 + float(q[2]), 1.0)
				var p := Vector2(float(q[0]) + sin(i * 2.4 + float(q[2])) * 1.5, float(q[1]) + (absf(float(q[1])) + 8.0) * k * k).round()
				draw_rect(Rect2(p, Vector2(2, 4 if i % 3 else 6)), Color("#f6d999") if i % 2 else Color("#e0b26c"))
			var foot := Vector2(float(q[0]), 8.0)
			for i in 9:
				draw_rect(Rect2((foot + Vector2((i - 4) * 3.0, absf(i - 4.0) * 1.0 - 4.0)).round(), Vector2(4, 3)), Color("#edc682") if i < 5 else Color("#c48f5a"))


static func data() -> Dictionary:
	if _D.is_empty():
		_D = JSON.parse_string(FileAccess.get_file_as_string(DIR + "field.json"))
	return _D


static func make(king, at: Vector2, which: int, his: bool):
	var ms = king.mgr
	var m = load("res://scripts/monster.gd").new()
	m.mgr = ms
	var strong: Dictionary = ms.strength
	ms.strength = {}
	m.setup({"kind": "king_heap", "name": "", "x": at.x, "y": at.y, "r": DEF["radius"], "fx": 0.0, "fy": 1.0, "life": 1.0, "maxLife": 1.0, "dmgMin": 0.0, "dmgMax": 0.0, "speed": 0.0,
		"elite": false, "champion": false, "boss": false, "state": "chase", "packId": -22, "words": [], "half": [], "carries": [], "a1": {}}, DEF, People.arts()[0])
	ms.strength = strong
	m.state = "chase"
	m.h2.king = king
	m.h2.his = his
	m.h2.which = which
	ms.stands.add_child(m)
	ms.list.append(m)
	return m


func acts() -> Array:
	return []


func reachable(_m) -> bool:
	return t >= RISE and gone < 0.0


func aloft(_m) -> bool:
	return gone >= 0.0


func shadowless(_m) -> bool:
	return true


func harm_k(_m) -> float:
	return 99.0


func died(m) -> void:
	gone = 0.0
	if is_instance_valid(king) and king.h2.has_method("heap_struck"):
		king.h2.heap_struck(king, m)


## Down into the sand again, struck by nobody.
func sink() -> void:
	if gone < 0.0:
		gone = 0.0


func tick(m, dt: float, _dist: float, _hero) -> bool:
	m.state = "chase"
	_move(m, dt)
	return true


func _move(m, dt: float) -> void:
	t += dt
	if pic == null:
		pic = Sprite2D.new()
		pic.centered = false
		pic.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		pic.material = FX.material()
		pic.texture = load(DIR + "field.png")
		pic.region_enabled = true
		m.add_child(pic)
		if his:
			thread = Thread_.new()
			m.add_child(thread)
	if gone >= 0.0:
		gone += dt
	var H: Dictionary = data()["heaps"][which]
	var F: Array = H["against" if his else "with"]
	var f: Array = F[int(t * 11.0 + which * 2) % F.size()]
	# (up out of the sand, and down into it: what is under it is not drawn)
	var k := clampf(t / RISE, 0.0, 1.0)
	k = 1.0 - (1.0 - k) * (1.0 - k)
	if gone >= 0.0:
		k = 1.0 - clampf(gone / 0.4, 0.0, 1.0)
	var foot := float(f[5]) + float(f[3])
	var tall := float(f[3]) * k
	var y: float = m._sprite.position.y
	pic.visible = k > 0.02
	pic.region_rect = Rect2(f[0], f[1], f[2], maxf(1.0, tall))
	pic.position = Vector2(f[4], y + foot - tall).round()
	if thread != null:
		thread.visible = k >= 1.0
		thread.position = Vector2(0, y)


func shown(m) -> Dictionary:
	if m.dead or gone >= 0.0:
		_move(m, m.get_process_delta_time())
	return {"hide": true}


func _show(_m) -> void:
	pass
