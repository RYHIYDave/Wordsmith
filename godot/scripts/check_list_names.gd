## NO LIST NAMED TWICE (the launch audit, 13 Dec 2026; fix E): a figure's lists are read by name (baked_figure.gd `_names`), so a
## name held twice gave the later list, and the Carrion Queen's later `reel` had none of her front's and back's pictures: struck, seen
## from the front or the back, she flashed to her first stand. For every figure in every lists file: no name twice; and her `reel`
## from all nine of her sides plays pictures of its own (her first stand, picture 0, at most the one frame it begins on from the front).
##   --only=listnames --shots=<dir>      prints "LIST NAMES: right <n> / wrong <n>", a line for each one wrong.
extends RefCounted

const BakedFigure := preload("res://scripts/baked_figure.gd")
const FILES := ["res://assets/monsters/lists.json", "res://assets/cellrow/lists.json", "res://assets/climber/lists.json",
	"res://assets/breach/lists.json"]


func run(_main, _hero, _dir: String) -> void:
	var right := 0
	var wrong := 0
	var files: Array = FILES.duplicate()
	for f in DirAccess.get_files_at("res://assets/monsters"):
		if f.ends_with("_lists.json"):
			files.append("res://assets/monsters/" + f)
	for path in files:
		var data = JSON.parse_string(preload("res://scripts/ink.gd").words(path))
		if not (data is Dictionary):
			continue
		# (a figure's own lists file is that figure's {sides, lists}; the shared ones a figure each)
		var figs: Dictionary = {path.get_file(): data} if data.has("lists") else data
		for fig in figs:
			var seen := {}
			var twice: Array = []
			for l in figs[fig]["lists"]:
				if seen.has(l["name"]):
					twice.append(l["name"])
				seen[l["name"]] = true
			if twice.is_empty():
				right += 1
			else:
				wrong += 1
				print("LIST NAMES wrong: %s in %s holds %s twice" % [fig, path.get_file(), ", ".join(twice)])
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/lists.json"))
	var queen = BakedFigure.new("res://assets/monsters", "queen", info)
	for side in queen._lists.size():
		var a: PackedInt32Array = queen._lists[side][queen._names["reel"]]
		var kinds := {}
		var zeros := 0
		for v in a:
			kinds[v] = true
			if v == 0:
				zeros += 1
		# (its own pictures: more than one, and her first stand no more than the one frame her reel begins on from the front)
		if kinds.size() > 1 and zeros <= 1:
			right += 1
		else:
			wrong += 1
			print("LIST NAMES wrong: the Carrion Queen's reel from side %d: %d of %d frames her first stand" % [side, zeros, a.size()])
	print("LIST NAMES: right %d / wrong %d" % [right, wrong])
