## THE MONSTERS' TRUE FACINGS, CHECKED (--only=facings, with --facings=1 and with --facings=0; facings.gd FACINGS, off;
## baked_figure.gd side_of; docs/art/facings.md). As the game takes a monster's figure in (baked_figure.gd), for each of the eight
## ways it can face on the floor:
##   A FIGURE OF FOUR SIDES (`--figure=<name>`, the skeleton by default; one of four sides baked for the facings work; one of eight,
##     a boss's, checked as the reflection is): the switch
##     on, the side of its own it is drawn from (0 front, 1 back, 2 the front facing left, 3 the back facing left), never mirrored,
##     its picture that side's own; the switch off, drawn exactly as before: its front (0) or back (1), mirrored facing left.
##   ONE OF EIGHT (the reflection, floor 18's): on, the heroes' order (eight_side), never mirrored, without its caller asking; off,
##     its front and back mirrored as before, unless its caller asks for the eight (the endless boss's way, as before).
##   THE CENTIPEDE, drawn truly behind its own switch: from its four sides either way, as before.
## Then (with --shots=<dir>) one picture: the figure of four sides standing, facing each of the eight ways, drawn by the game's own
## frames, the switch as given (facings_<0|1>.png).
extends RefCounted

const BakedFigure := preload("res://scripts/baked_figure.gd")
const Facings := preload("res://scripts/facings.gd")
const DIR := "res://assets/monsters"
## The eight ways it faces on the floor, round from down and to the right on the screen.
const WAYS := [Vector2(1, 0), Vector2(1, 1), Vector2(0, 1), Vector2(-1, 1), Vector2(-1, 0), Vector2(-1, -1), Vector2(0, -1), Vector2(1, -1)]
## What the switch on draws a figure of four sides from, those eight ways.
const FOUR_ON := [0, 0, 2, 2, 3, 1, 1, 0]
## Off (as the game always has): front or back, and mirrored.
const TWO := [0, 0, 0, 0, 1, 1, 1, 0]
const TWO_FLIP := [false, false, true, true, true, false, false, false]
## One of eight, on: the heroes' order (art/sides.ts EIGHT_ORDER: front, back, toward, frontL, sideL, backL, away, side) round
## from down and to the right: front, toward, frontL, sideL, backL, away, back, side.
const EIGHT_ON := [0, 2, 3, 4, 5, 6, 1, 7]

var n := 0
var bad: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("FACINGS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


## Whether frame `fr` is the picture of side `side`'s list `list` frame `i`, mirrored or not as `flip`.
func _is(f, fr: Dictionary, side: int, list: String, i: int, flip: bool) -> bool:
	var idx: int = f._lists[side][f._names[list]][i]
	var g: Array = f._frames[idx]
	var tex: AtlasTexture = fr["tex"]
	return tex.region == Rect2(g[1], g[2], g[3], g[4]) and tex.atlas == f._sheet(int(g[0])) and bool(fr["flip"]) == flip


## Each of the eight ways: the side drawn, mirrored or not, and its picture that side's own. `want`: the sides; `flips` mirrored.
func _ways(f, list: String, want: Array, flips: Array, eight := false) -> Array:
	var got: Array = []
	var ok := true
	for k in WAYS.size():
		var w: Vector2 = WAYS[k]
		var sl: Array = f.side_of(w.x, w.y, eight)
		var i := mini(1, f.count(int(sl[0]), list) - 1)
		var fr: Dictionary = f.frame(w.x, w.y, list, i, eight)
		var right: bool = int(sl[0]) == int(want[k]) and bool(sl[1]) == bool(flips[k]) and _is(f, fr, int(want[k]), list, i, bool(flips[k]))
		ok = ok and right
		got.append("%d%s" % [int(sl[0]), "m" if bool(sl[1]) else ""])
	return [ok, " ".join(got)]


## The sides wanted, its TRUE BACK in place of side 1 with the switch on (baked_figure.gd true_back).
func _tb(f, want: Array, on: bool) -> Array:
	if not on or f.true_back < 0:
		return want
	return want.map(func(v): return f.true_back if int(v) == 1 else v)


func run(M, _hero, dir: String) -> void:
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	# (the centipede's lists the crawler's and its climb, as monsters.gd gives them: act1/crawler.gd lists_of)
	if not info.has("centipede") and info.has("crawler"):
		info["centipede"] = preload("res://scripts/act1/crawler.gd").lists_of(info["crawler"])
	var on: bool = Facings.FACINGS
	var name: String = M._arg("figure") if M._arg("figure") != "" else "skeleton"
	# (a figure whose lists are its place's own, as monsters.gd takes them: the diggers' breach's, assets/breach/lists.json)
	if not info.has(name):
		var bl = JSON.parse_string(FileAccess.get_file_as_string("res://assets/breach/lists.json"))
		if bl is Dictionary and bl.has(name):
			info[name] = bl[name]
	# (a figure redrawn with its lists of its own, as monsters.gd takes them: act1/bat2.gd, qgolem2.gd, brute2.gd, <name>_lists.json)
	if not info.has(name) and FileAccess.file_exists("%s/%s_lists.json" % [DIR, name]):
		var own = JSON.parse_string(FileAccess.get_file_as_string("%s/%s_lists.json" % [DIR, name]))
		if own is Dictionary:
			info[name] = own
	print("FACINGS the switch %s (--facings=%s); the figure of four sides: %s" % ["ON" if on else "OFF", M._arg("facings"), name])
	var none := [false, false, false, false, false, false, false, false]
	# A FIGURE OF FOUR SIDES
	var f = BakedFigure.new(DIR, name, info)
	# (`--figure=centipede`: its pictures taken as those of a figure of four sides NOT drawn truly behind a switch of its own, for the
	# plumbing alone, before any other is baked)
	if name in BakedFigure.TRUE_ALREADY:
		f.name = name + "-as-any"
	_line(f.sides == 4 or f.sides == 8, "%s: baked from %d sides (four or eight wanted)" % [name, f.sides])
	if f.sides == 8:
		# (a boss's figure of eight: as the reflection's, below)
		var r8f: Array = _ways(f, "idle", _tb(f, EIGHT_ON, on) if on else TWO, none if on else TWO_FLIP)
		_line(r8f[0], "%s (eight sides), the eight ways: %s; wanted %s" % [name, r8f[1], "0 2 3 4 5 6 1 7, none mirrored" if on else "0 0 0m 0m 1m 1 1 0, as before"])
		var lists8 := true
		for l in info[name]["lists"]:
			for v in 8:
				if f.count(v, str(l["name"])) != f.count(0, str(l["name"])):
					lists8 = false
		_line(lists8, "%s: every list as long from each of its eight sides" % name)
	if f.true_back >= 0:
		var tb_ok := true
		for l in info[name]["lists"]:
			if f.count(f.true_back, str(l["name"])) != f.count(0, str(l["name"])):
				tb_ok = false
		_line(tb_ok, "%s: its true back (side %d, drawn for side 1 with the switch on): every list as long as its front's" % [name, f.true_back])
	if f.sides == 4:
		var r: Array = _ways(f, "idle", _tb(f, FOUR_ON, on) if on else TWO, none if on else TWO_FLIP)
		_line(r[0], "%s, the eight ways (side, m mirrored): %s; wanted %s" % [name, r[1], ("0 0 2 2 3 1 1 0, none mirrored" if on else "0 0 0m 0m 1m 1 1 0, as before")])
		var lists_ok := true
		for l in info[name]["lists"]:
			for v in 4:
				if f.count(v, str(l["name"])) != f.count(0, str(l["name"])):
					lists_ok = false
		_line(lists_ok, "%s: every list as long from each of its four sides" % name)
		if f.has("walk"):
			r = _ways(f, "walk", _tb(f, FOUR_ON, on) if on else TWO, none if on else TWO_FLIP)
			_line(r[0], "%s walking, the eight ways: %s" % [name, r[1]])
	# ONE OF EIGHT
	var e = BakedFigure.new(DIR, "reflection", info)
	if e.sides == 8:
		var r8: Array = _ways(e, "idle", EIGHT_ON if on else TWO, none if on else TWO_FLIP)
		_line(r8[0], "reflection (eight sides), its caller not asking: %s; wanted %s" % [r8[1], "the heroes' order, none mirrored" if on else "front and back mirrored, as before"])
		r8 = _ways(e, "idle", EIGHT_ON, none, true)
		_line(r8[0], "reflection, its caller asking for the eight (as the endless boss's always has): %s" % r8[1])
	# THE CENTIPEDE, truly from four behind its own switch, either way
	var c = BakedFigure.new(DIR, "centipede", info)
	if c.sides == 4:
		var rc: Array = _ways(c, "idle", FOUR_ON, none)
		_line(rc[0], "centipede (four sides, drawn truly behind its own switch, CENTIPEDE): %s, as before" % rc[1])
	# THE PICTURE: the figure of four sides standing and walking, facing each of the eight ways
	var shots: String = M._arg("shots")
	if shots != "" and f.sides >= 2:
		var layer := CanvasLayer.new()
		layer.layer = 100
		M.add_child(layer)
		var ground := ColorRect.new()
		ground.color = Color("#2a2838")
		ground.size = Vector2(4000, 4000)
		layer.add_child(ground)
		var row := 0
		for list in ["idle", "walk"]:
			if not f.has(list):
				continue
			for k in WAYS.size():
				var w: Vector2 = WAYS[k]
				var fr: Dictionary = f.frame(w.x, w.y, list, 0)
				var s := Sprite2D.new()
				s.centered = false
				s.texture = fr["tex"]
				s.offset = fr["offset"]
				s.flip_h = fr["flip"]
				s.scale = Vector2.ONE * float(fr["scale"]) * 2.0
				s.position = Vector2(60 + k * 110, 120 + row * 140)
				layer.add_child(s)
			row += 1
		for _i in 3:
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		var path := "%s/facings_%d.png" % [shots, 1 if on else 0]
		M.get_viewport().get_texture().get_image().save_png(path)
		print("FACINGS picture: %s" % path)
		layer.queue_free()
	print("FACINGS DONE %d lines, %s" % [n, "all as wanted" if bad.is_empty() else "WRONG: %s" % str(bad)])
