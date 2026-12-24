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
	if FileAccess.file_exists(DIR % group):
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR % group))
		var cam := []
		for r in d["cam"]:
			cam.append(Vector3(r[0], r[1], r[2]))
		for key in d["clips"]:
			out[int(key)] = []
			for c: Dictionary in (d["clips"][key] if d["clips"][key] is Array else [d["clips"][key]]):
				out[int(key)].append(_clip(c, d, cam))
	_groups[group] = out
	return out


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
