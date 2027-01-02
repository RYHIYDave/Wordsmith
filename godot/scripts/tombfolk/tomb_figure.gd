## ONE OF THE PYRAMID'S FIGURES AS THE GAME ASKS FOR A FIGURE (baked_figure.gd), read from its own file (tools/tomb_bake.ts): four true sides,
## 0 down the screen to the right, 1 up it to the right, 2 down to the left, 3 up to the left; its sheets held only while one is near.
extends "res://scripts/baked_figure.gd"

const DIR := "res://assets/tombfolk"
## (the names the game knows of its moves by)
const NAMES := {"stand": "idle", "hurt": "reel"}


func _init(figure: String) -> void:
	super._init(DIR, "", {})
	name = figure
	sides = 4
	near = true
	_lists = [[], [], [], []]
	if figure == "scarab":
		_beetle()
		return
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, figure]))
	for i in int(J["sheets"]):
		_paths.append("%s/%s-%d.png" % [DIR, figure, i])
		sheets.append(null)
	_used.resize(_paths.size())
	for q in J["pics"]:
		_frames.append([q[0], q[1], q[2], q[3], q[4], _parts.size()])
		_parts.append({"w": q[3] / 2.0, "h": q[4] / 2.0, "ax": -q[5] / 2.0, "ay": -q[6] / 2.0, "density": 2})
	for m in J["moves"]:
		_names[NAMES.get(m, m)] = _fps.size()
		_fps.append(30.0)
		var S: Dictionary = J["moves"][m]["sides"]
		for s in 4:
			_lists[s].append(PackedInt32Array(S.get(str(s), S.values()[0])))


## (a swarm draws its own, swarm.gd: this is one beetle of it, for what asks a monster for its picture)
func _beetle() -> void:
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/scarab.json"))
	_paths.append(DIR + "/scarab.png")
	sheets.append(null)
	_used.resize(1)
	var q: Array = J["at"]["run"][0]
	_frames = [[0, q[0], q[1], q[2], q[3], 0]]
	_parts = [{"w": q[2] / 2.0, "h": q[3] / 2.0, "ax": -q[4] / 2.0, "ay": -q[5] / 2.0, "density": 2}]
	for l in ["idle", "walk", "attack", "reel", "die"]:
		_names[l] = _fps.size()
		_fps.append(30.0)
		for s in 4:
			_lists[s].append(PackedInt32Array([0]))


## The nearest of the four ways.
static func way_side(fx: float, fy: float) -> int:
	return (0 if fx > 0.0 else 3) if absf(fx) >= absf(fy) else (2 if fy > 0.0 else 1)


func side_of(fx: float, fy: float, _eight := false) -> Array:
	return [way_side(fx, fy), false]
