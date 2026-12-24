## THE BARS BY THE FIGURE (the launch audit, 13 Dec 2026; fix F, bars_by_figure.gd, behind BARS_BY_FIGURE): run with
## `--barsbyfigure=1`, every redrawn figure's life bar and name stand over its own head: the height the game puts them at
## (monster.gd _head) within 3 game pixels of its standing picture's top, measured here from the picture itself.
##   --only=barsbyfigure --barsbyfigure=1 --shots=<dir>      prints "BARS BY FIGURE: right <n> / wrong <n>", a line for each.
extends RefCounted

const BakedFigure := preload("res://scripts/baked_figure.gd")
const Monster := preload("res://scripts/monster.gd")
## (each redrawn figure and the kind it is drawn for)
const FIGS := {"bat4": "bat", "brute4": "brute", "chief4": "chieftain", "qgolem4": "qgolem", "wolf4": "wolf", "rubbling4": "rubbling",
	"leech4": "leech", "devil4": "devil", "spawn4": "spawn", "inkling4": "inkling", "climber8": "climber", "irons8": "skeleton",
	"turnkey8": "champion", "breachgolem": "golem", "breachdead": "skeleton", "guardian4": "brute"}


## Its standing picture's top over its floor point, game pixels (the front's first frame; its opaque pixels).
func _top(art) -> float:
	var f: Dictionary = art.frame(0.7071, 0.7071, "idle", 0)
	var img: Image = (f["tex"] as AtlasTexture).atlas.get_image()
	if img.is_compressed():
		img.decompress()
	var r: Rect2 = (f["tex"] as AtlasTexture).region
	var top := -1
	for y in int(r.size.y):
		for x in int(r.size.x):
			if img.get_pixel(int(r.position.x) + x, int(r.position.y) + y).a > 0.4:
				top = y
				break
		if top >= 0:
			break
	# (the picture's top, `offset` up from the floor point, in picture pixels: two to a game pixel)
	return -(float(f["offset"].y) + top) / 2.0


func run(_main, _hero, _dir: String) -> void:
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/lists.json"))
	var right := 0
	var wrong := 0
	for fig in FIGS:
		var lists: Dictionary = info.duplicate()
		var own := "res://assets/monsters/%s_lists.json" % fig
		if not lists.has(fig) and preload("res://scripts/ink.gd").words_here(own):
			lists[fig] = JSON.parse_string(preload("res://scripts/ink.gd").words(own))
		for extra in ["res://assets/climber/lists.json", "res://assets/breach/lists.json", "res://assets/cellrow/lists.json"]:
			var e = JSON.parse_string(preload("res://scripts/ink.gd").words(extra))
			if e is Dictionary and e.has(fig) and not lists.has(fig):
				lists[fig] = e[fig]
		if not lists.has(fig):
			print("BARS BY FIGURE: %s has no lists, not tried" % fig)
			continue
		var art = BakedFigure.new("res://assets/monsters", fig, lists)
		var m = Monster.new()
		m.kind = FIGS[fig]
		m.art = art
		var head: float = m._head()
		var top := _top(art)
		m.free()
		if absf(head - top) <= 3.0:
			right += 1
		else:
			wrong += 1
			print("BARS BY FIGURE wrong: %s: its bar at %.1f, its head at %.1f game pixels" % [fig, head, top])
	print("BARS BY FIGURE: right %d / wrong %d" % [right, wrong])
