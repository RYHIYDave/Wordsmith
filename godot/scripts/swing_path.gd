## THE BLADE'S PATH AS NUMBERS (tools/swing_paths.ts, whose head says the form): where the root and the tip of what strikes are, eight times a picture, in the
## figure's own room; `Clip.at` turns one place of it into the picture's, from any of his eight sides. Any figure's: read by the group's name.
extends RefCounted

const DIR := "res://assets/swings/%s.json"

## One clip that strikes.
class Clip:
	var n := 0
	var sub := 8
	var from := 0
	var to := 0
	var hit := 0
	var loop := -1
	var thrust := 9999
	## (of the other heroes': swing_paths.ts, `kind`, `half`, `m`, `reach`, `force`)
	var kind := 0
	var half := 0.0
	var m := -1
	var reach := 0.0
	var force := {}
	var tile := 39.19
	var cam := []
	var spin := PackedFloat32Array()
	var p := PackedFloat32Array()

	## How many places the path has between two pictures' ends: place 0 is the picture before the first that strikes.
	func places() -> int:
		return p.size() / 9

	## The place at picture `i`.
	func place(i: int) -> int:
		return clampi((i - from + 1) * sub, 0, places() - 1)

	## One of its three points (0 root, 1 tip, 2 his chest) at place `k`, as turned for `side`.
	func point(k: int, which: int, side: int) -> Vector3:
		var o := k * 9 + which * 3
		var a := deg_to_rad(spin[side])
		return Vector3(p[o] * cos(a) - p[o + 1] * sin(a), p[o] * sin(a) + p[o + 1] * cos(a), p[o + 2])

	## That in the picture, from the floor point under him: across, down, and how near the eye.
	func seen(v: Vector3) -> Vector3:
		return Vector3(cam[0].dot(v), cam[1].dot(v), cam[2].dot(v))


static var _groups := {}


## The clips of a group, by the bake's list, each an array: its paths, side by side; {} where it has none.
static func of(group: String) -> Dictionary:
	if _groups.has(group):
		return _groups[group]
	var out := {}
	if group.begins_with("first-"):
		_first(group.trim_prefix("first-"), out)
	elif preload("res://scripts/ink.gd").words_here(DIR % group):
		var d: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR % group))
		var cam := []
		for r in d["cam"]:
			cam.append(Vector3(r[0], r[1], r[2]))
		for key in d["clips"]:
			out[int(key)] = []
			for c: Dictionary in (d["clips"][key] if d["clips"][key] is Array else [d["clips"][key]]):
				out[int(key)].append(_clip(c, d, cam))
	_painted(group, out)
	_groups[group] = out
	return out


## THE PAINTED MOVES' own (painted_moves.gd): [the file, where in it his are]; by 1000 and the list's number in their file (hero.gd _show_painted).
const PAINTED := {"mage": ["mage_moves", "paths"], "demon": ["demon_moves_swings", "clips"], "warrior-moves": ["warrior_moves_paths", "sword"], "warrior": ["warrior_moves_paths", "sword"],
	"warrior-axe": ["warrior_moves_paths", "axe"], "warrior-hammer": ["warrior_moves_paths", "hammer"]}


static func _painted(group: String, out: Dictionary) -> void:
	if not PAINTED.has(group) or not preload("res://scripts/painted_moves.gd").ON or out.is_empty():
		return
	var f: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/%s.json" % PAINTED[group][0]))
	# (the painters' own room, one for all: the head of tools/swing_paths.ts)
	var room: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/demon_moves_swings.json"))
	var cam := []
	for r in room["cam"]:
		cam.append(Vector3(r[0], r[1], r[2]))
	var of_: Dictionary = f["weapons"][PAINTED[group][1]] if f.has("weapons") else f[PAINTED[group][1]]
	var names: Dictionary = f.get("names", {})
	if group == "demon":
		names = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/demon_moves.json"))["names"]
		names.merge(JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/demon_moves_walk.json"))["names"])
	for key in of_:
		for c: Dictionary in (of_[key] if of_[key] is Array else [of_[key]]):
			var n: int = int(c["list"]) if c.has("list") else (int(names[key]) if names.has(key) else (int(key) if str(key).is_valid_int() else -1))
			if n < 0:
				continue
			var q := _clip(c, room, cam)
			if not c.has("m"):
				q.m = 2 if str(key).begins_with("big") else (1 if str(key).begins_with("hold") else 0)
			if not out.has(1000 + n):
				out[1000 + n] = []
			out[1000 + n].append(q)


## THE HEROES FIRST (first/first.gd; the group is "first-" and his file): the ways of his blows are in his own lists (tools/first/bake.ts `path`); told by the numbers the old lists of that name have.
const CAM := [Vector3(0.8165, 0.8165, 0.0), Vector3(0.40825, -0.40825, -1.0), Vector3(0.612, -0.612, 0.5)]


static func _first(name: String, out: Dictionary) -> void:
	var First = load("res://scripts/first/first.gd")
	var file = First._file(name)
	if file == null:
		return
	for what: String in First.numbered(file):
		var L: Dictionary = file.lists.get(what, {})
		if L.has("path"):
			var c := {"n": L["n"], "sub": L["path"]["sub"], "at": L["path"]["at"], "hit": L["hit"], "p": L["path"]["p"], "m": First.move_in(file, what)}
			# (one who strikes with his fists and feet says how broad a word lies along each: his file's `more.word`, tools/first/brawler_lists.ts)
			var w: Array = file.d.get("more", {}).get("word", {}).get(what, [])
			if not w.is_empty():
				var far: float = float(file.d["more"]["rules"].get(what, {}).get("reach", 2.5))
				c.merge({"kind": 1, "half": w[0], "force": {"shape": w[1], "reach": far * First.TILE, "deg": w[2], "dir": 0, "up": w[3]}})
			out[First.number_of(file, what)] = [_clip(c, {"tile": First.TILE, "spin": First.SPIN}, CAM)]


static func _clip(c: Dictionary, d: Dictionary, cam: Array) -> Clip:
	var q := Clip.new()
	q.kind = int(c.get("kind", 0))
	q.half = float(c.get("half", 0.0))
	q.m = int(c.get("m", -1))
	q.reach = float(c.get("reach", 0.0))
	q.force = c.get("force", {})
	q.n = int(c["n"])
	q.sub = int(c["sub"])
	q.from = int(c["at"][0])
	q.to = int(c["at"][1])
	q.hit = int(c["hit"])
	q.loop = int(c.get("loop", -1))
	q.thrust = int(c.get("thrust", 9999))
	q.tile = d["tile"]
	q.cam = cam
	q.spin = PackedFloat32Array(d["spin"])
	q.p = PackedFloat32Array(c["p"])
	return q
