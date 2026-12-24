## HIS THINGS ROUND HIS SQUARE: with nobody in it one sees that somebody here has cried a city silent. The bell-house the great bell hung in, empty, its rope cut; the small bells he
## took out of the houses, a rag in each mouth; the steps he cries from, a white roll on the desk; benches for those who must listen, some kicked over; and everywhere his
## bills, no word on them: a mouth sewn shut. Painted by src/art/crier_square.ts (tools/crier_square_bake.ts).
## They stand along the edges only, are walked through as grass is, and hide no blow. Behind CRIER_FIGHT, and only on floor 11 painted anew (ward_anew.gd): today's square
## has other things in those places.
extends Node

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const DIR := "res://assets/monsters"
const X := Vector2(1, 0)
const Y := Vector2(0, 1)
## [thing, where its foot is (tiles), which way it faces, how high on a wall (picture dots)]
const THINGS := [
	["frame", Vector2(83.9, 47.0), X, 0.0], ["heap", Vector2(83.7, 50.0), X, 0.0], ["stand", Vector2(94.9, 43.3), Y, 0.0],
	["board", Vector2(83.4, 54.2), X, 0.0], ["board", Vector2(103.4, 43.1), Y, 0.0],
	["bench", Vector2(83.7, 60.2), X, 0.0], ["down", Vector2(84.6, 62.6), X, 0.0], ["bench", Vector2(83.6, 65.0), X, 0.0], ["down", Vector2(92.6, 43.9), Y, 0.0],
]

var m
var art = null
var made: Array = []


func _process(_dt: float) -> void:
	if not is_instance_valid(m):
		queue_free()
		return
	var main = m.mgr.main if m.mgr != null else null
	if not made.is_empty() or main == null or m.mgr.stands == null:
		return
	var ward = main.get("prison_anew")
	if ward == null or not ward.has_method("window_places"):
		return
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/crier_square_lists.json"))
	art = BakedFigure.new(DIR, "crier_square", info)
	for q in THINGS:
		_put(q[0], q[1], q[2], q[3])
	# (his bills: one between every two or three of the windows low down on the fronts)
	var n := 0
	for w in ward.window_places():
		if float(w[1]) > 1.2:
			continue
		n += 1
		if n % 2:
			var face: Vector2 = Y if str(w[2]) == "y" else X
			_put("bill", w[0] + face.orthogonal() * (0.95 if n % 4 == 1 else -0.95), face, float(w[1]) * 39.2)
	set_process(false)


func _put(list: String, at: Vector2, face: Vector2, high: float) -> void:
	var s := Sprite2D.new()
	s.centered = false
	s.material = preload("res://scripts/crier_anew.gd").ink(DIR + "/crier_square_ink.png")
	var f: Dictionary = art.frame(face.x, face.y, list, 0)
	s.texture = f["tex"]
	s.scale = Vector2.ONE * float(f["scale"])
	# (in the dusk of that floor, as all that stands there)
	s.modulate = Color(0.76, 0.79, 0.95)
	s.position = Iso.to_screen(at.x, at.y)
	s.offset = f["offset"] - Vector2(0, high / float(f["scale"]))
	m.mgr.stands.add_child(s)
	made.append(s)


func _exit_tree() -> void:
	for s in made:
		if is_instance_valid(s):
			s.queue_free()
